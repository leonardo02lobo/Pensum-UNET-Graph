import { formatearUmbral, totalHoras, type Materia } from '../data/types'
import {
  correquisitosDe,
  desbloqueaDirecto,
  prelacionesDirectas,
  type PensumGraph,
} from '../model/graph'
import { evaluarCompuerta } from '../progreso/indice'
import { NOMBRE_ESTADO, type EstadoMateria } from '../progreso/estados'
import { esServicioComunitario } from '../progreso/restricciones'
import type { Intento } from '../progreso/tipos'
import { NOMBRE_SECTOR, colorDeSector, leerTokens } from '../view/tokens'
import { EditorIntentos } from './EditorIntentos'
import {
  ANCHO_PANEL,
  FRACCION_ALTO_HOJA,
  MARGEN_PANEL,
  type FormaPanel,
} from './panel'

interface Props {
  readonly grafo: PensumGraph
  readonly materia: Materia
  readonly intentos: readonly Intento[]
  readonly estado: EstadoMateria
  readonly ucAprobadas: number
  readonly onRegistrar: (id: string, intentos: readonly Intento[]) => void
  readonly onIr: (id: string) => void
  readonly onCerrar: () => void
  /** Lateral donde caben dos columnas; hoja inferior donde no. */
  readonly forma: FormaPanel
}

const CLASE_ESTADO: Readonly<Record<EstadoMateria, string>> = {
  aprobada: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  'en-curso': 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  disponible: 'bg-amber-500/15 text-amber-800 dark:text-amber-200',
  'bloqueada-prelacion': 'bg-surface-alt text-ink-muted',
  'bloqueada-credito': 'bg-surface-alt text-ink-muted',
}

