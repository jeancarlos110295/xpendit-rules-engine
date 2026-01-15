import type { Regla } from "./regla";
import type { ContextoRegla } from "./contexto-regla";
import type { EvaluacionRegla } from "./evaluacion-regla";

export class ReglaCategoriaProhibidaCentroCosto implements Regla {
  evaluar(ctx: ContextoRegla): EvaluacionRegla | null {
    const estaProhibido = ctx.politica.reglas_centro_costo.some(
      (regla) =>
        regla.cost_center === ctx.empleado.cost_center &&
        regla.categoria_prohibida === ctx.gasto.categoria
    );

    if (!estaProhibido) {
      return null;
    }

    return {
      estado: "RECHAZADO",
      alertas: [
        {
          codigo: "CATEGORIA_PROHIBIDA_POR_CENTRO_COSTO",
          mensaje: "La categoria no esta permitida para este centro de costos"
        }
      ]
    };
  }
}
