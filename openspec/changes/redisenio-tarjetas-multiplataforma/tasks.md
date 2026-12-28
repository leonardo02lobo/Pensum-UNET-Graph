## 1. Tokens y estilos base
- [x] 1.1 Añadir utilidades/variables de elevación suave para tarjetas en `src/index.css` manteniendo compatibilidad claro/oscuro.

## 2. Componentes de cromo y navegación
- [x] 2.1 Actualizar `Buscador.tsx` con diseño en píldora redondeada (`rounded-full`) estilo Google e ícono de búsqueda.
- [x] 2.2 Actualizar `Cabecera.tsx` con tarjetas KPI elevadas y progreso visual refinado.
- [x] 2.3 Actualizar `ChipsFiltro.tsx` y `PestanasVista.tsx` con píldoras (`rounded-full`) y segmentación limpia.
- [x] 2.4 Actualizar `PanelDetalle.tsx` con contenedor `rounded-2xl`, franja superior de sector y jerarquía de bloques.

## 3. Tarjetas de materia y adaptación móvil
- [x] 3.1 Convertir la lista de materias en `Plan.tsx` en grilla responsiva (`grid-cols-1 md:grid-cols-2`) con `TarjetaMateria` (franja superior de sector, metadatos, badge de estado y pie de acciones).
- [x] 3.2 Añadir navegación inferior móvil (`NavMovil`) para `Plan` y `Calculadora` en `App.tsx` (oculta en `md:` donde ya existe `PestanasVista` superior).

## 4. Verificación
- [x] 4.1 Ejecutar `npm test` y confirmar que todas las pruebas pasan.
- [x] 4.2 Ejecutar `npm run build` (`tsc -b && vite build`) sin errores.
