import { useEffect, useMemo, useRef, useState } from 'react'
import {
  GraphCanvas,
  darkTheme,
  lightTheme,
  type GraphCanvasRef,
  type GraphEdge,
  type GraphNode,
  type Theme,
} from 'reagraph'
import { SelectorTema } from './SelectorTema'
import type { Tema } from './useTema'
import type { Vista } from './useVista'
import { leerTokens } from '../view/tokens'

interface Props {
  readonly totalMaterias: number
  readonly totalUC: number
  readonly tema: Tema
  readonly onAlternarTema: () => void
  readonly onIniciar: (vista: Vista) => void
}

interface NodoDemo {
  readonly id: string
  readonly codigo: string
  readonly uc: number
  readonly nombre: string
  readonly r: number
  readonly sector: 'matematica' | 'programacion' | 'datos' | 'ciencias' | 'sistemas'
}

const NODOS_DEMO: readonly NodoDemo[] = [
  { id: 'mat1', codigo: '0821101', uc: 4, nombre: 'Matemática I', r: 10, sector: 'matematica' },
  { id: 'mat2', codigo: '0822201', uc: 4, nombre: 'Matemática II', r: 8, sector: 'matematica' },
  { id: 'fis1', codigo: '0831201', uc: 4, nombre: 'Física I', r: 8, sector: 'ciencias' },
  { id: 'prog1', codigo: '0412201', uc: 4, nombre: 'Programación I', r: 10, sector: 'programacion' },
  { id: 'prog2', codigo: '0413301', uc: 4, nombre: 'Programación II', r: 8, sector: 'programacion' },
  { id: 'bd1', codigo: '0425401', uc: 4, nombre: 'Base de Datos I', r: 7, sector: 'datos' },
  { id: 'sis1', codigo: '0433301', uc: 3, nombre: 'Sistemas Digitales', r: 7, sector: 'sistemas' },
  { id: 'mat3', codigo: '0823301', uc: 4, nombre: 'Matemática III', r: 7, sector: 'matematica' },
  { id: 'fis2', codigo: '0832301', uc: 4, nombre: 'Física II', r: 7, sector: 'ciencias' },
]

const ARISTAS_DEMO: readonly (readonly [string, string])[] = [
  ['mat1', 'mat2'],
  ['mat1', 'fis1'],
  ['mat1', 'prog1'],
  ['mat2', 'mat3'],
  ['fis1', 'fis2'],
  ['prog1', 'prog2'],
  ['prog1', 'sis1'],
  ['prog2', 'bd1'],
]

function GrafoFondo({
  paso,
  tema,
}: {
  paso: number
  tema: Tema
}) {
  const graphRef = useRef<GraphCanvasRef | null>(null)
  const tokens = useMemo(() => leerTokens(), [tema])
  const reducido =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const { nodes, edges } = useMemo(() => {
    const neutro = tema === 'dark' ? '#4f4c46' : '#c2bdb2'
    const listaNodos: GraphNode[] = NODOS_DEMO.map((n) => ({
      id: n.id,
      label: n.nombre,
      fill: neutro,
      size: n.r,
    }))
    const listaAristas: GraphEdge[] = ARISTAS_DEMO.map(([a, b]) => ({
      id: `${a}->${b}`,
      source: a,
      target: b,
      size: 1.3,
    }))
    return { nodes: listaNodos, edges: listaAristas }
  }, [tema])

  const nodoFoco = paso === 1 ? 'mat1' : paso === 2 ? 'prog1' : null
  const selections = useMemo(() => (nodoFoco ? [nodoFoco] : []), [nodoFoco])
  const actives = useMemo(() => {
    if (!nodoFoco) return []
    const ids = new Set<string>([nodoFoco])
    for (const [a, b] of ARISTAS_DEMO) {
      if (a === nodoFoco || b === nodoFoco) {
        ids.add(a)
        ids.add(b)
        ids.add(`${a}->${b}`)
      }
    }
    return [...ids]
  }, [nodoFoco])

  const theme = useMemo<Theme>(() => {
    const base = tema === 'dark' ? darkTheme : lightTheme
    const esOscuro = tema === 'dark'
    return {
      ...base,
      canvas: {
        ...base.canvas,
        background: tokens.void,
      },
      node: {
        ...base.node,
        activeFill: esOscuro ? '#7aa2c9' : '#2b5b84',
        inactiveOpacity: nodoFoco ? 0.28 : 1,
        label: {
          ...base.node.label,
          color: esOscuro ? '#f3f1eb' : '#1a1917',
          stroke: tokens.void,
          activeColor: esOscuro ? '#ffffff' : '#0f172a',
          backgroundColor: tokens.void,
          backgroundOpacity: 0.78,
          padding: 2,
          radius: 3,
        },
      },
      ring: {
        ...base.ring,
        fill: esOscuro ? '#7aa2c9' : '#2b5b84',
        activeFill: esOscuro ? '#7aa2c9' : '#2b5b84',
      },
      edge: {
        ...base.edge,
        fill: tokens.edgeCross,
        activeFill: esOscuro ? '#7aa2c9' : '#2b5b84',
        opacity: nodoFoco ? 0.25 : 0.48,
        selectedOpacity: 0.95,
        inactiveOpacity: 0.08,
      },
      arrow: {
        ...base.arrow,
        fill: tokens.edgeCross,
        activeFill: esOscuro ? '#7aa2c9' : '#2b5b84',
      },
    }
  }, [tema, tokens, nodoFoco])

  useEffect(() => {
    const ref = graphRef.current
    if (!ref) return
    if (nodoFoco) {
      ref.centerGraph([nodoFoco], { animated: !reducido })
    } else {
      ref.fitNodesInView(undefined, { animated: !reducido })
    }
  }, [nodoFoco, reducido])

  return (
      <GraphCanvas
        ref={graphRef}
        nodes={nodes}
        edges={edges}
        theme={theme}
        layoutType="forceDirected2d"
        cameraMode="pan"
        layoutOverrides={{
          nodeStrength: -550,
          linkDistance: 105,
          centerInertia: 0.6,
        }}
        edgeInterpolation="curved"
        edgeArrowPosition="end"
        animated={!reducido}
        selections={selections}
        actives={actives}
      />
  )
}

