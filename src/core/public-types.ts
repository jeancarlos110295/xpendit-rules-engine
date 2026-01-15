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

export enum EstadoEvaluacionEnum {
  APROBADO = "APROBADO",
  PENDIENTE = "PENDIENTE",
  RECHAZADO = "RECHAZADO"
}

export type EstadoEvaluacion = EstadoEvaluacionEnum;

export enum CodigoAlertaEnum {
  LIMITE_ANTIGUEDAD = "LIMITE_ANTIGUEDAD",
  REVISION_REQUERIDA_POR_CATEGORIA = "REVISION_REQUERIDA_POR_CATEGORIA",
  LIMITE_CATEGORIA_EXCEDIDO = "LIMITE_CATEGORIA_EXCEDIDO",
  POLITICA_CENTRO_COSTO = "POLITICA_CENTRO_COSTO",
  MONTO_NEGATIVO = "MONTO_NEGATIVO",
  DUPLICADO_EXACTO = "DUPLICADO_EXACTO",
  FX_NO_DISPONIBLE = "FX_NO_DISPONIBLE",
  CSV_INVALIDO = "CSV_INVALIDO"
}

export interface Alerta {
  codigo: CodigoAlertaEnum;
  mensaje: string;
}

export interface ResultadoEvaluacion {
  gasto_id: string;
  status: EstadoEvaluacion;
  alertas: Alerta[];
}
