import type { PoliticaInput } from "../../public-types";

export type Politica = PoliticaInput;

export function crearPolitica(input: PoliticaInput): Politica {
  if (!input.moneda_base || input.moneda_base.trim().length === 0) {
    throw new Error("La moneda base de la politica es obligatoria.");
  }

  if (
    !Number.isFinite(input.limite_antiguedad.pendiente_dias) ||
    !Number.isFinite(input.limite_antiguedad.rechazado_dias)
  ) {
    throw new Error(
      "Los limites de antiguedad de la politica deben ser numeros finitos."
    );
  }

  if (!Array.isArray(input.reglas_centro_costo)) {
    throw new Error(
      "La lista reglas_centro_costo de la politica debe ser un arreglo."
    );
  }

  for (const regla of input.reglas_centro_costo) {
    if (!regla.cost_center || regla.cost_center.trim().length === 0) {
      throw new Error(
        "El cost_center de la regla de centro de costo es obligatorio."
      );
    }
    if (!regla.categoria_prohibida || regla.categoria_prohibida.trim().length === 0) {
      throw new Error(
        "La categoria_prohibida de la regla de centro de costo es obligatoria."
      );
    }
  }

  for (const [categoria, limites] of Object.entries(
    input.limites_por_categoria
  )) {
    if (!categoria || categoria.trim().length === 0) {
      throw new Error("Las categorias de limites deben ser validas.");
    }
    if (
      !Number.isFinite(limites.aprobado_hasta) ||
      !Number.isFinite(limites.pendiente_hasta)
    ) {
      throw new Error(
        "Los limites por categoria deben ser numeros finitos."
      );
    }
    if (limites.aprobado_hasta > limites.pendiente_hasta) {
      throw new Error(
        "aprobado_hasta debe ser <= pendiente_hasta en limites por categoria."
      );
    }
  }

  return input;
}
