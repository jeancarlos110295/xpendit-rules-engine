import type {
  EmpleadoInput,
  GastoInput,
  PoliticaInput,
  ResultadoEvaluacion
} from "../../public-types";
import type { DependenciasMotor } from "../dependencias-motor";
import { crearEmpleado } from "../../domain/entities/empleado";
import { crearGasto } from "../../domain/entities/gasto";
import { crearPolitica } from "../../domain/entities/politica";
import type { MotorReglas } from "../../domain/engine/motor-reglas";

export class EvaluarGastoCasoUso {
  constructor(
    private readonly motor: MotorReglas,
    private readonly deps: DependenciasMotor
  ) {}

  async ejecutar(input: {
    gasto: GastoInput;
    empleado: EmpleadoInput;
    politica: PoliticaInput;
  }): Promise<ResultadoEvaluacion> {
    const gasto = crearGasto(input.gasto);
    const empleado = crearEmpleado(input.empleado);
    const politica = crearPolitica(input.politica);

    return this.motor.evaluar({
      gasto,
      empleado,
      politica,
      reloj: this.deps.reloj,
      tipoCambio: this.deps.tipoCambio
    });
  }
}
