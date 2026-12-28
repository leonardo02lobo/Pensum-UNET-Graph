import { useMemo, useState } from 'react'
import { SECTORES, formatearUmbral, gateEnUC, type Sector } from '../data/types'
import type { PensumGraph } from '../model/graph'
import { evaluarCompuerta, type Resumen } from '../progreso/indice'
import { ESTADOS, NOMBRE_ESTADO, type EstadoMateria } from '../progreso/estados'
import type { Historial } from '../progreso/tipos'
import { NOMBRE_SECTOR, leerTokens } from '../view/tokens'
import { Respaldo } from './Respaldo'
import type { ControlSync } from './useSincronizacion'

interface Props {
  readonly grafo: PensumGraph
  readonly historial: Historial
  readonly resumen: Resumen
  readonly estados: ReadonlyMap<string, EstadoMateria>
  readonly sectorFiltrado: Sector | null
  readonly estadoFiltrado: EstadoMateria | null
  readonly onFiltrar: (s: Sector | null) => void
  readonly onFiltrarEstado: (e: EstadoMateria | null) => void
  readonly onImportar: (h: Historial) => void
  readonly sync?: ControlSync
  readonly onIr: (id: string) => void
  /** Fuera del tramo amplio arranca colapsada: la banda inferior no da para
   *  ella y el control de semestres a la vez. Colapsar conserva el tamaño de
   *  lo que queda visible; encoger produciría texto de 9 px (design.md, D5). */
  readonly colapsadaPorDefecto?: boolean
  /** Tope de alto en px, para no salirse de la ventana cuando el panel de
   *  detalle es hoja y empuja el cromo inferior hacia arriba. */
  readonly altoMaximo?: number
  /** Abre el panel como popover hacia abajo sin expandir la barra superior. */
  readonly desplegarAbajo?: boolean
}

type Pestana = 'sectores' | 'estados' | 'compuertas' | 'datos'

const PUNTO_ESTADO: Readonly<Record<EstadoMateria, string>> = {
  aprobada: 'bg-emerald-600 dark:bg-emerald-400',
  'en-curso': 'bg-sky-600 dark:bg-sky-400',
  disponible: 'bg-amber-600 dark:bg-amber-400',
  'bloqueada-prelacion': 'bg-slate-400 dark:bg-slate-600',
  'bloqueada-credito': 'bg-slate-500',
}

