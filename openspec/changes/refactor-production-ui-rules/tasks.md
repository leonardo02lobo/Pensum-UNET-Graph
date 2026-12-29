## 1. Documento raíz y Design Tokens

- [x] 1.1 Actualizar `index.html` con `dir="ltr"`, `viewport-fit=cover` y `&display=swap` en Google Fonts.
- [x] 1.2 Añadir en `src/index.css` tokens `--sys-color-*`, `--surface-alpha-05..80` (light/dark), `--space-1..8` y `.glass-panel` con `backdrop-filter: blur(16px)` y fallback sólido.

## 2. Shell, Landmarks ARIA y Safe Areas

- [x] 2.1 Refactorizar `src/ui/App.tsx` para usar `<main>` en todas las vistas y `<header>` unificado en `Plan` y `Calculadora`.
- [x] 2.2 Convertir `src/ui/PestanasVista.tsx` en `<nav aria-label="Vistas principales">` y reutilizarlo en `src/ui/Inicio.tsx`.
- [x] 2.3 Añadir `role="search"` en `src/ui/Buscador.tsx` y `env(safe-area-inset-bottom)` + vidrio en `src/ui/NavMovil.tsx`.

## 3. Glassmorphism, 8pt Grid y Escala Tipográfica en Grafo

- [x] 3.1 Aplicar `.glass-panel`, `8pt` y `<= 4` niveles tipográficos en `Cabecera.tsx`, `ChipsFiltro.tsx`, `Leyenda.tsx`, `Semestres.tsx` y `Controles.tsx`.
- [x] 3.2 Aplicar `.glass-panel`, `dvh`, `safe-area` y `8pt` en `PanelDetalle.tsx`.

## 4. Jerarquía en Vistas de Contenido

- [x] 4.1 Refinar `Inicio.tsx` con un único KPI/acción protagonista y 4 niveles tipográficos.
- [x] 4.2 Normalizar `Plan.tsx` y `Calculadora.tsx` a `8pt` y `<= 4` niveles tipográficos.

## 5. Verificación

- [x] 5.1 Ejecutar `npm test`, `npm run validate` y `npm run build`.
- [x] 5.2 Verificar en navegador real (375×812, 768×1024, 1440×900) todas las vistas e interacciones sin errores de consola ni desbordamientos.
