# ANALISIS

## Resumen por estado
- APROBADO: 14
- PENDIENTE: 20
- RECHAZADO: 16

## Anomalias
- Montos negativos: 3
  - g_031 | 2025-10-20 | USD | -100
  - g_032 | 2025-10-19 | CLP | -90000
  - g_033 | 2025-10-18 | USD | -50
- Duplicados exactos (filas): 16
  - 2025-10-20|USD|50 => g_001, g_011
  - 2025-10-19|USD|120 => g_002, g_012
  - 2025-09-15|USD|120 => g_025, g_029

## Bonus (cache FX)
Agrupamos por fecha y cacheamos tasas: 1 request por fecha unica.
- fxUniqueDatesCount: 10
- fxRequestsCount: 10

