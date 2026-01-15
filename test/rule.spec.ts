import type { RelojPort } from "../src/core/application/ports/reloj.port";
import type { TipoCambioPort } from "../src/core/application/ports/tipo-cambio.port";
import { crearEmpleado } from "../src/core/domain/entities/empleado";
import { crearGasto } from "../src/core/domain/entities/gasto";
import { crearPolitica } from "../src/core/domain/entities/politica";
import type { Regla } from "../src/core/domain/rules/regla";
import type { ContextoRegla } from "../src/core/domain/rules/contexto-regla";

describe("Tipado de reglas", () => {
  it("permite compilar una regla de prueba", async () => {
    const reloj: RelojPort = { now: () => new Date() };
    const tipoCambio: TipoCambioPort = {
      convertir: async (monto) => monto
    };
    const gasto = crearGasto({
      id: "exp-1",
      monto: 10,
      moneda: "USD",
      fecha: "2024-01-01",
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
        food: { aprobado_hasta: 50, pendiente_hasta: 100 }
      },
      reglas_centro_costo: []
    });
    const ctx: ContextoRegla = {
      gasto,
      empleado,
      politica,
      reloj,
      tipoCambio
    };

    const regla: Regla = {
      evaluar: async () => null
    };

    await expect(regla.evaluar(ctx)).resolves.toBeNull();
  });
});
