import type { Resumen, Umbral } from '../progreso/indice'
import {
  INDICE_CUADRO_HONOR,
  INDICE_GRADUACION,
  INDICE_PERMANENCIA,
} from '../progreso/indice'

/**
 * Índice académico y avance en créditos.
 *
 * El índice se muestra con dos decimales (Art. 55) y con la señal del umbral
 * normativo en que cae, porque el número solo no dice nada: 5,09 y 5,11 se
 * parecen mucho y significan cosas opuestas.
 */

const SENAL: Readonly<Record<Umbral, { clase: string; texto: string; titulo: string }>> = {
  'sin-indice': {
    clase: 'text-ink-faint',
    texto: 'sin cursar',
    titulo: 'Aún no hay materias que computen para el índice',
  },
  'pierde-inscripcion': {
    clase: 'text-rose-700 dark:text-rose-400',
    texto: `bajo ${INDICE_PERMANENCIA.toFixed(2)}`,
    titulo: `Art. 51: por debajo de ${INDICE_PERMANENCIA.toFixed(2)} se pierde la inscripción`,
  },
  insuficiente: {
    clase: 'text-amber-700 dark:text-amber-400',
    texto: `bajo ${INDICE_GRADUACION.toFixed(2)}`,
    titulo: `Art. 54: para graduarse hace falta ${INDICE_GRADUACION.toFixed(2)}`,
  },
  apto: {
    clase: 'text-emerald-700 dark:text-emerald-400',
    texto: 'apto para grado',
    titulo: `Art. 54: cumple el mínimo de ${INDICE_GRADUACION.toFixed(2)}`,
  },
  'cuadro-de-honor': {
    clase: 'text-sky-700 dark:text-sky-300',
    texto: 'cuadro de honor',
    titulo: `C-19: índice acumulado mayor de ${INDICE_CUADRO_HONOR.toFixed(2)}`,
  },
}

function formatear(indice: number | null): string {
  // Dos decimales con coma, como los registra la Universidad.
  return indice === null ? '—' : indice.toFixed(2).replace('.', ',')
}

interface Props {
  readonly resumen: Resumen
  /** Materias en estado `disponible` y las U.C. que suman. */
  readonly inscribible: { readonly materias: number; readonly uc: number }
  /** Si hay algún intento registrado. Con historial vacío, «disponible» es
   *  «las del primer semestre», que no es un logro ni una respuesta. */
  readonly hayProgreso: boolean
  readonly onVerInscribible: () => void
}

export function Cabecera({
  resumen,
  inscribible,
  hayProgreso,
  onVerInscribible,
}: Props) {
  const senal = SENAL[resumen.umbral]
  const pct = Math.round(resumen.avance * 100)

  return (
    <div className="pointer-events-auto flex max-w-full flex-wrap items-stretch gap-x-3.5 gap-y-2 rounded-2xl border border-hairline bg-void-soft px-3.5 py-2.5 shadow-card">
      <div className="flex flex-col" title={senal.titulo}>
        <span className="text-[11px] font-medium text-ink-muted">Índice</span>
        <span className={`font-mono text-xl leading-tight font-semibold tabular-nums ${senal.clase}`}>
          {formatear(resumen.indice)}
        </span>
        <span className={`text-[11px] ${senal.clase}`}>{senal.texto}</span>
      </div>

      <div className="w-px bg-hairline max-[26rem]:hidden" />

      <div className="flex min-w-[8.5rem] flex-col justify-center">
        <span className="text-[11px] font-medium text-ink-muted">
          Unidades de crédito
        </span>
        <span className="font-mono text-sm font-semibold text-ink tabular-nums">
          {resumen.ucAprobadas}{' '}
          <span className="font-normal text-ink-faint">/ {resumen.ucTotales}</span>
        </span>
        <div
          className="mt-1.5 h-1 overflow-hidden rounded-full bg-surface-alt"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Avance en unidades de crédito"
        >
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="w-px bg-hairline max-[26rem]:hidden" />

      {/* La pregunta que el estudiante trae de verdad. El índice y los créditos
          son retrospectivos; esto es lo único prospectivo de la cabecera, y
          antes vivía a cuatro pasos: leyenda → pestaña estados → clic. */}
      <button
        type="button"
        onClick={onVerInscribible}
        title={
          hayProgreso
            ? 'Ver la lista de lo que puedes inscribir'
            : 'Carga tus notas para saber qué puedes inscribir'
        }
        className="group flex min-w-[7.5rem] flex-col justify-center rounded-sm px-1.5 text-left transition hover:bg-surface-alt"
      >
        {hayProgreso ? (
          <>
            <span className="text-[11px] font-medium text-ink-muted">
              Inscribible
            </span>
            <span className="font-mono text-sm font-semibold text-amber-700 tabular-nums dark:text-amber-300">
              {inscribible.materias}{' '}
              <span className="font-sans font-normal text-ink-muted">
                {inscribible.materias === 1 ? 'materia' : 'materias'}
              </span>
            </span>
            <span className="font-mono text-[10px] text-ink-faint tabular-nums">
              {inscribible.uc} U.C. · ver lista →
            </span>
          </>
        ) : (
          <>
            <span className="text-[11px] font-medium text-ink-muted">
              Empieza aquí
            </span>
            <span className="text-sm font-semibold text-accent">Carga tus notas</span>
            <span className="text-[10px] text-ink-faint">
              sin ellas no hay índice →
            </span>
          </>
        )}
      </button>
    </div>
  )
}
