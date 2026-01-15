import type { ContextoRegla } from "./contexto-regla";
import type { EvaluacionRegla } from "./evaluacion-regla";

export interface Regla {
  evaluar(ctx: ContextoRegla): Promise<EvaluacionRegla | null>;
}
