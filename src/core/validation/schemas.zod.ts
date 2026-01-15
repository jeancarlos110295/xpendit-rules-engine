import { z } from "zod";

const nonEmptyString = z.string().min(1);

function isValidDateString(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export const gastoSchema = z.object({
  id: nonEmptyString,
  monto: z.number().finite(),
  moneda: nonEmptyString,
  fecha: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine(isValidDateString, { message: "Fecha invalida" }),
  categoria: nonEmptyString
});

export const empleadoSchema = z.object({
  id: nonEmptyString,
  nombre: nonEmptyString,
  apellido: nonEmptyString,
  cost_center: nonEmptyString
});

const limiteSchema = z
  .object({
    aprobado_hasta: z.number().finite(),
    pendiente_hasta: z.number().finite()
  })
  .refine((data) => data.aprobado_hasta <= data.pendiente_hasta, {
    message: "aprobado_hasta debe ser <= pendiente_hasta"
  });

const limiteAntiguedadSchema = z
  .object({
    pendiente_dias: z.number().finite(),
    rechazado_dias: z.number().finite()
  })
  .refine((data) => data.pendiente_dias <= data.rechazado_dias, {
    message: "pendiente_dias debe ser <= rechazado_dias"
  });

export const politicaSchema = z.object({
  moneda_base: nonEmptyString,
  limite_antiguedad: limiteAntiguedadSchema,
  limites_por_categoria: z.record(z.string(), limiteSchema),
  reglas_centro_costo: z.array(
    z.object({
      cost_center: nonEmptyString,
      categoria_prohibida: nonEmptyString
    })
  )
});
