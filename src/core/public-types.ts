export type Moneda = string;
export type Categoria = string;
export type CentroCosto = string;

export interface GastoInput {
  id: string;
  monto: number;
  moneda: Moneda;
  fecha: string;
  categoria: Categoria;
}

export interface EmpleadoInput {
  id: string;
  nombre: string;
  apellido: string;
  cost_center: CentroCosto;
}

export interface PoliticaInput {
  moneda_base: Moneda;
  limite_antiguedad: { pendiente_dias: number; rechazado_dias: number };
  limites_por_categoria: Record<
    string,
    { aprobado_hasta: number; pendiente_hasta: number }
  >;
  reglas_centro_costo: {
    cost_center: CentroCosto;
    categoria_prohibida: Categoria;
  }[];
}

export type EstadoEvaluacion = "APROBADO" | "PENDIENTE" | "RECHAZADO";

export interface Alerta {
  codigo: string;
  mensaje: string;
}

export interface ResultadoEvaluacion {
  gastoId: string;
  estado: EstadoEvaluacion;
  alertas: Alerta[];
}
