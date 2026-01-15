import fs from "fs";
import { parse } from "csv-parse";
import { CodigoAlertaEnum, type Alerta, type EmpleadoInput, type GastoInput } from "../core/public-types";

export type RegistroGastoCsv = {
  gasto: GastoInput;
  empleado: EmpleadoInput;
  alertas: Alerta[];
  raw: Record<string, string>;
};

// Busca el primer valor no vacio en una lista de columnas candidatas.
function getValue(row: Record<string, string>, keys: string[]): string | undefined {
  for (const key of keys) {
    if (row[key] !== undefined && row[key] !== "") {
      return row[key];
    }
  }
  return undefined;
}

// Normaliza fechas a YYYY-MM-DD (corta hora si existe).
function normalizarFecha(value?: string): string | undefined {
  if (!value) {
    return undefined;
  }
  return value.trim().slice(0, 10);
}

// Convierte monto a number de forma segura.
function parseMonto(value?: string): number | undefined {
  if (!value) {
    return undefined;
  }
  const normalized = value.replace(",", ".").trim();
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) {
    return undefined;
  }
  return parsed;
}

// Lee el CSV en streaming y normaliza campos para el motor.
export async function parseGastosCsv(path: string): Promise<RegistroGastoCsv[]> {
  const registros: RegistroGastoCsv[] = [];
  let rowIndex = 0;

  const parser = fs
    .createReadStream(path)
    .pipe(
      parse({
        columns: true,
        trim: true,
        skip_empty_lines: true,
        bom: true
      })
    );

  for await (const row of parser) {
    rowIndex += 1;
    const raw = row as Record<string, string>;
    const alertas: Alerta[] = [];

    const id = getValue(raw, ["gasto_id", "id", "gasto"]);
    const monto = parseMonto(getValue(raw, ["monto", "amount"]));
    const moneda = getValue(raw, ["moneda", "currency"])?.toUpperCase();
    const fecha = normalizarFecha(getValue(raw, ["fecha", "date"]));
    const categoriaRaw = getValue(raw, ["categoria", "category"]);

    const empleadoId =
      getValue(raw, ["empleado_id", "employee_id", "emp_id"]) ?? `emp_${rowIndex}`;
    const nombre =
      getValue(raw, ["empleado_nombre", "nombre", "name"]) ?? "Desconocido";
    const apellido =
      getValue(raw, ["empleado_apellido", "apellido", "last_name", "lastName"]) ??
      "Desconocido";
    const costCenterRaw = getValue(raw, [
      "empleado_cost_center",
      "cost_center",
      "costCenter",
      "centro_costo"
    ]);
    const costCenter = costCenterRaw
      ? costCenterRaw.trim().toLowerCase()
      : "desconocido";

    const filaValida =
      id &&
      monto !== undefined &&
      moneda &&
      fecha &&
      categoriaRaw &&
      empleadoId &&
      nombre &&
      apellido &&
      costCenter;

    if (!filaValida) {
      alertas.push({
        codigo: CodigoAlertaEnum.CSV_INVALIDO,
        mensaje: "Fila CSV invalida o incompleta."
      });
    }

    registros.push({
      gasto: {
        id: id ?? `csv_${rowIndex}`,
        monto: monto ?? 0,
        moneda: moneda ?? "USD",
        fecha: fecha ?? "1970-01-01",
        categoria: categoriaRaw ? categoriaRaw.trim().toLowerCase() : "unknown"
      },
      empleado: {
        id: empleadoId,
        nombre,
        apellido,
        cost_center: costCenter
      },
      alertas,
      raw
    });
  }

  return registros;
}
