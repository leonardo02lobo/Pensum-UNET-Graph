## Why

El rediseño multiplataforma previo introdujo tarjetas, `NavMovil` y `Inicio`, pero al auditar la aplicación contra las 12 reglas de `production-ui-rules` persisten brechas estructurales y visuales:

- Faltan `dir="ltr"`, `viewport-fit=cover` y `display=swap` en `index.html`.
- `src/index.css` carece de escala de opacidad (`--surface-alpha-*`), alias semánticos y escala `8pt` unificada.
- Se mezclan 6–8 tamaños tipográficos (incluidos `10px` y `11px`) y espaciados fuera de la cuadrícula de `8pt` (`6px`, `10px`, `14px`, `20px`).
- Las islas flotantes sobre el grafo (`Cabecera`, `Buscador`, `ChipsFiltro`, `Leyenda`, `Semestres`, `PanelDetalle`) usan fondos opacos en lugar de vidrio en capas (`backdrop-filter: blur(16px)`).
- En `Plan` y `Calculadora`, el cromo superior flota en `absolute top-4 right-4` sobre el contenido y faltan landmarks semánticos (`<main>`, `<nav>`, `role="search"`) y `env(safe-area-inset-*)`.
- `Inicio.tsx` presenta 3 tarjetas KPI con igual peso y duplica la barra de pestañas.

## What Changes

- **Fase 1 (Documento raíz y Design Tokens):** actualizar `index.html` (`dir="ltr"`, `viewport-fit=cover`, `display=swap`) y añadir en `src/index.css` tokens `--surface-alpha-*`, `--sys-color-*` y utilidades de vidrio en capas manteniendo compatibilidad con `src/view/tokens.ts`.
- **Fase 2 (Shell unificado y Landmarks ARIA):** añadir `<header>` compartido en `Plan` y `Calculadora`, envolver vistas en `<main>`, convertir `PestanasVista` en `<nav>`, añadir `role="search"` en `Buscador`, y respetar `env(safe-area-inset-bottom)` en `NavMovil`.
- **Fase 3 (Glassmorphism y Grafo Full-Bleed):** aplicar vidrio en capas (`blur(16px)` + `--surface-alpha-*` + borde `1px`) a las islas del grafo, usar `dvh` en `PanelDetalle`, y normalizar espaciados `8pt` y tipografía a `<= 4` niveles.
- **Fase 4 (Jerarquía en vistas de contenido):** destacar un único dato/acción protagonista en `Inicio`, reutilizar `PestanasVista`, y alinear `Plan` y `Calculadora` a la cuadrícula `8pt` y 4 niveles tipográficos.

## Capabilities

### New Capabilities
- `production-ui-rules`: Cumplimiento verificable de jerarquía estricta, cuadrícula `8pt`, `<= 4` niveles tipográficos, *full-bleed* con `safe-area`, vidrio en capas, tokens semánticos/alpha y landmarks ARIA reales.

### Modified Capabilities
- `tarjetas-multiplataforma`: Refinamiento de espaciados `8pt`, vidrio en capas y jerarquía tipográfica.
