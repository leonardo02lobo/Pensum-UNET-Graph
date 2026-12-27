## 1. Tokens, Tipografía y Tema Dual

- [x] 1.1 Configurar tipografía académica (`IBM Plex Sans` + `IBM Plex Mono`) y script inicial anti-flash en `index.html`.
- [x] 1.2 Definir tokens semánticos duales (`:root` claro papel técnico y `:root[data-theme="dark"]` oscuro pizarra mate) en `src/index.css` y actualizar `FALLBACK` en `src/view/tokens.ts`.
- [x] 1.3 Crear el hook `src/ui/useTema.ts` con persistencia en `localStorage` y agregar el control `SelectorTema` en `src/ui/SelectorTema.tsx` integrado en `src/ui/App.tsx`.

## 2. Escena 3D sin Bloom Neón

- [x] 2.1 Eliminar `UnrealBloomPass` de `src/view/GrafoOrbital.tsx` y hacer que `tokens` se actualice reactivamente al cambiar `tema`.
- [x] 2.2 Ajustar colores de aristas, anillos orbitales y etiquetas 3D en `src/view/GrafoOrbital.tsx` y `src/view/CapaEtiquetas.tsx` para garantizar legibilidad en modo claro y oscuro.

## 3. Rediseño Minimalista Académico de Islas y Vistas

- [x] 3.1 Actualizar las islas flotantes (`Cabecera.tsx`, `Buscador.tsx`, `Semestres.tsx`, `Leyenda.tsx`, `Controles.tsx`, `ChipsFiltro.tsx`, `PestanasVista.tsx`, `AyudaTeclado.tsx`, `PanelDetalle.tsx`) eliminando `backdrop-blur`, `shadow-2xl` y colores fijos de tema oscuro.
- [x] 3.2 Actualizar las vistas de lista y formularios (`Plan.tsx`, `Calculadora.tsx`, `EditorIntentos.tsx`, `FormularioIntento.tsx`, `SelectorNota.tsx`, `Conversor.tsx`, `Respaldo.tsx`, `App.tsx`) al sistema de tokens semánticos duales.

## 4. Verificación

- [x] 4.1 Agregar pruebas unitarias para `useTema` y verificar que `npm test` y `npm run build` pasan sin errores.
