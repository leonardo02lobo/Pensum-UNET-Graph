import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type Simulation,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from 'd3-force'
import { formatearUmbral, type Materia, type Sector } from '../data/types'
import { aristas as aristasDe, type PensumGraph } from '../model/graph'
import { claveArista, rolEnCono, type Resaltado } from '../model/resaltado'
import type { EstadoMateria } from '../progreso/estados'
import type { FranjaPanel } from '../ui/panel'
import type { Tema } from '../ui/useTema'
import { esArrastre } from './gesto'
import { colorDeSector, leerTokens } from './tokens'

/**
 * Render 2D estilo Obsidian con física orgánica (`d3-force`) sobre `<canvas>`.
 *
 * - Posición orgánica emergente por repulsión y resortes de prelación.
 * - Tamaño de nodo proporcional a su grado (conexiones totales).
 * - Arrastrar un nodo tira suavemente de sus vecinos.
 * - Etiquetas con aparición progresiva según el nivel de zoom.
 */

interface NodoSim extends SimulationNodeDatum {
  readonly id: string
  readonly materia: Materia
  readonly radio: number
  x: number
  y: number
}

interface EnlaceSim extends SimulationLinkDatum<NodoSim> {
  readonly desdeId: string
  readonly hastaId: string
  readonly tipo: 'intra-sector' | 'cruce-sector' | 'correquisito'
}

export type OrdenCamara =
  | { tipo: 'inicial'; nonce: number }
  | { tipo: 'cenital'; nonce: number }
  | { tipo: 'enfocar'; id: string; nonce: number }
  | { tipo: 'reagitar'; nonce: number }

interface Props {
  readonly grafo: PensumGraph
  readonly resaltado: Resaltado | null
  readonly sectorFiltrado: Sector | null
  readonly semestreFiltrado: number | null
  readonly estadoFiltrado: EstadoMateria | null
  readonly estados: ReadonlyMap<string, EstadoMateria>
  readonly progresoActivo: boolean
  readonly franjaPanel: FranjaPanel
  readonly movimientoReducido: boolean
  readonly nombreSeleccion: string | null
  readonly onVerLista: () => void
  readonly onHover: (id: string | null) => void
  readonly onSelect: (id: string | null) => void
  readonly orden: OrdenCamara | null
  readonly tema: Tema
}

interface Transform {
  x: number
  y: number
  k: number
}

const OPACIDAD_ESTADO: Readonly<Record<EstadoMateria, number>> = {
  aprobada: 0.72,
  'en-curso': 0.88,
  disponible: 1,
  'bloqueada-prelacion': 0.2,
  'bloqueada-credito': 0.32,
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v))
}

function dibujarDotGrid(
  ctx: CanvasRenderingContext2D,
  ancho: number,
  alto: number,
  tx: number,
  ty: number,
  k: number,
  color: string,
) {
  const paso = k < 0.5 ? 72 : 36
  const x0 = -tx / k
  const y0 = -ty / k
  const x1 = (ancho - tx) / k
  const y1 = (alto - ty) / k
  const inicioX = Math.floor(x0 / paso) * paso
  const inicioY = Math.floor(y0 / paso) * paso
  const radioPunto = 1 / k

  ctx.fillStyle = color
  ctx.globalAlpha = 0.45
  for (let x = inicioX; x <= x1; x += paso) {
    for (let y = inicioY; y <= y1; y += paso) {
      ctx.fillRect(x - radioPunto * 0.5, y - radioPunto * 0.5, radioPunto, radioPunto)
    }
  }
}

function truncarTexto(
  ctx: CanvasRenderingContext2D,
  texto: string,
  maxAncho: number,
): string {
  if (ctx.measureText(texto).width <= maxAncho) return texto
  let t = texto
  while (t.length > 3 && ctx.measureText(`${t}…`).width > maxAncho) {
    t = t.slice(0, -1)
  }
  return `${t}…`
}

