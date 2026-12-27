## Context

El lienzo 2D de `GrafoObsidian.tsx` y `Inicio.tsx` ya opera con `requestAnimationFrame` y soporta modo claro/oscuro mediante `leerTokens()`.

## Goals / Non-Goals

**Goals:**
- Crear profundidad física (eje Z) mediante sombras proyectadas y gradientes radiales con luz consistente arriba-izquierda.
- Reemplazar vectores rectos por curvas Bézier cuadráticas con partículas animadas solo en las conexiones del nodo activo/hover.
- Mantener la física orgánica actual y respetar `prefers-reduced-motion`.

**Non-Goals:**
- Cambiar la distribución orgánica actual de `d3-force` a columnas rígidas.
- Animar partículas en todas las aristas en reposo.

## Decisions

1. **Curvas Bézier deterministas por arista**:
   - Cada arista calcula un punto de control perpendicular proporcional a su longitud (`curva = 0.14 * dist`, alternando signo según dirección o índice), lo que separa visualmente aristas paralelas o cruzadas sin coste de simulación.
2. **Partículas solo cuando `resaltado !== null`**:
   - Mientras haya un nodo activo/hover y `!movimientoReducido`, el bucle `requestAnimationFrame` se mantiene activo para animar 2 pulsos por arista conectada (`t = (ahora * 0.00055 + offset) % 1`). En reposo sin animación, el canvas sigue ahorrando CPU dibujando bajo demanda.
3. **Sombras y gradientes adaptados al tema**:
   - En modo claro: sombras suaves (`rgba(15, 23, 42, 0.14)`–`0.24`) y biseles blancos (`rgba(255,255,255,0.85)`).
   - En modo oscuro: sombras profundas (`rgba(0, 0, 0, 0.55)`) y biseles sutiles (`rgba(255,255,255,0.14)`).
