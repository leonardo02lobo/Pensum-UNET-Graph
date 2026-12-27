## Context

Tanto `GrafoObsidian.tsx` como `Inicio.tsx` dibujan sobre `<canvas>` 2D usando `leerTokens()` para soportar modo claro (papel técnico) y modo oscuro (pizarra mate).

## Goals / Non-Goals

**Goals:**
- Eliminar el aspecto de "bolas de colores AI" mediante nodos sobrios (superficie + borde fino + indicador de estado) y zoom semántico hacia fichas compactas.
- Dar profundidad técnica al lienzo con un `dot-grid` sutil y aristas de baja opacidad en reposo.
- Mantener 60fps en pan/zoom y arrastre de nodos.

**Non-Goals:**
- Cambiar el motor `d3-force` o las props externas de `GrafoObsidian`.

## Decisions

1. **Zoom semántico en Canvas 2D**:
   - `k < 1.35`: nodos tipo constelación Obsidian (círculo con relleno `void-soft`, borde `1.5px` del color del sector, centro relleno si está aprobada/activa) y etiqueta debajo al hacer zoom medio.
   - `k >= 1.35` o nodo `activo`: ficha académica compacta (`void-soft`, borde `1px` `hairline` o color de sector si activo, punto de sector, `código · UC` en mono + nombre en sans), manteniendo el hit-test consistente.
2. **Retícula `dot-grid` eficiente**:
   - Se dibuja solo en los límites visibles del viewport en coordenadas de mundo con paso de `32px`, adaptando opacidad según `k`.
