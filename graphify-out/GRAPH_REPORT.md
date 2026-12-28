# Graph Report - Pensum-UNET-Graph  (2026-12-28)

## Corpus Check
- 206 files · ~145,714 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: .toml 6, (none) 1)

## Summary
- 615 nodes · 1760 edges · 18 communities (16 shown, 2 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14
- Community 15
- Community 16
- Community 17

## God Nodes (most connected - your core abstractions)
1. `App()` - 42 edges
2. `PensumGraph` - 31 edges
3. `leerTokens()` - 29 edges
4. `react` - 26 edges
5. `EstadoMateria` - 26 edges
6. `Sector` - 23 edges
7. `colorDeSector()` - 23 edges
8. `Historial` - 22 edges
9. `Materia` - 21 edges
10. `GrafoObsidian()` - 20 edges

## Surprising Connections (you probably didn't know these)
- `NodoGrafo` --references--> `Materia`  [EXTRACTED]
  src/view/GrafoOrbital.tsx → src/data/types.ts
- `Opciones` --references--> `PensumGraph`  [EXTRACTED]
  src/ui/useTeclado.ts → src/model/graph.ts
- `ArcoSector` --references--> `Sector`  [EXTRACTED]
  src/layout/orbital.ts → src/data/types.ts
- `Brazo` --references--> `Sector`  [EXTRACTED]
  src/layout/orbital.ts → src/data/types.ts
- `Direccion` --references--> `Sector`  [EXTRACTED]
  src/ui/direccion.ts → src/data/types.ts

## Import Cycles
- None detected.

## Communities (18 total, 2 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.06
Nodes (76): Discrepancia, formatearUmbral(), Fuente, Horas, Inferencia, Materia, PensumMeta, Sector (+68 more)

### Community 1 - "Community 1"
Cohesion: 0.06
Nodes (63): gateEnUC(), calcular(), estadoDeMateria(), estadosDeTodas(), materiasDisponibles(), DetalleIndice, detalleIndice(), estaAprobada() (+55 more)

### Community 2 - "Community 2"
Cohesion: 0.06
Nodes (60): react, almacenDelNavegador(), cargarHistorial(), guardarHistorial(), ESTADOS, App(), GrafoReagraph, Atajo (+52 more)

### Community 3 - "Community 3"
Cohesion: 0.07
Nodes (63): calificacionesDeLaEscala(), esNotaDeEscala(), NOTA_MAXIMA, NOTA_MINIMA, notaDePorcentaje(), notaDePuntaje(), PORCENTAJE_MAXIMO, PORCENTAJE_MINIMO (+55 more)

### Community 4 - "Community 4"
Cohesion: 0.07
Nodes (56): Almacen, borrarHistorial(), CLAVE, esHistorial(), esIntento(), exportarJSON(), Guardado, importarJSON() (+48 more)

### Community 5 - "Community 5"
Cohesion: 0.08
Nodes (43): three@^0.185.1, three, Anillo, arcosDeSectores(), calcularLayout(), distancia(), distanciaDeCamara(), elevaciones() (+35 more)

### Community 6 - "Community 6"
Cohesion: 0.13
Nodes (26): Gate, Arista, buscar(), clasificarArista(), Cono, conoAncestros(), conoDescendientes(), construirGrafo() (+18 more)

### Community 7 - "Community 7"
Cohesion: 0.12
Nodes (23): devDependencies, tailwindcss@^4.3.3, @types/d3-force@^3.0.10, @types/node@^26.4.1, @types/qrcode@^1.5.6, @types/react@^19.2.18, @types/react-dom@^19.2.7, @types/three@^0.185.4 (+15 more)

### Community 8 - "Community 8"
Cohesion: 0.14
Nodes (20): materias, pensum, porId, Pensum, SECTORES, UC_TOTALES, camposBasicos(), coherenciaTemporal() (+12 more)

### Community 9 - "Community 9"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, isolatedModules, jsx, lib, module, moduleDetection (+12 more)

### Community 10 - "Community 10"
Cohesion: 0.11
Nodes (18): dependencies, d3-force@^3.0.1, graphology@^0.26.0, graphology-dag@^0.4.1, graphology-traversal@^0.3.1, qrcode@^1.5.4, react@^19.2.8, react-dom@^19.2.8 (+10 more)

### Community 11 - "Community 11"
Cohesion: 0.14
Nodes (13): compilerOptions, isolatedModules, lib, module, moduleDetection, moduleResolution, noEmit, skipLibCheck (+5 more)

### Community 12 - "Community 12"
Cohesion: 0.46
Nodes (7): asegurarTabla(), GET(), json(), obtenerSql(), PUT(), @neondatabase/serverless@^1.2.2, @neondatabase/serverless

### Community 13 - "Community 13"
Cohesion: 0.29
Nodes (6): @tailwindcss/vite@^4.3.3, @vitejs/plugin-react@^5.2.0, vitest@^3.2.7, @tailwindcss/vite, @vitejs/plugin-react, vitest

### Community 14 - "Community 14"
Cohesion: 0.29
Nodes (7): scripts, build, dev, preview, test, test:watch, validate

### Community 15 - "Community 15"
Cohesion: 0.47
Nodes (3): AVISO_SIN_WEBGL, hayWebGL(), importarLimpio()

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Community 2` to `Community 0`, `Community 1`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 10`?**
  _High betweenness centrality (0.108) - this node is a cross-community bridge._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.06287985039738195 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `Community 13` to `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 15`?**
  _High betweenness centrality (0.107) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.06376726417866588 - nodes in this community are weakly interconnected._
- **Why does `Historial` connect `Community 4` to `Community 0`, `Community 1`, `Community 2`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.05754385964912281 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.06997408367271381 - nodes in this community are weakly interconnected._