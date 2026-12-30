# Diseño: Calculadora Simple UNET

## Modelo de datos y cálculo

1. **Parcial (`src/evaluacion/plan.ts`)**:
   - `peso: number` (porcentaje `0–100`)
   - `puntos: number | null` (calificación `1–100`, o `null` si está vacía)
2. **Restricciones del plan**:
   - Mínimo `1` parcial, máximo `4` parciales (`MIN_PARCIALES = 1`, `MAX_PARCIALES = 4`).
   - La suma de `peso` debe ser exactamente `100` (`sumaDePonderaciones(plan).completo === true`).
   - Todos los parciales deben tener `puntos` válidos en `[1, 100]`.
3. **Cálculo (`src/evaluacion/definitiva.ts`)**:
   - Promedio ponderado sobre 100: `promedio100 = Σ (puntos_i × peso_i / 100)`.
   - Conversión a escala UNET: `notaEscala = notaDePorcentaje(promedio100)` (`1,0–9,0`) y `definitiva = definitivaDeSuma(notaEscala)` (`1–9` entero según Art. 41).
   - Si las ponderaciones no suman `100` o falta alguna nota, `definitiva` y `notaEscala` son `null`.

## Interfaz (`src/ui/Calculadora.tsx`)

- Contenedor centrado (`max-w-2xl`) con flujo vertical claro:
  1. **Cabecera**: Título + selector opcional de materia del pensum (conserva sincronización con `App.tsx` y `Registrar definitiva`).
  2. **Lista de parciales (1–4)**: Cada fila muestra número de parcial, campo numérico `Nota (1–100)`, campo numérico `Porcentaje (%)` y botón eliminar (si hay más de 1).
  3. **Barra de acciones**: Botón `+ Agregar parcial` (hasta 4) e indicador `Total: X %`.
  4. **Resultado debajo**: Muestra únicamente la equivalencia `1–9` (definitiva entera y estado Aprobada/Reprobada) cuando el plan suma `100 %` y todas las notas están completas; en caso contrario, indica qué falta (`100 %` o notas pendientes).
