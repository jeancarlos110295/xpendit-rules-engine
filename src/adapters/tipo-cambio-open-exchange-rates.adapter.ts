import type { AxiosInstance } from "axios";
import { crearAxios } from "./http/axios-client";
import type { TipoCambioPort } from "../core/application/ports/tipo-cambio.port";
import { validarEnvOXR } from "./validation/env.zod";

type OxrResponse = {
  base: string;
  rates: Record<string, number>;
  timestamp?: number;
};

export class AdaptadorTipoCambioOpenExchangeRates implements TipoCambioPort {
  private readonly http: AxiosInstance;
  private readonly appId: string;
  private readonly cachePorFecha = new Map<string, OxrResponse>();

  constructor(params?: { appId?: string; baseUrl?: string; timeoutMs?: number }) {
    const env = params?.appId ? undefined : validarEnvOXR(process.env);
    const appId = params?.appId ?? env!.OXR_APP_ID;

    this.appId = appId;

    const baseUrl = (params?.baseUrl ??
      env?.OXR_BASE_URL ??
      "https://openexchangerates.org/api").replace(/\/$/, "");

    const timeout = Number(params?.timeoutMs ?? env?.OXR_TIMEOUT_MS ?? 8000);

    this.http = crearAxios({
      baseUrl,
      timeoutMs: timeout,
      headers: { Accept: "application/json" }
    });
  }

  async convertir(
    monto: number,
    desde: string,
    hacia: string,
    fecha: Date
  ): Promise<number> {
    const from = desde.toUpperCase();
    const to = hacia.toUpperCase();

    if (from === to) {
      return monto;
    }

    const yyyyMmDd = fecha.toISOString().slice(0, 10);
    const { base, rates } = await this.obtenerRates(yyyyMmDd);

    const baseCcy = base.toUpperCase();
    const baseToTo = this.rateOrThrow(rates, to, baseCcy);
    const baseToFrom = this.rateOrThrow(rates, from, baseCcy);

    const tasaCruzada = baseToTo / baseToFrom;
    return monto * tasaCruzada;
  }

  async obtenerRatesParaFecha(date: string): Promise<OxrResponse> {
    return this.obtenerRates(date);
  }

  private rateOrThrow(
    rates: Record<string, number>,
    ccy: string,
    base: string
  ): number {
    if (ccy === base) {
      return 1;
    }
    const value = rates[ccy];
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
      throw new Error(`No se encontro tasa FX para ${ccy} (base ${base}).`);
    }
    return value;
  }

  private async obtenerRates(date: string): Promise<OxrResponse> {
    const cached = this.cachePorFecha.get(date);
    if (cached) {
      return cached;
    }

    try {
      const res = await this.http.get<OxrResponse>(`/historical/${date}.json`, {
        params: { app_id: this.appId }
      });

      if (!res.data || typeof res.data.base !== "string" || typeof res.data.rates !== "object") {
        throw new Error("Respuesta OXR invalida: faltan campos base/rates.");
      }

      this.cachePorFecha.set(date, res.data);
      return res.data;
    } catch (err: any) {
      if (err.response) {
        const status = err.response.status;
        const msg =
          err.response.data?.message ??
          err.response.data?.description ??
          "Error HTTP";
        throw new Error(`OpenExchangeRates error ${status}: ${msg}`);
      }
      if (err.code === "ECONNABORTED") {
        throw new Error("OpenExchangeRates timeout.");
      }
      throw new Error(`OpenExchangeRates network/error: ${err.message ?? String(err)}`);
    }
  }
}
