import type { Vista } from './useVista'

interface Props {
  readonly vista: Vista
  readonly onIr: (v: Vista) => void
  /** Vistas ofrecidas. Sin WebGL el grafo no se ofrece: una pestaña que al
   *  pulsarla no lleva a ninguna parte es peor que no tenerla. */
  readonly disponibles?: readonly Vista[]
}

const ETIQUETA: Readonly<Record<Vista, string>> = {
  grafo: 'Grafo',
  plan: 'Plan',
  calculadora: 'Calculadora',
}

const TODAS = Object.keys(ETIQUETA) as Vista[]

/** Conmutación entre las vistas, visible en todas. */
export function PestanasVista({ vista, onIr, disponibles = TODAS }: Props) {
  return (
    <div className="pointer-events-auto flex gap-0.5 rounded-full border border-hairline bg-void-soft p-1 shadow-card">
      {TODAS.filter((v) => disponibles.includes(v)).map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => onIr(v)}
          aria-current={vista === v ? 'page' : undefined}
          className={`rounded-full px-3.5 py-1 text-xs transition ${
            vista === v
              ? 'bg-accent font-medium text-white shadow-xs'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          {ETIQUETA[v]}
        </button>
      ))}
    </div>
  )
}
