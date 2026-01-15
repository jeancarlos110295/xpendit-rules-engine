# xpendit-rules-engine

Libreria NPM en Node.js + TypeScript para evaluar gastos con reglas de negocio.

## Tecnologias usadas

- Node.js
- TypeScript (estricto)
- Jest + ts-jest
- Zod
- Axios
- csv-parse / csv-stringify

## Estructura de carpetas

```
src/
  adapters/
    clock/
    fx/
    http/
    validation/
  core/
    application/
      ports/
      use-cases/
    domain/
      engine/
      entities/
      rules/
      value-objects/
    validation/
  index.ts
  batch/
test/
```

## Instalacion

```bash
npm install
```

## Sobre el core (pieza principal)

El core contiene el dominio y la logica de negocio. Ahi se encuentran:

- Entidades y value objects (`entities/`, `value-objects/`).
- Reglas y motor de reglas (`rules/`, `engine/`).
- Puertos de dependencias (`application/ports/`) y casos de uso (`application/use-cases/`).
- Validaciones de entrada con Zod (`validation/`).

Los adapters viven fuera del core para mantenerlo limpio y desacoplado.

## Ejemplo con crearMotorReglas

```ts
import { crearMotorReglas } from "xpendit-rules-engine";

const politica = {
  moneda_base: "USD",
  limite_antiguedad: { pendiente_dias: 30, rechazado_dias: 60 },
  limites_por_categoria: {
    food: { aprobado_hasta: 100, pendiente_hasta: 150 }
  },
  reglas_centro_costo: []
};

const motor = crearMotorReglas(politica);
const result = await motor.evaluar(
  {
    id: "exp-1",
    monto: 120,
    moneda: "USD",
    fecha: "2024-01-20",
    categoria: "food"
  },
  {
    id: "emp-1",
    nombre: "Jean",
    apellido: "Carlos",
    cost_center: "core_engineering"
  }
);
```

## Ejemplo con evaluarGasto

```ts
import { evaluarGasto } from "xpendit-rules-engine";

const result = await evaluarGasto({
  gasto: {
    id: "exp-2",
    monto: 50,
    moneda: "USD",
    fecha: "2024-01-10",
    categoria: "travel"
  },
  empleado: {
    id: "emp-2",
    nombre: "Jean",
    apellido: "Carlos",
    cost_center: "core_engineering"
  },
  politica: {
    moneda_base: "USD",
    limite_antiguedad: { pendiente_dias: 30, rechazado_dias: 60 },
    limites_por_categoria: {
      food: { aprobado_hasta: 100, pendiente_hasta: 150 }
    },
    reglas_centro_costo: []
  }
});
```

## Inyeccion de RelojFijo y AdaptadorTipoCambioMemoria

```ts
import { AdaptadorTipoCambioMemoria, crearMotorReglas } from "xpendit-rules-engine";
import type { RelojPort } from "xpendit-rules-engine";

class RelojFijo implements RelojPort {
  constructor(private readonly fixed: Date) {}

  now(): Date {
    return this.fixed;
  }
}

const politica = {
  moneda_base: "USD",
  limite_antiguedad: { pendiente_dias: 30, rechazado_dias: 60 },
  limites_por_categoria: {
    food: { aprobado_hasta: 100, pendiente_hasta: 150 }
  },
  reglas_centro_costo: []
};

const motor = crearMotorReglas(politica, {
  reloj: new RelojFijo(new Date(Date.UTC(2024, 1, 1))),
  tipoCambio: new AdaptadorTipoCambioMemoria({ "USD->USD": 1 })
});
```

## Reglas y prioridad de estado

- ReglaAntiguedad: evalua antiguedad del gasto vs `limite_antiguedad`.
- ReglaLimitesCategoria: aplica si hay limite configurado para la categoria.
- ReglaCategoriaProhibidaCentroCosto: rechaza categorias prohibidas por centro de costo.
- Prioridad: si alguna regla rechaza => RECHAZADO; si no, si alguna esta PENDIENTE => PENDIENTE; si no, APROBADO; si ninguna aplica => PENDIENTE.

## Enums publicos

Se exportan enums para estados y codigos de alerta:

```ts
import { CodigoAlertaEnum, EstadoEvaluacionEnum } from "xpendit-rules-engine";
```

## Tipo de cambio (Open Exchange Rates)

Por defecto, el motor usa `AdaptadorTipoCambioOpenExchangeRates`, que consulta
la API de Open Exchange Rates en modo historico. El metodo `evaluar` es async
porque depende de una llamada HTTP.

Variables de entorno:

- `OXR_APP_ID` (obligatoria)
- `OXR_BASE_URL` (opcional)
- `OXR_TIMEOUT_MS` (opcional)

## Batch analyzer (CSV)

El batch analyzer procesa `data/gastos_historicos.csv` y genera:

- `ANALISIS.md` con resumen, anomalías y métricas FX.
- `output/resultados.json`
- `output/resultados.csv`

Ejecución:

```bash
npm run analyze
```

Notas:

- La lectura del CSV usa `csv-parse` en streaming.
- Se cachean tasas FX por fecha (1 request por fecha unica) para evitar N+1 requests.
- Se agrupan gastos con `moneda !== "USD"` por fecha unica.
- Por cada fecha se llama una sola vez al endpoint historico `/historical/YYYY-MM-DD.json`.
- Las tasas se guardan en un `Map<fecha, rates>` y luego se convierten los gastos en memoria.
- Las metricas `fxUniqueDatesCount` y `fxRequestsCount` quedan en `ANALISIS.md`.

## Tests y compilacion

Los tests cubren:

- Unit tests de reglas, motor y value objects.
- Smoke test de la API publica.

```bash
npm test
npm run build
```
