## Context

Se parte de las maquetas aprobadas en Stitch (`projects/18266423195847247560`, pantallas `d7cc63ae22724db0a25cfb47b0e2be90` Desktop y `843f48ca5f4a4eea9eb8e3ccd8094c8e` Móvil).

## Decisions

1. **Tokens y Elevación (`src/index.css`)**:
   - Se conservan los nombres semánticos existentes (`--color-void`, `--color-void-soft`, `--color-surface-alt`, `--color-hairline`, `--color-ink`, `--color-accent`) para no romper `src/view/tokens.ts` ni la escena WebGL.
   - Se añaden sombras suaves (`--shadow-card`, `--shadow-card-hover`) que funcionan en ambos temas (`light` y `dark`).

2. **Tarjetas de Materia en `Plan.tsx`**:
   - Cada semestre renderiza una grilla responsiva (`grid-cols-1 md:grid-cols-2 gap-3`) en lugar de una lista plana `divide-y`.
   - Cada tarjeta (`TarjetaMateria`) sigue la anatomía de 3 bloques:
     - Franja superior de `3px` con el color del sector.
     - **Cabecera + Cuerpo:** código, U.C., *badge* de estado en píldora y título destacado.
     - **Pie con divisor:** acciones directas (`Calificar` / nota efectiva, `Ver en grafo`, `Calcular`).

3. **Cromo estilo Google / YouTube (`Cabecera`, `Buscador`, `ChipsFiltro`, `PestanasVista`, `PanelDetalle`)**:
   - `Buscador`: píldora `rounded-full` estilo Google Search con ícono de lupa e indicador de atajo `/`.
   - `ChipsFiltro` y filtros de `Plan`: *pills* `rounded-full` estilo YouTube con contraste claro entre activo e inactivo.
   - `Cabecera`: tarjetas KPI compactas con separación visual clara, barra de progreso redondeada y *badge* prospectivo para materias disponibles.
   - `PanelDetalle`: tarjeta elevada `rounded-2xl` con franja de sector superior, cabecera limpia y bloques bien espaciados.

4. **Navegación Multiplataforma**:
   - En pantallas móviles (`md:hidden`) dentro de `Plan` y `Calculadora`, se muestra una barra inferior fija (`NavMovil`) estilo Material 3 con acceso rápido a `Grafo`, `Plan` y `Calculadora`.
