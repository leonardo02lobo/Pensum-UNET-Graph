import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { formatearUmbral, type Materia, type Sector } from '../data/types'
import {
  aristas as aristasDe,
  type PensumGraph,
} from '../model/graph'
import {
  claveArista,
  rolEnCono,
  type Resaltado,
} from '../model/resaltado'
import { NOMBRE_ESTADO, type EstadoMateria } from '../progreso/estados'
import { colorDeSector, leerTokens } from './tokens'

export interface GrafoSemestresProps {
  readonly grafo: PensumGraph
  readonly estados: ReadonlyMap<string, EstadoMateria>
  readonly resaltado: Resaltado | null
  readonly seleccion: string | null
  readonly sectorFiltrado: Sector | null
  readonly semestreFiltrado: number | null
  readonly estadoFiltrado: EstadoMateria | null
  readonly progresoActivo: boolean
  readonly onSelect: (id: string | null) => void
  readonly onHover?: (id: string | null) => void
}

interface CardBox {
  readonly left: number
  readonly right: number
  readonly top: number
  readonly bottom: number
  readonly cx: number
  readonly cy: number
}

interface LayoutMetrics {
  readonly width: number
  readonly height: number
  readonly boxes: ReadonlyMap<string, CardBox>
}

const CLASE_ESTADO: Readonly<Record<EstadoMateria, string>> = {
  aprobada: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  'en-curso': 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  disponible: 'bg-amber-500/15 text-amber-800 dark:text-amber-200',
  'bloqueada-prelacion': 'bg-surface-alt text-ink-muted',
  'bloqueada-credito': 'bg-surface-alt text-ink-muted',
}

function bezierPrelacion(from: CardBox, to: CardBox): string {
  // Misma columna: curva suave por el borde derecho.
  if (Math.abs(from.left - to.left) < 12) {
    const x1 = from.right
    const y1 = from.cy
    const x2 = to.right
    const y2 = to.cy
    const bulge = Math.max(24, Math.abs(y2 - y1) * 0.25)
    return `M ${x1} ${y1} C ${x1 + bulge} ${y1}, ${x2 + bulge} ${y2}, ${x2} ${y2}`
  }

  // Columnas distintas: sale por la derecha del requisito y entra por la izquierda de la materia.
  const forward = from.left < to.left
  const x1 = forward ? from.right : from.left
  const y1 = from.cy
  const x2 = forward ? to.left : to.right
  const y2 = to.cy
  const dx = Math.max(32, Math.abs(x2 - x1) * 0.45)
  const c1x = forward ? x1 + dx : x1 - dx
  const c2x = forward ? x2 - dx : x2 + dx
  return `M ${x1} ${y1} C ${c1x} ${y1}, ${c2x} ${y2}, ${x2} ${y2}`
}

function bezierCorrequisito(a: CardBox, b: CardBox): string {
  const x1 = a.right
  const y1 = a.cy
  const x2 = b.right
  const y2 = b.cy
  const cx = Math.max(x1, x2) + 20
  return `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`
}

