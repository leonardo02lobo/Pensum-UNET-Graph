import { useEffect, useMemo, useRef, useState } from 'react'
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
  readonly x: number
  readonly y: number
  readonly r: number
  readonly sector: 'matematica' | 'programacion' | 'datos' | 'ciencias' | 'sistemas'
}

const NODOS_DEMO: readonly NodoDemo[] = [
  { id: 'mat1', codigo: '0821101', uc: 4, nombre: 'Matemática I', x: -160, y: -40, r: 10, sector: 'matematica' },
  { id: 'mat2', codigo: '0822201', uc: 4, nombre: 'Matemática II', x: -45, y: -90, r: 9, sector: 'matematica' },
  { id: 'fis1', codigo: '0831201', uc: 4, nombre: 'Física I', x: -30, y: 45, r: 8, sector: 'ciencias' },
  { id: 'prog1', codigo: '0412201', uc: 4, nombre: 'Programación I', x: 75, y: -25, r: 10, sector: 'programacion' },
  { id: 'prog2', codigo: '0413301', uc: 4, nombre: 'Programación II', x: 165, y: 30, r: 9, sector: 'programacion' },
  { id: 'bd1', codigo: '0425401', uc: 4, nombre: 'Base de Datos I', x: 235, y: -45, r: 8, sector: 'datos' },
  { id: 'sis1', codigo: '0433301', uc: 3, nombre: 'Sistemas Digitales', x: 75, y: 95, r: 7, sector: 'sistemas' },
  { id: 'mat3', codigo: '0823301', uc: 4, nombre: 'Matemática III', x: 55, y: -145, r: 8, sector: 'matematica' },
  { id: 'fis2', codigo: '0832301', uc: 4, nombre: 'Física II', x: -120, y: 95, r: 7, sector: 'ciencias' },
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

interface Camara {
  readonly x: number
  readonly y: number
  readonly k: number
}

const CAMARA_POR_PASO: readonly Camara[] = [
  // Paso 0: vista panorámica del grafo
  { x: 20, y: -10, k: 1.05 },
  // Paso 1: zoom al nodo "Matemática I" (marcar aprobada / nota)
  { x: -160, y: -40, k: 2.35 },
  // Paso 2: viaje al nodo "Programación I" (calculadora de parciales)
  { x: 75, y: -25, k: 2.35 },
  // Paso 3: vista abierta final con botón Iniciar
  { x: 20, y: -10, k: 1.15 },
]

function GrafoFondo({
  paso,
  tema,
}: {
  paso: number
  tema: Tema
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const tokens = useMemo(() => leerTokens(), [tema])
  const camaraActual = useRef<Camara>({ ...CAMARA_POR_PASO[0] })
  const pasoRef = useRef(paso)
  pasoRef.current = paso
  const tokensRef = useRef(tokens)
  tokensRef.current = tokens
  const temaRef = useRef(tema)
  temaRef.current = tema

  useEffect(() => {
    let raf = 0
    const mapa = new Map(NODOS_DEMO.map((n) => [n.id, n]))
    const reducido =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const dibujar = (ahora: number) => {
      raf = requestAnimationFrame(dibujar)
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (w === 0 || h === 0) return

      const dpr = window.devicePixelRatio || 1
      const wPx = Math.round(w * dpr)
      const hPx = Math.round(h * dpr)
      if (canvas.width !== wPx || canvas.height !== hPx) {
        canvas.width = wPx
        canvas.height = hPx
      }

      const p = pasoRef.current
      const objetivo = CAMARA_POR_PASO[p] ?? CAMARA_POR_PASO[0]
      const factor = reducido ? 1 : 0.08
      camaraActual.current = {
        x: camaraActual.current.x + (objetivo.x - camaraActual.current.x) * factor,
        y: camaraActual.current.y + (objetivo.y - camaraActual.current.y) * factor,
        k: camaraActual.current.k + (objetivo.k - camaraActual.current.k) * factor,
      }

      const { x: cx, y: cy, k } = camaraActual.current
      const tok = tokensRef.current
      const esOscuro = temaRef.current === 'dark'
      const colorSuperficie = esOscuro ? '#181b21' : '#fcfbf8'
      const colorBorde = esOscuro ? '#2d333f' : '#d4cec2'
      const colorTexto = esOscuro ? '#eceef2' : '#181a1f'
      const colorTextoSuave = esOscuro ? '#9ca3af' : '#525866'
      const nodoFoco = p === 1 ? 'mat1' : p === 2 ? 'prog1' : null
      const t = ahora * 0.001

      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.fillStyle = tok.void
      ctx.fillRect(0, 0, w, h)

      // Desplaza ligeramente el centro a la izquierda en escritorio cuando hay tarjeta a la derecha
      const centroX = w >= 768 && (p === 1 || p === 2) ? w * 0.36 : w * 0.5
      const centroY = h * 0.5
      const tx = centroX - cx * k
      const ty = centroY - cy * k

      ctx.translate(tx, ty)
      ctx.scale(k, k)

      // Dot-grid sutil
      const pasoGrid = 36
      const x0 = Math.floor(-tx / k / pasoGrid) * pasoGrid
      const y0 = Math.floor(-ty / k / pasoGrid) * pasoGrid
      const x1 = (w - tx) / k
      const y1 = (h - ty) / k
      const pt = 1 / k
      ctx.fillStyle = colorBorde
      ctx.globalAlpha = 0.45
      for (let gx = x0; gx <= x1; gx += pasoGrid) {
        for (let gy = y0; gy <= y1; gy += pasoGrid) {
          ctx.fillRect(gx - pt * 0.5, gy - pt * 0.5, pt, pt)
        }
      }

      // Aristas tenues en reposo
      for (const [idA, idB] of ARISTAS_DEMO) {
        const a = mapa.get(idA)!
        const b = mapa.get(idB)!
        const conectada = nodoFoco !== null && (idA === nodoFoco || idB === nodoFoco)

        ctx.globalAlpha = nodoFoco === null ? 0.2 : conectada ? 0.85 : 0.07
        ctx.strokeStyle = conectada ? (esOscuro ? '#38bdf8' : '#1d4ed8') : tok.edgeCross
        ctx.lineWidth = (conectada ? 1.5 : 0.9) / Math.sqrt(k)
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      }

      // Nodos (constelación sobria + ficha académica al enfocar)
      for (let i = 0; i < NODOS_DEMO.length; i++) {
        const n = NODOS_DEMO[i]
        const dx = reducido ? 0 : Math.sin(t * 0.9 + i) * 1.1
        const dy = reducido ? 0 : Math.cos(t * 0.8 + i * 1.3) * 1.1
        const nx = n.x + dx
        const ny = n.y + dy
        const esFoco = nodoFoco === n.id
        const esVecino =
          nodoFoco !== null &&
          ARISTAS_DEMO.some(
            ([a, b]) =>
              (a === nodoFoco && b === n.id) || (b === nodoFoco && a === n.id),
          )
        const atenuado = nodoFoco !== null && !esFoco && !esVecino
        const colorSector = tok.sector[n.sector]

        if (esFoco) {
          const wCard = 148 / k
          const hCard = 38 / k
          const xCard = nx - wCard / 2
          const yCard = ny - hCard / 2
          ctx.globalAlpha = 1
          ctx.fillStyle = colorSuperficie
          ctx.beginPath()
          ctx.roundRect(xCard, yCard, wCard, hCard, 4 / k)
          ctx.fill()
          ctx.strokeStyle = colorSector
          ctx.lineWidth = 1.6 / k
          ctx.stroke()

          ctx.fillStyle = colorSector
          ctx.beginPath()
          ctx.roundRect(xCard + 5 / k, yCard + 7 / k, 3 / k, hCard - 14 / k, 1.5 / k)
          ctx.fill()

          ctx.textAlign = 'left'
          ctx.textBaseline = 'top'
          ctx.fillStyle = colorTextoSuave
          ctx.font = `400 ${9.5 / k}px "IBM Plex Mono", monospace`
          ctx.fillText(`${n.codigo} · ${n.uc} UC`, xCard + 13 / k, yCard + 6 / k)
          ctx.fillStyle = colorTexto
          ctx.font = `600 ${11.5 / k}px "IBM Plex Sans", system-ui, sans-serif`
          ctx.fillText(n.nombre, xCard + 13 / k, yCard + 18 / k)
          continue
        }

        ctx.globalAlpha = atenuado ? 0.14 : 1
        ctx.fillStyle = colorSuperficie
        ctx.beginPath()
        ctx.arc(nx, ny, n.r, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = colorSector
        ctx.lineWidth = (esVecino ? 2 : 1.5) / k
        ctx.stroke()

        if (esVecino) {
          ctx.fillStyle = colorSector
          ctx.beginPath()
          ctx.arc(nx, ny, n.r * 0.45, 0, Math.PI * 2)
          ctx.fill()
        }

        ctx.globalAlpha = atenuado ? 0.12 : esVecino ? 0.95 : 0.75
        ctx.fillStyle = esVecino ? colorTexto : colorTextoSuave
        ctx.font = `${esVecino ? '500' : '400'} ${10.5 / k}px "IBM Plex Sans", system-ui, sans-serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'top'
        ctx.lineJoin = 'round'
        ctx.lineWidth = 3 / k
        ctx.strokeStyle = tok.void
        ctx.strokeText(n.nombre, nx, ny + n.r + 5 / k)
        ctx.fillText(n.nombre, nx, ny + n.r + 5 / k)
      }

      ctx.restore()
    }

    raf = requestAnimationFrame(dibujar)
    return () => cancelAnimationFrame(raf)
  }, [])

  return <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
}

/**
 * Inicio con scrollytelling sobre un grafo real:
 * - Paso 0: Vista general del grafo detrás
 * - Paso 1: Zoom a un nodo mostrando cómo registrar si se aprobó o no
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
      {/* Grafo fijo de fondo controlado por el scroll */}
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
