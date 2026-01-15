import type { Regla } from "./regla";
import type { ContextoRegla } from "./contexto-regla";
import type { EvaluacionRegla } from "./evaluacion-regla";
import { CodigoAlertaEnum, EstadoEvaluacionEnum } from "../../public-types";

export class ReglaLimitesCategoria implements Regla {
  async evaluar(ctx: ContextoRegla): Promise<EvaluacionRegla | null> {
    const limites = ctx.politica.limites_por_categoria[ctx.gasto.categoria];
    if (!limites) {
      return null;
    }

    const montoEnBase = await ctx.tipoCambio.convertir(
      ctx.gasto.dinero.monto,
      ctx.gasto.dinero.moneda,
      ctx.politica.moneda_base,
      ctx.gasto.fecha
    );
    const { aprobado_hasta, pendiente_hasta } = limites;

    if (montoEnBase <= aprobado_hasta) {
      return { estado: EstadoEvaluacionEnum.APROBADO, alertas: [] };
    }

    if (montoEnBase <= pendiente_hasta) {
      return {
        estado: EstadoEvaluacionEnum.PENDIENTE,
        alertas: [
          {
            codigo: CodigoAlertaEnum.REVISION_REQUERIDA_POR_CATEGORIA,
            mensaje: "El gasto requiere revision manual"
          }
        ]
      };
    }

    return {
      estado: EstadoEvaluacionEnum.RECHAZADO,
      alertas: [
        {
          codigo: CodigoAlertaEnum.LIMITE_CATEGORIA_EXCEDIDO,
          mensaje: "El gasto excede el limite permitido"
        }
      ]
    };
  }
}
