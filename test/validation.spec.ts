import { parsearGastoInput, parsearPoliticaInput } from "../src";

describe("validacion", () => {
  it("rechaza fecha de gasto invalida", () => {
    expect(() =>
      parsearGastoInput({
        id: "exp-1",
        monto: 10,
        moneda: "USD",
        fecha: "2024-13-40",
        categoria: "food"
      })
    ).toThrow();
  });

  it("rechaza pendiente_dias mayor que rechazado_dias", () => {
    expect(() =>
      parsearPoliticaInput({
        moneda_base: "USD",
        limite_antiguedad: { pendiente_dias: 10, rechazado_dias: 5 },
        limites_por_categoria: {
          food: { aprobado_hasta: 100, pendiente_hasta: 150 }
        },
        reglas_centro_costo: []
      })
    ).toThrow();
  });
});
