export type Dinero = {
  monto: number;
  moneda: string;
};

export function crearDinero(monto: number, moneda: string): Dinero {
  if (!Number.isFinite(monto)) {
    throw new Error("El monto debe ser un numero finito.");
  }

  if (!moneda || moneda.trim().length === 0) {
    throw new Error("La moneda es obligatoria.");
  }

  return { monto, moneda };
}
