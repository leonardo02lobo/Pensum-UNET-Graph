## Why

El pensum actual muestra todas las materias sin restricciones de visibilidad ni reglas diferenciadas de evaluación para casos especiales:
1. Las 10 actividades deportivas (`deportiva-1` a `deportiva-10`) aparecen todas a la vez aunque se cursan secuencialmente, saturando el grafo, el plan y el buscador.
2. Los nodos de Servicio Comunitario (`seminario-servicio-comunitario`, `proyecto-servicio-comunitario` y `1000001`) muestran el selector completo de notas numéricas (1–9) y tipos de intento, cuando en la práctica solo se evalúan como **Aprobado** o **Reprobado** sin afectar el índice.
3. En móviles y tablets de baja resolución (`< 1024px`), la vista de grafo sigue siendo difícil de operar incluso con panel colapsado; la opción del grafo debe quedar reservada exclusivamente para escritorio (desktop).

## What Changes

- **Actividades deportivas por etapas:** Filtrar la visibilidad de `deportiva-1`…`deportiva-10` según el historial del estudiante para mostrar únicamente las etapas ya aprobadas/en curso y la siguiente etapa desbloqueada (por ejemplo, si tiene `deportiva-3` aprobada, solo se ve hasta `deportiva-4` y se oculta `deportiva-5`…`deportiva-10`).
- **Servicio Comunitario binario (Aprobado / Reprobado):** Restringir los modos de evaluación de los nodos de Servicio Comunitario para que en la interfaz de registro y detalle solo permitan marcar **Aprobado** o **Reprobado**, sin escala numérica ni cálculo en el índice.
- **Grafo exclusivo para desktop:** Elevar el umbral `ANCHO_MINIMO_GRAFO` en `src/ui/tramos.ts` a resolución desktop (`1024` px) y deshabilitar la opción de vista grafo en móviles/tablets de baja resolución, manteniendo `Plan` y `Calculadora` disponibles.

## Capabilities

### New Capabilities
- `restricciones-materias`: Visibilidad progresiva de actividades deportivas por etapa y evaluación binaria (aprobado/reprobado) para Servicio Comunitario.
- `grafo-solo-desktop`: Restricción de la vista grafo exclusivamente a viewports de escritorio (`>= 1024px`).

### Modified Capabilities
-

## Impact

- `src/progreso/`: helpers de visibilidad de actividades deportivas y soporte binario (aprobado/reprobado) sin peso en índice para Servicio Comunitario.
- `src/ui/tramos.ts`: ajuste de `ANCHO_MINIMO_GRAFO` a `1024` px.
- `src/ui/Plan.tsx`, `src/ui/Buscador.tsx`, `src/ui/App.tsx`, `src/view/GrafoObsidian.tsx`, `src/view/GrafoReagraph.tsx`: respetar el conjunto visible de actividades deportivas.
- `src/ui/intentos/FormularioIntento.tsx` y `src/ui/PanelDetalle.tsx`: modo único Aprobado / Reprobado para Servicio Comunitario.
