interface Props {
  readonly onVistaInicial: () => void
  readonly onReagitar: () => void
}

function Boton({
  titulo,
  onClick,
  children,
}: {
  titulo: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={titulo}
      aria-label={titulo}
      className="flex size-9 items-center justify-center rounded-md border border-hairline bg-void-soft text-ink-muted shadow-xs transition hover:bg-surface-alt hover:text-ink"
    >
      {children}
    </button>
  )
}

/** Controles del grafo 2D (centrar encuadre y reactivar la física orgánica). */
export function Controles({ onVistaInicial, onReagitar }: Props) {
  return (
    <div className="pointer-events-auto flex flex-col gap-1.5">
      <Boton titulo="Centrar y ajustar el grafo" onClick={onVistaInicial}>
        <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M3 10a7 7 0 1 1 2.3 5.2" strokeLinecap="round" />
          <path d="M3 14.5V10h4.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Boton>
      <Boton titulo="Reorganizar nodos (física)" onClick={onReagitar}>
        <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="6" cy="7" r="2" />
          <circle cx="14" cy="6" r="2" />
          <circle cx="10" cy="14" r="2" />
          <path d="M7.8 6.8 12 6.2M6.8 8.8 9.2 12.2M13.1 7.8 11 12.2" strokeLinecap="round" />
        </svg>
      </Boton>
    </div>
  )
}
