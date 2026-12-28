import { useMemo, useState } from 'react'
import { formatearUmbral } from '../data/types'
import type { PensumGraph } from '../model/graph'
import type { Resumen } from '../progreso/indice'
import { notaEfectiva } from '../progreso/indice'
import { NOMBRE_ESTADO, type EstadoMateria } from '../progreso/estados'
import { esMateriaVisible, esServicioComunitario } from '../progreso/restricciones'
import {
  NOTA_APROBATORIA,
  NOTA_MINIMA,
  type Historial,
  type Intento,
} from '../progreso/tipos'
import { colorDeSector, leerTokens } from '../view/tokens'
import { ETIQUETA_TIPO, formatearNota } from './intentos/consecuencia'
import { FormularioIntento } from './intentos/FormularioIntento'
import { SelectorNota } from './intentos/SelectorNota'
import { Respaldo } from './Respaldo'
import type { ControlSync } from './useSincronizacion'

/**
 * El pensum como lista agrupada por semestre, simplificada para captura rápida.
 */

function plural(n: number, singular: string, pluralTxt: string): string {
  return `${n} ${n === 1 ? singular : pluralTxt}`
}

const CLASE_ESTADO: Readonly<Record<EstadoMateria, string>> = {
  aprobada: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  'en-curso': 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  disponible: 'bg-amber-500/15 text-amber-800 dark:text-amber-200',
  'bloqueada-prelacion': 'bg-surface-alt text-ink-muted',
  'bloqueada-credito': 'bg-surface-alt text-ink-muted',
}

interface Props {
  readonly grafo: PensumGraph
  readonly estados: ReadonlyMap<string, EstadoMateria>
  readonly resumen: Resumen
  readonly historial: Historial
  readonly estadoFiltrado: EstadoMateria | null
  readonly onFiltrarEstado: (e: EstadoMateria | null) => void
  readonly onRegistrar: (id: string, intentos: readonly Intento[]) => void
  readonly onVerEnGrafo?: (id: string) => void
  readonly onCalcular: (id: string) => void
  readonly onImportar?: (h: Historial) => void
  readonly sync?: ControlSync
  readonly aviso?: string | null
  readonly onVerGrafoIgual?: () => void
}

