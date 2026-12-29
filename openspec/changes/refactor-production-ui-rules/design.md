## Context

La aplicación usa React 19 + Tailwind CSS v4 (`@theme static`) + Canvas/Three.js (`src/view/tokens.ts` lee variables CSS vía `getComputedStyle`). Cualquier cambio en `src/index.css` debe mantener intactos los nombres `--color-*` existentes.

## Decisions

1. **Tokens Alpha y Semánticos en `:root` (`src/index.css`)**:
   - Se añaden `--surface-alpha-05`, `--surface-alpha-10`, `--surface-alpha-20`, `--surface-alpha-40`, `--surface-alpha-80` adaptados a `light` (blanco translúcido) y `dark` (pizarra translúcida).
   - Se añade la clase utilitaria `.glass-panel` con fallback sólido (`background-color: var(--color-void-soft)`), `background-color: var(--surface-alpha-80)` con `@supports (backdrop-filter: blur(16px))` y `backdrop-filter: blur(16px)`.
   - Se añaden alias `--sys-color-surface`, `--sys-color-on-surface`, `--sys-color-on-surface-variant`, `--sys-color-primary`, `--sys-color-on-primary`.

2. **Escala Tipográfica de 4 Niveles (base `16px` de Tailwind v4)**:
   - Nivel 1 (Display/KPI): `text-2xl` (`1.5rem`–`2rem`, `font-bold`, `tabular-nums`).
   - Nivel 2 (Título/Sección): `text-lg` o `text-base` (`1rem`–`1.25rem`, `font-semibold`).
   - Nivel 3 (Cuerpo/Valor): `text-sm` (`0.875rem` / `14px`) o `text-base` (`1rem`).
   - Nivel 4 (Micro/Etiqueta): `text-xs` (`0.75rem` / `12px`).
   - Se eliminan tamaños arbitrarios `text-[10px]`, `text-[11px]`, `text-[12px]`.

3. **Cuadrícula `8pt` estricta**:
   - Se reemplazan `p-2.5`, `p-3.5`, `px-3.5`, `py-1.5`, `py-2.5`, `gap-1.5`, `gap-3.5`, `gap-5` por múltiplos de `8px` (`p-2`, `p-4`, `p-6`, `gap-2`, `gap-4`, `gap-6`) y micro-ajustes de `4px`/`12px` (`gap-1`, `gap-3`, `px-3`, `py-1`) solo dentro de chips, badges o icono+texto.

4. **Shell y Landmarks**:
   - En `App.tsx`, `Plan` y `Calculadora` pasan a tener un `<header>` superior limpio (con título, `SelectorTema` y `PestanasVista`) y un `<main>` desplazable, evitando botones flotantes superpuestos al contenido.
   - `PestanasVista` usa `<nav aria-label="Vistas principales">` y se reutiliza en `Inicio.tsx`.
   - `Buscador` usa `role="search"`.
   - `NavMovil` usa `glass-panel` + `pb-[max(0.5rem,env(safe-area-inset-bottom))]`.
   - `PanelDetalle` usa `max-h-[60dvh]` en hoja móvil y `glass-panel` sobre el grafo.
