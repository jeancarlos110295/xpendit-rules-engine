import type {
  EmpleadoInput,
  GastoInput,
  PoliticaInput
} from "../public-types";
import { empleadoSchema, gastoSchema, politicaSchema } from "./schemas.zod";

export function parsearGastoInput(data: unknown): GastoInput {
  return gastoSchema.parse(data);
}

export function parsearEmpleadoInput(data: unknown): EmpleadoInput {
  return empleadoSchema.parse(data);
}

export function parsearPoliticaInput(data: unknown): PoliticaInput {
  return politicaSchema.parse(data);
}
