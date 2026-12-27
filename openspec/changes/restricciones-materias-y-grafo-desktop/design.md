## Context

Actualmente `src/data/pensum.ts` define:
- 10 materias en el sector `deportiva` (`deportiva-1` … `deportiva-10`) con prelación lineal.
- 3 nodos de Servicio Comunitario: `seminario-servicio-comunitario`, `proyecto-servicio-comunitario` y `1000001` (`Servicio Comunitario`).
- `src/ui/tramos.ts` define `ANCHO_MINIMO_GRAFO = 900`, que controla `puedeGrafo` en `src/ui/App.tsx` y `vistasDisponibles` en `PestanasVista.tsx`.

## Goals / Non-Goals

**Goals:**
- Ocultar las actividades deportivas futuras más allá de la siguiente etapa desbloqueable según el historial del estudiante.
- Limitar el registro y visualización de intentos en Servicio Comunitario exclusivamente a `Aprobado` / `Reprobado`, sin nota numérica ni impacto en el índice académico.
- Deshabilitar la vista grafo en móviles y tablets de baja resolución (`ancho < 1024`).

**Non-Goals:**
- Modificar el modelo estático de `src/data/pensum.ts` (las 10 deportivas y los 3 nodos comunitarios siguen existiendo en datos para validar el pensum completo).
- Alterar el cálculo de índice de las materias regulares.

## Decisions

### 1. Visibilidad progresiva de Actividades Deportivas
- **Decisión:** Crear una función pura `deportivaVisible(id, estados)` (o `materiasVisibles(grafo, estados)`) en `src/progreso/`.
- **Regla:** Se determina la última etapa `k` (1..10) que está `aprobada` o `en-curso`. La etapa máxima visible es `Math.min(10, k + 1)` (si ninguna está aprobada/en curso, `k = 0`, por lo que solo es visible `deportiva-1`). Cualquier `deportiva-i` con `i > maxVisible` se excluye de `Plan`, `Buscador`, `GrafoObsidian` y `GrafoReagraph`.
- **Ejemplo:** Con `deportiva-3` aprobada, se muestran `deportiva-1`..`deportiva-4` (o `deportiva-4` como siguiente disponible) y `deportiva-5`..`deportiva-10` permanecen ocultas hasta aprobar la anterior.

### 2. Modo Aprobado / Reprobado para Servicio Comunitario
- **Decisión:** Identificar el conjunto `IDS_SERVICIO_COMUNITARIO = new Set(['seminario-servicio-comunitario', 'proyecto-servicio-comunitario', '1000001'])` en `src/progreso/tipos.ts`.
- **Regla de cálculo:** Para estos IDs, `pesaEnIndice` siempre retorna `false` (0 UC y evaluación cualitativa). Un intento binario se modela con `tipo: 'regular'` y `nota: NOTA_APROBATORIA` (aprobado) o `nota: 1` (reprobado), o un flag/helper explícito, pero en UI (`FormularioIntento.tsx` y resumen de estado) **solo** se renderizan dos botones/opciones: **Aprobado** y **Reprobado**, ocultando `SelectorNota`, `equivalencia`, `suficiencia` y `retiro`.

### 3. Restricción de Grafo a Desktop
- **Decisión:** Actualizar `ANCHO_MINIMO_GRAFO` en `src/ui/tramos.ts` de `900` a `1024` (ancho estándar de desktop pequeño; tablets verticales/horizontales de baja resolución y móviles quedan por debajo).
- **Comportamiento:** `App.tsx` ya usa `ancho >= ANCHO_MINIMO_GRAFO` para `puedeGrafo`, ocultando la pestaña `Grafo` en `PestanasVista.tsx` y redirigiendo automáticamente a `plan` si el usuario abre `#/grafo` desde móvil o tablet de baja resolución.
