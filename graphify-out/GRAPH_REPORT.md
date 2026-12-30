# Graph Report - feature-calculator  (2026-12-30)

## Corpus Check
- 215 files · ~144,582 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .toml 6, (none) 3)

## Summary
- 2392 nodes · 3483 edges · 143 communities (139 shown, 4 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 104 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e9531fc8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- GrafoObsidian.tsx
- tipos.ts
- App.tsx
- tablaConversion.ts
- Requirement: Selección con panel de detalle
- Requirements
- ADDED Requirements
- Requirement: Navegación con teclado
- validate.ts
- Requirements
- Requirement: Validación normativa del Artículo 32
- Requirement: Validación normativa del Artículo 32
- ADDED Requirements
- App.tsx
- ADDED Requirements
- Interfaz
- Requirement: Resolución documentada de discrepancias entre fuentes
- ADDED Requirements
- Requirement: Elección de la materia
- Requirement: Selección con panel de detalle
- Requirements
- ADDED Requirements
- Requirement: Navegación con teclado
- Requirements
- Requirements
- Requirement: Validación normativa del Artículo 32
- Requirement: Validación normativa del Artículo 32
- ADDED Requirements
- ADDED Requirements
- Requirement: Resolución documentada de discrepancias entre fuentes
- ADDED Requirements
- PanelDetalle.tsx
- types.ts
- Requirement: Tipos de intento y sus dos banderas
- Requirement: Cuánto falta para una calificación objetivo
- Requirement: El lienzo 3D tiene equivalente semántico
- Requirement: La materia seleccionada vive en la dirección
- Requirements
- Requirement: Cuánto falta para una calificación objetivo
- Requirement: Tipos de intento y sus dos banderas
- ADDED Requirements
- ADDED Requirements
- ADDED Requirements
- Requirement: La materia seleccionada vive en la dirección
- Requirements
- Requirement: Navegación con teclado
- Requirements
- ADDED Requirements
- Requirement: Registro de intentos desde el panel de la materia
- Requirement: Cabecera con índice y créditos
- Decisiones estructurales
- ADDED Requirements
- Requirement: Conversión de porcentaje a calificación
- Requirement: Conversión de porcentaje a calificación
- ADDED Requirements
- ADDED Requirements
- Requirement: Controles de cámara
- Calculadora.tsx
- estados.ts
- Requirement: Navegación con teclado
- Requirement: Selección con panel de detalle
- Leyenda.tsx
- indice.ts
- 2026-09-06-calculadora-nota-final/tasks.md
- Tema
- Requirement: Los tipos de intento especiales entran por el editor completo
- direccion.ts
- Normativa
- Decisions
- Decisions
- Decisions
- Decisions
- Requirement: Selección con panel de detalle
- ADDED Requirements
- Plan.tsx
- Requirement: Los filtros activos se muestran juntos
- definitiva.ts
- Requirement: El ángulo codifica el sector, con ancho proporcional
- Decisions
- Decisions
- Decisions
- Decisions
- Requirement: Búsqueda con enfoque de cámara
- Requirement: Los filtros activos se muestran juntos
- Requirement: Elección de la materia
- Pensum UNET · Grafo
- useTema.ts
- Requirements
- 2026-09-13-cromo-adaptable/tasks.md
- Direccion
- Requirement: Registro de intentos desde el panel de la materia
- Requirement: Navegación entre el grafo y la calculadora
- Requirement: Cabecera con índice y créditos
- 2026-09-13-plan-de-inscripcion/tasks.md
- ADDED Requirements
- 2026-09-06-indice-academico/tasks.md
- 2026-09-06-pensum-control-de-estudios/tasks.md
- 2026-09-13-accesibilidad-operable/tasks.md
- ADDED Requirements
- 2026-09-06-calculadora-nota-final/proposal.md
- 2026-09-06-indice-academico/proposal.md
- 2026-09-06-pensum-control-de-estudios/proposal.md
- 2026-09-06-pensum-graph-3d/proposal.md
- 2026-09-13-accesibilidad-operable/proposal.md
- 2026-09-13-cromo-adaptable/proposal.md
- 2026-09-13-estado-compartible/proposal.md
- 2026-09-13-plan-de-inscripcion/proposal.md
- Diseño Técnico: Sincronización E2E sin login
- diseno-minimalista-academico/proposal.md
- ADDED Requirements
- grafo-tactil-realista/proposal.md
- nodos-obsidian-academico/proposal.md
- plan-calculadora-practicos/proposal.md
- ADDED Requirements
- Decisions
- restricciones-materias-y-grafo-desktop/proposal.md
- AGENTS.md — Estándar de Agentes e Inteligencia de Código
- Requirement: Leyenda de sectores y tabla de compuertas
- Requirement: Evaluación de compuertas contra los créditos reales
- ADDED Requirements
- ADDED Requirements
- redisenio-tarjetas-multiplataforma/proposal.md
- refactor-production-ui-rules/proposal.md
- refactor-production-ui-rules/tasks.md
- AyudaTeclado.tsx
- NavMovil.tsx
- useTeclado
- Propuesta: Sincronización entre dispositivos sin inicio de sesión
- diseno-minimalista-academico/tasks.md
- redisenio-tarjetas-multiplataforma/tasks.md
- ADDED Requirements
- Pensum-UNET-Graph — CLAUDE.md
- Diseño: Calculadora Simple UNET
- calculadora-simple-unet/tasks.md
- grafo-tactil-realista/design.md
- grafo-tactil-realista/tasks.md
- nodos-obsidian-academico/design.md
- plan-calculadora-practicos/design.md
- plan-calculadora-practicos/tasks.md
- restricciones-materias-y-grafo-desktop/tasks.md
- useComboMaterias
- nodos-obsidian-academico/tasks.md
- refactor-production-ui-rules/design.md

## God Nodes (most connected - your core abstractions)
1. `App()` - 43 edges
2. `leerTokens()` - 35 edges
3. `PensumGraph` - 31 edges
4. `react` - 26 edges
5. `EstadoMateria` - 26 edges
6. `Historial` - 26 edges
7. `Sector` - 24 edges
8. `Materia` - 23 edges
9. `colorDeSector()` - 23 edges
10. `Intento` - 20 edges

## Surprising Connections (you probably didn't know these)
- `Open Questions` --references--> `Materia`  [INFERRED]
  openspec/changes/archive/2026-09-13-plan-de-inscripcion/design.md → src/data/types.ts
- `Las doce compuertas` --references--> `gateEnUC()`  [INFERRED]
  docs/02-modelo-de-datos.md → src/data/types.ts
- `Impact` --references--> `gateEnUC()`  [INFERRED]
  openspec/changes/archive/2026-09-06-indice-academico/proposal.md → src/data/types.ts
- `2. Cálculo del índice` --references--> `gateEnUC()`  [INFERRED]
  openspec/changes/archive/2026-09-06-indice-academico/tasks.md → src/data/types.ts
- `Impact` --references--> `gateEnUC()`  [INFERRED]
  openspec/changes/archive/2026-09-06-pensum-control-de-estudios/proposal.md → src/data/types.ts

## Import Cycles
- None detected.

## Communities (143 total, 4 thin omitted)

### Community 0 - "GrafoObsidian.tsx"
Cohesion: 0.13
Nodes (26): formatearUmbral(), aristas(), claveArista(), rolEnCono(), esMateriaVisible(), etapaDeportiva(), IDS_SERVICIO_COMUNITARIO, maxDeportivaVisible() (+18 more)

### Community 1 - "tipos.ts"
Cohesion: 0.20
Nodes (20): «U.C. aprobadas» y «U.C. del índice» son conjuntos distintos, admiteNota(), Intento, NOTA_APROBATORIA, NOTA_MAXIMA, NOTA_MINIMA, otorgaCreditos(), pesaEnIndice() (+12 more)

### Community 2 - "App.tsx"
Cohesion: 0.12
Nodes (29): react, almacenDelNavegador(), cargarHistorial(), guardarHistorial(), App(), GrafoReagraph, planInicial(), Boton() (+21 more)

### Community 3 - "tablaConversion.ts"
Cohesion: 0.25
Nodes (15): calificacionesDeLaEscala(), esNotaDeEscala(), notaDePorcentaje(), notaDePuntaje(), PORCENTAJE_MAXIMO, PORCENTAJE_MINIMO, porcentajeMinimoDeNota(), redondearDecima() (+7 more)

### Community 4 - "Requirement: Selección con panel de detalle"
Cohesion: 0.06
Nodes (55): El respaldo no es un extra, Persistencia, Qué puede salir mal, y qué hace la aplicación, Tareas: Sincronización entre dispositivos (Opción 1), Almacen, borrarHistorial(), CLAVE, esHistorial() (+47 more)

### Community 5 - "Requirements"
Cohesion: 0.06
Nodes (56): Determinismo, El orden de los sectores no es alfabético, El tamaño de los nodos se deriva, no se fija, Encuadre calculado, no ajustado a ojo, Parámetros del layout, Referencias visibles, 1. Andamiaje del proyecto, 3. Validación del dataset (+48 more)

### Community 6 - "ADDED Requirements"
Cohesion: 0.11
Nodes (28): Context, materias, pensum, Gate, Arista, buscar(), clasificarArista(), Cono (+20 more)

### Community 7 - "Requirement: Navegación con teclado"
Cohesion: 0.12
Nodes (23): devDependencies, tailwindcss@^4.3.3, @types/d3-force@^3.0.10, @types/node@^26.4.1, @types/qrcode@^1.5.6, @types/react@^19.2.18, @types/react-dom@^19.2.7, @types/three@^0.185.4 (+15 more)

### Community 8 - "validate.ts"
Cohesion: 0.07
Nodes (35): Cifras del dataset, Las doce compuertas, Los nueve sectores, Los tres tipos de relación, Modelo de datos, Procedencia de los datos, Una materia, Validación del dataset (+27 more)

### Community 9 - "Requirements"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, isolatedModules, jsx, lib, module, moduleDetection (+12 more)

### Community 10 - "Requirement: Validación normativa del Artículo 32"
Cohesion: 0.11
Nodes (18): dependencies, d3-force@^3.0.1, graphology@^0.26.0, graphology-dag@^0.4.1, graphology-traversal@^0.3.1, qrcode@^1.5.4, react@^19.2.8, react-dom@^19.2.8 (+10 more)

### Community 11 - "Requirement: Validación normativa del Artículo 32"
Cohesion: 0.14
Nodes (13): compilerOptions, isolatedModules, lib, module, moduleDetection, moduleResolution, noEmit, skipLibCheck (+5 more)

### Community 12 - "ADDED Requirements"
Cohesion: 0.46
Nodes (7): asegurarTabla(), GET(), json(), obtenerSql(), PUT(), @neondatabase/serverless@^1.2.2, @neondatabase/serverless

### Community 13 - "App.tsx"
Cohesion: 0.29
Nodes (6): @tailwindcss/vite@^4.3.3, @vitejs/plugin-react@^5.2.0, vitest@^3.2.7, @tailwindcss/vite, @vitejs/plugin-react, vitest

### Community 14 - "ADDED Requirements"
Cohesion: 0.29
Nodes (7): scripts, build, dev, preview, test, test:watch, validate

### Community 15 - "Interfaz"
Cohesion: 0.07
Nodes (28): Bajo el umbral no se degrada el grafo: se ofrece otra cosa, Colapsar antes que encoger, Componentes, El ancho del panel tenía tres definiciones, El anillo de foco, El buscador se opera sin soltar el teclado, El conversor existe para no anidar actividades, El cromo se reacomoda por tramos (+20 more)

### Community 18 - "Requirement: Elección de la materia"
Cohesion: 0.04
Nodes (47): pestana-calculadora Specification, Purpose, Requirement: Avisos normativos visibles, Requirement: Captura del plan y de las calificaciones, Requirement: Conversor de porcentaje a calificación, Requirement: Elección de la materia, Requirement: Navegación entre el grafo y la calculadora, Requirement: Presentación de los resultados (+39 more)

### Community 19 - "Requirement: Selección con panel de detalle"
Cohesion: 0.05
Nodes (42): graph-interaction Specification, Purpose, Requirement: Búsqueda con enfoque de cámara, Requirement: Etiquetas visibles solo cuando aportan, Requirement: Hover ilumina el cono de dependencias, Requirement: Leyenda de sectores y tabla de compuertas, Requirement: Navegación desde el panel, Requirement: Procedencia de los datos visible (+34 more)

### Community 20 - "Requirements"
Cohesion: 0.05
Nodes (42): pensum-dataset Specification, Purpose, Requirement: Compuertas por créditos como atributo del nodo, Requirement: Correquisitos separados de prelaciones, Requirement: Esquema de materia, Requirement: Las unidades de crédito de las materias suman el total de la carrera, Requirement: Línea de Actividad Deportiva, Requirement: Resolución documentada de discrepancias entre fuentes (+34 more)

### Community 21 - "ADDED Requirements"
Cohesion: 0.05
Nodes (40): ADDED Requirements, Requirement: Avisos normativos visibles, Requirement: Captura del plan y de las calificaciones, Requirement: Conversor de porcentaje a calificación, Requirement: Elección de la materia, Requirement: Navegación entre el grafo y la calculadora, Requirement: Presentación de los resultados, Requirement: Registrar la definitiva en el historial (+32 more)

### Community 22 - "Requirement: Navegación con teclado"
Cohesion: 0.05
Nodes (36): graph-navigation Specification, Purpose, Requirement: Controles de cámara, Requirement: Etiquetas sin solapamiento, Requirement: Navegación con teclado, Requirement: Recorrido por semestre, Requirement: Referencias visibles de la geometría, Requirements (+28 more)

### Community 23 - "Requirements"
Cohesion: 0.05
Nodes (36): orbital-graph-view Specification, Purpose, Requirement: Cámara orbital, Requirement: El radio codifica el semestre, Requirement: El ángulo codifica el sector, con ancho proporcional, Requirement: La elevación desambigua colisiones, Requirement: Layout analítico determinista, Requirement: Render diferenciado de tipos de arista (+28 more)

### Community 24 - "Requirements"
Cohesion: 0.06
Nodes (35): indice-academico Specification, Purpose, Requirement: El cálculo es independiente del navegador, Requirement: Evaluación de compuertas contra los créditos reales, Requirement: Nota efectiva según el Artículo 49, Requirement: Redondeo del Artículo 55, Requirement: Umbrales normativos, Requirement: Unidades de crédito aprobadas (+27 more)

### Community 25 - "Requirement: Validación normativa del Artículo 32"
Cohesion: 0.06
Nodes (35): plan-de-evaluacion Specification, Purpose, Requirement: Modelo del plan de evaluación, Requirement: Plan inicial sugerido, Requirement: Ponderaciones completas, Requirement: Un parcial se puede registrar en puntos de 0 a 100, Requirement: Validación de la calificación de un parcial, Requirement: Validación normativa del Artículo 32 (+27 more)

### Community 26 - "Requirement: Validación normativa del Artículo 32"
Cohesion: 0.06
Nodes (33): ADDED Requirements, Requirement: Modelo del plan de evaluación, Requirement: Plan inicial sugerido, Requirement: Ponderaciones completas, Requirement: Un parcial se puede registrar en puntos de 0 a 100, Requirement: Validación de la calificación de un parcial, Requirement: Validación normativa del Artículo 32, Scenario: Calificación válida (+25 more)

### Community 27 - "ADDED Requirements"
Cohesion: 0.06
Nodes (33): ADDED Requirements, Requirement: El cálculo es independiente del navegador, Requirement: Evaluación de compuertas contra los créditos reales, Requirement: Nota efectiva según el Artículo 49, Requirement: Redondeo del Artículo 55, Requirement: Umbrales normativos, Requirement: Unidades de crédito aprobadas, Requirement: Índice académico acumulado (+25 more)

### Community 28 - "ADDED Requirements"
Cohesion: 0.06
Nodes (31): ADDED Requirements, Requirement: Cámara orbital, Requirement: El radio codifica el semestre, Requirement: El ángulo codifica el sector, con ancho proporcional, Requirement: La elevación desambigua colisiones, Requirement: Layout analítico determinista, Requirement: Render diferenciado de tipos de arista, Requirement: Tokens de color compartidos entre Tailwind y la escena 3D (+23 more)

### Community 29 - "Requirement: Resolución documentada de discrepancias entre fuentes"
Cohesion: 0.06
Nodes (30): ADDED Requirements, MODIFIED Requirements, Requirement: Las unidades de crédito de las materias suman el total de la carrera, Requirement: Línea de Actividad Deportiva, Requirement: Resolución documentada de discrepancias entre fuentes, Requirement: Taxonomía de sectores de conocimiento, Requirement: Validación de integridad del dataset, Scenario: Coherencia temporal de las prelaciones (+22 more)

### Community 30 - "ADDED Requirements"
Cohesion: 0.07
Nodes (29): ADDED Requirements, Requirement: Búsqueda con enfoque de cámara, Requirement: Etiquetas visibles solo cuando aportan, Requirement: Hover ilumina el cono de dependencias, Requirement: Leyenda de sectores y tabla de compuertas, Requirement: Navegación desde el panel, Requirement: Procedencia de los datos visible, Requirement: Selección con panel de detalle (+21 more)

### Community 31 - "PanelDetalle.tsx"
Cohesion: 0.16
Nodes (24): La API del grafo, totalHoras(), desbloqueaDirecto(), prelacionesDirectas(), NOMBRE_ESTADO, Buscador(), Chip(), ChipsFiltro() (+16 more)

### Community 32 - "types.ts"
Cohesion: 0.15
Nodes (25): 2. Dataset del pensum, Discrepancia, Fuente, Horas, Inferencia, Materia, Pensum, PensumMeta (+17 more)

### Community 33 - "Requirement: Tipos de intento y sus dos banderas"
Cohesion: 0.07
Nodes (28): historial-academico Specification, Purpose, Requirement: El historial es una secuencia de intentos por materia, Requirement: Esquema persistido versionado, Requirement: Estado derivado de cada materia, Requirement: Tipos de intento y sus dos banderas, Requirements, Scenario: Aprobada (+20 more)

### Community 34 - "Requirement: Cuánto falta para una calificación objetivo"
Cohesion: 0.07
Nodes (28): nota-definitiva Specification, Purpose, Requirement: Aporte ponderado de cada parcial, Requirement: Calificación definitiva, Requirement: Cuánto falta para una calificación objetivo, Requirement: El cálculo es independiente del navegador, Requirement: Rango posible de la definitiva, Requirements (+20 more)

### Community 35 - "Requirement: El lienzo 3D tiene equivalente semántico"
Cohesion: 0.07
Nodes (27): accesibilidad-operable Specification, Purpose, Requirement: El lienzo 3D tiene equivalente semántico, Requirement: Indicador de foco visible en todo control, Requirement: Los atajos de teclado son visibles en la interfaz, Requirement: Ningún estado se comunica solo por color, Requirement: Se respeta la preferencia de movimiento reducido, Requirements (+19 more)

### Community 36 - "Requirement: La materia seleccionada vive en la dirección"
Cohesion: 0.07
Nodes (27): estado-compartible Specification, Purpose, Requirement: El historial del navegador no se llena de selecciones, Requirement: La materia seleccionada vive en la dirección, Requirement: Los filtros viven en la dirección, Requirement: Un fragmento inválido nunca rompe la aplicación, Requirement: Una sola fuente de verdad para el estado direccionado, Requirements (+19 more)

### Community 37 - "Requirements"
Cohesion: 0.07
Nodes (27): graph-model Specification, Purpose, Requirement: Búsqueda de materias, Requirement: Clasificación de aristas por cruce de sector, Requirement: Cono de ancestros, Requirement: Cono de descendientes, Requirement: Construcción del grafo desde el dataset, Requirement: El modelo es independiente del render (+19 more)

### Community 38 - "Requirement: Cuánto falta para una calificación objetivo"
Cohesion: 0.07
Nodes (26): ADDED Requirements, Requirement: Aporte ponderado de cada parcial, Requirement: Calificación definitiva, Requirement: Cuánto falta para una calificación objetivo, Requirement: El cálculo es independiente del navegador, Requirement: Rango posible de la definitiva, Scenario: Aporte de un no presentado, Scenario: Aporte de un parcial evaluado (+18 more)

### Community 39 - "Requirement: Tipos de intento y sus dos banderas"
Cohesion: 0.07
Nodes (26): ADDED Requirements, Requirement: El historial es una secuencia de intentos por materia, Requirement: Esquema persistido versionado, Requirement: Estado derivado de cada materia, Requirement: Tipos de intento y sus dos banderas, Scenario: Aprobada, Scenario: Bloqueada por crédito, Scenario: Bloqueada por prelación (+18 more)

### Community 40 - "ADDED Requirements"
Cohesion: 0.07
Nodes (26): ADDED Requirements, Requirement: Compuertas por créditos como atributo del nodo, Requirement: Correquisitos separados de prelaciones, Requirement: Esquema de materia, Requirement: Resolución documentada de discrepancias entre fuentes, Requirement: Taxonomía de sectores de conocimiento, Requirement: Validación de integridad del dataset, Scenario: Cobertura completa de compuertas (+18 more)

### Community 41 - "ADDED Requirements"
Cohesion: 0.08
Nodes (25): ADDED Requirements, Requirement: Búsqueda de materias, Requirement: Clasificación de aristas por cruce de sector, Requirement: Cono de ancestros, Requirement: Cono de descendientes, Requirement: Construcción del grafo desde el dataset, Requirement: El modelo es independiente del render, Requirement: Orden topológico y profundidad (+17 more)

### Community 42 - "ADDED Requirements"
Cohesion: 0.08
Nodes (25): ADDED Requirements, Requirement: El lienzo 3D tiene equivalente semántico, Requirement: Indicador de foco visible en todo control, Requirement: Los atajos de teclado son visibles en la interfaz, Requirement: Ningún estado se comunica solo por color, Requirement: Se respeta la preferencia de movimiento reducido, Scenario: Bloqueo por prelación frente a bloqueo por crédito, Scenario: Controles sobre el cromo translúcido (+17 more)

### Community 43 - "Requirement: La materia seleccionada vive en la dirección"
Cohesion: 0.08
Nodes (25): ADDED Requirements, Requirement: El historial del navegador no se llena de selecciones, Requirement: La materia seleccionada vive en la dirección, Requirement: Los filtros viven en la dirección, Requirement: Un fragmento inválido nunca rompe la aplicación, Requirement: Una sola fuente de verdad para el estado direccionado, Scenario: Cambiar de vista sí se recuerda, Scenario: Cerrar el panel actualiza la dirección (+17 more)

### Community 44 - "Requirements"
Cohesion: 0.08
Nodes (25): cromo-adaptable Specification, Purpose, Requirement: El ancho del panel tiene una sola definición, Requirement: El panel de detalle se adapta al ancho, Requirement: Las islas del cromo no se solapan en ningún ancho ofrecido, Requirement: Tramos de ancho declarados, Requirement: Vista por defecto bajo el umbral del grafo, Requirements (+17 more)

### Community 45 - "Requirement: Navegación con teclado"
Cohesion: 0.08
Nodes (24): ADDED Requirements, Requirement: Controles de cámara, Requirement: Etiquetas sin solapamiento, Requirement: Navegación con teclado, Requirement: Recorrido por semestre, Requirement: Referencias visibles de la geometría, Scenario: Aislar un semestre, Scenario: Cono denso legible (+16 more)

### Community 46 - "Requirements"
Cohesion: 0.08
Nodes (24): Purpose, Requirement: El pensum como lista agrupada por semestre, Requirement: Filtrar la lista por estado, Requirement: La lista es la vista de reserva cuando el grafo no es viable, Requirement: La lista es operable solo con teclado y expuesta semánticamente, Requirement: La lista no abre su propia fuente de verdad, Requirement: Navegación entre la lista y el resto de la aplicación, Requirements (+16 more)

### Community 47 - "ADDED Requirements"
Cohesion: 0.08
Nodes (23): ADDED Requirements, Requirement: El ancho del panel tiene una sola definición, Requirement: El panel de detalle se adapta al ancho, Requirement: Las islas del cromo no se solapan en ningún ancho ofrecido, Requirement: Tramos de ancho declarados, Requirement: Vista por defecto bajo el umbral del grafo, Scenario: Arranque en pantalla estrecha, Scenario: El cromo cede el sitio en ambos casos (+15 more)

### Community 48 - "Requirement: Registro de intentos desde el panel de la materia"
Cohesion: 0.08
Nodes (23): captura-de-notas Specification, Purpose, Requirement: Escala 1 a 9 entera, Requirement: Registro de intentos desde el panel de la materia, Requirement: Respaldo y restauración del historial, Requirement: Tipos de intento especiales, Requirements, Scenario: Advertencia de fragilidad (+15 more)

### Community 49 - "Requirement: Cabecera con índice y créditos"
Cohesion: 0.08
Nodes (23): progreso-en-grafo Specification, Purpose, Requirement: Cabecera con índice y créditos, Requirement: El grafo se colorea por estado, Requirement: Filtrar por estado, Requirement: Las compuertas se vuelven personales, Requirements, Scenario: Actualización inmediata (+15 more)

### Community 50 - "Decisiones estructurales"
Cohesion: 0.09
Nodes (21): Arquitectura, Decisiones estructurales, El DAG contiene solo prelaciones, El estado de una materia nunca se persiste, El historial se carga durante el render, no en un efecto, Enrutado por fragmento, sin dependencia, Flujo de datos, La frontera que ordena todo (+13 more)

### Community 51 - "ADDED Requirements"
Cohesion: 0.09
Nodes (22): ADDED Requirements, Requirement: El pensum como lista agrupada por semestre, Requirement: Filtrar la lista por estado, Requirement: La lista es la vista de reserva cuando el grafo no es viable, Requirement: La lista es operable solo con teclado y expuesta semánticamente, Requirement: La lista no abre su propia fuente de verdad, Requirement: Navegación entre la lista y el resto de la aplicación, Scenario: Agregados por semestre (+14 more)

### Community 52 - "Requirement: Conversión de porcentaje a calificación"
Cohesion: 0.09
Nodes (22): Purpose, Requirement: Conversión de calificación a porcentaje, Requirement: Conversión de porcentaje a calificación, Requirement: Conversión desde un puntaje sobre un máximo arbitrario, Requirement: La tabla del Artículo 42 se almacena como dato, Requirements, Scenario: Calificación de doble porcentaje, Scenario: Ida y vuelta (+14 more)

### Community 53 - "Requirement: Conversión de porcentaje a calificación"
Cohesion: 0.10
Nodes (20): ADDED Requirements, Requirement: Conversión de calificación a porcentaje, Requirement: Conversión de porcentaje a calificación, Requirement: Conversión desde un puntaje sobre un máximo arbitrario, Requirement: La tabla del Artículo 42 se almacena como dato, Scenario: Calificación de doble porcentaje, Scenario: Ida y vuelta, Scenario: La conversión no es lineal (+12 more)

### Community 54 - "ADDED Requirements"
Cohesion: 0.10
Nodes (19): ADDED Requirements, Requirement: Escala 1 a 9 entera, Requirement: Registro de intentos desde el panel de la materia, Requirement: Respaldo y restauración del historial, Requirement: Tipos de intento especiales, Scenario: Advertencia de fragilidad, Scenario: Corregir un intento, Scenario: El retiro exige precisar su tipo (+11 more)

### Community 55 - "ADDED Requirements"
Cohesion: 0.10
Nodes (19): ADDED Requirements, Requirement: Cabecera con índice y créditos, Requirement: El grafo se colorea por estado, Requirement: Filtrar por estado, Requirement: Las compuertas se vuelven personales, Scenario: Actualización inmediata, Scenario: Aislar lo inscribible, Scenario: Bloqueo por prelación y por crédito se distinguen (+11 more)

### Community 56 - "Requirement: Controles de cámara"
Cohesion: 0.10
Nodes (19): MODIFIED Requirements, Requirement: Controles de cámara, Requirement: Etiquetas sin solapamiento, Requirement: Recorrido por semestre, Scenario: Aislar un semestre, Scenario: Cono denso legible, Scenario: El panel no tapa etiquetas, Scenario: La lista del semestre no desborda (+11 more)

### Community 57 - "Calculadora.tsx"
Cohesion: 0.16
Nodes (17): EstadoPonderaciones, estaPendiente(), MAX_PARCIALES, MAX_PUNTOS, MIN_PARCIALES, MIN_PUNTOS, PlanEvaluacion, planSugerido() (+9 more)

### Community 58 - "estados.ts"
Cohesion: 0.21
Nodes (12): Del índice al grafo: los cinco estados, D7 — La lista no calcula nada, calcular(), estadoDeMateria(), estadosDeTodas(), materiasDisponibles(), estaAprobada(), resumen() (+4 more)

### Community 59 - "Requirement: Navegación con teclado"
Cohesion: 0.11
Nodes (18): MODIFIED Requirements, Requirement: Controles de cámara, Requirement: Navegación con teclado, Scenario: Atajo de enfoque de la búsqueda, Scenario: El atajo no se dispara al escribir, Scenario: El control de rotación sigue disponible, Scenario: El teclado no interfiere con la búsqueda, Scenario: Entrar sin selección previa (+10 more)

### Community 60 - "Requirement: Selección con panel de detalle"
Cohesion: 0.11
Nodes (17): MODIFIED Requirements, Requirement: Hover ilumina el cono de dependencias, Requirement: Selección con panel de detalle, Scenario: Acertar con el dedo, Scenario: Ampliar el acierto no agranda el nodo, Scenario: Ancestros y descendientes se distinguen entre sí, Scenario: Arrastrar no selecciona, Scenario: Campos ausentes (+9 more)

### Community 61 - "Leyenda.tsx"
Cohesion: 0.20
Nodes (15): gateEnUC(), ResultadoSync, evaluarCompuerta(), Resumen, Historial, Props, Leyenda(), Pestana (+7 more)

### Community 62 - "indice.ts"
Cohesion: 0.19
Nodes (15): D4 — Solo los intentos que pesan cuentan como «veces cursada», detalleIndice(), EstadoCompuerta, INDICE_CUADRO_HONOR, INDICE_GRADUACION, INDICE_PERMANENCIA, indiceAcumulado(), notaEfectiva() (+7 more)

### Community 63 - "2026-09-06-calculadora-nota-final/tasks.md"
Cohesion: 0.13
Nodes (14): 1. Tabla de conversión del Artículo 42, 2. Plan de evaluación y validaciones, 3. Cálculo de la definitiva, 4. Enrutado por hash, 5. La pestaña, 6. Cierre del circuito con el índice, 7. Cierre, 8. Captura en la escala de 0 a 100 (+6 more)

### Community 64 - "Tema"
Cohesion: 0.22
Nodes (13): 2. La ruta y el armazón de la vista, BarraSuperior(), Props, Vista, Props, ETIQUETA, PestanasVista(), Props (+5 more)

### Community 65 - "Requirement: Los tipos de intento especiales entran por el editor completo"
Cohesion: 0.12
Nodes (15): captura-masiva Specification, Purpose, Requirement: Los tipos de intento especiales entran por el editor completo, Requirement: Registrar la nota desde la fila de la lista, Requirement: Una materia con historial nunca se sobrescribe desde la lista, Requirements, Scenario: Cargar un semestre completo, Scenario: El editor desplegado no saca al usuario de la lista (+7 more)

### Community 66 - "direccion.ts"
Cohesion: 0.23
Nodes (13): ESTADOS, DIRECCION_INICIAL, ES_ESTADO, ES_SECTOR, escribirDireccion(), estadoValido(), hayFiltros(), leerDireccion() (+5 more)

### Community 67 - "Normativa"
Cohesion: 0.13
Nodes (15): Acotar la escala absorbe un caso especial, Calificación definitiva (Art. 39, 40, 41), «¿Cuánto me falta?», Dos redondeos encadenados (Art. 55), El Art. 49 tiene una sola regla, no dos, La cadena completa, Normativa, Para aprobar hacen falta 4,50, no 5,00 (+7 more)

### Community 68 - "Decisions"
Cohesion: 0.13
Nodes (14): Context, D1 — La Tabla 1 se transcribe como dato; calcularla estaría mal, D2 — La frontera para aprobar es 4,50, D3 — NP consume su ponderación; y el acotado a 1 absorbe el caso extremo, D4 — Cada aporte se redondea a dos decimales antes de sumar, D5 — El Art. 32 se avisa, no se bloquea, D6 — Sin las ponderaciones completas no se inventa una definitiva, D7 — El plan es borrador; la definitiva es el hecho duradero (+6 more)

### Community 69 - "Decisions"
Cohesion: 0.13
Nodes (14): Context, D1 — Tres tramos con nombre, no breakpoints sueltos, D2 — El tramo se mide con `ResizeObserver`, y `App` es quien decide, D3 — El ancho del panel sale de `GrafoOrbital` y se vuelve dato, D4 — Bajo el umbral no se degrada el grafo: se ofrece otra cosa, D5 — Colapsar antes que encoger, D6 — El área de acierto se separa de la geometría visible, D7 — Tocar y orbitar son gestos distintos (+6 more)

### Community 70 - "Decisions"
Cohesion: 0.14
Nodes (13): Context, D1 — El historial es una lista de intentos, no una nota, D2 — Las dos reglas del Art. 49 son la misma regla, D3 — Dos banderas por intento, nunca una, D5 — El redondeo del Art. 55 no es `toFixed`, D6 — Estado derivado, nunca almacenado, D7 — El cálculo es puro; la persistencia es una capa aparte, D8 — `localStorage` versionado, con export/import como red de seguridad (+5 more)

### Community 71 - "Decisions"
Cohesion: 0.14
Nodes (13): Context, D1 — Fusión de fuentes: el Canva manda, el PDF aporta códigos, D2 — Las compuertas por créditos son atributo del nodo, no arista, D3 — Layout analítico determinista, no simulación de física, D4 — Sunburst orbital: radio = semestre, ángulo = sector, ancho ∝ nº de materias, D5 — La taxonomía de sectores se deriva de los códigos departamentales, D6 — `react-force-graph-3d` ahora, `react-three-fiber` como puerta de salida, D7 — Tokens de color en CSS variables, consumidos por los dos mundos (+5 more)

### Community 72 - "Requirement: Selección con panel de detalle"
Cohesion: 0.14
Nodes (13): MODIFIED Requirements, Requirement: Selección con panel de detalle, Scenario: Acertar con el dedo, Scenario: Ampliar el acierto no agranda el nodo, Scenario: Arrastrar no selecciona, Scenario: Campos ausentes, Scenario: Cerrar la selección, Scenario: El cono persiste con la selección (+5 more)

### Community 73 - "ADDED Requirements"
Cohesion: 0.14
Nodes (13): ADDED Requirements, Requirement: Los tipos de intento especiales entran por el editor completo, Requirement: Registrar la nota desde la fila de la lista, Requirement: Una materia con historial nunca se sobrescribe desde la lista, Scenario: Cargar un semestre completo, Scenario: El editor desplegado no saca al usuario de la lista, Scenario: El índice se recalcula al vuelo, Scenario: La escala es la misma que la del panel (+5 more)

### Community 74 - "Plan.tsx"
Cohesion: 0.22
Nodes (10): Context, Decisions, formatearNota(), CLASE_ESTADO, EditorEnFila(), FilaMateria(), Filtros(), GrupoSemestre() (+2 more)

### Community 75 - "Requirement: Los filtros activos se muestran juntos"
Cohesion: 0.14
Nodes (13): filtros-visibles Specification, Purpose, Requirement: Los filtros activos se muestran juntos, Requirement: Los filtros se quitan desde donde se ven, Requirements, Scenario: Coherencia con el control de origen, Scenario: El grafo atenuado siempre tiene explicación, Scenario: Equivalencia con el teclado (+5 more)

### Community 76 - "definitiva.ts"
Cohesion: 0.27
Nodes (10): NOTA_MAXIMA, NOTA_MINIMA, DEFINITIVA_APROBATORIA, definitivaDeSuma(), evaluar(), promedioPonderado(), Resultado, esPuntosValidos() (+2 more)

### Community 77 - "Requirement: El ángulo codifica el sector, con ancho proporcional"
Cohesion: 0.15
Nodes (12): MODIFIED Requirements, Requirement: El ángulo codifica el sector, con ancho proporcional, Requirement: La elevación desambigua colisiones, Scenario: Amplitud proporcional al peso del sector, Scenario: El sector nuevo no rompe las adyacencias existentes, Scenario: El tamaño de los nodos se reajusta solo, Scenario: Escalonamiento simétrico, Scenario: La línea deportiva forma un brazo sin aristas (+4 more)

### Community 78 - "Decisions"
Cohesion: 0.15
Nodes (12): D1 — Segmento para la materia, parámetros para los filtros, D2 — El fragmento se analiza con una función pura y probada, D3 — El fragmento es la única fuente de verdad, no una copia sincronizada, D4 — `push` para vistas, `replace` para selección y filtros, D5 — `materiaCalculada` y `seleccion` se funden, D6 — Los chips van bajo la cabecera, y solo muestran y quitan, D7 — El enfoque inicial por enlace se dispara una vez, Decisions (+4 more)

### Community 79 - "Decisions"
Cohesion: 0.15
Nodes (12): Context, D1 — Tercera vista, no un panel dentro del grafo, D2 — `SelectorNota` y `FormularioIntento` se extraen, no se copian, D3 — La captura rápida solo escribe donde no hay nada, D4 — El tipo por defecto es `regular`; lo demás baja al editor, D5 — La celda de inscribibles, y el vacío como invitación, D6 — WebGL se detecta antes de montar la escena, Decisions (+4 more)

### Community 80 - "Decisions"
Cohesion: 0.17
Nodes (11): Context, D1 — Control de Estudios manda sobre las otras dos fuentes, D2 — Los identificadores no se tocan; solo cambia `codigo`, D3 — La Actividad Deportiva es un sector propio, D4 — El total de la carrera pasa a 178 U.C., D5 — La invariante que faltaba: las U.C. deben sumar el total, D6 — Los siete códigos que faltan se declaran vacíos, no inventados, Decisions (+3 more)

### Community 81 - "Decisions"
Cohesion: 0.17
Nodes (11): Context, D1 — El foco se define una vez, en `index.css`, junto a los tokens, D4 — Movimiento reducido: limita lo que la app inicia, no lo que el usuario pide, D5 — El lienzo se anuncia y delega; no se hace navegable, D6 — El anuncio de selección tiene que ser educado, D7 — Los atajos se exponen en la interfaz, Decisions, Goals / Non-Goals (+3 more)

### Community 82 - "Requirement: Búsqueda con enfoque de cámara"
Cohesion: 0.17
Nodes (11): MODIFIED Requirements, Requirement: Búsqueda con enfoque de cámara, Scenario: Búsqueda incremental, Scenario: Búsqueda insensible a acentos, Scenario: El recorrido no se sale de la lista, Scenario: Elegir con Enter, Scenario: Enfoque al elegir un resultado, Scenario: Escape cierra la lista antes de limpiar (+3 more)

### Community 83 - "Requirement: Los filtros activos se muestran juntos"
Cohesion: 0.17
Nodes (11): ADDED Requirements, Requirement: Los filtros activos se muestran juntos, Requirement: Los filtros se quitan desde donde se ven, Scenario: Coherencia con el control de origen, Scenario: El grafo atenuado siempre tiene explicación, Scenario: Equivalencia con el teclado, Scenario: Filtros de origen distinto, Scenario: Quitar todos (+3 more)

### Community 84 - "Requirement: Elección de la materia"
Cohesion: 0.18
Nodes (10): MODIFIED Requirements, Requirement: Elección de la materia, Scenario: Cambiar de materia en la calculadora actualiza la dirección, Scenario: Elegir materia, Scenario: Enlace directo a la calculadora de una materia, Scenario: La materia cruza de la calculadora al grafo, Scenario: La materia cruza del grafo a la calculadora, Scenario: Materia sin unidades de crédito (+2 more)

### Community 85 - "Pensum UNET · Grafo"
Cohesion: 0.18
Nodes (10): Deuda de datos — pendiente de confirmar con Control de Estudios, Dónde vive tu historial, Editar el pensum, El diseño en una frase, Estructura, Fuera de alcance por ahora, La cadena completa de la norma, Pensum UNET · Grafo (+2 more)

### Community 86 - "useTema.ts"
Cohesion: 0.29
Nodes (7): Context, Decisions, Goals / Non-Goals, Risks / Trade-offs, CLAVE_TEMA, temaInicial(), useTema()

### Community 87 - "Requirements"
Cohesion: 0.20
Nodes (9): Purpose, Requirement: Cifrado y derivación de llaves en cliente, Requirement: Fusión sin pérdida al vincular dispositivos, Requirement: Sincronización vía API y manejo de errores, Requirements, Scenario: Cifrar y descifrar un historial, Scenario: Fusión de historiales disjuntos y solapados, Scenario: Vinculación por URL `#sync=<llave>` (+1 more)

### Community 88 - "2026-09-13-cromo-adaptable/tasks.md"
Cohesion: 0.22
Nodes (8): 1. El ancho del panel como valor único, 2. Los tramos, 3. Reflujo del tramo compacto, 4. El panel como hoja inferior, 5. Vista por defecto bajo el umbral, 6. Interacción táctil del grafo, 7. Cierre, Tramo

### Community 89 - "Direccion"
Cohesion: 0.25
Nodes (8): 1. La dirección como dato puro, 2. La vista sobre la nueva representación, 3. La materia en la dirección, 4. La materia compartida con la calculadora, 5. Los filtros en la dirección, 6. Chips de filtro activo, 7. Cierre, Direccion

### Community 90 - "Requirement: Registro de intentos desde el panel de la materia"
Cohesion: 0.22
Nodes (8): MODIFIED Requirements, Requirement: Registro de intentos desde el panel de la materia, Scenario: Corregir un intento, Scenario: El historial no depende de por dónde se capturó, Scenario: Eliminar un intento, Scenario: Registrar el primer intento, Scenario: Registrar una repetición, Scenario: Una sola definición de la escala

### Community 91 - "Requirement: Navegación entre el grafo y la calculadora"
Cohesion: 0.22
Nodes (8): MODIFIED Requirements, Requirement: Navegación entre el grafo y la calculadora, Scenario: Enlace directo, Scenario: Entrar a la calculadora, Scenario: Entrar a la lista, Scenario: Fragmento desconocido, Scenario: Retroceso del navegador, Scenario: Vista por defecto

### Community 92 - "Requirement: Cabecera con índice y créditos"
Cohesion: 0.22
Nodes (8): MODIFIED Requirements, Requirement: Cabecera con índice y créditos, Scenario: Actualización inmediata, Scenario: Créditos sobre el total, Scenario: Lo inscribible es un control, Scenario: Materias inscribibles a la vista, Scenario: Sin historial, Scenario: Índice con señal de umbral

### Community 93 - "2026-09-13-plan-de-inscripcion/tasks.md"
Cohesion: 0.22
Nodes (8): 1. Extraer las piezas de captura, 3. La lista en solo lectura, 4. Filtrado por estado compartido, 5. Navegación desde la lista, 6. Captura por fila, 7. Lo inscribible en la cabecera, 8. La lista como vista de reserva, 9. Cierre

### Community 94 - "ADDED Requirements"
Cohesion: 0.22
Nodes (8): ADDED Requirements, Requirement: Desbloqueo progresivo de Actividades Deportivas, Requirement: Evaluación binaria para Servicio Comunitario, Requirement: Vista de grafo exclusiva para desktop, Scenario: Acceso desde móvil o tablet de baja resolución, Scenario: Estudiante con Actividad Deportiva III aprobada, Scenario: Estudiante sin actividades deportivas registradas, Scenario: Registro de intento en Servicio Comunitario

### Community 95 - "2026-09-06-indice-academico/tasks.md"
Cohesion: 0.25
Nodes (7): 1. Modelo del historial, 2. Cálculo del índice, 3. Estados derivados, 4. Persistencia, 5. Captura desde el panel, 6. Progreso en el grafo, 7. Cierre

### Community 96 - "2026-09-06-pensum-control-de-estudios/tasks.md"
Cohesion: 0.25
Nodes (7): 1. Total de la carrera y la invariante que faltaba, 2. Correcciones contra Control de Estudios, 3. Línea de Actividad Deportiva, 4. Metadatos y procedencia, 5. Validaciones y pruebas, 6. Comprobación de punta a punta, 7. Cierre

### Community 97 - "2026-09-13-accesibilidad-operable/tasks.md"
Cohesion: 0.25
Nodes (7): 1. Foco visible, 2. Movimiento reducido, 3. Buscador operable con teclado, 4. Atajo de enfoque de la búsqueda, 5. Estado en texto y atajos visibles, 6. Semántica del lienzo, 7. Cierre

### Community 98 - "ADDED Requirements"
Cohesion: 0.25
Nodes (7): ADDED Requirements, Requirement: Cifrado y derivación de llaves en cliente, Requirement: Fusión sin pérdida al vincular dispositivos, Requirement: Sincronización vía API y manejo de errores, Scenario: Cifrar y descifrar un historial, Scenario: Fusión de historiales disjuntos y solapados, Scenario: Vinculación por URL `#sync=<llave>`

### Community 99 - "2026-09-06-calculadora-nota-final/proposal.md"
Cohesion: 0.29
Nodes (6): Capabilities, Impact, Modified Capabilities, New Capabilities, What Changes, Why

### Community 100 - "2026-09-06-indice-academico/proposal.md"
Cohesion: 0.29
Nodes (6): Capabilities, Impact, Modified Capabilities, New Capabilities, What Changes, Why

### Community 101 - "2026-09-06-pensum-control-de-estudios/proposal.md"
Cohesion: 0.29
Nodes (6): Capabilities, Impact, Modified Capabilities, New Capabilities, What Changes, Why

### Community 102 - "2026-09-06-pensum-graph-3d/proposal.md"
Cohesion: 0.29
Nodes (6): Capabilities, Impact, Modified Capabilities, New Capabilities, What Changes, Why

### Community 103 - "2026-09-13-accesibilidad-operable/proposal.md"
Cohesion: 0.29
Nodes (6): Capabilities, Impact, Modified Capabilities, New Capabilities, What Changes, Why

### Community 104 - "2026-09-13-cromo-adaptable/proposal.md"
Cohesion: 0.29
Nodes (6): Capabilities, Impact, Modified Capabilities, New Capabilities, What Changes, Why

### Community 105 - "2026-09-13-estado-compartible/proposal.md"
Cohesion: 0.29
Nodes (6): Capabilities, Impact, Modified Capabilities, New Capabilities, What Changes, Why

### Community 106 - "2026-09-13-plan-de-inscripcion/proposal.md"
Cohesion: 0.29
Nodes (6): Capabilities, Impact, Modified Capabilities, New Capabilities, What Changes, Why

### Community 107 - "Diseño Técnico: Sincronización E2E sin login"
Cohesion: 0.29
Nodes (6): 1. Modelo criptográfico (Web Crypto API), 2. Persistencia local de la configuración de sync, 3. Protocolo HTTP (`/api/sync`), 4. Fusión de historiales al vincular o ante conflicto, 5. Flujo de UI, Diseño Técnico: Sincronización E2E sin login

### Community 108 - "diseno-minimalista-academico/proposal.md"
Cohesion: 0.29
Nodes (6): Capabilities, Impact, Modified Capabilities, New Capabilities, What Changes, Why

### Community 109 - "ADDED Requirements"
Cohesion: 0.29
Nodes (6): ADDED Requirements, Requirement: 3D graph renders without neon bloom, Requirement: Dual light and dark academic theme, Scenario: Orbital graph mounts without bloom pass, Scenario: Theme persists on reload, Scenario: User toggles between light and dark mode

### Community 110 - "grafo-tactil-realista/proposal.md"
Cohesion: 0.29
Nodes (6): Capabilities, Impact, Modified Capabilities, New Capabilities, What Changes, Why

### Community 111 - "nodos-obsidian-academico/proposal.md"
Cohesion: 0.29
Nodes (6): Capabilities, Impact, Modified Capabilities, New Capabilities, What Changes, Why

### Community 112 - "plan-calculadora-practicos/proposal.md"
Cohesion: 0.29
Nodes (6): Capabilities, Impact, Modified Capabilities, New Capabilities, What Changes, Why

### Community 113 - "ADDED Requirements"
Cohesion: 0.29
Nodes (6): ADDED Requirements, Requirement: Clean Plan view with on-demand grading and quick search, Requirement: Immediate Calculator without mandatory subject selection, Scenario: User calculates partials without selecting a subject, Scenario: User filters Plan by subject name, Scenario: User opens quick grading on a subject row

### Community 114 - "Decisions"
Cohesion: 0.29
Nodes (6): 1. Visibilidad progresiva de Actividades Deportivas, 2. Modo Aprobado / Reprobado para Servicio Comunitario, 3. Restricción de Grafo a Desktop, Context, Decisions, Goals / Non-Goals

### Community 115 - "restricciones-materias-y-grafo-desktop/proposal.md"
Cohesion: 0.29
Nodes (6): Capabilities, Impact, Modified Capabilities, New Capabilities, What Changes, Why

### Community 116 - "AGENTS.md — Estándar de Agentes e Inteligencia de Código"
Cohesion: 0.33
Nodes (5): AGENTS.md — Estándar de Agentes e Inteligencia de Código, Convenciones de Git, Flujo de Trabajo (`OpenSpec`), Protocolo de Descubrimiento (`codebase-memory-mcp` + `graphify`), Seguridad (`cyber-neo`)

### Community 117 - "Requirement: Leyenda de sectores y tabla de compuertas"
Cohesion: 0.33
Nodes (5): MODIFIED Requirements, Requirement: Leyenda de sectores y tabla de compuertas, Scenario: Filtrado por sector desde la leyenda, Scenario: Leyenda de sectores, Scenario: Referencia de compuertas

### Community 118 - "Requirement: Evaluación de compuertas contra los créditos reales"
Cohesion: 0.33
Nodes (5): MODIFIED Requirements, Requirement: Evaluación de compuertas contra los créditos reales, Scenario: Compuerta cumplida, Scenario: Compuerta pendiente informa lo que falta, Scenario: Umbral por porcentaje

### Community 119 - "ADDED Requirements"
Cohesion: 0.33
Nodes (5): ADDED Requirements, Requirement: Curved Bezier vectors with active-connection flow particles, Requirement: Tactile depth with directional lighting and elevation shadows, Scenario: Active node elevates above resting nodes, Scenario: Flow particles animate only on active connections

### Community 120 - "ADDED Requirements"
Cohesion: 0.33
Nodes (5): ADDED Requirements, Requirement: Semantic zoom from Obsidian nodes to academic course cards, Requirement: Subtle dot-grid canvas and muted resting edges, Scenario: Resting graph appearance, Scenario: Zooming in reveals academic course cards

### Community 121 - "redisenio-tarjetas-multiplataforma/proposal.md"
Cohesion: 0.33
Nodes (5): Capabilities, Modified Capabilities, New Capabilities, What Changes, Why

### Community 122 - "refactor-production-ui-rules/proposal.md"
Cohesion: 0.33
Nodes (5): Capabilities, Modified Capabilities, New Capabilities, What Changes, Why

### Community 123 - "refactor-production-ui-rules/tasks.md"
Cohesion: 0.33
Nodes (5): 1. Documento raíz y Design Tokens, 2. Shell, Landmarks ARIA y Safe Areas, 3. Glassmorphism, 8pt Grid y Escala Tipográfica en Grafo, 4. Jerarquía en Vistas de Contenido, 5. Verificación

### Community 124 - "AyudaTeclado.tsx"
Cohesion: 0.40
Nodes (5): Atajo, ATAJOS, AyudaTeclado(), Props, Tecla()

### Community 125 - "NavMovil.tsx"
Cohesion: 0.40
Nodes (5): ETIQUETA, Icono(), NavMovil(), Props, TODAS

### Community 126 - "useTeclado"
Cohesion: 0.40
Nodes (4): D2 — El buscador se vuelve un combo de verdad, D3 — El atajo de búsqueda respeta la regla que ya existe, Opciones, useTeclado()

### Community 127 - "Propuesta: Sincronización entre dispositivos sin inicio de sesión"
Cohesion: 0.40
Nodes (4): No-objetivos, Problema, Propuesta: Sincronización entre dispositivos sin inicio de sesión, Solución propuesta (Opción 1: Llave de Sincronización + QR + Cifrado E2E)

### Community 128 - "diseno-minimalista-academico/tasks.md"
Cohesion: 0.40
Nodes (4): 1. Tokens, Tipografía y Tema Dual, 2. Escena 3D sin Bloom Neón, 3. Rediseño Minimalista Académico de Islas y Vistas, 4. Verificación

### Community 129 - "redisenio-tarjetas-multiplataforma/tasks.md"
Cohesion: 0.40
Nodes (4): 1. Tokens y estilos base, 2. Componentes de cromo y navegación, 3. Tarjetas de materia y adaptación móvil, 4. Verificación

### Community 130 - "ADDED Requirements"
Cohesion: 0.40
Nodes (4): ADDED Requirements, Requirement: Cuadrícula 8pt, <= 4 niveles tipográficos y vidrio en capas, Requirement: Landmarks semánticos y cromo no intrusivo, Requirement: Raíz accesible y tokens de superficie translúcida

### Community 131 - "Pensum-UNET-Graph — CLAUDE.md"
Cohesion: 0.50
Nodes (3): Convenciones del Proyecto, Pensum-UNET-Graph — CLAUDE.md, Stack y Comandos

### Community 132 - "Diseño: Calculadora Simple UNET"
Cohesion: 0.50
Nodes (3): Diseño: Calculadora Simple UNET, Interfaz (`src/ui/Calculadora.tsx`), Modelo de datos y cálculo

### Community 133 - "calculadora-simple-unet/tasks.md"
Cohesion: 0.50
Nodes (3): 1. Lógica de evaluación, 2. Interfaz de Calculadora, 3. Verificación

### Community 134 - "grafo-tactil-realista/design.md"
Cohesion: 0.50
Nodes (3): Context, Decisions, Goals / Non-Goals

### Community 135 - "grafo-tactil-realista/tasks.md"
Cohesion: 0.50
Nodes (3): 1. Motor táctil en GrafoObsidian, 2. Sincronización en Inicio, 3. Verificación

### Community 136 - "nodos-obsidian-academico/design.md"
Cohesion: 0.50
Nodes (3): Context, Decisions, Goals / Non-Goals

### Community 137 - "plan-calculadora-practicos/design.md"
Cohesion: 0.50
Nodes (3): Context, Decisions, Goals / Non-Goals

### Community 138 - "plan-calculadora-practicos/tasks.md"
Cohesion: 0.50
Nodes (3): 1. Simplificación de Plan, 2. Simplificación de Calculadora y Conversor, 3. Verificación

### Community 139 - "restricciones-materias-y-grafo-desktop/tasks.md"
Cohesion: 0.50
Nodes (3): 1. Lógica de progreso y restricciones, 2. Interfaz de usuario y vistas, 3. Verificación

### Community 140 - "useComboMaterias"
Cohesion: 0.67
Nodes (3): useComboMaterias(), alPulsar(), elegir()

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Historial` connect `Leyenda.tsx` to `tipos.ts`, `App.tsx`, `Requirement: Selección con panel de detalle`, `estados.ts`, `indice.ts`, `Plan.tsx`, `Decisions`, `Requirements`, `2026-09-06-indice-academico/tasks.md`, `ADDED Requirements`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `App()` (e.g. with `D2 — El tramo se mide con `ResizeObserver`, y `App` es quien decide` and `Impact`) actually correct?**
  _`App()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `GrafoObsidian.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12688172043010754 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `App.tsx` to `App.tsx`, `tablaConversion.ts`, `Requirement: Selección con panel de detalle`, `Requirements`, `ADDED Requirements`, `Requirement: Navegación con teclado`, `validate.ts`, `Interfaz`, `estados.ts`, `direccion.ts`, `definitiva.ts`, `useTema.ts`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `leerTokens()` (e.g. with `D2 — `SelectorNota` y `FormularioIntento` se extraen, no se copian` and `3. La lista en solo lectura`) actually correct?**
  _`leerTokens()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **Should `App.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12091038406827881 - nodes in this community are weakly interconnected._
- **Why does `react` connect `App.tsx` to `GrafoObsidian.tsx`, `tipos.ts`, `tablaConversion.ts`, `Requirement: Selección con panel de detalle`, `Requirements`, `Requirement: Navegación con teclado`, `Requirement: Validación normativa del Artículo 32`, `PanelDetalle.tsx`, `types.ts`, `Calculadora.tsx`, `Leyenda.tsx`, `direccion.ts`, `Plan.tsx`, `useTema.ts`, `useTeclado`?**
  _High betweenness centrality (0.009) - this node is a cross-community bridge._