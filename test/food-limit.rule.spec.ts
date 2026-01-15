import type { RelojPort } from "../src/core/application/ports/reloj.port";
import { AdaptadorTipoCambioMemoria } from "../src/adapters/fx/tipo-cambio-memoria.adapter";
import { crearEmpleado } from "../src/core/domain/entities/empleado";
import { crearGasto } from "../src/core/domain/entities/gasto";
import { crearPolitica } from "../src/core/domain/entities/politica";
import { ReglaLimitesCategoria } from "../src/core/domain/rules/regla-limites-categoria";
import { CodigoAlertaEnum, EstadoEvaluacionEnum } from "../src";
import type { ContextoRegla } from "../src/core/domain/rules/contexto-regla";

class RelojFijo implements RelojPort {
  constructor(private readonly fixed: Date) {}

  now(): Date {
    return this.fixed;
  }
}

const baseDate = new Date(Date.UTC(2024, 1, 1));

function buildContext(monto: number): ContextoRegla {
  const reloj = new RelojFijo(baseDate);
  const tipoCambio = new AdaptadorTipoCambioMemoria({ "USD->USD": 1 });
  const gasto = crearGasto({
    id: "exp-1",
    monto,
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
    reglas_centro_costo: []
  });

  return {
    gasto,
    empleado,
    politica,
    reloj,
    tipoCambio
  };
}

describe("ReglaLimitesCategoria", () => {
  it("aprueba en 100", async () => {
    const regla = new ReglaLimitesCategoria();
    const resultado = await regla.evaluar(buildContext(100));
    expect(resultado?.estado).toBe(EstadoEvaluacionEnum.APROBADO);
  });

  it("pendiente en 100.01", async () => {
    const regla = new ReglaLimitesCategoria();
    const resultado = await regla.evaluar(buildContext(100.01));
    expect(resultado?.estado).toBe(EstadoEvaluacionEnum.PENDIENTE);
    expect(resultado?.alertas[0].codigo).toBe(
      CodigoAlertaEnum.REVISION_REQUERIDA_POR_CATEGORIA
    );
  });

  it("pendiente en 150", async () => {
    const regla = new ReglaLimitesCategoria();
    const resultado = await regla.evaluar(buildContext(150));
    expect(resultado?.estado).toBe(EstadoEvaluacionEnum.PENDIENTE);
    expect(resultado?.alertas[0].codigo).toBe(
      CodigoAlertaEnum.REVISION_REQUERIDA_POR_CATEGORIA
    );
  });

  it("rechaza en 150.01", async () => {
    const regla = new ReglaLimitesCategoria();
    const resultado = await regla.evaluar(buildContext(150.01));
    expect(resultado?.estado).toBe(EstadoEvaluacionEnum.RECHAZADO);
    expect(resultado?.alertas[0].codigo).toBe(
      CodigoAlertaEnum.LIMITE_CATEGORIA_EXCEDIDO
    );
  });
});
