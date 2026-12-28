import type { Sector } from '../data/types'
import { NOMBRE_ESTADO, type EstadoMateria } from '../progreso/estados'
import { NOMBRE_SECTOR, colorDeSector, leerTokens } from '../view/tokens'

/**
 * Los filtros activos, juntos y en un solo sitio.
 *
 * Había tres filtros en dos componentes distintos —uno de ellos con pestañas—
 * y componían entre sí sin que se viera en ninguna parte qué estaba filtrando.
 * Si filtrabas por sector, cambiabas a la pestaña «compuertas» y te olvidabas,
 * el grafo quedaba medio apagado sin explicación a la vista.
 *
 * Los chips MUESTRAN y QUITAN; elegir se sigue haciendo donde se hace hoy
 * (design.md, D6). Un chip que también permitiera elegir duplicaría la leyenda
 * y la barra de semestres.
 *
 * Son además la contraparte visible de `Esc`, que limpia los tres a la vez y
 * hasta ahora solo estaba documentado en `docs/`.
 */

interface Props {
  readonly sector: Sector | null
  readonly estado: EstadoMateria | null
  readonly semestre: number | null
  readonly onQuitarSector: () => void
  readonly onQuitarEstado: () => void
  readonly onQuitarSemestre: () => void
  readonly onQuitarTodos: () => void
}

function Chip({
  texto,
  color,
  onQuitar,
}: {
  texto: string
  color?: string
  onQuitar: () => void
}) {
  return (
    <span className="flex items-center gap-1.5 rounded-full border border-hairline/70 bg-surface-alt py-1 pr-1.5 pl-2.5 text-[11px] font-medium text-ink">
      {color && (
        <span
          aria-hidden
          className="size-2 shrink-0 rounded-full"
          style={{ backgroundColor: color }}
        />
      )}
      {texto}
      <button
        type="button"
        onClick={onQuitar}
        aria-label={`Quitar el filtro ${texto}`}
        className="rounded-full px-1 text-ink-muted transition hover:bg-void-soft hover:text-ink"
      >
        ✕
      </button>
    </span>
  )
}

export function ChipsFiltro({
  sector,
  estado,
  semestre,
  onQuitarSector,
  onQuitarEstado,
  onQuitarSemestre,
  onQuitarTodos,
}: Props) {
  const activos = [sector, estado, semestre].filter((v) => v !== null).length
  // Sin filtros no se muestra nada: un hueco vacío sería ruido.
  if (activos === 0) return null

  const tokens = leerTokens()

  return (
    <div className="pointer-events-auto flex max-w-full flex-wrap items-center gap-1.5 rounded-2xl border border-hairline bg-void-soft px-2.5 py-1.5 shadow-card">
      <span className="px-0.5 text-[11px] font-medium text-ink-muted">
        Filtrando
      </span>

      {sector !== null && (
        <Chip
          texto={NOMBRE_SECTOR[sector]}
          color={colorDeSector(tokens, sector)}
          onQuitar={onQuitarSector}
        />
      )}
      {estado !== null && (
        <Chip texto={NOMBRE_ESTADO[estado]} onQuitar={onQuitarEstado} />
      )}
      {semestre !== null && (
        <Chip texto={`Semestre ${semestre}`} onQuitar={onQuitarSemestre} />
      )}

      {activos > 1 && (
        <button
          type="button"
          onClick={onQuitarTodos}
          className="rounded-sm px-2 py-1 text-[11px] text-ink-muted transition hover:bg-surface-alt hover:text-ink"
        >
          Limpiar todo
        </button>
      )}
      <span className="flex items-center gap-1 px-1 text-[10px] text-ink-faint">
        <kbd className="rounded-sm border border-hairline bg-surface-alt px-1 py-0.5 font-mono">
          Esc
        </kbd>
        limpia todo
      </span>
    </div>
  )
}
