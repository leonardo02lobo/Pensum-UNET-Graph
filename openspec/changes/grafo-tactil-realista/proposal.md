## Why

Aunque el grafo ya cuenta con física orgánica y zoom semántico, sus nodos y vectores aún se dibujan planos sin profundidad física. Añadir iluminación direccional, sombras proyectadas por elevación (eje Z), gradientes radiales, curvas Bézier y partículas animadas en las conexiones activas aporta contraste táctil y realismo sin perder legibilidad.

## What Changes

- Mejorar el renderizado 2D en `src/view/GrafoObsidian.tsx`:
  - Doble retícula `dot-grid` con ligero efecto parallax.
  - Aristas en curvas Bézier cuadráticas con doble trazo y gradiente direccional en el cono activo.
  - Partículas animadas que recorren las curvas Bézier únicamente en las conexiones del nodo activo / bajo el cursor.
  - Nodos y fichas con sombras proyectadas (`shadowBlur` / `shadowOffset`), gradientes radiales con luz arriba-izquierda y bisel superior de contraste.
- Aplicar la misma estética táctil de nodos, sombras, curvas Bézier y partículas en `src/ui/Inicio.tsx`.

## Capabilities

### New Capabilities
- `grafo-tactil-realista`: Renderizado 2D táctil con iluminación direccional, sombras por elevación, vectores Bézier curvos y partículas animadas en conexiones activas.

### Modified Capabilities
-

## Impact

- `src/view/GrafoObsidian.tsx`: nuevo motor de dibujo táctil (sombras, gradientes, curvas Bézier, partículas en conexiones activas, parallax).
- `src/ui/Inicio.tsx`: actualización de `GrafoFondo` para mantener coherencia visual con el grafo principal.
