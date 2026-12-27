## Context

Las vistas `Plan` y `Calculadora` comparten la lógica pura de `progreso/` y `evaluacion/`. El rediseño es puramente de presentación e interacción local en `src/ui/`.

## Goals / Non-Goals

**Goals:**
- Reducir el ruido visual en `Plan` eliminando los 9 botones permanentes por fila y añadiendo búsqueda instantánea y semestres colapsables.
- Hacer que `Calculadora` sea útil al instante sin paso previo obligatorio, manteniendo validación Art. 32 y registro cuando se elige una materia.
- Aprovechar el ancho de escritorio con 2 columnas en `Calculadora` para evitar el scroll vertical largo.

**Non-Goals:**
- Modificar las reglas de cálculo del Art. 32, Art. 39–42 o Art. 49–55.
- Persistir planes de evaluación rápidos en `localStorage`.

## Decisions

1. **Calificación bajo demanda en `Plan.tsx`**:
   - Cada fila muestra solo nombre, metadatos esenciales (`código · UC`), estado y un botón de acción principal (`Calificar` o la nota actual). Al hacer clic se despliega en esa fila el selector rápido `1–9`, botón `En curso` y acceso al editor completo de intentos.
2. **Plan rápido por defecto en `Calculadora.tsx`**:
   - Se mantiene un estado local `planRapido` (por defecto 3 parciales: 30 %, 35 %, 35 %) cuando `materiaId === null`. Si el usuario elige una materia, se usa `planes[materiaId]` con la regla del Art. 32 y la opción de registrar la definitiva.
3. **Layout de 2 columnas en `Calculadora.tsx`**:
   - Columna izquierda: selector opcional de materia + tabla limpia de parciales + discrepancias Art. 32.
   - Columna derecha: resultado principal ("¿Paso? ¿Cuánto necesito para 5?"), acordeón opcional para metas `6–9`, tarjeta de registro (si hay materia) y `Conversor` compacto.
