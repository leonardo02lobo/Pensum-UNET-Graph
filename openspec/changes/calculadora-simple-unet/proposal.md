# Propuesta: Calculadora Simple UNET (1–100 a 1–9)

## Why

La calculadora actual (`src/ui/Calculadora.tsx`, `src/evaluacion/plan.ts`, `src/evaluacion/definitiva.ts` y `src/ui/Conversor.tsx`) resulta compleja para el uso diario: incluye deslizadores, conmutación entre escalas `1–9` y `0–100`, botón `NP`, avisos normativos del Art. 32, tabla de metas `5–9`, tarjetas KPI adicionales y un conversor separado.

En la práctica, las materias en la UNET se evalúan con notas del **1 al 100** distribuidas en **1 a 4 parciales** con porcentajes variables. El usuario solo necesita ingresar la nota y el porcentaje de cada parcial y ver debajo la equivalencia final en la escala **1–9**.

## What Changes

- **Lógica de evaluación (`src/evaluacion/plan.ts`, `src/evaluacion/definitiva.ts`)**:
  - Simplificar `Parcial` a `puntos` (`1–100` o `null`) y `peso` (`%`).
  - Restringir el plan a **1–4 parciales** y exigir que las ponderaciones sumen **100 %** para calcular el resultado.
  - Calcular la nota ponderada sobre 100 y convertirla a la escala UNET **1–9** usando `tablaConversion.ts` (`notaDePorcentaje` + `definitivaDeSuma`).
- **Interfaz (`src/ui/Calculadora.tsx`)**:
  - Mantener el selector opcional de materia del pensum en la cabecera y el botón **Registrar definitiva**.
  - Mostrar de 1 a 4 filas de parciales con dos campos directos: **Nota (1–100)** y **Porcentaje (%)**.
  - Mostrar debajo el estado de la suma de porcentajes (`100 %`) y el resultado equivalente en la escala **1–9** (Aprobada / Reprobada).
  - Eliminar deslizadores, conmutadores de escala, `NP`, avisos del Art. 32, KPIs extra, tabla de metas y el widget `Conversor`.

## Non-goals

- Modificar `src/data/tablaConversion.ts` o el historial de intentos en `src/ui/App.tsx`.
- Añadir persistencia de borradores de planes en `localStorage`.
