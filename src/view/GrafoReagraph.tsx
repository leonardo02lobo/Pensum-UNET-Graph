import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  GraphCanvas,
  darkTheme,
  lightTheme,
  type GraphCanvasRef,
  type GraphEdge,
  type GraphNode,
  type Theme,
} from 'reagraph'
import { formatearUmbral, type Materia, type Sector } from '../data/types'
import { aristas as aristasDe, type PensumGraph } from '../model/graph'
import { claveArista, type Resaltado } from '../model/resaltado'
import type { EstadoMateria } from '../progreso/estados'
import { etapaDeportiva, maxDeportivaVisible } from '../progreso/restricciones'
import type { Tema } from '../ui/useTema'
import { leerTokens } from './tokens'

export type OrdenCamara =
  | { tipo: 'inicial'; nonce: number }
  | { tipo: 'cenital'; nonce: number }
  | { tipo: 'enfocar'; id: string; nonce: number }
  | { tipo: 'reagitar'; nonce: number }

interface Props {
  readonly grafo: PensumGraph
  readonly resaltado: Resaltado | null
  readonly seleccion: string | null
  readonly sectorFiltrado: Sector | null
  readonly semestreFiltrado: number | null
  readonly estadoFiltrado: EstadoMateria | null
  readonly estados: ReadonlyMap<string, EstadoMateria>
  readonly progresoActivo: boolean
  readonly movimientoReducido: boolean
  readonly nombreSeleccion: string | null
  readonly onVerLista: () => void
  readonly onHover: (id: string | null) => void
  readonly onSelect: (id: string | null) => void
  readonly orden: OrdenCamara | null
  readonly tema: Tema
  readonly modo3D?: boolean
}

const LAYOUT_OVERRIDES = {
  nodeStrength: -480,
  linkDistance: 88,
  centerInertia: 0.7,
} as const

/**
 * Visualización del pensum impulsada por `reagraph` (WebGL 2D / 3D).
 */