export function Leyenda({
  grafo,
  historial,
  resumen,
  estados,
  sectorFiltrado,
  estadoFiltrado,
  onFiltrar,
  onFiltrarEstado,
  onImportar,
  sync,
  onIr,
  colapsadaPorDefecto = false,
  altoMaximo,
  desplegarAbajo = false,
}: Props) {
  const [abierta, setAbierta] = useState(!colapsadaPorDefecto)
  const [pestana, setPestana] = useState<Pestana>('sectores')
  const tokens = leerTokens()

  const conteoSector = useMemo(() => {
    const c = new Map<Sector, number>(SECTORES.map((s) => [s, 0]))
    for (const m of grafo.materias.values()) {
      if (m.sector !== null) c.set(m.sector, c.get(m.sector)! + 1)
    }
    return c
  }, [grafo])

  const conteoEstado = useMemo(() => {
    const c = new Map<EstadoMateria, number>(ESTADOS.map((e) => [e, 0]))
    for (const e of estados.values()) c.set(e, (c.get(e) ?? 0) + 1)
    return c
  }, [estados])

  // Las compuertas agrupadas por umbral: es la tabla del Canva, ahora viva
  // contra el avance real.
  const compuertas = useMemo(() => {
    const grupos = new Map<string, { orden: number; materias: string[] }>()
    for (const m of grafo.materias.values()) {
      if (m.gate === null) continue
      const clave = formatearUmbral(m.gate)
      const g = grupos.get(clave) ?? { orden: gateEnUC(m.gate), materias: [] }
      g.materias.push(m.id)
      grupos.set(clave, g)
    }
    return [...grupos.entries()].sort((a, b) => a[1].orden - b[1].orden)
  }, [grafo])

  const meta = grafo.pensum.meta
  const hayProgreso = Object.values(historial).some((i) => i.length > 0)

  if (!abierta) {
    return (
      <button
        type="button"
        onClick={() => setAbierta(true)}
        className="pointer-events-auto rounded-full border border-hairline bg-void-soft px-3.5 py-2 text-xs font-medium text-ink shadow-card transition hover:bg-surface-alt"
      >
        Leyenda
      </button>
    )
  }

  const panel = (
    <div
      className={`pointer-events-auto w-76 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-hairline bg-void-soft shadow-card ${
        desplegarAbajo ? 'absolute top-full left-0 z-40 mt-2' : ''
      }`}
    >
      <div className="flex items-center border-b border-hairline">
        {(['sectores', 'estados', 'compuertas', 'datos'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPestana(p)}
            className={`flex-1 px-1.5 py-2 text-[11px] font-medium capitalize transition ${
              pestana === p ? 'bg-surface-alt text-ink' : 'text-ink-muted hover:text-ink'
            }`}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setAbierta(false)}
          aria-label="Ocultar leyenda"
          className="px-2.5 py-2 text-ink-muted transition hover:text-ink"
        >
          ✕
        </button>
      </div>

      <div
        className="overflow-y-auto p-2"
        style={{ maxHeight: altoMaximo ?? '50vh' }}
      >
        {pestana === 'sectores' && (
          <>
            <ul className="flex flex-col gap-0.5">
              {SECTORES.map((s) => {
                const activo = sectorFiltrado === s
                return (
                  <li key={s}>
                    <button
                      type="button"
                      onClick={() => onFiltrar(activo ? null : s)}
                      className={`flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left transition ${
                        activo ? 'bg-surface-alt font-medium' : 'hover:bg-surface-alt/60'
                      }`}
                    >
                      <span
                        aria-hidden
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: tokens.sector[s] }}
                      />
                      <span className="truncate text-xs text-ink">
                        {NOMBRE_SECTOR[s]}
                      </span>
                      <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-faint">
                        {conteoSector.get(s)}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <p className="mt-2 border-t border-hairline px-2 pt-2 text-[11px] leading-relaxed text-ink-muted">
              El radio es el semestre; el ángulo, el sector. El ancho de cada brazo es
              proporcional a su número de materias.
            </p>
          </>
        )}

        {pestana === 'estados' && (
          <>
            <ul className="flex flex-col gap-0.5">
              {ESTADOS.map((e) => {
                const activo = estadoFiltrado === e
                return (
                  <li key={e}>
                    <button
                      type="button"
                      onClick={() => onFiltrarEstado(activo ? null : e)}
                      className={`flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left transition ${
                        activo ? 'bg-surface-alt font-medium' : 'hover:bg-surface-alt/60'
                      }`}
                    >
                      <span
                        aria-hidden
                        className={`size-2.5 shrink-0 rounded-full ${PUNTO_ESTADO[e]}`}
                      />
                      <span className="truncate text-xs text-ink">
                        {NOMBRE_ESTADO[e]}
                      </span>
                      <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-faint">
                        {conteoEstado.get(e)}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <p className="mt-2 border-t border-hairline px-2 pt-2 text-[11px] leading-relaxed text-ink-muted">
              <strong className="text-amber-700 dark:text-amber-200">Disponible</strong> es lo que puedes
              inscribir ahora: prelaciones aprobadas y compuerta cumplida.
            </p>
          </>
        )}

        {pestana === 'compuertas' && (
          <>
            <p className="px-2 py-1.5 text-[11px] leading-relaxed text-ink-muted">
              Estas materias no dependen de aprobar otra, sino de acumular créditos.
              {hayProgreso && (
                <>
                  {' '}
                  Llevas{' '}
                  <strong className="font-mono text-ink">{resumen.ucAprobadas} U.C.</strong>
                </>
              )}
            </p>
            <ul className="flex flex-col gap-2">
              {compuertas.map(([nivel, g]) => {
                const muestra = grafo.materias.get(g.materias[0])!
                const estado = evaluarCompuerta(muestra, resumen.ucAprobadas)!
                return (
                  <li key={nivel} className="rounded-sm border border-hairline bg-surface-alt/40 px-2 py-1.5">
                    <p className="flex items-baseline gap-2">
                      <span className="font-mono text-xs font-semibold text-ink">{nivel}</span>
                      {hayProgreso &&
                        (estado.cumplida ? (
                          <span className="text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                            alcanzada
                          </span>
                        ) : (
                          <span className="font-mono text-[10px] text-ink-faint">
                            faltan {estado.faltan}
                          </span>
                        ))}
                    </p>
                    <ul className="mt-0.5">
                      {g.materias.map((id) => (
                        <li key={id}>
                          <button
                            type="button"
                            onClick={() => onIr(id)}
                            className="w-full truncate text-left text-[11px] text-ink-muted transition hover:text-ink"
                          >
                            {grafo.materias.get(id)!.nombre}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </li>
                )
              })}
            </ul>
          </>
        )}

        {pestana === 'datos' && (
          <div className="flex flex-col gap-3">
            <Respaldo historial={historial} onImportar={onImportar} sync={sync} />

            <div className="flex flex-col gap-3 border-t border-hairline px-2 pt-3 text-[11px] leading-relaxed text-ink-muted">
              <p>
                El índice se calcula según las Normas de Evaluación del Rendimiento
                Estudiantil de la UNET (C-3, Cap. VII). Es{' '}
                <strong className="text-ink">referencial</strong> y no sustituye a
                Control de Estudios.
              </p>
              <p>
                Última verificación del pensum:{' '}
                <strong className="font-mono text-ink">{meta.verificado}</strong>
              </p>
              <ul className="flex flex-col gap-2">
                {meta.fuentes.map((f) => (
                  <li key={f.id}>
                    <p className="font-medium text-ink">{f.titulo}</p>
                    {f.fecha && <p className="font-mono text-ink-faint">{f.fecha}</p>}
                    {f.url && (
                      <a
                        href={f.url}
                        target="_blank"
                        rel="noreferrer"
                        className="break-all text-accent hover:underline"
                      >
                        {f.url}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
              <p className="text-ink-faint">
                {meta.discrepancias.length} discrepancias entre fuentes resueltas y{' '}
                {meta.inferencias.length} datos inferidos, documentados en el dataset.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )

  if (!desplegarAbajo) return panel

  return (
    <div className="pointer-events-auto relative">
      <button
        type="button"
        onClick={() => setAbierta(false)}
        aria-expanded="true"
        className="rounded-full border border-accent bg-accent px-3.5 py-2 text-xs font-medium text-white shadow-card transition"
      >
        Leyenda ▾
      </button>
      {panel}
    </div>
  )
}
