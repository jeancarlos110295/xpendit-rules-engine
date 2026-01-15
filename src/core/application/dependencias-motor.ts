import type { RelojPort } from "./ports/reloj.port";
import type { TipoCambioPort } from "./ports/tipo-cambio.port";

export type DependenciasMotor = {
  reloj: RelojPort;
  tipoCambio: TipoCambioPort;
};
