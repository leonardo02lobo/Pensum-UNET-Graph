# AGENTS.md — Estándar de Agentes e Inteligencia de Código

## Protocolo de Descubrimiento (`codebase-memory-mcp` + `graphify`)
1. Prioriza `search_graph`, `trace_path`, `get_code_snippet`, `query_graph` y `get_architecture` sobre búsquedas textuales.
2. Si existe `graphify-out/`, consúltalo con `graphify query "..."`.
3. Usa búsqueda textual solo para strings literales, configs, Dockerfiles o scripts.

## Flujo de Trabajo (`OpenSpec`)
- Todo cambio no trivial inicia con una propuesta en `openspec/` (`/opsx:propose`).
- Sigue las tareas en `tasks.md` y verifica tests/linter antes de archivar.

## Seguridad (`cyber-neo`)
- No expongas secretos ni credenciales en código o logs.
- Ejecuta `/cyber-neo .` (o `semgrep` / `trivy` / `gitleaks`) antes de cerrar cambios críticos.

## Convenciones de Git
- Prohibido hacer commit o push directo a `main` / `master`.
- Usa siempre ramas con prefijo según el tipo de cambio:
  - `feature/<nombre>` (nuevas funcionalidades)
  - `fixes/<nombre>` (corrección de bugs)
  - `docs/<nombre>` (documentación)
  - `refactor/<nombre>` (refactorización)
  - `chore/<nombre>` (mantenimiento, CI, dependencias)
  - `hotfix/<nombre>` (parche urgente en producción)