/**
 * Inicio con scrollytelling sobre un grafo real de `reagraph`:
 * - Paso 0: Vista general del grafo detrás
 * - Paso 1: Enfoque en un nodo mostrando cómo registrar si se aprobó o no
 * - Paso 2: Viaje a otro nodo mostrando el uso de la calculadora
 * - Paso 3: Cierre con botón Iniciar para abrir el grafo
 */
export function Inicio({
  totalMaterias,
  totalUC,
  tema,
  onAlternarTema,
  onIniciar,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const seccionRefs = useRef<(HTMLElement | null)[]>([])
  const [paso, setPaso] = useState(0)
  const [notaDemo, setNotaDemo] = useState<number | null>(7)
  const [parcialDemo, setParcialDemo] = useState(5)

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.paso)
            if (Number.isFinite(idx)) setPaso(idx)
          }
        }
      },
      { root: scrollRef.current, threshold: 0.55 },
    )
    for (const el of seccionRefs.current) {
      if (el) obs.observe(el)
    }
    return () => obs.disconnect()
  }, [])

  // Cálculo demo en vivo para el paso 2 (30% = 6, 35% = parcialDemo, 35% = pendiente)
  const acumuladoDemo = 6 * 0.3 + parcialDemo * 0.35
  const faltaDemo = Math.max(1, Math.min(9, Math.ceil(((4.5 - acumuladoDemo) / 0.35) * 10) / 10))
  const yaAprobadaDemo = acumuladoDemo >= 4.5

  return (
    <div className="relative h-full w-full overflow-hidden bg-void text-ink">
      {/* Grafo Reagraph fijo de fondo controlado por el scroll */}
      <div className="pointer-events-none absolute inset-0">
        <GrafoFondo paso={paso} tema={tema} />
      </div>

      {/* Barra superior fija */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 py-3">
        <div className="pointer-events-auto rounded-md border border-hairline bg-void-soft/95 px-3 py-1.5 shadow-xs">
          <span className="text-sm font-semibold tracking-tight text-ink">
            Pensum UNET
          </span>
          <span className="hidden text-xs text-ink-muted sm:inline">
            {' '}
            · Ingeniería en Informática
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <SelectorTema tema={tema} onAlternar={onAlternarTema} />
          <button
            type="button"
            onClick={() => onIniciar('grafo')}
            className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white shadow-xs transition hover:opacity-90"
          >
            Saltar al grafo →
          </button>
        </div>
      </header>

      {/* Indicador lateral de pasos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 z-20 hidden -translate-y-1/2 flex-col gap-2 sm:flex"
      >
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`w-1 rounded-full transition-all duration-300 ${
              paso === i ? 'h-6 bg-accent' : 'h-2 bg-hairline'
            }`}
          />
        ))}
      </div>

      {/* Capas de scroll */}
      <div
        ref={scrollRef}
        className="relative z-10 h-full w-full snap-y snap-mandatory overflow-y-auto scroll-smooth"
      >
        {/* Paso 0: Inicio sobre el grafo completo */}
        <section
          ref={(el) => {
            seccionRefs.current[0] = el
          }}
          data-paso="0"
          className="flex h-full min-h-screen snap-start flex-col items-center justify-end px-4 pb-14 text-center"
        >
          <div className="max-w-lg rounded-md border border-hairline bg-void-soft/95 p-6 shadow-sm">
            <p className="font-mono text-xs font-medium text-accent">
              {totalMaterias} materias · {totalUC} U.C. · 10 semestres
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Explora tu pensum como un grafo vivo
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Desliza hacia abajo con el ratón o touchpad para ver cómo funciona.
            </p>
            <p className="mt-4 font-mono text-xs text-ink-muted">
              ↓ Haz scroll para continuar
            </p>
          </div>
        </section>

        {/* Paso 1: Zoom al Nodo 1 — Marcar si se aprobó o no */}
        <section
          ref={(el) => {
            seccionRefs.current[1] = el
          }}
          data-paso="1"
          className="flex h-full min-h-screen snap-start items-end justify-center px-4 pb-12 md:items-center md:justify-end md:pr-12 md:pb-0"
        >
          <div className="w-full max-w-sm rounded-md border border-hairline bg-void-soft p-5 shadow-sm">
            <span className="font-mono text-xs font-semibold text-accent">01 · PROGRESO</span>
            <h2 className="mt-1 text-lg font-semibold text-ink">
              Registra si aprobaste cada materia
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              Al abrir un nodo puedes marcar tu nota del 1 al 9 o marcarla en curso. Tu
              índice y lo que puedes inscribir se actualizan solos.
            </p>

            {/* Mini-demo interactiva */}
            <div className="mt-4 rounded-sm border border-hairline bg-void p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-ink">Matemática I</span>
                <span
                  className={`rounded-sm px-2 py-0.5 font-mono text-[11px] font-medium ${
                    notaDemo !== null && notaDemo >= 5
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {notaDemo !== null && notaDemo >= 5 ? `Aprobada (${notaDemo})` : `Reprobada (${notaDemo})`}
                </span>
              </div>
              <div className="mt-2.5 flex gap-1">
                {[3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setNotaDemo(n)}
                    className={`flex-1 rounded-sm py-1 font-mono text-xs transition ${
                      notaDemo === n
                        ? n >= 5
                          ? 'bg-emerald-600 font-semibold text-white'
                          : 'bg-rose-600 font-semibold text-white'
                        : 'bg-surface-alt text-ink-muted hover:text-ink'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Paso 2: Viaje al Nodo 2 — Calculadora de parciales */}
        <section
          ref={(el) => {
            seccionRefs.current[2] = el
          }}
          data-paso="2"
          className="flex h-full min-h-screen snap-start items-end justify-center px-4 pb-12 md:items-center md:justify-end md:pr-12 md:pb-0"
        >
          <div className="w-full max-w-sm rounded-md border border-hairline bg-void-soft p-5 shadow-sm">
            <span className="font-mono text-xs font-semibold text-accent">02 · CALCULADORA</span>
            <h2 className="mt-1 text-lg font-semibold text-ink">
              Simula cuánto te falta en el semestre
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              Carga tus parciales (en puntos o escala 1–9) y mira al instante qué nota
              necesitas para aprobar según el Art. 41–42.
            </p>

            {/* Mini-demo interactiva de calculadora */}
            <div className="mt-4 flex flex-col gap-2 rounded-sm border border-hairline bg-void p-3 font-mono text-xs">
              <div className="flex items-center justify-between text-ink-muted">
                <span>Parcial 1 (30 %)</span>
                <span className="font-semibold text-ink">6,0</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-ink-muted">
                <span>Parcial 2 (35 %)</span>
                <input
                  type="range"
                  min={1}
                  max={9}
                  step={1}
                  value={parcialDemo}
                  onChange={(e) => setParcialDemo(Number(e.target.value))}
                  aria-label="Simular nota del parcial 2"
                  className="w-24 accent-accent"
                />
                <span className="w-6 text-right font-semibold text-ink">{parcialDemo},0</span>
              </div>
              <div className="mt-1 flex items-center justify-between rounded-sm bg-emerald-500/10 px-2.5 py-1.5 text-emerald-700 dark:text-emerald-300">
                <span>{yaAprobadaDemo ? 'Estado' : 'Necesitas en 35 %'}</span>
                <span className="font-semibold">
                  {yaAprobadaDemo ? 'Aprobada' : `${faltaDemo.toFixed(1).replace('.', ',')}`}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Paso 3: Cierre con botón Iniciar */}
        <section
          ref={(el) => {
            seccionRefs.current[3] = el
          }}
          data-paso="3"
          className="flex h-full min-h-screen snap-start flex-col items-center justify-center px-4 text-center"
        >
          <div className="max-w-md rounded-md border border-hairline bg-void-soft p-6 shadow-sm">
            <h2 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
              Listo para empezar
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Tus datos se guardan solo en este navegador. Abre el grafo interactivo para
              explorar toda la carrera.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onIniciar('grafo')}
                className="rounded-md bg-accent px-6 py-2.5 text-sm font-medium text-white shadow-xs transition hover:opacity-90"
              >
                Iniciar →
              </button>
              <button
                type="button"
                onClick={() => onIniciar('plan')}
                className="rounded-md border border-hairline bg-void px-4 py-2.5 text-sm font-medium text-ink transition hover:bg-surface-alt"
              >
                Ver como lista
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
