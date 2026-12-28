import { useMemo, useState } from 'react'
import {
  desbloqueaDirecto,
  prelacionesDirectas,
  type PensumGraph,
} from '../model/graph'
import { NOMBRE_ESTADO, type EstadoMateria } from '../progreso/estados'
import type { Resumen, Umbral } from '../progreso/indice'
import { esMateriaVisible } from '../progreso/restricciones'
import { NOMBRE_SECTOR, colorDeSector, leerTokens } from '../view/tokens'
import { Buscador } from './Buscador'
import { SelectorTema } from './SelectorTema'
import type { Tema } from './useTema'
import type { Vista } from './useVista'

interface Props {
  readonly grafo: PensumGraph
  readonly resumen: Resumen
  readonly estados: ReadonlyMap<string, EstadoMateria>
  readonly inscribible: { readonly materias: number; readonly uc: number }
  readonly tema: Tema
  readonly onAlternarTema: () => void
  readonly onIniciar: (vista: Vista) => void
  readonly onVerMateria: (id: string) => void
}

const CLASE_ESTADO: Readonly<Record<EstadoMateria, string>> = {
  aprobada: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  'en-curso': 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  disponible: 'bg-amber-500/15 text-amber-800 dark:text-amber-200',
  'bloqueada-prelacion': 'bg-surface-alt text-ink-muted',
  'bloqueada-credito': 'bg-surface-alt text-ink-muted',
}

const ETIQUETA_UMBRAL: Readonly<Record<Umbral, string>> = {
  'sin-indice': 'Sin cursar aún',
  'pierde-inscripcion': 'Bajo mínimo de permanencia',
  insuficiente: 'Bajo mínimo de grado',
  apto: 'Apto para grado',
  'cuadro-de-honor': 'Cuadro de honor',
}

type FiltroRapido = 'todas' | 'disponible' | 'aprobada' | 'en-curso'

