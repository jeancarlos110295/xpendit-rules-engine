import { EstadoEvaluacionEnum, type ResultadoEvaluacion } from "../../public-types";
import type { Regla } from "../rules/regla";
import type { ContextoRegla } from "../rules/contexto-regla";
import type { EvaluacionRegla } from "../rules/evaluacion-regla";

export class MotorReglas {
  constructor(private readonly reglas: Regla[]) {}

  evaluar(ctx: ContextoRegla): ResultadoEvaluacion {
    const evaluaciones = this.reglas
      .map((regla) => regla.evaluar(ctx))
      .filter(
        (evaluacion): evaluacion is EvaluacionRegla => evaluacion !== null
      );

    const tieneRechazado = evaluaciones.some(
      (evaluacion) => evaluacion.estado === EstadoEvaluacionEnum.RECHAZADO
    );
    const tienePendiente = evaluaciones.some(
      (evaluacion) => evaluacion.estado === EstadoEvaluacionEnum.PENDIENTE
    );
    const tieneAprobado = evaluaciones.some(
      (evaluacion) => evaluacion.estado === EstadoEvaluacionEnum.APROBADO
    );

    const estado = tieneRechazado
      ? EstadoEvaluacionEnum.RECHAZADO
      : tienePendiente
      ? EstadoEvaluacionEnum.PENDIENTE
      : tieneAprobado
      ? EstadoEvaluacionEnum.APROBADO
      : EstadoEvaluacionEnum.PENDIENTE;

    const alertas = evaluaciones.flatMap((evaluacion) => evaluacion.alertas);

    return {
      gasto_id: ctx.gasto.id,
      status: estado,
      alertas
    };
  }
}
