import type { Vista } from './useVista'

interface Props {
  readonly vista: Vista
  readonly onIr: (v: Vista) => void
  readonly disponibles: readonly Vista[]
  readonly inicioActivo?: boolean
  readonly onIrInicio?: () => void
}

const ETIQUETA: Readonly<Record<Vista, string>> = {
  grafo: 'Grafo',
  plan: 'Plan',
  calculadora: 'Calculadora',
}

const TODAS: readonly Vista[] = ['grafo', 'plan', 'calculadora']

function Icono({ vista }: { vista: Vista }) {
  if (vista === 'grafo') {
    return (
      <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} className="size-4">
        <circle cx="5" cy="6" r="2.2" />
        <circle cx="15" cy="6" r="2.2" />
        <circle cx="10" cy="15" r="2.2" />
        <path strokeLinecap="round" d="M6.9 7.2 8.9 13M13.1 7.2 11.1 13M7.2 6h5.6" />
      </svg>
    )
  }
  if (vista === 'plan') {
    return (
      <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} className="size-4">
        <rect x="3.5" y="4" width="13" height="12" rx="2" />
        <path strokeLinecap="round" d="M7 8.5h6M7 12h4" />
      </svg>
    )
  }
  return (
    <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} className="size-4">
      <rect x="4" y="3" width="12" height="14" rx="2" />
      <path strokeLinecap="round" d="M7 6.5h6M7 10.5h2M11 10.5h2M7 13.5h2M11 13.5h2" />
    </svg>
  )
}

/** Barra inferior estilo Material 3 para navegación multiplataforma en pantallas estrechas. */
export function NavMovil({
  vista,
  onIr,
  disponibles,
  inicioActivo = false,
  onIrInicio,
}: Props) {
  const items = TODAS.filter((v) => disponibles.includes(v))
  if (items.length <= 1 && !onIrInicio) return null

  return (
    <nav
      aria-label="Navegación principal móvil"
      className="glass-panel pointer-events-auto fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-hairline px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden"
    >
      {onIrInicio && (
        <button
          type="button"
          onClick={onIrInicio}
          aria-current={inicioActivo ? 'page' : undefined}
          className="flex flex-1 flex-col items-center gap-1 py-1 text-xs transition duration-200 active:scale-[0.95]"
        >
          <span
            className={`flex items-center justify-center rounded-full px-4 py-1 transition ${
              inicioActivo ? 'bg-accent/15 text-accent' : 'text-ink-muted'
            }`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.6}
              className="size-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.5 9.5 10 4l6.5 5.5V16a1 1 0 0 1-1 1h-3.5v-4.5h-4V17H4.5a1 1 0 0 1-1-1V9.5Z"
              />
            </svg>
          </span>
          <span className={inicioActivo ? 'font-semibold text-ink' : 'text-ink-muted'}>
            Inicio
          </span>
        </button>
      )}
      {items.map((v) => {
        const activo = !inicioActivo && vista === v
        return (
          <button
            key={v}
            type="button"
            onClick={() => onIr(v)}
            aria-current={activo ? 'page' : undefined}
            className="flex flex-1 flex-col items-center gap-1 py-1 text-xs transition duration-200 active:scale-[0.95]"
          >
            <span
              className={`flex items-center justify-center rounded-full px-4 py-1 transition ${
                activo ? 'bg-accent/15 text-accent' : 'text-ink-muted'
              }`}
            >
              <Icono vista={v} />
            </span>
            <span className={activo ? 'font-semibold text-ink' : 'text-ink-muted'}>
              {ETIQUETA[v]}
            </span>
          </button>
        )
      })}
    </nav>
  )
}
