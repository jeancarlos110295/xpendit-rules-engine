import type { Regla } from "./regla";
import type { ContextoRegla } from "./contexto-regla";
import type { EvaluacionRegla } from "./evaluacion-regla";
import { CodigoAlertaEnum, EstadoEvaluacionEnum } from "../../public-types";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export class ReglaAntiguedad implements Regla {
  async evaluar(ctx: ContextoRegla): Promise<EvaluacionRegla | null> {
    const now = ctx.reloj.now();
    const normalizedNow = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    );
    const expenseDate = ctx.gasto.fecha;
    const normalizedExpenseDate = new Date(
      Date.UTC(
        expenseDate.getUTCFullYear(),
        expenseDate.getUTCMonth(),
        expenseDate.getUTCDate()
      )
    );
    const diffMs = normalizedNow.getTime() - normalizedExpenseDate.getTime();
    const daysOld = Math.floor(diffMs / MS_PER_DAY);
    const { pendiente_dias, rechazado_dias } = ctx.politica.limite_antiguedad;

    if (daysOld <= pendiente_dias) {
      return { estado: EstadoEvaluacionEnum.APROBADO, alertas: [] };
    }

    if (daysOld <= rechazado_dias) {
      return {
        estado: EstadoEvaluacionEnum.PENDIENTE,
        alertas: [
          {
            codigo: CodigoAlertaEnum.LIMITE_ANTIGUEDAD,
            mensaje: "Gasto excede los 30 dias. Requiere revision."
          }
        ]
      };
    }

    return {
      estado: EstadoEvaluacionEnum.RECHAZADO,
      alertas: [
        {
          codigo: CodigoAlertaEnum.LIMITE_ANTIGUEDAD,
          mensaje:
            "Gasto excede los 30 dias. Requiere revision."
        }
      ]
    };
  }
}
