import type { RegistroGastoCsv } from "./parse-gastos-csv";

// Devuelve IDs con monto negativo.
export function detectarMontosNegativos(registros: RegistroGastoCsv[]): Set<string> {
  const negativos = new Set<string>();
  for (const registro of registros) {
    if (registro.gasto.monto < 0) {
      negativos.add(registro.gasto.id);
    }
  }
  return negativos;
}

// Agrupa duplicados exactos por fecha|moneda|monto.
export function detectarDuplicadosExactos(
  registros: RegistroGastoCsv[]
): Map<string, string[]> {
  const map = new Map<string, string[]>();
  for (const registro of registros) {
    const key = `${registro.gasto.fecha}|${registro.gasto.moneda}|${registro.gasto.monto}`;
    const current = map.get(key) ?? [];
    current.push(registro.gasto.id);
    map.set(key, current);
  }

  const duplicados = new Map<string, string[]>();
  for (const [key, ids] of map.entries()) {
    if (ids.length > 1) {
      duplicados.set(key, ids);
    }
  }

  return duplicados;
}