export function Plan({
  grafo,
  estados,
  resumen,
  historial,
  estadoFiltrado,
  onFiltrarEstado,
  onRegistrar,
  onVerEnGrafo,
  onCalcular,
  onImportar,
  sync,
  aviso,
  onVerGrafoIgual,
}: Props) {
  const tokens = leerTokens()
  const [busqueda, setBusqueda] = useState('')
  const [desplegada, setDesplegada] = useState<string | null>(null)
  const [colapsados, setColapsados] = useState<ReadonlySet<number>>(() => new Set())
  const [respaldoAbierto, setRespaldoAbierto] = useState(false)

  const semestres = useMemo(() => {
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
    return [...m.entries()].sort((a, b) => a[0] - b[0])
  }, [grafo])

  const visibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return semestres
      .map(([s, ids]) => {
        const filtrados = ids.filter((id) => {
          if (!esMateriaVisible(id, estados)) return false
          if (estadoFiltrado !== null && estados.get(id) !== estadoFiltrado) return false
          if (q === '') return true
          const mat = grafo.materias.get(id)!
          return (
            mat.nombre.toLowerCase().includes(q) ||
            (mat.codigo?.toLowerCase().includes(q) ?? false)
          )
        })
        return [s, filtrados] as const
      })
      .filter(([, ids]) => ids.length > 0)
  }, [semestres, estados, estadoFiltrado, busqueda, grafo])

  const totales = useMemo(() => {
    let materias = 0
    let uc = 0
    for (const [, ids] of visibles) {
      materias += ids.length
      for (const id of ids) uc += grafo.materias.get(id)!.uc
    }
    return { materias, uc }
  }, [visibles, grafo])

  const alternarSemestre = (s: number) => {
    setColapsados((prev) => {
      const next = new Set(prev)
      if (next.has(s)) next.delete(s)
      else next.add(s)
      return next
    })
  }

  const indiceTexto =
    resumen.indice === null ? '—' : resumen.indice.toFixed(2).replace('.', ',')

  return (
    <div className="h-full w-full overflow-y-auto">
      <div className="mx-auto flex max-w-5xl flex-col gap-5 px-4 pt-6 pb-24 md:pb-8">
        <header className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h1 className="text-base font-semibold tracking-tight text-ink">
              Plan · Ingeniería en Informática
            </h1>
            <p className="text-xs text-ink-muted">
              Índice{' '}
              <strong className="font-mono text-ink tabular-nums">{indiceTexto}</strong> ·{' '}
              <span className="font-mono">{resumen.ucAprobadas}</span> /{' '}
              <span className="font-mono">{resumen.ucTotales}</span> U.C. aprobadas
            </p>
          </div>
        </header>

        {aviso && (
          <div className="flex flex-wrap items-center gap-3 rounded-md border border-amber-600/30 bg-amber-500/10 px-3 py-2">
            <p className="flex-1 text-[12px] text-amber-800 dark:text-amber-200">{aviso}</p>
            {onVerGrafoIgual && (
              <button
                type="button"
                onClick={onVerGrafoIgual}
                className="shrink-0 rounded-sm border border-amber-600/40 px-2 py-1 text-[11px] font-medium text-amber-800 transition hover:bg-amber-500/15 dark:text-amber-200"
              >
                Verlo igual →
              </button>
            )}
          </div>
        )}

        {onImportar && (
          <section
            aria-label="Respaldo y sincronización"
            className="rounded-2xl border border-hairline bg-void-soft px-3.5 py-2.5 shadow-card"
          >
            <button
              type="button"
              onClick={() => setRespaldoAbierto((v) => !v)}
              aria-expanded={respaldoAbierto}
              className="flex w-full items-center justify-between gap-2 text-left"
            >
              <span className="flex items-center gap-2 text-xs font-medium text-ink">
                <svg
                  aria-hidden
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.6}
                  className="size-4 shrink-0 text-ink-muted"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.5 11.5a7 7 0 0 1 11.9-3.6M15.5 8.5a7 7 0 0 1-11.9 3.6"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16.5 4.5v3.4h-3.4M3.5 15.5v-3.4h3.4"
                  />
                </svg>
                Respaldo y sincronización
              </span>
              <span className="flex items-center gap-2">
                {sync?.activo ? (
                  <span
                    className={`flex items-center gap-1.5 font-mono text-[10px] ${
                      sync.estado === 'error'
                        ? 'text-rose-700 dark:text-rose-300'
                        : sync.estado === 'sincronizando'
                          ? 'text-amber-700 dark:text-amber-300'
                          : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${
                        sync.estado === 'error'
                          ? 'bg-rose-500'
                          : sync.estado === 'sincronizando'
                            ? 'animate-pulse bg-amber-500'
                            : 'bg-emerald-500'
                      }`}
                    />
                    {sync.estado === 'sincronizando'
                      ? 'sincronizando…'
                      : sync.estado === 'error'
                        ? 'sin conexión'
                        : 'sincronizado'}
                  </span>
                ) : (
                  <span className="font-mono text-[10px] text-ink-faint">Solo local</span>
                )}
                <svg
                  aria-hidden
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  className={`size-4 text-ink-faint transition-transform ${
                    respaldoAbierto ? 'rotate-180' : ''
                  }`}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="m6 8 4 4 4-4" />
                </svg>
              </span>
            </button>
            {respaldoAbierto && (
              <div className="mt-2.5 border-t border-hairline pt-2">
                <Respaldo historial={historial} onImportar={onImportar} sync={sync} />
              </div>
            )}
          </section>
        )}

        <div className="flex flex-col gap-3 rounded-2xl border border-hairline bg-void-soft p-3.5 shadow-card">
          <div className="relative flex items-center">
            <svg
              aria-hidden
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              className="pointer-events-none absolute left-3.5 size-4 text-ink-faint"
            >
              <circle cx="9" cy="9" r="5.5" />
              <path strokeLinecap="round" d="m13.5 13.5 3.5 3.5" />
            </svg>
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Filtrar por nombre o código…"
              aria-label="Filtrar materias del plan"
              className="w-full rounded-full border border-hairline bg-void py-2 pr-4 pl-10 text-sm text-ink placeholder:text-ink-faint transition focus:border-accent"
            />
          </div>
          <Filtros
            estados={estados}
            activo={estadoFiltrado}
            onFiltrar={onFiltrarEstado}
            totales={totales}
          />
        </div>

        {visibles.length === 0 ? (
          <p className="rounded-md border border-hairline bg-void-soft px-4 py-6 text-center text-sm text-ink-muted">
            Ninguna materia coincide con los filtros actuales.
          </p>
        ) : (
          visibles.map(([semestre, ids]) => (
            <GrupoSemestre
              key={semestre}
              semestre={semestre}
              ids={ids}
              colapsado={busqueda.trim() === '' && colapsados.has(semestre)}
              onAlternar={() => alternarSemestre(semestre)}
              grafo={grafo}
              estados={estados}
              historial={historial}
              tokens={tokens}
              desplegada={desplegada}
              onDesplegar={setDesplegada}
              onRegistrar={onRegistrar}
              onVerEnGrafo={onVerEnGrafo}
              onCalcular={onCalcular}
            />
          ))
        )}
      </div>
    </div>
  )
}

