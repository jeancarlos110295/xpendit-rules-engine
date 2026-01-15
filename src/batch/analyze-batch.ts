import "dotenv/config";
import path from "path";
import {
  AdaptadorTipoCambioMemoria,
  AdaptadorTipoCambioOpenExchangeRates,
  CodigoAlertaEnum,
  EstadoEvaluacionEnum,
  crearMotorReglas
} from "../index";
import { detectarDuplicadosExactos, detectarMontosNegativos } from "./anomalies";
import { convertirUSDConCache } from "./fx-cache";
import { parseGastosCsv } from "./parse-gastos-csv";
import { generarReporte, type ReporteAnomalias, type ResultadoGasto } from "./report";

// Orquesta el procesamiento batch: CSV -> anomalias -> FX -> reglas -> reporte.
async function main() {
  const csvPath = path.resolve("data", "gastos_historicos.csv");
  const registros = await parseGastosCsv(csvPath);

  const negativos = detectarMontosNegativos(registros);
  const duplicados = detectarDuplicadosExactos(registros);

  const fxAdapter = new AdaptadorTipoCambioOpenExchangeRates();
  const { registros: registrosFx, fxStats } = await convertirUSDConCache(registros, fxAdapter);

  // Politica base usada por el batch.
  const politica = {
    moneda_base: "USD",
    limite_antiguedad: { pendiente_dias: 30, rechazado_dias: 60 },
    limites_por_categoria: {
      food: { aprobado_hasta: 100, pendiente_hasta: 150 },
      transport: { aprobado_hasta: 200, pendiente_hasta: 200 }
    },
    reglas_centro_costo: [
      { cost_center: "core_engineering", categoria_prohibida: "food" }
    ]
  };

  // Tomamos la fecha mas reciente del CSV para evitar sesgos de antiguedad.
  const fechaReferencia = registros.length
    ? registros
        .map((r) => new Date(`${r.gasto.fecha}T00:00:00.000Z`))
        .reduce((max, current) => (current > max ? current : max))
    : new Date();

  const reloj = { now: () => fechaReferencia };
  const motor = crearMotorReglas(politica, {
    reloj,
    tipoCambio: new AdaptadorTipoCambioMemoria({ "USD->USD": 1 })
  });

  const resultados: ResultadoGasto[] = [];
  for (const registro of registrosFx) {
    const gastoUsd = {
      ...registro.gasto,
      monto: registro.monto_usd,
      moneda: "USD"
    };

    const resultadoMotor = await motor.evaluar(gastoUsd, registro.empleado);
    const alertas = [
      ...resultadoMotor.alertas,
      ...registro.alertas,
      ...registro.alertasFx
    ];

    if (negativos.has(registro.gasto.id)) {
      alertas.push({
        codigo: CodigoAlertaEnum.MONTO_NEGATIVO,
        mensaje: "Monto negativo detectado."
      });
    }

    for (const [, ids] of duplicados.entries()) {
      if (ids.includes(registro.gasto.id)) {
        alertas.push({
          codigo: CodigoAlertaEnum.DUPLICADO_EXACTO,
          mensaje: "Duplicado exacto detectado."
        });
        break;
      }
    }

    let status = resultadoMotor.status;
    const alertasCriticas = new Set([
      CodigoAlertaEnum.MONTO_NEGATIVO,
      CodigoAlertaEnum.DUPLICADO_EXACTO,
      CodigoAlertaEnum.FX_NO_DISPONIBLE,
      CodigoAlertaEnum.CSV_INVALIDO
    ]);
    // Escalado minimo: si hay anomalias/FX/CSV, al menos PENDIENTE.
    if (
      status !== EstadoEvaluacionEnum.RECHAZADO &&
      alertas.some((alerta) => alertasCriticas.has(alerta.codigo))
    ) {
      status = EstadoEvaluacionEnum.PENDIENTE;
    }

    resultados.push({
      gasto_id: registro.gasto.id,
      status,
      alertas,
      fecha: registro.gasto.fecha,
      moneda: registro.gasto.moneda,
      monto: registro.gasto.monto,
      monto_usd: registro.monto_usd
    });
  }

  const anomalias: ReporteAnomalias = {
    negativos: {
      total: negativos.size,
      ejemplos: resultados.filter((r) => negativos.has(r.gasto_id)).slice(0, 3)
    },
    duplicados: {
      totalFilas: Array.from(duplicados.values()).reduce(
        (acc, ids) => acc + ids.length,
        0
      ),
      gruposEjemplo: Array.from(duplicados.entries())
        .slice(0, 3)
        .map(([key, ids]) => ({ key, ids }))
    }
  };

  await generarReporte({
    resultados,
    anomalias,
    fxStats,
    outputDir: path.resolve("output"),
    analisisPath: path.resolve("ANALISIS.md")
  });
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
