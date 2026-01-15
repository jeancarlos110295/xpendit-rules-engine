export const version = "0.0.1";

export type {
  Alerta,
  Categoria,
  CentroCosto,
  EmpleadoInput,
  EstadoEvaluacion,
  GastoInput,
  Moneda,
  PoliticaInput,
  ResultadoEvaluacion
} from "./core/public-types";
export {
  CodigoAlertaEnum,
  EstadoEvaluacionEnum
} from "./core/public-types";

import type {
  EmpleadoInput,
  GastoInput,
  PoliticaInput,
  ResultadoEvaluacion
} from "./core/public-types";

export type { RelojPort } from "./core/application/ports/reloj.port";
export type { TipoCambioPort } from "./core/application/ports/tipo-cambio.port";

export { AdaptadorRelojSistema } from "./adapters/clock/reloj-sistema.adapter";
export { AdaptadorTipoCambioMemoria } from "./adapters/fx/tipo-cambio-memoria.adapter";
export { AdaptadorTipoCambioOpenExchangeRates } from "./adapters/tipo-cambio-open-exchange-rates.adapter";
export {
  empleadoSchema,
  gastoSchema,
  politicaSchema
} from "./core/validation/schemas.zod";
export {
  parsearEmpleadoInput,
  parsearGastoInput,
  parsearPoliticaInput
} from "./core/validation/parse";

import type { DependenciasMotor } from "./core/application/dependencias-motor";
import { crearEmpleado } from "./core/domain/entities/empleado";
import { crearGasto } from "./core/domain/entities/gasto";
import { crearPolitica } from "./core/domain/entities/politica";
import { MotorReglas } from "./core/domain/engine/motor-reglas";
import { ReglaAntiguedad } from "./core/domain/rules/regla-antiguedad";
import { ReglaCategoriaProhibidaCentroCosto } from "./core/domain/rules/regla-categoria-prohibida-centro-costo";
import { ReglaLimitesCategoria } from "./core/domain/rules/regla-limites-categoria";
import { AdaptadorRelojSistema as AdaptadorRelojSistemaPorDefecto } from "./adapters/clock/reloj-sistema.adapter";
import { AdaptadorTipoCambioOpenExchangeRates as AdaptadorTipoCambioOpenExchangeRatesPorDefecto } from "./adapters/tipo-cambio-open-exchange-rates.adapter";

export function crearMotorReglas(
  politica: PoliticaInput,
  deps?: Partial<DependenciasMotor>
): {
  evaluar(gasto: GastoInput, empleado: EmpleadoInput): Promise<ResultadoEvaluacion>;
} {
  const reloj = deps?.reloj ?? new AdaptadorRelojSistemaPorDefecto();
  const tipoCambio =
    deps?.tipoCambio ?? new AdaptadorTipoCambioOpenExchangeRatesPorDefecto();
  const motor = new MotorReglas([
    new ReglaAntiguedad(),
    new ReglaLimitesCategoria(),
    new ReglaCategoriaProhibidaCentroCosto()
  ]);

  return {
    async evaluar(gastoInput: GastoInput, empleadoInput: EmpleadoInput) {
      return motor.evaluar({
        gasto: crearGasto(gastoInput),
        empleado: crearEmpleado(empleadoInput),
        politica: crearPolitica(politica),
        reloj,
        tipoCambio
      });
    }
  };
}

export async function evaluarGasto(input: {
  gasto: GastoInput;
  empleado: EmpleadoInput;
  politica: PoliticaInput;
  deps?: Partial<DependenciasMotor>;
}): Promise<ResultadoEvaluacion> {
  const motor = crearMotorReglas(input.politica, input.deps);
  return motor.evaluar(input.gasto, input.empleado);
}