function useTamanoDe(ref: React.RefObject<HTMLElement | null>) {
  const [tamano, setTamano] = useState({ ancho: 0, alto: 0 })

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const medir = (ancho: number, alto: number) =>
      setTamano((prev) =>
        prev.ancho === ancho && prev.alto === alto ? prev : { ancho, alto },
      )
    medir(el.clientWidth, el.clientHeight)
    const obs = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      medir(Math.round(width), Math.round(height))
    })
    obs.observe(el)
    return () => obs.disconnect()
  }, [ref])

  return tamano
}

export function GrafoObsidian({
  grafo,
  resaltado,
  sectorFiltrado,
  semestreFiltrado,
  estadoFiltrado,
  estados,
  progresoActivo,
  franjaPanel,
  movimientoReducido,
  nombreSeleccion,
  onVerLista,
  onHover,
  onSelect,
  orden,
  tema,
}: Props) {
  const contenedor = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const tamano = useTamanoDe(contenedor)
  const tokens = useMemo(() => leerTokens(), [tema])

  // Estado mutable de la escena para el bucle de pintado 60fps sin re-renders.
  const transformRef = useRef<Transform>({ x: 0, y: 0, k: 1 })
  const animacionRef = useRef<{
    desde: Transform
    hasta: Transform
    inicio: number
    duracion: number
  } | null>(null)
  const centradoInicial = useRef(false)

  // Construye nodos y enlaces una sola vez por dataset.
  const { nodos, enlaces, mapaNodos } = useMemo(() => {
    const aristas = aristasDe(grafo)
    const grado = new Map<string, number>()
    for (const m of grafo.pensum.materias) grado.set(m.id, 0)
    for (const a of aristas) {
      grado.set(a.desde, (grado.get(a.desde) ?? 0) + 1)
      grado.set(a.hasta, (grado.get(a.hasta) ?? 0) + 1)
    }
    for (const c of grafo.correquisitos) {
      grado.set(c.a, (grado.get(c.a) ?? 0) + 1)
      grado.set(c.b, (grado.get(c.b) ?? 0) + 1)
    }

    // Semilla en espiral áurea para convergencia determinista y limpia.
    const anguloAureo = Math.PI * (3 - Math.sqrt(5))
    const listaNodos: NodoSim[] = grafo.pensum.materias.map((m, i) => {
      const r = 18 * Math.sqrt(i + 1)
      const th = i * anguloAureo
      const g = grado.get(m.id) ?? 0
      return {
        id: m.id,
        materia: m,
        radio: 4.5 + Math.min(7, Math.sqrt(g) * 2.1),
        x: r * Math.cos(th),
        y: r * Math.sin(th),
      }
    })

    const mapa = new Map(listaNodos.map((n) => [n.id, n]))
    const listaEnlaces: EnlaceSim[] = [
      ...aristas.map((a) => ({
        source: a.desde,
        target: a.hasta,
        desdeId: a.desde,
        hastaId: a.hasta,
        tipo: a.tipo,
      })),
      ...grafo.correquisitos.map((c) => ({
        source: c.a,
        target: c.b,
        desdeId: c.a,
        hastaId: c.b,
        tipo: 'correquisito' as const,
      })),
    ]

    return { nodos: listaNodos, enlaces: listaEnlaces, mapaNodos: mapa }
  }, [grafo])

  const simRef = useRef<Simulation<NodoSim, EnlaceSim> | null>(null)
  const necesitaDibujo = useRef(true)

  // Inicializa la simulación orgánica de fuerzas.
  useEffect(() => {
    const sim = forceSimulation<NodoSim>(nodos)
      .force(
        'link',
        forceLink<NodoSim, EnlaceSim>(enlaces)
          .id((d) => d.id)
          .distance(52)
          .strength(0.36),
      )
      .force('charge', forceManyBody<NodoSim>().strength(-175))
      .force('x', forceX<NodoSim>(0).strength(0.055))
      .force('y', forceY<NodoSim>(0).strength(0.055))
      .force(
        'collide',
        forceCollide<NodoSim>((d) => d.radio + 7).iterations(2),
      )
      .alphaDecay(0.025)

    // Pre-estabiliza parte del grafo para que aparezca ordenado sin explosión inicial.
    const ticksIniciales = movimientoReducido ? 180 : 75
    sim.stop()
    for (let i = 0; i < ticksIniciales; i++) sim.tick()
    if (!movimientoReducido) sim.alpha(0.35).restart()

    sim.on('tick', () => {
      necesitaDibujo.current = true
    })

    simRef.current = sim
    necesitaDibujo.current = true

    return () => {
      sim.stop()
      simRef.current = null
    }
  }, [nodos, enlaces, movimientoReducido])

  const estaFiltrada = useCallback(
    (m: Materia) =>
      (sectorFiltrado !== null && m.sector !== sectorFiltrado) ||
      (semestreFiltrado !== null && m.semestre !== semestreFiltrado) ||
      (estadoFiltrado !== null && estados.get(m.id) !== estadoFiltrado),
    [sectorFiltrado, semestreFiltrado, estadoFiltrado, estados],
  )

  // Referencias para leer el estado reactivo dentro del loop de canvas.
  const estadoRender = useRef({
    resaltado,
    estaFiltrada,
    estados,
    progresoActivo,
    semestreFiltrado,
    tokens,
    tema,
  })
  estadoRender.current = {
    resaltado,
    estaFiltrada,
    estados,
    progresoActivo,
    semestreFiltrado,
    tokens,
    tema,
  }
  useEffect(() => {
    necesitaDibujo.current = true
  }, [resaltado, estaFiltrada, estados, progresoActivo, semestreFiltrado, tokens, tema, tamano])

  // Encuadre automático al montar por primera vez.
  const calcularEncuadre = useCallback((): Transform => {
    if (tamano.ancho === 0 || tamano.alto === 0 || nodos.length === 0) {
      return { x: 0, y: 0, k: 1 }
    }
    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    for (const n of nodos) {
      if (n.x < minX) minX = n.x
      if (n.x > maxX) maxX = n.x
      if (n.y < minY) minY = n.y
      if (n.y > maxY) maxY = n.y
    }
    const pad = 80
    const w = Math.max(1, maxX - minX + pad * 2)
    const h = Math.max(1, maxY - minY + pad * 2)
    const k = clamp(Math.min(tamano.ancho / w, tamano.alto / h), 0.35, 1.35)
    const cx = (minX + maxX) / 2
    const cy = (minY + maxY) / 2
    return {
      x: tamano.ancho / 2 - cx * k,
      y: tamano.alto / 2 - cy * k,
      k,
    }
  }, [nodos, tamano])

  useEffect(() => {
    if (tamano.ancho === 0 || tamano.alto === 0 || centradoInicial.current) return
    centradoInicial.current = true
    transformRef.current = calcularEncuadre()
    necesitaDibujo.current = true
  }, [tamano, calcularEncuadre])

  // Órdenes de cámara / simulación desde la UI.
  const moverCamaraA = useCallback(
    (destino: Transform, duracion = 450) => {
      if (movimientoReducido || duracion <= 0) {
        animacionRef.current = null
        transformRef.current = destino
        necesitaDibujo.current = true
        return
      }
      animacionRef.current = {
        desde: { ...transformRef.current },
        hasta: destino,
        inicio: performance.now(),
        duracion,
      }
      necesitaDibujo.current = true
    },
    [movimientoReducido],
  )

  useEffect(() => {
    if (!orden) return
    if (orden.tipo === 'inicial' || orden.tipo === 'cenital') {
      moverCamaraA(calcularEncuadre())
      return
    }
    if (orden.tipo === 'reagitar') {
      simRef.current?.alpha(0.75).restart()
      return
    }
    const n = mapaNodos.get(orden.id)
    if (!n || tamano.ancho === 0 || tamano.alto === 0) return
    const k = Math.max(transformRef.current.k, 1.25)
    const centroX =
      franjaPanel.bordeDerecho !== null
        ? franjaPanel.bordeDerecho / 2
        : tamano.ancho / 2
    const centroY =
      franjaPanel.bordeInferior !== null
        ? franjaPanel.bordeInferior / 2
        : tamano.alto / 2
    moverCamaraA({
      x: centroX - n.x * k,
      y: centroY - n.y * k,
      k,
    })
  }, [orden, mapaNodos, tamano, franjaPanel, calcularEncuadre, moverCamaraA])

  // Bucle de render 2D.
  useEffect(() => {
    let raf = 0
    const dibujar = (ahora: number) => {
      raf = requestAnimationFrame(dibujar)

      const anim = animacionRef.current
      if (anim) {
        const t = clamp((ahora - anim.inicio) / anim.duracion, 0, 1)
        const ease = 1 - Math.pow(1 - t, 3)
        transformRef.current = {
          x: anim.desde.x + (anim.hasta.x - anim.desde.x) * ease,
          y: anim.desde.y + (anim.hasta.y - anim.desde.y) * ease,
          k: anim.desde.k + (anim.hasta.k - anim.desde.k) * ease,
        }
        necesitaDibujo.current = true
        if (t >= 1) animacionRef.current = null
      }

      if (!necesitaDibujo.current) return
      necesitaDibujo.current = false

      const canvas = canvasRef.current
      if (!canvas || tamano.ancho === 0 || tamano.alto === 0) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const dpr = window.devicePixelRatio || 1
      const wPx = Math.round(tamano.ancho * dpr)
      const hPx = Math.round(tamano.alto * dpr)
      if (canvas.width !== wPx || canvas.height !== hPx) {
        canvas.width = wPx
        canvas.height = hPx
      }

      const {
        resaltado: res,
        estaFiltrada: filtrada,
        estados: est,
        progresoActivo: prog,
        semestreFiltrado: semFilt,
        tokens: tok,
        tema: tm,
      } = estadoRender.current

      const { x: tx, y: ty, k } = transformRef.current
      const esOscuro = tm === 'dark'
      const colorSuperficie = esOscuro ? '#181b21' : '#fcfbf8'
      const colorBorde = esOscuro ? '#2d333f' : '#d4cec2'
      const colorTexto = esOscuro ? '#eceef2' : '#181a1f'
      const colorTextoSuave = esOscuro ? '#9ca3af' : '#525866'
      const colorAncestro = esOscuro ? '#38bdf8' : '#0369a1'
      const colorDescendiente = esOscuro ? '#f472b6' : '#be185d'

      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.fillStyle = tok.void
      ctx.fillRect(0, 0, tamano.ancho, tamano.alto)

      ctx.translate(tx, ty)
      ctx.scale(k, k)

      // 0. Retícula técnica sutil
      dibujarDotGrid(ctx, tamano.ancho, tamano.alto, tx, ty, k, colorBorde)

      // 1. Aristas (tenues en reposo estilo Obsidian)
      for (const l of enlaces) {
        const s = l.source as NodoSim
        const t = l.target as NodoSim
        if (s.x === undefined || t.x === undefined) continue

        let enCono = true
        if (res !== null) {
          enCono =
            l.tipo === 'correquisito'
              ? l.desdeId === res.activo || l.hastaId === res.activo
              : res.aristas.has(claveArista(l.desdeId, l.hastaId))
        }

        const ambosVisibles = !filtrada(s.materia) && !filtrada(t.materia)
        let alpha = ambosVisibles ? 0.18 : 0.04
        let color = l.tipo === 'cruce-sector' ? tok.edgeCross : tok.edgeIntra
        let ancho = 0.9 / Math.sqrt(k)

        if (l.tipo === 'correquisito') {
          color = tok.edgeCorreq
          ctx.setLineDash([4 / k, 4 / k])
        } else {
          ctx.setLineDash([])
        }

        if (res !== null) {
          if (enCono && ambosVisibles) {
            alpha = 0.88
            ancho = 1.5 / Math.sqrt(k)
            if (l.tipo !== 'correquisito') {
              const esAncestro =
                res.ancestros.has(l.hastaId) || l.hastaId === res.activo
              color = esAncestro ? colorAncestro : colorDescendiente
            }
          } else {
            alpha = 0.05
            ancho = 0.6 / Math.sqrt(k)
          }
        }

        ctx.globalAlpha = alpha
        ctx.strokeStyle = color
        ctx.lineWidth = ancho
        ctx.beginPath()
        ctx.moveTo(s.x, s.y)
        ctx.lineTo(t.x, t.y)
        ctx.stroke()

        // Flecha discreta en aristas activas del cono
        if (res !== null && enCono && ambosVisibles && l.tipo !== 'correquisito') {
          const dx = t.x - s.x
          const dy = t.y - s.y
          const dist = Math.hypot(dx, dy)
          if (dist > t.radio + 4) {
            const ux = dx / dist
            const uy = dy / dist
            const tipX = t.x - ux * (t.radio + 2 / k)
            const tipY = t.y - uy * (t.radio + 2 / k)
            const len = 5.5 / Math.sqrt(k)
            const ang = 0.45
            const baseAng = Math.atan2(uy, ux)
            ctx.fillStyle = color
            ctx.beginPath()
            ctx.moveTo(tipX, tipY)
            ctx.lineTo(
              tipX - len * Math.cos(baseAng - ang),
              tipY - len * Math.sin(baseAng - ang),
            )
            ctx.lineTo(
              tipX - len * Math.cos(baseAng + ang),
              tipY - len * Math.sin(baseAng + ang),
            )
            ctx.closePath()
            ctx.fill()
          }
        }
      }
      ctx.setLineDash([])

      // 2. Nodos con zoom semántico (constelación Obsidian ↔ ficha académica)
      const mostrarFichas = k >= 1.35
      const alphaZoom = clamp((k - 0.65) / 0.45, 0, 0.88)

      for (const n of nodos) {
        const m = n.materia
        const rol = rolEnCono(res, n.id)
        const fuera = filtrada(m)
        const atenuado = (res !== null && rol === 'fuera') || fuera
        const enCono = res !== null && rol !== 'fuera'
        const activo = rol === 'activo'
        const estado = est.get(n.id)

        let alpha = m.gate !== null ? 0.65 : 1
        if (prog && estado) alpha *= OPACIDAD_ESTADO[estado]
        if (atenuado) alpha = 0.12

        const colorSector = m.gate !== null ? tok.gate : colorDeSector(tok, m.sector)

        if (!fuera && (mostrarFichas || activo)) {
          // Ficha académica compacta
          const wCard = 136 / k
          const hCard = 34 / k
          const xCard = n.x - wCard / 2
          const yCard = n.y - hCard / 2
          const rCard = 4 / k

          ctx.globalAlpha = atenuado ? 0.15 : 1
          ctx.fillStyle = colorSuperficie
          ctx.beginPath()
          ctx.roundRect(xCard, yCard, wCard, hCard, rCard)
          ctx.fill()

          ctx.strokeStyle = activo ? colorSector : colorBorde
          ctx.lineWidth = (activo ? 1.6 : 1) / k
          ctx.stroke()

          // Indicador lateral de sector
          ctx.fillStyle = colorSector
          ctx.beginPath()
          ctx.roundRect(xCard + 4 / k, yCard + 6 / k, 3 / k, hCard - 12 / k, 1.5 / k)
          ctx.fill()

          // Código · U.C.
          ctx.textAlign = 'left'
          ctx.textBaseline = 'top'
          ctx.fillStyle = colorTextoSuave
          ctx.font = `400 ${9 / k}px "IBM Plex Mono", monospace`
          const meta = `${m.codigo ?? 'S/C'} · ${m.uc} UC`
          ctx.fillText(meta, xCard + 12 / k, yCard + 5 / k)

          // Nombre truncado
          ctx.fillStyle = colorTexto
          ctx.font = `${activo ? '600' : '500'} ${11 / k}px "IBM Plex Sans", system-ui, sans-serif`
          const nombre = truncarTexto(ctx, m.nombre, wCard - 18 / k)
          ctx.fillText(nombre, xCard + 12 / k, yCard + 16 / k)
          continue
        }

        // Constelación Obsidian (superficie sobria + borde fino de sector)
        let radio = n.radio
        if (prog && estado === 'disponible') radio *= 1.12

        ctx.globalAlpha = alpha
        ctx.fillStyle = colorSuperficie
        ctx.beginPath()
        ctx.arc(n.x, n.y, radio, 0, Math.PI * 2)
        ctx.fill()

        ctx.strokeStyle = colorSector
        ctx.lineWidth = (enCono ? 2 : 1.5) / k
        ctx.stroke()

        // Núcleo interior solo si está aprobada, en curso o dentro del cono
        if (
          !atenuado &&
          (enCono || (prog && (estado === 'aprobada' || estado === 'en-curso')))
        ) {
          ctx.fillStyle = colorSector
          ctx.beginPath()
          ctx.arc(n.x, n.y, radio * 0.45, 0, Math.PI * 2)
          ctx.fill()
        }

        // Etiqueta debajo en vista de constelación
        const enSemestre = semFilt !== null && m.semestre === semFilt
        const opacidadTexto = enCono ? 1 : enSemestre ? 0.95 : alphaZoom
        if (!fuera && opacidadTexto > 0.04) {
          ctx.globalAlpha = atenuado ? 0.12 : opacidadTexto
          ctx.textAlign = 'center'
          ctx.textBaseline = 'top'
          ctx.font = `${enCono ? '500' : '400'} ${10.5 / k}px "IBM Plex Sans", system-ui, sans-serif`
          ctx.fillStyle =
            rol === 'ancestro'
              ? colorAncestro
              : rol === 'descendiente'
                ? colorDescendiente
                : enCono || enSemestre
                  ? colorTexto
                  : colorTextoSuave
          ctx.lineJoin = 'round'
          ctx.lineWidth = 3 / k
          ctx.strokeStyle = tok.void
          const sufijo =
            m.gate !== null && enCono ? ` · ${formatearUmbral(m.gate)}` : ''
          ctx.strokeText(m.nombre + sufijo, n.x, n.y + radio + 4 / k)
          ctx.fillText(m.nombre + sufijo, n.x, n.y + radio + 4 / k)
        }
      }

      ctx.restore()
    }

    raf = requestAnimationFrame(dibujar)
    return () => cancelAnimationFrame(raf)
  }, [nodos, enlaces, tamano])

  // ── Interacción con puntero (hover, arrastrar nodo, pan, zoom) ─────────────
  const puntero = useRef<{
    modo: 'ninguno' | 'pan' | 'nodo'
    nodo: NodoSim | null
    inicioScreen: { x: number; y: number }
    ultimoScreen: { x: number; y: number }
    arrastrado: boolean
  }>({
    modo: 'ninguno',
    nodo: null,
    inicioScreen: { x: 0, y: 0 },
    ultimoScreen: { x: 0, y: 0 },
    arrastrado: false,
  })
  const [cursor, setCursor] = useState<'grab' | 'grabbing' | 'pointer'>('grab')

  const buscarNodoEn = useCallback(
    (clientX: number, clientY: number): NodoSim | null => {
      const canvas = canvasRef.current
      if (!canvas) return null
      const rect = canvas.getBoundingClientRect()
      const sx = clientX - rect.left
      const sy = clientY - rect.top
      const { x: tx, y: ty, k } = transformRef.current
      const wx = (sx - tx) / k
      const wy = (sy - ty) / k

      let mejor: NodoSim | null = null
      let mejorDist = Infinity
      for (const n of nodos) {
        if (estaFiltrada(n.materia)) continue
        if (k >= 1.35 || estadoRender.current.resaltado?.activo === n.id) {
          const hw = 68 / k
          const hh = 17 / k
          if (Math.abs(wx - n.x) <= hw && Math.abs(wy - n.y) <= hh) {
            return n
          }
        }
        const hit = Math.max(n.radio + 5 / k, 12 / k)
        const d = Math.hypot(wx - n.x, wy - n.y)
        if (d <= hit && d < mejorDist) {
          mejor = n
          mejorDist = d
        }
      }
      return mejor
    },
    [nodos, estaFiltrada],
  )

  const alBajar = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return
    animacionRef.current = null
    e.currentTarget.setPointerCapture(e.pointerId)
    const nodo = buscarNodoEn(e.clientX, e.clientY)
    puntero.current = {
      modo: nodo ? 'nodo' : 'pan',
      nodo,
      inicioScreen: { x: e.clientX, y: e.clientY },
      ultimoScreen: { x: e.clientX, y: e.clientY },
      arrastrado: false,
    }
    if (nodo) {
      const rect = e.currentTarget.getBoundingClientRect()
      const { x: tx, y: ty, k } = transformRef.current
      nodo.fx = (e.clientX - rect.left - tx) / k
      nodo.fy = (e.clientY - rect.top - ty) / k
      simRef.current?.alphaTarget(0.25).restart()
    }
    setCursor('grabbing')
  }

  const alMover = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const p = puntero.current
    if (p.modo === 'ninguno') {
      const hover = buscarNodoEn(e.clientX, e.clientY)
      onHover(hover ? hover.id : null)
      setCursor(hover ? 'pointer' : 'grab')
      return
    }

    if (esArrastre(p.inicioScreen, { x: e.clientX, y: e.clientY })) {
      p.arrastrado = true
    }

    if (p.modo === 'pan') {
      const dx = e.clientX - p.ultimoScreen.x
      const dy = e.clientY - p.ultimoScreen.y
      transformRef.current = {
        ...transformRef.current,
        x: transformRef.current.x + dx,
        y: transformRef.current.y + dy,
      }
      necesitaDibujo.current = true
    } else if (p.modo === 'nodo' && p.nodo) {
      const rect = e.currentTarget.getBoundingClientRect()
      const { x: tx, y: ty, k } = transformRef.current
      p.nodo.fx = (e.clientX - rect.left - tx) / k
      p.nodo.fy = (e.clientY - rect.top - ty) / k
      necesitaDibujo.current = true
    }

    p.ultimoScreen = { x: e.clientX, y: e.clientY }
  }

  const alSoltar = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const p = puntero.current
    if (p.modo === 'ninguno') return

    if (p.modo === 'nodo' && p.nodo) {
      p.nodo.fx = null
      p.nodo.fy = null
      simRef.current?.alphaTarget(0)
      if (!p.arrastrado) onSelect(p.nodo.id)
    } else if (p.modo === 'pan' && !p.arrastrado) {
      onSelect(null)
    }

    puntero.current.modo = 'ninguno'
    puntero.current.nodo = null
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    const hover = buscarNodoEn(e.clientX, e.clientY)
    setCursor(hover ? 'pointer' : 'grab')
  }

  const alRueda = (e: React.WheelEvent<HTMLCanvasElement>) => {
    animacionRef.current = null
    const rect = e.currentTarget.getBoundingClientRect()
    const sx = e.clientX - rect.left
    const sy = e.clientY - rect.top
    const { x: tx, y: ty, k } = transformRef.current
    const factor = Math.exp(-e.deltaY * 0.0014)
    const nuevoK = clamp(k * factor, 0.2, 4.5)
    const wx = (sx - tx) / k
    const wy = (sy - ty) / k
    transformRef.current = {
      x: sx - wx * nuevoK,
      y: sy - wy * nuevoK,
      k: nuevoK,
    }
    necesitaDibujo.current = true
  }

  const [anuncioSeleccion, setAnuncioSeleccion] = useState('')
  useEffect(() => {
    if (nombreSeleccion === null) {
      setAnuncioSeleccion('')
      return
    }
    const t = setTimeout(() => setAnuncioSeleccion(nombreSeleccion), 400)
    return () => clearTimeout(t)
  }, [nombreSeleccion])

  return (
    <div
      ref={contenedor}
      className="relative h-full w-full overflow-hidden select-none"
      role="application"
      aria-label={`Grafo del pensum: ${grafo.materias.size} materias conectadas por sus prelaciones`}
    >
      <a
        href="#/plan"
        onClick={(e) => {
          e.preventDefault()
          onVerLista()
        }}
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-1/2 focus:z-50 focus:-translate-x-1/2 focus:rounded-md focus:border focus:border-hairline focus:bg-void-soft focus:px-3 focus:py-2 focus:text-sm focus:text-ink"
      >
        Ir al pensum como lista
      </a>

      <p className="sr-only" role="status" aria-live="polite">
        {anuncioSeleccion}
      </p>

      <canvas
        ref={canvasRef}
        style={{ width: tamano.ancho, height: tamano.alto, cursor }}
        className="block touch-none"
        onPointerDown={alBajar}
        onPointerMove={alMover}
        onPointerUp={alSoltar}
        onPointerCancel={alSoltar}
        onPointerLeave={() => {
          if (puntero.current.modo === 'ninguno') onHover(null)
        }}
        onWheel={alRueda}
      />
    </div>
  )
}
