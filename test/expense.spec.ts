import { crearGasto } from "../src/core/domain/entities/gasto";

describe("crearGasto", () => {
  it("parsea una fecha valida", () => {
    const gasto = crearGasto({
      id: "exp-1",
      monto: 25,
      moneda: "USD",
      fecha: "2024-01-15",
      categoria: "food"
    });

    expect(gasto.fecha).toBeInstanceOf(Date);
    expect(gasto.fecha.toISOString().startsWith("2024-01-15")).toBe(true);
  });

  it("rechaza una fecha invalida", () => {
    expect(() =>
      crearGasto({
        id: "exp-2",
        monto: 25,
        moneda: "USD",
        fecha: "2024-02-31",
        categoria: "food"
      })
    ).toThrow();
  });
});