export function Inicio({
  grafo,
  resumen,
  estados,
  inscribible,
  tema,
  onAlternarTema,
  onIniciar,
  onVerMateria,
}: Props) {
  const tokens = useMemo(() => leerTokens(), [tema])
  const [filtro, setFiltro] = useState<FiltroRapido>('todas')
  const [semestreFiltro, setSemestreFiltro] = useState<number | null>(null)
  const [seleccionadaId, setSeleccionadaId] = useState<string>(() => {
    for (const m of grafo.materias.values()) {
      if (estados.get(m.id) === 'disponible') return m.id
    }
    return grafo.materias.keys().next().value ?? ''
  })

  const materiasFiltradas = useMemo(() => {
    const lista = [...grafo.materias.values()].filter((m) => {
      if (!esMateriaVisible(m.id, estados)) return false
      if (filtro !== 'todas' && estados.get(m.id) !== filtro) return false
      if (semestreFiltro !== null && m.semestre !== semestreFiltro) return false
      return true
    })
    lista.sort((a, b) => a.semestre - b.semestre || a.nombre.localeCompare(b.nombre, 'es'))
    return lista
  }, [grafo, estados, filtro, semestreFiltro])

  const seleccion = grafo.materias.get(seleccionadaId) ?? materiasFiltradas[0] ?? null
  const prelaciones = seleccion ? prelacionesDirectas(grafo, seleccion.id) : []
  const desbloquea = seleccion ? desbloqueaDirecto(grafo, seleccion.id) : []

  const pct = Math.round(resumen.avance * 100)
  const indiceTxt = resumen.indice === null ? '—' : resumen.indice.toFixed(2).replace('.', ',')

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-void text-ink">
      {/* Barra superior estilo Google / Workspace */}
      <header className="sticky top-0 z-20 border-b border-hairline bg-void-soft px-4 py-2.5 shadow-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-xl bg-accent font-mono text-xs font-bold text-white">
              UN
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight text-ink">
                Pensum UNET Graph
              </span>
              <span className="hidden rounded-full border border-hairline bg-surface-alt px-2.5 py-0.5 text-[11px] font-medium text-ink-muted sm:inline-block">
                Ing. Informática
              </span>
            </div>
          </div>

          <div className="order-3 w-full md:order-2 md:mx-auto md:w-auto md:flex-1 md:max-w-md">
            <Buscador
              grafo={grafo}
              estados={estados}
              onElegir={(id) => {
                setSeleccionadaId(id)
                setFiltro('todas')
                setSemestreFiltro(null)
              }}
            />
          </div>

          <div className="order-2 ml-auto flex items-center gap-2 md:order-3">
            <SelectorTema tema={tema} onAlternar={onAlternarTema} />
            <div className="hidden items-center gap-0.5 rounded-full border border-hairline bg-void p-1 md:flex">
              <button
                type="button"
                aria-current="page"
                className="rounded-full bg-accent px-3.5 py-1 text-xs font-medium text-white"
              >
                Inicio
              </button>
              <button
                type="button"
                onClick={() => onIniciar('grafo')}
                className="rounded-full px-3.5 py-1 text-xs text-ink-muted transition hover:text-ink"
              >
                Grafo
              </button>
              <button
                type="button"
                onClick={() => onIniciar('plan')}
                className="rounded-full px-3.5 py-1 text-xs text-ink-muted transition hover:text-ink"
              >
                Plan
              </button>
              <button
                type="button"
                onClick={() => onIniciar('calculadora')}
                className="rounded-full px-3.5 py-1 text-xs text-ink-muted transition hover:text-ink"
              >
                Calculadora
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Contenido desplazable */}
      <main className="flex-1 overflow-y-auto px-4 pt-4 pb-24 md:pb-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-5">
          {/* Carril de filtros estilo YouTube */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(
              [
                ['todas', 'Todas'],
                ['disponible', 'Disponibles'],
                ['aprobada', 'Aprobadas'],
                ['en-curso', 'En curso'],
              ] as const
            ).map(([clave, etiqueta]) => (
              <button
                key={clave}
                type="button"
                onClick={() => setFiltro(clave)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  filtro === clave
                    ? 'border-accent bg-accent text-white'
                    : 'border-hairline bg-void-soft text-ink-muted hover:bg-surface-alt hover:text-ink'
                }`}
              >
                {etiqueta}
              </button>
            ))}

            <div className="mx-1 h-5 w-px shrink-0 bg-hairline" />

            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSemestreFiltro(semestreFiltro === s ? null : s)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs transition ${
                  semestreFiltro === s
                    ? 'border-accent bg-accent font-medium text-white'
                    : 'border-hairline bg-void-soft text-ink-muted hover:bg-surface-alt hover:text-ink'
                }`}
              >
                Sem {s}
              </button>
            ))}
          </div>

          {/* Fila de 3 tarjetas KPI */}
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-hairline bg-void-soft p-4 shadow-card">
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span>Progreso de Carrera</span>
                <span className="font-mono text-ink-faint">
                  {resumen.ucAprobadas} / {resumen.ucTotales} U.C.
                </span>
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-ink tabular-nums">{pct}%</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-alt">
                <div
                  className="h-full rounded-full bg-accent transition-[width] duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-hairline bg-void-soft p-4 shadow-card">
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span>Índice Académico</span>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                  {ETIQUETA_UMBRAL[resumen.umbral]}
                </span>
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-ink tabular-nums">
                {indiceTxt}{' '}
                <span className="text-sm font-normal text-ink-faint">/ 9,00</span>
              </p>
              <p className="mt-2 text-xs text-ink-muted">Escala oficial UNET (1–9 pts)</p>
            </div>

            <button
              type="button"
              onClick={() => setFiltro(filtro === 'disponible' ? 'todas' : 'disponible')}
              className="flex flex-col rounded-2xl border border-hairline bg-void-soft p-4 text-left shadow-card transition hover:shadow-card-hover"
            >
              <div className="flex w-full items-center justify-between text-xs text-ink-muted">
                <span>Materias Disponibles</span>
                <span className="rounded-full bg-accent/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-accent">
                  {inscribible.uc} U.C.
                </span>
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-ink tabular-nums">
                {inscribible.materias} habilitadas
              </p>
              <p className="mt-2 text-xs text-accent">
                {filtro === 'disponible' ? 'Mostrar todas →' : 'Filtrar disponibles →'}
              </p>
            </button>
          </section>

          {/* Workspace principal 70 / 30 */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="flex flex-col gap-5 lg:col-span-8">
              {/* Tarjeta resumen del Grafo interactivo */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-hairline bg-void-soft p-4 shadow-card">
                <div>
                  <h2 className="text-sm font-semibold text-ink">
                    Mapa de Dependencias Interactivo (2D / 3D)
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Explora prelaciones, correquisitos y compuertas de las {grafo.materias.size}{' '}
                    materias en la vista orbital.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onIniciar('grafo')}
                  className="rounded-full bg-accent px-4 py-2 text-xs font-medium text-white shadow-xs transition hover:opacity-90"
                >
                  Abrir Grafo Completo →
                </button>
              </div>

              {/* Grilla de tarjetas de materia estilo Facebook / Google */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {materiasFiltradas.slice(0, 16).map((m) => {
                  const estado = estados.get(m.id)!
                  const color =
                    m.gate !== null ? tokens.gate : colorDeSector(tokens, m.sector)
                  const prels = prelacionesDirectas(grafo, m.id)
                  const activa = seleccion?.id === m.id

                  return (
                    <article
                      key={m.id}
                      className={`flex flex-col overflow-hidden rounded-2xl border bg-void-soft shadow-card transition hover:shadow-card-hover ${
                        activa ? 'border-accent ring-1 ring-accent/30' : 'border-hairline'
                      }`}
                    >
                      <div
                        aria-hidden
                        className="h-1 w-full shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      <div className="flex flex-1 flex-col gap-2.5 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-mono text-[11px] text-ink-muted">
                              {m.codigo ?? 'S/C'} · Semestre {m.semestre} · {m.uc} UC
                            </p>
                            <h3 className="mt-0.5 text-sm font-semibold text-ink">
                              {m.nombre}
                            </h3>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${CLASE_ESTADO[estado]}`}
                          >
                            {NOMBRE_ESTADO[estado]}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] text-ink-faint">Prerrequisitos:</span>
                          {prels.length === 0 ? (
                            <span className="rounded-full bg-surface-alt px-2 py-0.5 text-[11px] text-ink-muted">
                              Ninguno
                            </span>
                          ) : (
                            prels.slice(0, 2).map((pid) => (
                              <span
                                key={pid}
                                className="rounded-full bg-surface-alt px-2 py-0.5 text-[11px] text-ink-muted"
                              >
                                {grafo.materias.get(pid)?.nombre}
                              </span>
                            ))
                          )}
                          {prels.length > 2 && (
                            <span className="text-[11px] text-ink-faint">
                              +{prels.length - 2}
                            </span>
                          )}
                        </div>

                        <div className="mt-auto flex items-center justify-between border-t border-hairline/70 pt-2.5">
                          <button
                            type="button"
                            onClick={() => onVerMateria(m.id)}
                            className="rounded-full px-2.5 py-1 text-xs font-medium text-accent transition hover:bg-surface-alt"
                          >
                            Ver en Grafo
                          </button>
                          <button
                            type="button"
                            onClick={() => setSeleccionadaId(m.id)}
                            className="rounded-full px-2.5 py-1 text-xs font-medium text-ink-muted transition hover:bg-surface-alt hover:text-ink"
                          >
                            Inspeccionar
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>

              {materiasFiltradas.length > 16 && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => onIniciar('plan')}
                    className="rounded-full border border-hairline bg-void-soft px-5 py-2 text-xs font-medium text-ink shadow-card transition hover:bg-surface-alt"
                  >
                    Ver las {materiasFiltradas.length} materias en Plan →
                  </button>
                </div>
              )}
            </div>

            {/* Inspector lateral sticky */}
            {seleccion && (
              <aside className="lg:col-span-4">
                <div className="sticky top-4 overflow-hidden rounded-2xl border border-hairline bg-void-soft shadow-card">
                  <div
                    aria-hidden
                    className="h-1 w-full"
                    style={{
                      backgroundColor:
                        seleccion.gate !== null
                          ? tokens.gate
                          : colorDeSector(tokens, seleccion.sector),
                    }}
                  />
                  <div className="flex flex-col gap-4 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-[10px] font-semibold tracking-wider text-accent uppercase">
                          Inspector de Materia
                        </span>
                        <h3 className="mt-0.5 text-base font-semibold text-ink">
                          {seleccion.nombre}
                        </h3>
                        <p className="mt-0.5 font-mono text-xs text-ink-muted">
                          {seleccion.codigo ?? 'S/C'} · Semestre {seleccion.semestre} ·{' '}
                          {seleccion.uc} UC
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${CLASE_ESTADO[estados.get(seleccion.id)!]}`}
                      >
                        {NOMBRE_ESTADO[estados.get(seleccion.id)!]}
                      </span>
                    </div>

                    <div className="rounded-xl border border-hairline bg-void p-3">
                      <p className="text-[11px] font-medium text-ink-muted">Sector</p>
                      <p className="mt-0.5 text-xs font-medium text-ink">
                        {seleccion.sector === null
                          ? 'Órbita libre'
                          : NOMBRE_SECTOR[seleccion.sector]}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] font-medium text-ink-muted">Prerrequisitos</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {prelaciones.length === 0 ? (
                          <span className="text-xs text-ink-faint">Sin prerrequisitos</span>
                        ) : (
                          prelaciones.map((pid) => (
                            <button
                              key={pid}
                              type="button"
                              onClick={() => setSeleccionadaId(pid)}
                              className="rounded-full border border-hairline bg-surface-alt px-2.5 py-1 text-xs text-ink transition hover:border-accent"
                            >
                              {grafo.materias.get(pid)?.nombre}
                            </button>
                          ))
                        )}
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] font-medium text-ink-muted">Desbloquea</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {desbloquea.length === 0 ? (
                          <span className="text-xs text-ink-faint">
                            No desbloquea otras materias
                          </span>
                        ) : (
                          desbloquea.map((did) => (
                            <button
                              key={did}
                              type="button"
                              onClick={() => setSeleccionadaId(did)}
                              className="rounded-full border border-hairline bg-void px-2.5 py-1 text-xs text-ink-muted transition hover:border-accent hover:text-ink"
                            >
                              {grafo.materias.get(did)?.nombre}
                            </button>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 border-t border-hairline pt-3">
                      <button
                        type="button"
                        onClick={() => onVerMateria(seleccion.id)}
                        className="w-full rounded-full bg-accent px-4 py-2 text-xs font-medium text-white shadow-xs transition hover:opacity-90"
                      >
                        Abrir y Calificar en Grafo
                      </button>
                      <button
                        type="button"
                        onClick={() => onIniciar('plan')}
                        className="w-full rounded-full border border-hairline bg-void px-4 py-2 text-xs font-medium text-ink transition hover:bg-surface-alt"
                      >
                        Ir a Plan de Estudio
                      </button>
                    </div>
                  </div>
                </div>
              </aside>
            )}
          </div>
        </div>
      </main>

      {/* Barra inferior móvil */}
      <nav
        aria-label="Navegación principal móvil"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-hairline bg-void-soft/95 px-2 py-1.5 backdrop-blur-sm md:hidden"
      >
        <button
          type="button"
          aria-current="page"
          className="flex flex-1 flex-col items-center gap-0.5 py-0.5 text-[11px] font-medium text-ink"
        >
          <span className="rounded-full bg-accent/15 px-4 py-1 text-accent">Inicio</span>
        </button>
        {(
          [
            ['grafo', 'Grafo'],
            ['plan', 'Plan'],
            ['calculadora', 'Calc'],
          ] as const
        ).map(([v, label]) => (
          <button
            key={v}
            type="button"
            onClick={() => onIniciar(v)}
            className="flex flex-1 flex-col items-center gap-0.5 py-0.5 text-[11px] text-ink-muted"
          >
            <span className="rounded-full px-4 py-1">{label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
