## ADDED Requirements

### Requirement: Raíz accesible y tokens de superficie translúcida
El documento HTML SHALL declarar `lang="es"`, `dir="ltr"` y `viewport-fit=cover`, y `src/index.css` SHALL definir tokens `--surface-alpha-*` y `--sys-color-*` en `:root` y `:root[data-theme="dark"]` sin alterar los tokens `--color-*` consumidos por WebGL/Canvas.

### Requirement: Landmarks semánticos y cromo no intrusivo
Cada vista (`Inicio`, `Grafo`, `Plan`, `Calculadora`) SHALL exponer un landmark `<main>`, navegación en `<nav>`, búsqueda con `role="search"` y barra móvil con `env(safe-area-inset-bottom)`.

### Requirement: Cuadrícula 8pt, <= 4 niveles tipográficos y vidrio en capas
Las islas flotantes sobre el grafo SHALL usar `.glass-panel` (`blur(16px)` con fallback sólido), los espaciados SHALL ser múltiplos de `8px` (con `4px`/`12px` solo en micro-elementos) y cada vista SHALL mantener como máximo 4 tamaños tipográficos.
