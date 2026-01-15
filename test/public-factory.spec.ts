import type { RelojPort } from "../src";
import { AdaptadorTipoCambioMemoria, CodigoAlertaEnum, EstadoEvaluacionEnum, crearMotorReglas } from "../src";

class RelojFijo implements RelojPort {
  constructor(private readonly fixed: Date) {}

  now(): Date {
    return this.fixed;
  }
}

describe("crearMotorReglas", () => {
  it("evalua un gasto usando dependencias provistas", async () => {
    const reloj = new RelojFijo(new Date(Date.UTC(2024, 1, 1)));
    const tipoCambio = new AdaptadorTipoCambioMemoria({ "USD->USD": 1 });
    const politica = {
      moneda_base: "USD",
      limite_antiguedad: { pendiente_dias: 30, rechazado_dias: 60 },
      limites_por_categoria: {
        food: { aprobado_hasta: 100, pendiente_hasta: 150 }
      },
      reglas_centro_costo: []
    };

    const motor = crearMotorReglas(politica, { reloj, tipoCambio });
    const result = await motor.evaluar(
      {
        id: "exp-1",
        monto: 120,
        moneda: "USD",
        fecha: "2024-01-20",
        categoria: "food"
      },
      {
        id: "emp-1",
        nombre: "Jean",
        apellido: "Carlos",
        cost_center: "core_engineering"
      }
    );

    expect(result.status).toBe(EstadoEvaluacionEnum.PENDIENTE);
    expect(result.alertas[0].codigo).toBe(CodigoAlertaEnum.REVISION_REQUERIDA_POR_CATEGORIA);
  });
});
