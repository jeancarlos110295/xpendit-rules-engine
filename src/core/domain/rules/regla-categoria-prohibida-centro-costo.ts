import type { Regla } from "./regla";
import type { ContextoRegla } from "./contexto-regla";
import type { EvaluacionRegla } from "./evaluacion-regla";
import { CodigoAlertaEnum, EstadoEvaluacionEnum } from "../../public-types";

export class ReglaCategoriaProhibidaCentroCosto implements Regla {
  async evaluar(ctx: ContextoRegla): Promise<EvaluacionRegla | null> {
    const estaProhibido = ctx.politica.reglas_centro_costo.some(
      (regla) =>
        regla.cost_center === ctx.empleado.cost_center &&
        regla.categoria_prohibida === ctx.gasto.categoria
    );

    if (!estaProhibido) {
      return null;
    }

    return {
      estado: EstadoEvaluacionEnum.RECHAZADO,
      alertas: [
        {
          codigo: CodigoAlertaEnum.POLITICA_CENTRO_COSTO,
          mensaje: `El C.C. '${ctx.empleado.cost_center}' no puede reportar '${ctx.gasto.categoria}'.`
        }
      ]
    };
  }
}
