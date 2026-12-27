## 1. Lógica de progreso y restricciones

- [x] 1.1 Agregar helper de visibilidad progresiva por etapas para el sector `deportiva` (`deportiva-1`..`deportiva-10`) en `src/progreso/` y cubrirlo con pruebas unitarias.
- [x] 1.2 Agregar helper `esServicioComunitario(id)` y asegurar que no pese en el índice académico en `src/progreso/tipos.ts` y `src/progreso/indice.ts`.

## 2. Interfaz de usuario y vistas

- [x] 2.1 Filtrar actividades deportivas ocultas en `src/ui/Plan.tsx`, `src/ui/Buscador.tsx`, `src/view/GrafoObsidian.tsx` y `src/view/GrafoReagraph.tsx`.
- [x] 2.2 Restringir `src/ui/intentos/FormularioIntento.tsx` y `src/ui/PanelDetalle.tsx` para que los nodos de Servicio Comunitario solo muestren los modos **Aprobado** y **Reprobado**.
- [x] 2.3 Actualizar `ANCHO_MINIMO_GRAFO` a `1024` en `src/ui/tramos.ts` (y ajustar `src/ui/tramos.test.ts`) para restringir el grafo a desktop.

## 3. Verificación

- [x] 3.1 Ejecutar `npm test && npm run build` y verificar los escenarios en mobile, tablet y desktop.
