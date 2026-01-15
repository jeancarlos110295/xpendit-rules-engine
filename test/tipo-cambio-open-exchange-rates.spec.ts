import { AdaptadorTipoCambioOpenExchangeRates } from "../src";
import { crearAxios } from "../src/adapters/http/axios-client";

jest.mock("../src/adapters/http/axios-client", () => ({
  crearAxios: jest.fn()
}));

describe("AdaptadorTipoCambioOpenExchangeRates", () => {
  const crearAxiosMock = crearAxios as jest.MockedFunction<typeof crearAxios>;

  beforeEach(() => {
    crearAxiosMock.mockReset();
  });

  it("retorna el mismo monto si la moneda es igual", async () => {
    const getMock = jest.fn();
    crearAxiosMock.mockReturnValue({ get: getMock } as any);

    const adapter = new AdaptadorTipoCambioOpenExchangeRates({
      appId: "test",
      baseUrl: "http://test",
      timeoutMs: 1000
    });

    const result = await adapter.convertir(100, "USD", "USD", new Date("2024-01-01"));

    expect(result).toBe(100);
    expect(getMock).not.toHaveBeenCalled();
  });

  it("convierte con tasa cruzada usando base USD", async () => {
    const getMock = jest.fn().mockResolvedValue({
      data: { base: "USD", rates: { EUR: 0.9, CLP: 900 } }
    });
    crearAxiosMock.mockReturnValue({ get: getMock } as any);

    const adapter = new AdaptadorTipoCambioOpenExchangeRates({
      appId: "test",
      baseUrl: "http://test",
      timeoutMs: 1000
    });

    const result = await adapter.convertir(100, "EUR", "CLP", new Date("2024-01-01"));

    expect(result).toBe(100000);
    expect(getMock).toHaveBeenCalledTimes(1);
  });

  it("maneja error 401 con mensaje claro", async () => {
    const getMock = jest.fn().mockRejectedValue({
      response: { status: 401, data: { message: "invalid_app_id" } }
    });
    crearAxiosMock.mockReturnValue({ get: getMock } as any);

    const adapter = new AdaptadorTipoCambioOpenExchangeRates({
      appId: "test",
      baseUrl: "http://test",
      timeoutMs: 1000
    });

    await expect(
      adapter.convertir(10, "EUR", "CLP", new Date("2024-01-01"))
    ).rejects.toThrow("OpenExchangeRates error 401");
  });

  it("maneja error 429 con mensaje claro", async () => {
    const getMock = jest.fn().mockRejectedValue({
      response: { status: 429, data: { message: "rate limit" } }
    });
    crearAxiosMock.mockReturnValue({ get: getMock } as any);

    const adapter = new AdaptadorTipoCambioOpenExchangeRates({
      appId: "test",
      baseUrl: "http://test",
      timeoutMs: 1000
    });

    await expect(
      adapter.convertir(10, "EUR", "CLP", new Date("2024-01-01"))
    ).rejects.toThrow("OpenExchangeRates error 429");
  });

  it("usa cache por fecha", async () => {
    const getMock = jest.fn().mockResolvedValue({
      data: { base: "USD", rates: { EUR: 0.9, CLP: 900 } }
    });
    crearAxiosMock.mockReturnValue({ get: getMock } as any);

    const adapter = new AdaptadorTipoCambioOpenExchangeRates({
      appId: "test",
      baseUrl: "http://test",
      timeoutMs: 1000
    });

    await adapter.convertir(100, "EUR", "CLP", new Date("2024-01-01"));
    await adapter.convertir(200, "EUR", "CLP", new Date("2024-01-01"));

    expect(getMock).toHaveBeenCalledTimes(1);
  });
});
