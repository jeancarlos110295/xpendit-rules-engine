import fs from "fs";
import path from "path";
import { stringify } from "csv-stringify";
import { EstadoEvaluacionEnum, type ResultadoEvaluacion } from "../core/public-types";

export type ResultadoGasto = ResultadoEvaluacion & {
  fecha: string;
  moneda: string;
  monto: number;
  monto_usd: number;
};

export type ReporteAnomalias = {
  negativos: { total: number; ejemplos: ResultadoGasto[] };
  duplicados: { totalFilas: number; gruposEjemplo: { key: string; ids: string[] }[] };
};

export type FxStats = {
  fxUniqueDatesCount: number;
  fxRequestsCount: number;
};

// Crea directorios si no existen.
function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// Genera ANALISIS.md y salidas JSON/CSV.
export async function generarReporte(params: {
  resultados: ResultadoGasto[];
  anomalias: ReporteAnomalias;
  fxStats: FxStats;
  outputDir: string;
  analisisPath: string;
}) {
  const { resultados, anomalias, fxStats, outputDir, analisisPath } = params;

  const conteos = {
    APROBADO: resultados.filter((r) => r.status === EstadoEvaluacionEnum.APROBADO).length,
    PENDIENTE: resultados.filter((r) => r.status === EstadoEvaluacionEnum.PENDIENTE).length,
    RECHAZADO: resultados.filter((r) => r.status === EstadoEvaluacionEnum.RECHAZADO).length
  };

  const analisis = [
    "# ANALISIS",
    "",
    "## Resumen por estado",
    `- APROBADO: ${conteos.APROBADO}`,
    `- PENDIENTE: ${conteos.PENDIENTE}`,
    `- RECHAZADO: ${conteos.RECHAZADO}`,
    "",
    "## Anomalias",
    `- Montos negativos: ${anomalias.negativos.total}`,
    ...anomalias.negativos.ejemplos.map(
      (r) =>
        `  - ${r.gasto_id} | ${r.fecha} | ${r.moneda} | ${r.monto}`
    ),
    `- Duplicados exactos (filas): ${anomalias.duplicados.totalFilas}`,
    ...anomalias.duplicados.gruposEjemplo.map(
      (g) => `  - ${g.key} => ${g.ids.join(", ")}`
    ),
    "",
    "## Bonus (cache FX)",
    "Agrupamos por fecha y cacheamos tasas: 1 request por fecha unica.",
    `- fxUniqueDatesCount: ${fxStats.fxUniqueDatesCount}`,
    `- fxRequestsCount: ${fxStats.fxRequestsCount}`,
    ""
  ].join("\n");

  fs.writeFileSync(analisisPath, `${analisis}\n`, "utf-8");

  ensureDir(outputDir);

  const jsonPath = path.join(outputDir, "resultados.json");
  fs.writeFileSync(jsonPath, JSON.stringify(resultados, null, 2), "utf-8");

  const csvPath = path.join(outputDir, "resultados.csv");
  await new Promise<void>((resolve, reject) => {
    stringify(
      resultados.map((r) => ({
        gasto_id: r.gasto_id,
        status: r.status,
        fecha: r.fecha,
        moneda: r.moneda,
        monto: r.monto,
        monto_usd: r.monto_usd,
        alertas: r.alertas.map((a) => a.codigo).join("|")
      })),
      {
        header: true,
        columns: [
          "gasto_id",
          "status",
          "fecha",
          "moneda",
          "monto",
          "monto_usd",
          "alertas"
        ]
      },
      (err, output) => {
        if (err) {
          reject(err);
          return;
        }
        fs.writeFileSync(csvPath, output, "utf-8");
        resolve();
      }
    );
  });
}