export function GrafoReagraph({
  grafo,
  resaltado,
  seleccion,
  sectorFiltrado,
  semestreFiltrado,
  estadoFiltrado,
  estados,
  progresoActivo,
  movimientoReducido,
  nombreSeleccion,
  onVerLista,
  onHover,
  onSelect,
  orden,
  tema,
  modo3D = false,
}: Props) {
  const graphRef = useRef<GraphCanvasRef | null>(null)
  const tokens = useMemo(() => leerTokens(), [tema])

  const estaFiltrada = useCallback(
    (m: Materia) =>
      (sectorFiltrado !== null && m.sector !== sectorFiltrado) ||
      (semestreFiltrado !== null && m.semestre !== semestreFiltrado) ||
      (estadoFiltrado !== null && estados.get(m.id) !== estadoFiltrado),
    [sectorFiltrado, semestreFiltrado, estadoFiltrado, estados],
  )

  const hayFiltro =
    sectorFiltrado !== null || semestreFiltrado !== null || estadoFiltrado !== null

  const maxDeportiva = useMemo(() => maxDeportivaVisible(estados), [estados])

  const idsVisibles = useMemo(() => {
    const s = new Set<string>()
    for (const m of grafo.pensum.materias) {
      const et = etapaDeportiva(m.id)
      if (et === null || et <= maxDeportiva) s.add(m.id)
    }
    return s
  }, [grafo, maxDeportiva])

  const edges = useMemo<GraphEdge[]>(
    () => [
      ...aristasDe(grafo)
        .filter((a) => idsVisibles.has(a.desde) && idsVisibles.has(a.hasta))
        .map((a) => ({
          id: claveArista(a.desde, a.hasta),
          source: a.desde,
          target: a.hasta,
          size: a.tipo === 'cruce-sector' ? 1.5 : 1,
        })),
      ...grafo.correquisitos
        .filter((c) => idsVisibles.has(c.a) && idsVisibles.has(c.b))
        .map((c) => ({
          id: `correq:${c.a}->${c.b}`,
          source: c.a,
          target: c.b,
          size: 1,
          dashed: true,
        })),
    ],
    [grafo, idsVisibles],
  )

  const nodes = useMemo<GraphNode[]>(() => {
    const esOscuro = tema === 'dark'
    const acento = esOscuro ? '#7aa2c9' : '#2b5b84'
    const neutro = esOscuro ? '#4f4c46' : '#c2bdb2'
    const completada = esOscuro ? '#b5b0a5' : '#4a4742'
    const compuerta = esOscuro ? '#3a3833' : '#d6d1c6'

    return grafo.pensum.materias
      .filter((m) => idsVisibles.has(m.id))
      .map((m) => {
      const estado = estados.get(m.id)
      const disponible = progresoActivo && estado === 'disponible'
      const aprobada = progresoActivo && estado === 'aprobada'
      const filtradoActivo = hayFiltro && !estaFiltrada(m)
      const sufijo = m.gate !== null ? ` · ${formatearUmbral(m.gate)}` : ''

      let fill = m.gate !== null ? compuerta : neutro
      if (filtradoActivo || disponible) fill = acento
      else if (aprobada) fill = completada

      return {
        id: m.id,
        label: `${m.nombre}${sufijo}`,
        fill,
        size: disponible ? 10 : aprobada ? 8 : 7,
        data: {
          sector: m.sector ?? 'none',
          semestre: m.semestre,
          estado,
        },
      }
    })
  }, [grafo, tema, estados, progresoActivo, hayFiltro, estaFiltrada])

  const selections = useMemo(
    () => (seleccion !== null ? [seleccion] : []),
    [seleccion],
  )

  const actives = useMemo(() => {
    if (resaltado !== null) {
      const ids = new Set<string>([
        resaltado.activo,
        ...resaltado.ancestros,
        ...resaltado.descendientes,
      ])
      for (const e of edges) {
        if (
          resaltado.aristas.has(e.id) ||
          (e.id.startsWith('correq:') &&
            (e.source === resaltado.activo || e.target === resaltado.activo))
        ) {
          ids.add(e.id)
        }
      }
      return [...ids]
    }

    if (hayFiltro) {
      const visibles = new Set<string>()
      for (const m of grafo.pensum.materias) {
        if (!estaFiltrada(m)) visibles.add(m.id)
      }
      for (const e of edges) {
        if (visibles.has(e.source) && visibles.has(e.target)) {
          visibles.add(e.id)
        }
      }
      return [...visibles]
    }

    return []
  }, [resaltado, hayFiltro, grafo, estaFiltrada, edges])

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
        inactiveOpacity: 0.28,
        label: {
          ...base.node.label,
          color: esOscuro ? '#f3f1eb' : '#1a1917',
          stroke: tokens.void,
          activeColor: esOscuro ? '#ffffff' : '#0f172a',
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
        opacity: 0.4,
        selectedOpacity: 0.95,
        inactiveOpacity: 0.08,
      },
      arrow: {
        ...base.arrow,
        fill: tokens.edgeCross,
        activeFill: esOscuro ? '#7aa2c9' : '#2b5b84',
      },
      cluster: base.cluster
        ? {
            ...base.cluster,
            stroke: esOscuro ? '#2d333f' : '#d4cec2',
            fill: esOscuro ? 'rgba(24, 27, 33, 0.28)' : 'rgba(252, 251, 248, 0.35)',
            label: base.cluster.label
              ? {
                  ...base.cluster.label,
                  color: esOscuro ? '#9ca3af' : '#525866',
                }
              : undefined,
          }
        : undefined,
    }
  }, [tema, tokens])

  useEffect(() => {
    if (!orden || !graphRef.current) return
    if (orden.tipo === 'inicial' || orden.tipo === 'cenital') {
      graphRef.current.fitNodesInView(undefined, { animated: !movimientoReducido })
      return
    }
    if (orden.tipo === 'enfocar') {
      graphRef.current.centerGraph([orden.id], { animated: !movimientoReducido })
    }
  }, [orden, movimientoReducido])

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
      className="relative h-full w-full overflow-hidden"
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

      <GraphCanvas
        ref={graphRef}
        nodes={nodes}
        edges={edges}
        theme={theme}
        layoutType={modo3D ? 'forceDirected3d' : 'forceDirected2d'}
        cameraMode={modo3D ? 'rotate' : 'pan'}
        layoutOverrides={LAYOUT_OVERRIDES}
        sizingType="default"
        labelType="auto"
        edgeInterpolation={modo3D ? 'curved' : 'linear'}
        edgeArrowPosition="end"
        animated={!movimientoReducido}
        draggable
        selections={selections}
        actives={actives}
        onNodeClick={(node) => onSelect(node.id)}
        onCanvasClick={() => onSelect(null)}
        onNodePointerOver={(node) => onHover(node.id)}
        onNodePointerOut={() => onHover(null)}
      />
    </div>
  )
}
