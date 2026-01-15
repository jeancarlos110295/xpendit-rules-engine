import { z } from "zod";

const envSchema = z.object({
  OXR_APP_ID: z.string().min(1, "OXR_APP_ID es obligatorio."),
  OXR_BASE_URL: z.string().optional(),
  OXR_TIMEOUT_MS: z
    .string()
    .optional()
    .refine((value) => {
      if (!value) {
        return true;
      }
      const num = Number(value);
      return Number.isFinite(num) && num > 0;
    }, "OXR_TIMEOUT_MS debe ser un numero valido.")
});

export type EnvOXR = z.infer<typeof envSchema>;

export function validarEnvOXR(env: NodeJS.ProcessEnv): EnvOXR {
  return envSchema.parse(env);
}
