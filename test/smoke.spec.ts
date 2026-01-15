import { AdaptadorTipoCambioMemoria, CodigoAlertaEnum, EstadoEvaluacionEnum, crearMotorReglas, version } from "../src";

describe("prueba de humo", () => {
  it("evalua usando la API publica", async () => {
    class RelojFijo {
      constructor(private d: Date) {}
      now() {
        return this.d;
      }
    }

    const politica = {
      moneda_base: "USD",
      limite_antiguedad: { pendiente_dias: 30, rechazado_dias: 60 },
      limites_por_categoria: {
        food: { aprobado_hasta: 100, pendiente_hasta: 150 }
      },
      reglas_centro_costo: [
        { cost_center: "core_engineering", categoria_prohibida: "food" }
      ]
    };

    const motor = crearMotorReglas(politica, {
      reloj: new RelojFijo(new Date("2026-01-14T12:00:00.000Z")),
      tipoCambio: new AdaptadorTipoCambioMemoria({})
    });

    const result = await motor.evaluar(
      {
        id: "exp-1",
        monto: 120,
        moneda: "USD",
        fecha: "2026-01-10",
        categoria: "food"
      },
      {
        id: "emp-1",
        nombre: "Jean",
        apellido: "Carlos",
        cost_center: "sales_team"
      }
    );

    expect(result.gasto_id).toBe("exp-1");
    expect(result.status).toBe(EstadoEvaluacionEnum.PENDIENTE);
    expect(
      result.alertas.some(
        (alerta) => alerta.codigo === CodigoAlertaEnum.REVISION_REQUERIDA_POR_CATEGORIA
      )
    ).toBe(true);
    expect(version).toBe("0.0.1");
  });
});
