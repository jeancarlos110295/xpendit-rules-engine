import type { RelojPort } from "../src/core/application/ports/reloj.port";
import { AdaptadorTipoCambioMemoria } from "../src/adapters/fx/tipo-cambio-memoria.adapter";
import { crearEmpleado } from "../src/core/domain/entities/empleado";
import { crearGasto } from "../src/core/domain/entities/gasto";
import { crearPolitica } from "../src/core/domain/entities/politica";
import { MotorReglas } from "../src/core/domain/engine/motor-reglas";
import { ReglaCategoriaProhibidaCentroCosto } from "../src/core/domain/rules/regla-categoria-prohibida-centro-costo";
import { ReglaAntiguedad } from "../src/core/domain/rules/regla-antiguedad";
import { ReglaLimitesCategoria } from "../src/core/domain/rules/regla-limites-categoria";
import type { ContextoRegla } from "../src/core/domain/rules/contexto-regla";
import { CodigoAlertaEnum, EstadoEvaluacionEnum } from "../src";

class RelojFijo implements RelojPort {
  constructor(private readonly fixed: Date) {}

  now(): Date {
    return this.fixed;
  }
}

function buildContext(options: {
  daysOld: number;
  monto: number;
  categoria: string;
  reglasCentroCosto?: { cost_center: string; categoria_prohibida: string }[];
}): ContextoRegla {
  const now = new Date(Date.UTC(2024, 1, 1));
  const expenseDate = new Date(now.getTime() - options.daysOld * 24 * 60 * 60 * 1000);
  const reloj = new RelojFijo(now);
  const tipoCambio = new AdaptadorTipoCambioMemoria({ "USD->USD": 1 });
  const gasto = crearGasto({
    id: "exp-1",
    monto: options.monto,
    moneda: "USD",
    fecha: expenseDate.toISOString().slice(0, 10),
    categoria: options.categoria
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
    reglas_centro_costo: options.reglasCentroCosto ?? []
  });

  return {
    gasto,
    empleado,
    politica,
    reloj,
    tipoCambio
  };
}

describe("MotorReglas", () => {
  it("retorna RECHAZADO si alguna regla rechaza", async () => {
    const ctx = buildContext({ daysOld: 31, monto: 200, categoria: "food" });
    const motor = new MotorReglas([
      new ReglaAntiguedad(),
      new ReglaLimitesCategoria()
    ]);
    const resultado = await motor.evaluar(ctx);

    expect(resultado.status).toBe(EstadoEvaluacionEnum.RECHAZADO);
  });

  it("retorna APROBADO cuando ReglaAntiguedad aprueba y ninguna otra regla aplica", async () => {
    const ctx = buildContext({ daysOld: 10, monto: 10, categoria: "travel" });
    const motor = new MotorReglas([
      new ReglaAntiguedad(),
      new ReglaLimitesCategoria()
    ]);
    const resultado = await motor.evaluar(ctx);

    expect(resultado.status).toBe(EstadoEvaluacionEnum.APROBADO);
  });

  it("retorna PENDIENTE cuando no aplica ninguna regla", async () => {
    const ctx = buildContext({ daysOld: 10, monto: 10, categoria: "travel" });
    const motor = new MotorReglas([]);
    const resultado = await motor.evaluar(ctx);

    expect(resultado.status).toBe(EstadoEvaluacionEnum.PENDIENTE);
  });

  it("acumula alertas de todas las reglas", async () => {
    const ctx = buildContext({
      daysOld: 10,
      monto: 200,
      categoria: "food",
      reglasCentroCosto: [
        { cost_center: "core_engineering", categoria_prohibida: "food" }
      ]
    });
    const motor = new MotorReglas([
      new ReglaLimitesCategoria(),
      new ReglaCategoriaProhibidaCentroCosto()
    ]);
    const resultado = await motor.evaluar(ctx);

    const codigos = resultado.alertas.map((alerta) => alerta.codigo).sort();
    expect(codigos).toEqual([
      CodigoAlertaEnum.LIMITE_CATEGORIA_EXCEDIDO,
      CodigoAlertaEnum.POLITICA_CENTRO_COSTO
    ]);
  });
});
