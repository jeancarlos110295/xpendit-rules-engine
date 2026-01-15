import { CodigoAlertaEnum, type Alerta } from "../core/public-types";
import { AdaptadorTipoCambioOpenExchangeRates } from "../adapters/tipo-cambio-open-exchange-rates.adapter";
import type { RegistroGastoCsv } from "./parse-gastos-csv";

export type RegistroGastoFx = RegistroGastoCsv & {
  monto_usd: number;
  alertasFx: Alerta[];
};

export type FxStats = {
  fxUniqueDatesCount: number;
  fxRequestsCount: number;
};

type RatesResponse = {
  base: string;
  rates: Record<string, number>;
};

// Resuelve tasa desde el mapa OXR y valida que exista.
function rateOrThrow(rates: Record<string, number>, ccy: string, base: string): number {
  if (ccy === base) {
    return 1;
  }
  const value = rates[ccy];
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    throw new Error(`No se encontro tasa FX para ${ccy} (base ${base}).`);
  }
  return value;
}

// Convierte un monto a USD usando base y rates de OXR.
function toUSD(monto: number, moneda: string, rates: RatesResponse): number {
  const base = rates.base.toUpperCase();
  const ccy = moneda.toUpperCase();
  const baseToUsd = base === "USD" ? 1 : rateOrThrow(rates.rates, "USD", base);
  const baseToCcy = rateOrThrow(rates.rates, ccy, base);
  const tasa = baseToUsd / baseToCcy;
  return monto * tasa;
}

// Convierte a USD y cachea rates por fecha para evitar N+1 requests.
export async function convertirUSDConCache(
  registros: RegistroGastoCsv[],
  adapter: AdaptadorTipoCambioOpenExchangeRates
): Promise<{ registros: RegistroGastoFx[]; fxStats: FxStats }> {
  const fechas = new Set<string>();
  for (const registro of registros) {
    if (registro.gasto.moneda.toUpperCase() !== "USD") {
      fechas.add(registro.gasto.fecha);
    }
  }

  const cache = new Map<string, RatesResponse>();
  let fxRequestsCount = 0;

  for (const fecha of fechas) {
    try {
      const data = await adapter.obtenerRatesParaFecha(fecha);
      cache.set(fecha, { base: data.base, rates: data.rates });
      fxRequestsCount += 1;
    } catch {
      cache.set(fecha, { base: "USD", rates: {} });
      fxRequestsCount += 1;
    }
  }

  const registrosFx: RegistroGastoFx[] = registros.map((registro) => {
    if (registro.gasto.moneda.toUpperCase() === "USD") {
      return { ...registro, monto_usd: registro.gasto.monto, alertasFx: [] };
    }

    const rates = cache.get(registro.gasto.fecha);
    if (!rates) {
      return {
        ...registro,
        monto_usd: 0,
        alertasFx: [
          {
            codigo: CodigoAlertaEnum.FX_NO_DISPONIBLE,
            mensaje: "No fue posible obtener tasa FX."
          }
        ]
      };
    }

    try {
      const montoUsd = toUSD(registro.gasto.monto, registro.gasto.moneda, rates);
      return { ...registro, monto_usd: montoUsd, alertasFx: [] };
    } catch {
      return {
        ...registro,
        monto_usd: 0,
        alertasFx: [
          {
            codigo: CodigoAlertaEnum.FX_NO_DISPONIBLE,
            mensaje: "No fue posible convertir a USD."
          }
        ]
      };
    }
  });

  return {
    registros: registrosFx,
    fxStats: {
      fxUniqueDatesCount: fechas.size,
      fxRequestsCount
    }
  };
}