export function GrafoSemestres({
  grafo,
  estados,
  resaltado,
  seleccion,
  sectorFiltrado,
  semestreFiltrado,
  estadoFiltrado,
  progresoActivo,
  onSelect,
  onHover,
}: GrafoSemestresProps) {
  const tokens = leerTokens()
  const contentRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<Map<string, HTMLButtonElement>>(new Map())
  const [metrics, setMetrics] = useState<LayoutMetrics>({
    width: 0,
    height: 0,
    boxes: new Map(),
  })

  const columnas = useMemo(() => {
    const porSemestre = new Map<number, Materia[]>()
    for (const materia of grafo.materias.values()) {
      const lista = porSemestre.get(materia.semestre)
      if (lista) lista.push(materia)
      else porSemestre.set(materia.semestre, [materia])
    }
    return [...porSemestre.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([semestre, materias]) => {
        const ordenadas = [...materias].sort((a, b) =>
          a.nombre.localeCompare(b.nombre, 'es'),
        )
        const ucTotal = ordenadas.reduce((acc, m) => acc + m.uc, 0)
        return { semestre, materias: ordenadas, ucTotal }
      })
  }, [grafo])

  const aristas = useMemo(() => aristasDe(grafo), [grafo])

  const setCardRef = useCallback(
    (id: string) => (el: HTMLButtonElement | null) => {
      if (el) cardRefs.current.set(id, el)
      else cardRefs.current.delete(id)
    },
    [],
  )

  const medirPosiciones = useCallback(() => {
    const container = contentRef.current
    if (!container) return
    const origin = container.getBoundingClientRect()
    const boxes = new Map<string, CardBox>()

    for (const [id, el] of cardRefs.current.entries()) {
      const r = el.getBoundingClientRect()
      const left = r.left - origin.left
      const right = r.right - origin.left
      const top = r.top - origin.top
      const bottom = r.bottom - origin.top
      boxes.set(id, {
        left,
        right,
        top,
        bottom,
        cx: (left + right) / 2,
        cy: (top + bottom) / 2,
      })
    }

    setMetrics({
      width: container.scrollWidth,
      height: container.scrollHeight,
      boxes,
    })
  }, [])

  useLayoutEffect(() => {
    medirPosiciones()
    const container = contentRef.current
    if (!container) return

    const ro = new ResizeObserver(() => {
      medirPosiciones()
    })
    ro.observe(container)
    for (const el of cardRefs.current.values()) {
      ro.observe(el)
    }
    window.addEventListener('resize', medirPosiciones)

    return () => {
      ro.disconnect()
      window.removeEventListener('resize', medirPosiciones)
    }
  }, [medirPosiciones, columnas])

  const hayFiltro =
    sectorFiltrado !== null ||
    semestreFiltrado !== null ||
    estadoFiltrado !== null

  return (
    <div
      className="relative h-full w-full overflow-x-auto overflow-y-auto bg-void select-none"
      style={{
        backgroundImage: 'radial-gradient(var(--color-hairline) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
      onClick={() => onSelect(null)}
      role="region"
      aria-label="Grafo de dependencias por semestre"
    >
      <div
        ref={contentRef}
        className="relative flex min-w-max items-start gap-6 px-6 py-5"
      >
        {/* Capa SVG de aristas detrás de las tarjetas */}
        <svg
          aria-hidden="true"
          width={metrics.width}
          height={metrics.height}
          className="pointer-events-none absolute inset-0 z-0 overflow-visible"
        >
          <defs>
            <marker
              id="grafo-sem-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="currentColor" />
            </marker>
          </defs>

          {/* Correquisitos */}
          {grafo.correquisitos.map((c) => {
            const boxA = metrics.boxes.get(c.a)
            const boxB = metrics.boxes.get(c.b)
            if (!boxA || !boxB) return null

            const activa =
              resaltado !== null &&
              (resaltado.activo === c.a || resaltado.activo === c.b)
            const atenuada = resaltado !== null && !activa

            return (
              <path
                key={`correq-${c.a}-${c.b}`}
                d={bezierCorrequisito(boxA, boxB)}
                fill="none"
                stroke={activa ? 'var(--color-accent)' : tokens.edgeCorreq}
                strokeWidth={activa ? 2 : 1.25}
                strokeDasharray="4 4"
                opacity={atenuada ? 0.14 : activa ? 0.9 : 0.45}
                className="transition-opacity duration-150"
              />
            )
          })}

          {/* Prelaciones */}
          {aristas.map((a) => {
            const from = metrics.boxes.get(a.desde)
            const to = metrics.boxes.get(a.hasta)
            if (!from || !to) return null

            const clave = claveArista(a.desde, a.hasta)
            const enCono = resaltado !== null && resaltado.aristas.has(clave)
            const atenuada = resaltado !== null && !enCono

            const stroke = enCono
              ? 'var(--color-accent)'
              : a.tipo === 'intra-sector'
                ? tokens.edgeIntra
                : tokens.edgeCross

            return (
              <path
                key={clave}
                d={bezierPrelacion(from, to)}
                fill="none"
                stroke={stroke}
                strokeWidth={enCono ? 2.25 : 1.35}
                opacity={atenuada ? 0.12 : enCono ? 0.95 : 0.65}
                markerEnd="url(#grafo-sem-arrow)"
                style={{ color: stroke }}
                className="transition-opacity duration-150"
              />
            )
          })}
        </svg>

        {/* Columnas por semestre */}
        {columnas.map(({ semestre, materias, ucTotal }) => {
          const semAtenuado =
            semestreFiltrado !== null &&
            semestreFiltrado !== semestre &&
            resaltado === null

          return (
            <section
              key={semestre}
              aria-label={`Semestre ${semestre}`}
              className="relative z-10 flex w-60 shrink-0 flex-col gap-3"
            >
              {/* Cabecera sticky de columna */}
              <header
                className={`sticky top-0 z-20 flex items-center justify-between rounded-full border border-hairline bg-void-soft/95 px-3.5 py-2 shadow-card backdrop-blur-sm transition-opacity duration-150 ${
                  semAtenuado ? 'opacity-40' : 'opacity-100'
                }`}
              >
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono text-xs font-semibold tracking-wide text-ink">
                    SEM {semestre}
                  </span>
                  <span className="text-[11px] text-ink-muted">
                    · {materias.length}
                  </span>
                </div>
                <span className="rounded-full bg-surface-alt px-2 py-0.5 font-mono text-[11px] font-medium text-ink-muted tabular-nums">
                  {ucTotal} UC
                </span>
              </header>

              {/* Pila vertical de tarjetas */}
              <div className="flex flex-col gap-2.5">
                {materias.map((m) => {
                  const estado = estados.get(m.id) ?? 'disponible'
                  const colorSector = colorDeSector(tokens, m.sector)
                  const rol = rolEnCono(resaltado, m.id)
                  const esSeleccionada = seleccion === m.id

                  const coincideFiltro =
                    (sectorFiltrado === null || m.sector === sectorFiltrado) &&
                    (semestreFiltrado === null ||
                      m.semestre === semestreFiltrado) &&
                    (estadoFiltrado === null || estado === estadoFiltrado)

                  const atenuada =
                    resaltado !== null
                      ? rol === 'fuera'
                      : hayFiltro && !coincideFiltro

                  const destacada =
                    resaltado !== null && rol !== 'fuera' && rol !== 'activo'

                  return (
                    <button
                      key={m.id}
                      ref={setCardRef(m.id)}
                      type="button"
                      aria-pressed={esSeleccionada}
                      aria-label={`${m.nombre}${m.codigo ? `, código ${m.codigo}` : ''}, ${m.uc} UC, Semestre ${m.semestre}, ${NOMBRE_ESTADO[estado]}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        onSelect(m.id)
                      }}
                      onMouseEnter={() => onHover?.(m.id)}
                      onMouseLeave={() => onHover?.(null)}
                      className={`group relative flex w-full flex-row overflow-hidden rounded-2xl border bg-void-soft text-left shadow-card transition-all duration-150 hover:shadow-card-hover ${
                        esSeleccionada
                          ? 'border-accent ring-2 ring-accent/40 shadow-card-hover'
                          : destacada
                            ? 'border-accent/60 ring-1 ring-accent/25'
                            : 'border-hairline hover:border-ink-faint/40'
                      } ${atenuada ? 'opacity-25' : 'opacity-100'}`}
                    >
                      {/* Franja izquierda de 3.5px con el color del sector */}
                      <span
                        aria-hidden="true"
                        className="w-[3.5px] shrink-0 self-stretch"
                        style={{ backgroundColor: colorSector }}
                      />

                      <div className="flex min-w-0 flex-1 flex-col gap-1.5 px-3 py-2.5">
                        {/* Código + UC */}
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-mono text-[11px] font-medium text-ink-muted">
                            {m.codigo ?? 'Sin código'}
                          </span>
                          <span className="shrink-0 font-mono text-[11px] font-medium text-ink-muted tabular-nums">
                            {m.uc} UC
                          </span>
                        </div>

                        {/* Título */}
                        <p className="line-clamp-2 text-[13px] font-semibold leading-snug text-ink">
                          {m.nombre}
                        </p>

                        {/* Píldora de estado + compuerta si aplica */}
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                          {progresoActivo && (
                            <span
                              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${CLASE_ESTADO[estado]}`}
                            >
                              {NOMBRE_ESTADO[estado]}
                            </span>
                          )}
                          {!progresoActivo && (
                            <span className="inline-flex items-center rounded-full bg-surface-alt px-2 py-0.5 text-[10px] font-medium text-ink-muted">
                              {NOMBRE_ESTADO[estado]}
                            </span>
                          )}
                          {m.gate !== null && (
                            <span className="ml-auto font-mono text-[10px] text-ink-faint">
                              {formatearUmbral(m.gate)}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
