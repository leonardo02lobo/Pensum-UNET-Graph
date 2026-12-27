## Why

Las vistas actuales de `Plan` y `Calculadora` presentan demasiada densidad de controles simultáneos: `Plan` renderiza los 9 botones de calificación en cada fila sin historial y carece de buscador rápido, mientras `Calculadora` obliga a elegir una materia antes de poder calcular y apila seis bloques verticales largos. Rediseñarlas hace que registrar notas y calcular parciales sea directo y práctico.

## What Changes

- Simplificar `Plan.tsx`: añadir buscador rápido, mostrar índice y créditos en cabecera, reemplazar la barra permanente de 9 botones en cada fila por un botón compacto (`Calificar` o nota actual) que abre la captura al hacer clic, y permitir colapsar semestres.
- Simplificar `Calculadora.tsx` y `Conversor.tsx`: permitir calcular parciales de inmediato en un modo rápido sin exigir materia previa (manteniendo el selector de materia opcional para Art. 32 y registro), organizar la vista en 2 columnas en escritorio (parciales a la izquierda; resultado principal, metas colapsables y conversor compacto a la derecha).

## Capabilities

### New Capabilities
- `plan-calculadora-practicos`: Flujo simplificado y práctico para las vistas Plan (buscador, filas limpias, calificación bajo demanda, semestres colapsables) y Calculadora (modo rápido sin materia obligatoria, layout de dos columnas con conversor integrado).

### Modified Capabilities
-

## Impact

- `src/ui/Plan.tsx`: nuevo buscador, cabecera con índice, filas compactas con editor bajo demanda y semestres colapsables.
- `src/ui/Calculadora.tsx`, `src/ui/Conversor.tsx`: plan rápido inicial sin materia obligatoria, layout en dos columnas y conversor Art. 42 compacto.
