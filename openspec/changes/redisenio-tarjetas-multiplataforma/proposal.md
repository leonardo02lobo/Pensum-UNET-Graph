## Why

Las maquetas exploradas en Stitch (`projects/18266423195847247560`) mostraron cómo elevar la interfaz de Pensum UNET Graph hacia un sistema visual multiplataforma basado en tarjetas sofisticadas inspiradas en Google (superficies tonales, buscador en píldora, barra de navegación móvil), Facebook (tarjetas elevadas con borde fino de `1px`, jerarquía de 3 bloques y pie de acciones) y YouTube (carril horizontal de filtros en píldora y grilla escaneable).

Actualmente, los componentes principales (`Cabecera`, `Buscador`, `ChipsFiltro`, `PestanasVista`, `Plan`, `PanelDetalle`) usan radios pequeños (`rounded-sm`/`rounded-md`), densidad uniforme de lista en `Plan` y sin barra de navegación móvil dedicada en vistas de lista/calculadora.

## What Changes

- Refinar los tokens de superficie, elevación y contraste en `src/index.css` (manteniendo compatibilidad total con `src/view/tokens.ts` y modo claro/oscuro).
- Actualizar la anatomía de las islas flotantes (`Cabecera`, `Buscador`, `ChipsFiltro`, `PestanasVista`, `PanelDetalle`) hacia tarjetas elevadas con esquinas `rounded-xl`/`rounded-2xl`, píldoras de búsqueda y filtro estilo Google/YouTube y sombras suaves.
- Transformar las filas de materias en `Plan.tsx` en una grilla adaptable multiplataforma de tarjetas de materia (`1 columna` en móvil, `2 columnas` en tablet/desktop) con franja superior de sector, metadatos claros, *badge* de estado y pie de acciones rápidas (`Calificar`, `Ver en grafo`, `Calcular`).
- Añadir barra de navegación inferior móvil (`NavMovil`) en `Plan` y `Calculadora` (y en vistas estrechas cuando aplica) para paridad multiplataforma.

## Capabilities

### New Capabilities
- `tarjetas-multiplataforma`: Sistema de tarjetas elevadas responsivas inspiradas en Google, Facebook y YouTube para navegación, filtros, KPIs, detalle e ítems de pensum en desktop y móvil.

### Modified Capabilities
- `tema-minimalista-academico`: Mantiene soporte dual claro/oscuro refinando elevación y radios.
