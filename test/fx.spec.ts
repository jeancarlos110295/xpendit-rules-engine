import { AdaptadorTipoCambioMemoria } from "../src";

describe("AdaptadorTipoCambioMemoria", () => {
  it("convierte usando la tasa configurada", async () => {
    const tipoCambio = new AdaptadorTipoCambioMemoria({ "USD->EUR": 0.9 });
    const result = await tipoCambio.convertir(
      100,
      "USD",
      "EUR",
      new Date("2024-01-01")
    );

    expect(result).toBe(90);
  });

  it("retorna el mismo monto cuando las monedas coinciden", async () => {
    const tipoCambio = new AdaptadorTipoCambioMemoria({});
    const result = await tipoCambio.convertir(100, "USD", "USD", new Date("2024-01-01"));

    expect(result).toBe(100);
  });
});
