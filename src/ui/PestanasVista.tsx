import type { Vista } from './useVista'

interface Props {
  readonly vista: Vista
  readonly onIr: (v: Vista) => void
  /** Vistas ofrecidas. Sin WebGL el grafo no se ofrece: una pestaña que al
   *  pulsarla no lleva a ninguna parte es peor que no tenerla. */
  readonly disponibles?: readonly Vista[]
  readonly inicioActivo?: boolean
  readonly onIrInicio?: () => void
}

const ETIQUETA: Readonly<Record<Vista, string>> = {
  grafo: 'Grafo',
  plan: 'Plan',
  calculadora: 'Calculadora',
}

const TODAS = Object.keys(ETIQUETA) as Vista[]

/** Conmutación entre las vistas, visible en todas. */
export function PestanasVista({
  vista,
  onIr,
  disponibles = TODAS,
  inicioActivo = false,
  onIrInicio,
}: Props) {
  return (
    <nav
      aria-label="Vistas principales"
      className="pointer-events-auto flex gap-1 rounded-full border border-hairline glass-panel p-1 shadow-card"
    >
      {onIrInicio && (
        <button
          type="button"
          onClick={onIrInicio}
          aria-current={inicioActivo ? 'page' : undefined}
          className={`rounded-full px-4 py-1 text-xs transition duration-200 active:scale-[0.97] ${
            inicioActivo
              ? 'bg-accent font-semibold text-white shadow-xs'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          Inicio
        </button>
      )}
      {TODAS.filter((v) => disponibles.includes(v)).map((v) => {
        const activa = !inicioActivo && vista === v
        return (
          <button
            key={v}
            type="button"
            onClick={() => onIr(v)}
            aria-current={activa ? 'page' : undefined}
            className={`rounded-full px-4 py-1 text-xs transition duration-200 active:scale-[0.97] ${
              activa
                ? 'bg-accent font-semibold text-white shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            {ETIQUETA[v]}
          </button>
        )
      })}
    </nav>
  )
}
