import { useMemo } from 'react'
import { formatearUmbral } from '../data/types'
import type { PensumGraph } from '../model/graph'
import { colorDeSector, leerTokens } from '../view/tokens'

interface Props {
  readonly grafo: PensumGraph
  readonly activo: number | null
  readonly onElegir: (semestre: number | null) => void
  readonly onIr: (id: string) => void
  /** Cuando los diez botones no caben en el ancho disponible. */
  readonly compacto?: boolean
}

/**
 * Recorrido por semestre.
 *
 * El grafo completo responde «cómo se conecta la carrera», pero la pregunta
 * que un estudiante trae es «qué veo este semestre». Aislar un anillo convierte
 * el mapa en un plan: el radio deja de ser una regla del diseño y pasa a ser
 * algo que se recorre.
 */
export function Semestres({ grafo, activo, onElegir, onIr, compacto = false }: Props) {
  const tokens = leerTokens()

  const porSemestre = useMemo(() => {
    const m = new Map<number, string[]>()
    for (const materia of grafo.materias.values()) {
      const lista = m.get(materia.semestre)
      if (lista) lista.push(materia.id)
      else m.set(materia.semestre, [materia.id])
    }
    for (const lista of m.values()) {
      lista.sort((a, b) =>
        grafo.materias.get(a)!.nombre.localeCompare(grafo.materias.get(b)!.nombre, 'es'),
      )
    }
    return m
  }, [grafo])

  const semestres = useMemo(() => [...porSemestre.keys()].sort((a, b) => a - b), [porSemestre])

  const materias = activo === null ? [] : (porSemestre.get(activo) ?? [])
  const uc = materias.reduce((n, id) => n + grafo.materias.get(id)!.uc, 0)

  return (
    <div className="pointer-events-auto flex flex-col items-center gap-2">
      {activo !== null && (
        <div
          className={`max-h-[34vh] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl border border-hairline bg-void-soft p-2.5 shadow-card ${
            compacto ? "w-[20rem]" : "w-[26rem]"
          }`}
        >
          <p className="px-2 pt-1 pb-2 text-[11px] font-medium text-ink-muted">
            Semestre {activo} · <span className="font-mono">{materias.length}</span> materias ·{' '}
            <span className="font-mono">{uc}</span> U.C.
          </p>
          <ul className={`grid gap-0.5 ${compacto ? "grid-cols-1" : "grid-cols-2"}`}>
            {materias.map((id) => {
              const m = grafo.materias.get(id)!
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => onIr(id)}
                    className="flex w-full items-center gap-2 rounded-sm px-2 py-1 text-left transition hover:bg-surface-alt"
                  >
                    <span
                      aria-hidden
                      className="size-2 shrink-0 rounded-full"
                      style={{
                        backgroundColor:
                          m.gate !== null ? tokens.gate : colorDeSector(tokens, m.sector),
                      }}
                    />
                    <span className="truncate text-[12px] text-ink">{m.nombre}</span>
                    {/* El punto distingue compuerta de sector solo por color.
                        Quien no lo perciba necesita el dato en texto. */}
                    {m.gate !== null && (
                      <span className="ml-auto shrink-0 font-mono text-[10px] text-ink-faint">
                        {formatearUmbral(m.gate)}
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {/* Los diez botones miden 399 px. Donde no caben, la barra pasa a
          desplegable en vez de encogerse: encoger daría objetivos de 5 px y
          texto ilegible; colapsar conserva el tamaño de lo que queda visible
          y sigue dando acceso a los diez semestres (design.md, D5). */}
      {compacto ? (
        <div className="flex items-center gap-2 rounded-md border border-hairline bg-void-soft px-2 py-1.5 shadow-xs">
          <label
            htmlFor="selector-semestre"
            className="text-[11px] font-medium text-ink-muted"
          >
            Semestre
          </label>
          <select
            id="selector-semestre"
            value={activo ?? ''}
            onChange={(e) => onElegir(e.target.value === '' ? null : Number(e.target.value))}
            className="rounded-sm border border-hairline bg-surface-alt px-2 py-1 font-mono text-[12px] text-ink outline-none"
          >
            <option value="">Todos</option>
            {semestres.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <div className="flex items-center gap-1 rounded-full border border-hairline bg-void-soft p-1.5 shadow-card">
          <span className="px-2 text-[11px] font-medium text-ink-muted">
            Semestre
          </span>
          {semestres.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onElegir(activo === s ? null : s)}
              aria-pressed={activo === s}
              className={`size-7 rounded-full font-mono text-[11px] tabular-nums transition ${
                activo === s
                  ? 'bg-accent font-semibold text-white'
                  : 'text-ink-muted hover:bg-surface-alt hover:text-ink'
              }`}
            >
              {s}
            </button>
          ))}
          {activo !== null && (
            <button
              type="button"
              onClick={() => onElegir(null)}
              className="ml-1 rounded-full px-2.5 py-1 text-[11px] text-ink-faint transition hover:bg-surface-alt hover:text-ink"
            >
              Todos
            </button>
          )}
        </div>
      )}
    </div>
  )
}
