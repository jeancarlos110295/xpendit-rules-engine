import type { RelojPort } from "../../application/ports/reloj.port";
import type { TipoCambioPort } from "../../application/ports/tipo-cambio.port";
import type { Empleado } from "../entities/empleado";
import type { Gasto } from "../entities/gasto";
import type { Politica } from "../entities/politica";

export type ContextoRegla = {
  gasto: Gasto;
  empleado: Empleado;
  politica: Politica;
  reloj: RelojPort;
  tipoCambio: TipoCambioPort;
};
