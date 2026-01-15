import type { RelojPort } from "../src/core/application/ports/reloj.port";
import { AdaptadorTipoCambioMemoria } from "../src/adapters/fx/tipo-cambio-memoria.adapter";
import { crearEmpleado } from "../src/core/domain/entities/empleado";
import { crearGasto } from "../src/core/domain/entities/gasto";
import { crearPolitica } from "../src/core/domain/entities/politica";
import { ReglaCategoriaProhibidaCentroCosto } from "../src/core/domain/rules/regla-categoria-prohibida-centro-costo";
import { CodigoAlertaEnum, EstadoEvaluacionEnum } from "../src";
import type { ContextoRegla } from "../src/core/domain/rules/contexto-regla";

class RelojFijo implements RelojPort {
  constructor(private readonly fixed: Date) {}

  now(): Date {
    return this.fixed;
  }
}

describe("ReglaCategoriaProhibidaCentroCosto", () => {
  it("rechaza cuando la categoria esta prohibida para el cost center", async () => {
    const reloj = new RelojFijo(new Date(Date.UTC(2024, 1, 1)));
    const tipoCambio = new AdaptadorTipoCambioMemoria({});
    const gasto = crearGasto({
      id: "exp-1",
      monto: 10,
      moneda: "USD",
      fecha: "2024-02-01",
      categoria: "food"
    });
    const empleado = crearEmpleado({
      id: "emp-1",
      nombre: "Jean",
      apellido: "Carlos",
      cost_center: "core_engineering"
    });
    const politica = crearPolitica({
      moneda_base: "USD",
      limite_antiguedad: { pendiente_dias: 30, rechazado_dias: 60 },
      limites_por_categoria: {
        food: { aprobado_hasta: 100, pendiente_hasta: 150 }
      },
      reglas_centro_costo: [
        { cost_center: "core_engineering", categoria_prohibida: "food" }
      ]
    });
    const ctx: ContextoRegla = {
      gasto,
      empleado,
      politica,
      reloj,
      tipoCambio
    };

    const regla = new ReglaCategoriaProhibidaCentroCosto();
    const resultado = await regla.evaluar(ctx);

    expect(resultado?.estado).toBe(EstadoEvaluacionEnum.RECHAZADO);
    expect(resultado?.alertas[0].codigo).toBe(CodigoAlertaEnum.POLITICA_CENTRO_COSTO);
  });
});