function Filtros({
  estados,
  activo,
  onFiltrar,
  totales,
}: {
  estados: ReadonlyMap<string, EstadoMateria>
  activo: EstadoMateria | null
  onFiltrar: (e: EstadoMateria | null) => void
  totales: { materias: number; uc: number }
}) {
  const conteo = useMemo(() => {
    const c = new Map<EstadoMateria, number>()
    for (const e of estados.values()) c.set(e, (c.get(e) ?? 0) + 1)
    return c
  }, [estados])

  const orden: readonly EstadoMateria[] = [
    'disponible',
    'aprobada',
    'en-curso',
    'bloqueada-prelacion',
    'bloqueada-credito',
  ]

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
      <button
        type="button"
        onClick={() => onFiltrar(null)}
        aria-pressed={activo === null}
        className={`shrink-0 rounded-full border px-3 py-1 text-[11px] transition ${
          activo === null
            ? 'border-accent bg-accent font-medium text-white'
            : 'border-hairline bg-void text-ink-muted hover:bg-surface-alt/70 hover:text-ink'
        }`}
      >
        Todas
      </button>
      {orden.map((e) => (
        <button
          key={e}
          type="button"
          onClick={() => onFiltrar(activo === e ? null : e)}
          aria-pressed={activo === e}
          className={`shrink-0 rounded-full border px-3 py-1 text-[11px] transition ${
            activo === e
              ? 'border-accent bg-accent font-medium text-white'
              : 'border-hairline bg-void text-ink-muted hover:bg-surface-alt/70 hover:text-ink'
          }`}
        >
          {NOMBRE_ESTADO[e]}{' '}
          <span
            className={`font-mono tabular-nums ${
              activo === e ? 'text-white/80' : 'text-ink-faint'
            }`}
          >
            {conteo.get(e) ?? 0}
          </span>
        </button>
      ))}
      <p className="ml-auto shrink-0 px-1 font-mono text-[11px] text-ink-muted tabular-nums">
        {plural(totales.materias, 'materia', 'materias')} · {totales.uc} U.C.
      </p>
    </div>
  )
}

interface GrupoProps {
  semestre: number
  ids: readonly string[]
  colapsado: boolean
  onAlternar: () => void
  grafo: PensumGraph
  estados: ReadonlyMap<string, EstadoMateria>
  historial: Historial
  tokens: ReturnType<typeof leerTokens>
  desplegada: string | null
  onDesplegar: (id: string | null) => void
  onRegistrar: (id: string, intentos: readonly Intento[]) => void
  onVerEnGrafo?: (id: string) => void
  onCalcular: (id: string) => void
}

function GrupoSemestre({ semestre, ids, colapsado, onAlternar, grafo, ...resto }: GrupoProps) {
  const uc = ids.reduce((n, id) => n + grafo.materias.get(id)!.uc, 0)
  const aprobadas = ids.filter((id) => resto.estados.get(id) === 'aprobada').length

  return (
    <section aria-labelledby={`semestre-${semestre}`} className="flex flex-col gap-1">
      <button
        type="button"
        id={`semestre-${semestre}`}
        onClick={onAlternar}
        aria-expanded={!colapsado}
        className="flex items-center gap-2 rounded-sm px-1.5 py-1 text-left text-xs font-medium text-ink-muted transition hover:bg-surface-alt/60 hover:text-ink"
      >
        <span aria-hidden className="font-mono text-[11px]">
          {colapsado ? '▸' : '▾'}
        </span>
        <span>
          Semestre <span className="font-mono">{semestre}</span>
        </span>
        <span className="font-mono text-[11px] text-ink-faint">
          · {plural(ids.length, 'materia', 'materias')} · {uc} U.C.
          {aprobadas > 0 && ` · ${aprobadas}/${ids.length} aprob.`}
        </span>
      </button>

      {!colapsado && (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {ids.map((id) => (
            <FilaMateria key={id} id={id} grafo={grafo} {...resto} />
          ))}
        </ul>
      )}
    </section>
  )
}

