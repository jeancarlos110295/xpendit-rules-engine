import { AdaptadorRelojSistema } from "../src";

describe("AdaptadorRelojSistema", () => {
  it("retorna una instancia de Date", () => {
    const reloj = new AdaptadorRelojSistema();
    const ahora = reloj.now();

    expect(ahora).toBeInstanceOf(Date);
  });
});
