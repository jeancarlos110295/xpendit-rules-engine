import { crearDinero } from "../src/core/domain/value-objects/dinero";

describe("crearDinero", () => {
  it("rechaza montos NaN e Infinity", () => {
    expect(() => crearDinero(Number.NaN, "USD")).toThrow();
    expect(() => crearDinero(Number.POSITIVE_INFINITY, "USD")).toThrow();
    expect(() => crearDinero(Number.NEGATIVE_INFINITY, "USD")).toThrow();
  });
});
