## Context

La aplicación actual usa una estética oscura con glassmorphism (`backdrop-blur`, transparencias `/90`, `shadow-2xl`) y `UnrealBloomPass` en la escena 3D (`src/view/GrafoOrbital.tsx`). La lógica de negocio y la disposición adaptativa de las 5 islas (`src/ui/App.tsx`, `tramos.ts`, `panel.ts`) están desacopladas de los estilos visuales.

## Goals / Non-Goals

**Goals:**
- Establecer una estética **minimalista académica** con superficies sólidas, bordes finos (`1px`), tipografía técnica legible (`IBM Plex Sans` + `IBM Plex Mono`) y paleta de pigmentos sobrios.
- Soportar **modo claro (papel técnico)** y **modo oscuro (pizarra mate)** intercambiables en tiempo real y persistidos en `localStorage`.
- Eliminar el `UnrealBloomPass` (bloom neón) de `GrafoOrbital.tsx` y sincronizar los colores 3D y etiquetas con el tema activo.
- Mantener intacta la disposición de las 5 islas flotantes (`cromo-adaptable`) y toda la lógica de negocio/tests existentes.

**Non-Goals:**
- Cambiar el layout orbital 3D, las fórmulas de cálculo o el dataset del pensum.
- Reemplazar la arquitectura de las 5 islas por un sidebar fijo.

## Decisions

1. **Variables CSS semánticas por `[data-theme]` en `src/index.css`**:
   - Se definen variables en `:root` (claro por defecto) y `:root[data-theme="dark"]` (oscuro mate) para fondo (`--color-void`), superficie (`--color-void-soft`), superficie sutil (`--color-surface-alt`), tinta principal (`--color-ink`), tinta secundaria (`--color-ink-muted`), borde (`--color-hairline`), foco (`--color-focus`), compuerta (`--color-gate`), aristas (`--color-edge-*`) y los 9 sectores (`--color-sector-*`).
   - Alternativa descartada: duplicar clases `dark:...` en todos los componentes JSX. Usar variables semánticas centralizadas reduce el ruido en JSX y mantiene el puente único Tailwind ↔ WebGL (`@theme static`).
2. **Estado del tema en `useTema.ts` + script temprano en `index.html`**:
   - `useTema` lee/escribe `localStorage` (`pensum-unet-tema`) con respaldo a `prefers-color-scheme`, aplica `data-theme` en `<html>` y expone `{ tema, alternarTema }`.
   - El selector de tema se ubica en la barra superior derecha junto a `PestanasVista` y `AyudaTeclado` (visible tanto en vista `grafo` como en `plan` y `calculadora`).
3. **Actualización reactiva de `GrafoOrbital` sin `UnrealBloomPass`**:
   - Se elimina `UnrealBloomPass` de `src/view/GrafoOrbital.tsx`.
   - `GrafoOrbital` recibe `tema` como prop; cuando cambia, vuelve a ejecutar `leerTokens()` después de aplicar `data-theme` para actualizar el fondo del canvas, anillos orbitales, compuertas, nodos y aristas.
4. **Superficies planas en `src/ui/*`**:
   - Se eliminan `backdrop-blur`, `shadow-2xl` y transparencias `/90` de las islas y modales, sustituyéndolos por fondos sólidos (`bg-void-soft`), bordes `border-hairline` y sombras sutiles de elevación mínima (`shadow-sm`).

## Risks / Trade-offs

- **Contraste en WebGL al cambiar de tema**: Si `leerTokens()` se ejecuta antes de que el navegador aplique `[data-theme]`, leería los colores anteriores. → **Mitigación**: `useTema` actualiza `document.documentElement.dataset.theme` de forma síncrona (antes o en `useLayoutEffect`), y `GrafoOrbital` lee `tokens` en un `useEffect` dependiente de `tema` y fuerza `fg.refresh()` si aplica.
- **Carga offline de fuentes**: Si el usuario abre la app sin internet, Google Fonts no cargará. → **Mitigación**: Definir stacks de respaldo nativos limpios en `--font-sans` y `--font-mono`.
