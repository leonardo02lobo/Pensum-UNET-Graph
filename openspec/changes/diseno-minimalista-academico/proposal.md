## Why

La interfaz actual de Pensum UNET Graph utiliza una estética genérica de "dark-glass / AI" (fondos negros con `backdrop-blur`, sombras pesadas `shadow-2xl`, colores neón saturados y `UnrealBloomPass` en WebGL). Se busca reemplazar ese estilo por un sistema visual **minimalista y académico** con identidad propia, soporte para **modo claro (papel técnico) y modo oscuro (pizarra mate)**, y sin efectos neón en la escena 3D.

## What Changes

- Redefinir los tokens de color, superficie, tinta, borde y sectores en `src/index.css` y `src/view/tokens.ts` con variantes para modo claro y modo oscuro.
- Añadir un selector persistente de tema (claro / oscuro) accesible desde el cromo de la aplicación.
- Eliminar `UnrealBloomPass` y el aspecto neón de `src/view/GrafoOrbital.tsx` y ajustar las etiquetas 3D (`src/view/CapaEtiquetas.tsx`) para que funcionen con contraste adecuado en ambos temas.
- Reemplazar las superficies glassmorphism (`backdrop-blur`, `shadow-2xl`, transparencias) de las 5 islas flotantes y las vistas (`Plan`, `Calculadora`, `PanelDetalle`, etc.) por superficies sólidas, bordes finos (`1px`) y jerarquía tipográfica minimalista académica, manteniendo la disposición de `cromo-adaptable`.

## Capabilities

### New Capabilities
- `tema-minimalista-academico`: Sistema de diseño minimalista académico con tokens duales (modo claro / modo oscuro), selector de tema persistente, tipografía técnica y renderizado 3D sin bloom neón.

### Modified Capabilities
-

## Impact

- `index.html`, `src/index.css`: tipografía, variables CSS por tema (`[data-theme="light"]` / `[data-theme="dark"]` o `:root`) y puente `@theme static`.
- `src/view/tokens.ts`, `src/view/GrafoOrbital.tsx`, `src/view/CapaEtiquetas.tsx`: lectura dinámica de tokens por tema, eliminación de `UnrealBloomPass` y actualización reactiva de colores en WebGL.
- `src/ui/*`: actualización de estilos de todas las islas flotantes y vistas (`Cabecera`, `Buscador`, `Semestres`, `Leyenda`, `Controles`, `ChipsFiltro`, `PestanasVista`, `AyudaTeclado`, `PanelDetalle`, `Plan`, `Calculadora`, `EditorIntentos`, `FormularioIntento`, `SelectorNota`, `Conversor`, `Respaldo`) e incorporación del selector de tema.
