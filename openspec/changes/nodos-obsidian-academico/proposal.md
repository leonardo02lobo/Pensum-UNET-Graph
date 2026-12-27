## Why

Los nodos actuales del grafo se ven como círculos de colores saturados genéricos ("design AI"). En herramientas reales como Obsidian Graph View y mapas curriculares académicos modernos, el lienzo usa una retícula sutil de puntos, aristas muy tenues en reposo, nodos con relleno sobrio y borde de categoría, y tarjetas/fichas de materia limpias al acercar el zoom (zoom semántico).

## What Changes

- Rediseñar `src/view/GrafoObsidian.tsx`:
  - Añadir fondo técnico con retícula de puntos (`dot-grid`) sincronizada con pan/zoom.
  - Atenuar las aristas en reposo (`0.16` opacidad) y resaltar únicamente las conectadas al nodo activo o bajo el cursor.
  - Cambiar los nodos de círculos sólidos saturados a nodos sobrios (relleno de superficie + borde de sector y centro indicador al aprobar/enfocar) y mostrar fichas académicas minimalistas (`código · UC` + nombre) al hacer zoom in o seleccionar un nodo.
- Sincronizar el mismo estilo de nodos, aristas y `dot-grid` en `src/ui/Inicio.tsx`.

## Capabilities

### New Capabilities
- `nodos-obsidian-academico`: Renderizado de nodos estilo Obsidian + académico con zoom semántico, retícula de puntos y aristas sutiles.

### Modified Capabilities
-

## Impact

- `src/view/GrafoObsidian.tsx`: nuevo render de fondo (`dot-grid`), aristas sutiles y nodos con zoom semántico.
- `src/ui/Inicio.tsx`: actualización de `GrafoFondo` para compartir la misma estética de nodos y retícula.