function Enlaces({
  grafo,
  ids,
  onIr,
}: {
  grafo: PensumGraph
  ids: readonly string[]
  onIr: (id: string) => void
}) {
  const tokens = leerTokens()
  return (
    <ul className="flex flex-col gap-1">
      {ids.map((id) => {
        const m = grafo.materias.get(id)!
        return (
          <li key={id}>
            <button
              type="button"
              onClick={() => onIr(id)}
              className="group flex w-full items-center gap-2 rounded-sm px-2 py-1 text-left text-sm text-ink transition hover:bg-surface-alt"
            >
              <span
                aria-hidden
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: colorDeSector(tokens, m.sector) }}
              />
              <span className="truncate">{m.nombre}</span>
              <span className="ml-auto shrink-0 font-mono text-xs text-ink-faint">S{m.semestre}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function Bloque({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-xs font-medium text-ink-muted">
        {titulo}
      </h3>
      {children}
    </section>
  )
}

export function PanelDetalle({
  grafo,
  materia,
  intentos,
  estado,
  ucAprobadas,
  onRegistrar,
  onIr,
  onCerrar,
  forma,
}: Props) {
  const tokens = leerTokens()
  const prelaciones = prelacionesDirectas(grafo, materia.id)
  const correquisitos = correquisitosDe(grafo, materia.id)
  const desbloquea = desbloqueaDirecto(grafo, materia.id)
  const horas = totalHoras(materia.horas)
  const color = materia.gate !== null ? tokens.gate : colorDeSector(tokens, materia.sector)
  const compuerta = evaluarCompuerta(materia, ucAprobadas)

  return (
    <aside
      aria-label={`Detalle de ${materia.nombre}`}
      // Como hoja deja ver la escena por encima: un panel que tapa el grafo
      // que está explicando no explica nada.
      className={`glass-panel pointer-events-auto absolute z-40 flex flex-col overflow-hidden rounded-2xl border border-hairline shadow-card ${
        forma === 'lateral'
          ? 'animate-panel-in top-4 right-4 bottom-4'
          : 'animate-sheet-up right-4 bottom-4 left-4 pb-[env(safe-area-inset-bottom)]'
      }`}
      style={
        forma === 'lateral'
          ? { width: ANCHO_PANEL, maxWidth: `calc(100vw - ${MARGEN_PANEL * 2}px)` }
          : { maxHeight: `${FRACCION_ALTO_HOJA * 100}dvh` }
      }
    >
      <div aria-hidden className="h-1 w-full shrink-0" style={{ backgroundColor: color }} />
      <header className="flex items-start gap-3 border-b border-hairline p-4">
        <span
          aria-hidden
          className="mt-1.5 size-3 shrink-0 rounded-full"
          style={{ backgroundColor: color }}
        />
        <div className="min-w-0 flex-1">
          <h2 className="text-base leading-snug font-semibold text-ink">{materia.nombre}</h2>
          <p className="mt-0.5 font-mono text-xs text-ink-muted">
            {materia.codigo ?? 'sin código'} · Semestre {materia.semestre}
          </p>
        </div>
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar"
          className="-mt-1 -mr-1 rounded-sm p-1 text-ink-muted transition hover:bg-surface-alt hover:text-ink"
        >
          ✕
        </button>
      </header>

      <div className="flex flex-col gap-4 overflow-y-auto p-4">
        <span
          className={`self-start rounded-full px-3 py-1 text-xs font-medium ${CLASE_ESTADO[estado]}`}
        >
          {NOMBRE_ESTADO[estado]}
        </span>

        <dl className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl border border-hairline bg-surface-alt/50 p-2">
            <dt className="text-xs font-medium text-ink-muted">Créditos</dt>
            <dd className="mt-1 font-mono text-lg font-semibold text-ink">{materia.uc}</dd>
          </div>
          <div className="rounded-xl border border-hairline bg-surface-alt/50 p-2">
            <dt className="text-xs font-medium text-ink-muted">Horas</dt>
            <dd className="mt-1 font-mono text-lg font-semibold text-ink">{horas ?? '—'}</dd>
          </div>
          <div className="rounded-xl border border-hairline bg-surface-alt/50 p-2">
            <dt className="text-xs font-medium text-ink-muted">Sector</dt>
            <dd className="mt-1 text-xs leading-tight font-medium text-ink">
              {materia.sector === null ? 'Órbita libre' : NOMBRE_SECTOR[materia.sector]}
            </dd>
          </div>
        </dl>

        {materia.horas !== null &&
          (materia.horas.teoria > 0 ||
            materia.horas.practica > 0 ||
            materia.horas.lab > 0) && (
            <p className="-mt-2 text-center font-mono text-xs text-ink-faint">
              {materia.horas.teoria} teoría · {materia.horas.practica} práctica ·{' '}
              {materia.horas.lab} laboratorio
            </p>
          )}

        {compuerta && (
          <div
            className={`rounded-xl border p-3 ${
              compuerta.cumplida
                ? 'border-emerald-600/30 bg-emerald-500/10'
                : 'border-hairline bg-surface-alt/60'
            }`}
          >
            <p className="text-xs font-medium text-ink-muted">
              Compuerta por créditos
            </p>
            <p className="mt-1 text-sm text-ink">
              Requiere <strong className="font-semibold">{formatearUmbral(materia.gate)}</strong>
              {materia.gate?.kind === 'pct' ? ' del total de la carrera' : ' aprobadas'}
              {compuerta.umbral !== (materia.gate?.kind === 'uc' ? materia.gate.uc : -1) && (
                <span className="font-mono text-ink-muted"> ({compuerta.umbral} U.C.)</span>
              )}
              .
            </p>
            <p className="mt-1 text-xs">
              {compuerta.cumplida ? (
                <span className="text-emerald-700 dark:text-emerald-300">
                  Cumplida · llevas {ucAprobadas} U.C.
                </span>
              ) : (
                <span className="text-ink-muted">
                  Llevas {ucAprobadas} U.C. ·{' '}
                  <strong className="font-semibold text-ink">faltan {compuerta.faltan}</strong>
                </span>
              )}
            </p>
          </div>
        )}

        <EditorIntentos
          intentos={intentos}
          soloBinario={esServicioComunitario(materia.id)}
          onCambiar={(i) => onRegistrar(materia.id, i)}
        />

        {prelaciones.length > 0 ? (
          <Bloque titulo={`Requiere · ${prelaciones.length}`}>
            <Enlaces grafo={grafo} ids={prelaciones} onIr={onIr} />
          </Bloque>
        ) : (
          materia.gate === null && (
            <Bloque titulo="Requiere">
              <p className="px-2 text-sm text-ink-faint">Sin prelaciones.</p>
            </Bloque>
          )
        )}

        {correquisitos.length > 0 && (
          <Bloque titulo="Se cursa en paralelo con">
            <Enlaces grafo={grafo} ids={correquisitos} onIr={onIr} />
          </Bloque>
        )}

        {desbloquea.length > 0 ? (
          <Bloque titulo={`Desbloquea · ${desbloquea.length}`}>
            <Enlaces grafo={grafo} ids={desbloquea} onIr={onIr} />
          </Bloque>
        ) : (
          <Bloque titulo="Desbloquea">
            <p className="px-2 text-sm text-ink-faint">
              Nada más depende de esta materia.
            </p>
          </Bloque>
        )}
      </div>
    </aside>
  )
}
