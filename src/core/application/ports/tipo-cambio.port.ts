export interface TipoCambioPort {
  convertir(
    monto: number,
    desde: string,
    hacia: string,
    fecha: Date
  ): Promise<number>;
}