function FilaMateria({
  id,
  grafo,
  estados,
  historial,
  tokens,
  desplegada,
  onDesplegar,
  onRegistrar,
  onVerEnGrafo,
  onCalcular,
}: Omit<GrupoProps, 'semestre' | 'ids' | 'colapsado' | 'onAlternar'> & { id: string }) {
  const materia = grafo.materias.get(id)!
  const estado = estados.get(id)!
  const intentos = historial[id] ?? []
  const efectiva = notaEfectiva(intentos)
  const soloBinario = esServicioComunitario(id)
  const abierta = desplegada === id
  const color = materia.gate !== null ? tokens.gate : colorDeSector(tokens, materia.sector)

  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border border-hairline bg-void-soft shadow-card transition hover:shadow-card-hover">
      <div aria-hidden className="h-1 w-full shrink-0" style={{ backgroundColor: color }} />

      <div className="flex flex-1 flex-col gap-2.5 p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] text-ink-muted">
              <span className="font-mono">{materia.codigo ?? 's/c'}</span> ·{' '}
              <span className="font-mono">{materia.uc} U.C.</span>
              {materia.gate !== null && ` · req. ${formatearUmbral(materia.gate)}`}
            </p>
            <p className="mt-0.5 text-sm leading-snug font-semibold text-ink">
              {materia.nombre}
            </p>
          </div>

          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${CLASE_ESTADO[estado]}`}
          >
            {NOMBRE_ESTADO[estado]}
          </span>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-hairline/70 pt-2.5">
          <button
            type="button"
            onClick={() => onDesplegar(abierta ? null : id)}
            aria-expanded={abierta}
            className={`rounded-full border px-3 py-1 text-[11px] font-medium transition ${
              abierta
                ? 'border-accent bg-accent text-white'
                : intentos.length === 0
                  ? 'border-hairline bg-void text-ink hover:bg-surface-alt'
                  : 'border-hairline bg-surface-alt/70 font-mono text-ink hover:bg-surface-alt'
            }`}
          >
            {abierta
              ? 'Cerrar'
              : intentos.length === 0
                ? 'Calificar'
                : soloBinario
                  ? estado === 'aprobada'
                    ? 'Aprobado'
                    : 'Reprobado'
                  : efectiva !== null
                    ? `${formatearNota(efectiva)}${intentos.length > 1 ? ` (${intentos.length})` : ''}`
                    : `${intentos.length} int.`}
          </button>

          <span className="flex items-center gap-1">
            {onVerEnGrafo && (
              <button
                type="button"
                onClick={() => onVerEnGrafo(id)}
                title="Ver en el grafo"
                className="rounded-full px-2.5 py-1 text-[11px] font-medium text-ink-muted transition hover:bg-surface-alt hover:text-ink"
              >
                Grafo
              </button>
            )}
            <button
              type="button"
              onClick={() => onCalcular(id)}
              title="Abrir en la calculadora"
              className="rounded-full px-2.5 py-1 text-[11px] font-medium text-ink-muted transition hover:bg-surface-alt hover:text-ink"
            >
              Calcular
            </button>
          </span>
        </div>
      </div>

      {abierta && (
        <div className="border-t border-hairline bg-surface-alt/30 px-3.5 py-3">
          <EditorEnFila
            nombre={materia.nombre}
            intentos={intentos}
            soloBinario={soloBinario}
            onCambiar={(i) => onRegistrar(id, i)}
            onCerrar={() => onDesplegar(null)}
          />
        </div>
      )}
    </li>
  )
}

function EditorEnFila({
  nombre,
  intentos,
  soloBinario = false,
  onCambiar,
  onCerrar,
}: {
  nombre: string
  intentos: readonly Intento[]
  soloBinario?: boolean
  onCambiar: (i: readonly Intento[]) => void
  onCerrar: () => void
}) {
  const [editando, setEditando] = useState<number | 'nuevo' | null>(null)

  const guardar = (i: Intento) => {
    if (editando === 'nuevo') onCambiar([...intentos, i])
    else if (typeof editando === 'number')
      onCambiar(intentos.map((v, k) => (k === editando ? i : v)))
    setEditando(null)
  }

  return (
    <div className="flex flex-col gap-2">
      {intentos.length === 0 && editando === null && (
        soloBinario ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onCambiar([{ tipo: 'regular', nota: NOTA_APROBATORIA }])
                onCerrar()
              }}
              className="rounded-sm border border-emerald-600/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
            >
              Aprobado
            </button>
            <button
              type="button"
              onClick={() => {
                onCambiar([{ tipo: 'regular', nota: NOTA_MINIMA }])
                onCerrar()
              }}
              className="rounded-sm border border-rose-600/30 bg-rose-500/10 px-3 py-1 text-[11px] font-medium text-rose-700 transition hover:bg-rose-500/20 dark:text-rose-300"
            >
              Reprobado
            </button>
          </div>
        ) : (
        <div className="flex flex-wrap items-center gap-2">
          <SelectorNota
            valor={null}
            etiqueta={`Calificación de ${nombre}, de 1 a 9`}
            onCambiar={(n) => {
              onCambiar([{ tipo: 'regular', nota: n }])
              onCerrar()
            }}
          />
          <button
            type="button"
            onClick={() => {
              onCambiar([{ tipo: 'en-curso', nota: null }])
              onCerrar()
            }}
            className="rounded-sm border border-hairline bg-void-soft px-2.5 py-1 text-[11px] font-medium text-ink transition hover:bg-surface-alt"
          >
            En curso
          </button>
          <button
            type="button"
            onClick={() => setEditando('nuevo')}
            className="ml-auto text-[11px] text-ink-muted transition hover:text-ink"
          >
            + Retiro / otro tipo
          </button>
        </div>
        )
      )}

      {intentos.length > 0 && (
        <ul className="flex flex-col gap-1">
          {intentos.map((i, k) =>
            editando === k ? (
              <li key={k}>
                <FormularioIntento
                  inicial={i}
                  soloBinario={soloBinario}
                  onGuardar={guardar}
                  onCancelar={() => setEditando(null)}
                />
              </li>
            ) : (
              <li
                key={k}
                className="flex items-center gap-2 rounded-sm border border-hairline bg-void-soft px-2.5 py-1.5"
              >
                <span className="font-mono text-[10px] text-ink-faint tabular-nums">{k + 1}</span>
                {soloBinario ? (
                  <span
                    className={`rounded-sm px-1.5 text-[11px] font-medium ${
                      i.nota !== null && i.nota >= NOTA_APROBATORIA
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {i.nota !== null && i.nota >= NOTA_APROBATORIA ? 'Aprobado' : 'Reprobado'}
                  </span>
                ) : (
                  <>
                    <span className="text-[12px] text-ink">{ETIQUETA_TIPO[i.tipo]}</span>
                    {i.nota !== null && (
                      <span className="font-mono text-[12px] font-semibold text-ink tabular-nums">
                        {i.nota}
                      </span>
                    )}
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setEditando(k)}
                  className="ml-auto rounded-sm px-1.5 text-[11px] text-ink-muted transition hover:text-ink"
                >
                  Editar
                </button>
                <button
                  type="button"
                  aria-label="Eliminar intento"
                  onClick={() => onCambiar(intentos.filter((_, j) => j !== k))}
                  className="rounded-sm px-1 text-[11px] text-ink-faint transition hover:text-rose-600 dark:hover:text-rose-300"
                >
                  ✕
                </button>
              </li>
            ),
          )}
        </ul>
      )}

      {editando === 'nuevo' ? (
        <FormularioIntento
          inicial={null}
          soloBinario={soloBinario}
          onGuardar={guardar}
          onCancelar={() => setEditando(null)}
        />
      ) : (
        intentos.length > 0 &&
        editando === null && (
          <button
            type="button"
            onClick={() => setEditando('nuevo')}
            className="self-start rounded-sm border border-dashed border-hairline px-2 py-1 text-[11px] text-ink-muted transition hover:border-ink-muted hover:text-ink"
          >
            + Registrar otro intento
          </button>
        )
      )}
    </div>
  )
}
