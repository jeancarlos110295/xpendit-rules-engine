import type { Alerta, EstadoEvaluacion } from "../../public-types";

export type EvaluacionRegla = {
  estado: EstadoEvaluacion;
  alertas: Alerta[];
};
