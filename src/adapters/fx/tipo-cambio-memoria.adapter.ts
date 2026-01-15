import type { TipoCambioPort } from "../../core/application/ports/tipo-cambio.port";

export class AdaptadorTipoCambioMemoria implements TipoCambioPort {
  private readonly tasas: Record<string, number>;

  constructor(tasas: Record<string, number>) {
    this.tasas = tasas;
  }

  async convertir(
    monto: number,
    desde: string,
    hacia: string,
    fecha: Date
  ): Promise<number> {
    if (desde === hacia) {
      return monto;
    }

    const clave = `${desde}->${hacia}`;
    const tasa = this.tasas[clave];

    if (tasa === undefined) {
      throw new Error(
        `No se encontro tasa FX para ${clave} en ${fecha.toISOString()}`
      );
    }

    return monto * tasa;
  }
}
