import type { RelojPort } from "../src/core/application/ports/reloj.port";
import { AdaptadorTipoCambioMemoria } from "../src/adapters/fx/tipo-cambio-memoria.adapter";
import { crearEmpleado } from "../src/core/domain/entities/empleado";
import { crearGasto } from "../src/core/domain/entities/gasto";
import { crearPolitica } from "../src/core/domain/entities/politica";
import { ReglaAntiguedad } from "../src/core/domain/rules/regla-antiguedad";
import { CodigoAlertaEnum, EstadoEvaluacionEnum } from "../src";
import type { ContextoRegla } from "../src/core/domain/rules/contexto-regla";

class RelojFijo implements RelojPort {
  constructor(private readonly fixed: Date) {}

  now(): Date {
    return this.fixed;
  }
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function formatDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = `${date.getUTCMonth() + 1}`.padStart(2, "0");
  const day = `${date.getUTCDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function buildContext(daysOld: number): ContextoRegla {
  const now = new Date(Date.UTC(2024, 1, 1));
  const expenseDate = new Date(now.getTime() - daysOld * MS_PER_DAY);
  const reloj = new RelojFijo(now);
  const tipoCambio = new AdaptadorTipoCambioMemoria({});
  const gasto = crearGasto({
    id: "exp-1",
    monto: 10,
    moneda: "USD",
    fecha: formatDate(expenseDate),
    categoria: "travel"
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

describe("ReglaAntiguedad", () => {
  it("aprueba a los 30 dias", async () => {
    const regla = new ReglaAntiguedad();
    const resultado = await regla.evaluar(buildContext(30));
    expect(resultado?.estado).toBe(EstadoEvaluacionEnum.APROBADO);
  });

  it("pendiente a los 31 dias", async () => {
    const regla = new ReglaAntiguedad();
    const resultado = await regla.evaluar(buildContext(31));
    expect(resultado?.estado).toBe(EstadoEvaluacionEnum.PENDIENTE);
    expect(resultado?.alertas[0].codigo).toBe(CodigoAlertaEnum.LIMITE_ANTIGUEDAD);
  });

  it("pendiente a los 60 dias", async () => {
    const regla = new ReglaAntiguedad();
    const resultado = await regla.evaluar(buildContext(60));
    expect(resultado?.estado).toBe(EstadoEvaluacionEnum.PENDIENTE);
    expect(resultado?.alertas[0].codigo).toBe(CodigoAlertaEnum.LIMITE_ANTIGUEDAD);
  });

  it("rechaza a los 61 dias", async () => {
    const regla = new ReglaAntiguedad();
    const resultado = await regla.evaluar(buildContext(61));
    expect(resultado?.estado).toBe(EstadoEvaluacionEnum.RECHAZADO);
    expect(resultado?.alertas[0].codigo).toBe(CodigoAlertaEnum.LIMITE_ANTIGUEDAD);
  });

  it("usa dias de calendario sin importar la hora", async () => {
    const fixedNow = new Date(Date.UTC(2024, 1, 1, 23, 30, 0));
    const reloj = new RelojFijo(fixedNow);
    const tipoCambio = new AdaptadorTipoCambioMemoria({});
    const gasto = crearGasto({
      id: "exp-1",
      monto: 10,
      moneda: "USD",
      fecha: "2024-01-02",
      categoria: "travel"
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
    const ctx: ContextoRegla = {
      gasto,
      empleado,
      politica,
      reloj,
      tipoCambio
    };
    const regla = new ReglaAntiguedad();

    const resultado = await regla.evaluar(ctx);

    expect(resultado?.estado).toBe(EstadoEvaluacionEnum.APROBADO);
  });
});
