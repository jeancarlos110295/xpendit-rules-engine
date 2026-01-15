import type { GastoInput } from "../../public-types";
import { crearDinero, type Dinero } from "../value-objects/dinero";

export type Gasto = {
  id: string;
  dinero: Dinero;
  fecha: Date;
  categoria: string;
};

function parseDate(value: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    throw new Error("La fecha debe estar en formato YYYY-MM-DD.");
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new Error("La fecha es invalida.");
  }

  return date;
}

export function crearGasto(input: GastoInput): Gasto {
  if (!input.id || input.id.trim().length === 0) {
    throw new Error("El id del gasto es obligatorio.");
  }

  if (!input.categoria || input.categoria.trim().length === 0) {
    throw new Error("La categoria del gasto es obligatoria.");
  }

  const fecha = parseDate(input.fecha);
  const dinero = crearDinero(input.monto, input.moneda);

  return {
    id: input.id,
    dinero,
    fecha,
    categoria: input.categoria
  };
}
