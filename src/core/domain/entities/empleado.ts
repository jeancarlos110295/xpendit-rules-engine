import type { EmpleadoInput } from "../../public-types";

export type Empleado = {
  id: string;
  nombre: string;
  apellido: string;
  cost_center: string;
};

export function crearEmpleado(input: EmpleadoInput): Empleado {
  if (!input.id || input.id.trim().length === 0) {
    throw new Error("El id del empleado es obligatorio.");
  }

  if (!input.nombre || input.nombre.trim().length === 0) {
    throw new Error("El nombre del empleado es obligatorio.");
  }

  if (!input.apellido || input.apellido.trim().length === 0) {
    throw new Error("El apellido del empleado es obligatorio.");
  }

  if (!input.cost_center || input.cost_center.trim().length === 0) {
    throw new Error("El centro de costos del empleado es obligatorio.");
  }

  return {
    id: input.id,
    nombre: input.nombre,
    apellido: input.apellido,
    cost_center: input.cost_center
  };
}
