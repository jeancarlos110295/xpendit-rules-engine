import type { Regla } from "./regla";
import type { ContextoRegla } from "./contexto-regla";
import type { EvaluacionRegla } from "./evaluacion-regla";

export class ReglaLimitesCategoria implements Regla {
  evaluar(ctx: ContextoRegla): EvaluacionRegla | null {
    const limites = ctx.politica.limites_por_categoria[ctx.gasto.categoria];
    if (!limites) {
      return null;
    }

    const montoEnBase = ctx.tipoCambio.convertir(
      ctx.gasto.dinero.monto,
      ctx.gasto.dinero.moneda,
      ctx.politica.moneda_base,
      ctx.gasto.fecha
    );
    const { aprobado_hasta, pendiente_hasta } = limites;

    if (montoEnBase <= aprobado_hasta) {
      return { estado: "APROBADO", alertas: [] };
    }

    if (montoEnBase <= pendiente_hasta) {
      return {
        estado: "PENDIENTE",
        alertas: [
          {
            codigo: "REVISION_REQUERIDA_POR_CATEGORIA",
            mensaje: "El gasto requiere revision manual"
          }
        ]
      };
    }

    return {
      estado: "RECHAZADO",
      alertas: [
        {
          codigo: "LIMITE_CATEGORIA_EXCEDIDO",
          mensaje: "El gasto excede el limite permitido"
        }
      ]
    };
  }
}
