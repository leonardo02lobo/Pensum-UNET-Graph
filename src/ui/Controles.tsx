interface Props {
  readonly onVistaInicial: () => void
  readonly modo3D: boolean
  readonly onAlternar3D: () => void
}

function Boton({
  activo,
  titulo,
  onClick,
  children,
}: {
  activo?: boolean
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
      aria-pressed={activo}
      className={`flex size-9 items-center justify-center rounded-md border border-hairline shadow-xs transition ${
        activo
          ? 'bg-surface-alt font-semibold text-ink'
          : 'bg-void-soft text-ink-muted hover:bg-surface-alt hover:text-ink'
      }`}
    >
      {children}
    </button>
  )
}

/** Controles del grafo Reagraph (ajustar encuadre y alternar 2D / 3D). */
export function Controles({ onVistaInicial, modo3D, onAlternar3D }: Props) {
  return (
    <div className="pointer-events-auto flex flex-col gap-1.5">
      <Boton titulo="Centrar y ajustar el grafo" onClick={onVistaInicial}>
        <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M3 10a7 7 0 1 1 2.3 5.2" strokeLinecap="round" />
          <path d="M3 14.5V10h4.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Boton>
      <Boton
        activo={modo3D}
        titulo={modo3D ? 'Cambiar a vista 2D' : 'Cambiar a vista 3D'}
        onClick={onAlternar3D}
      >
        <span className="font-mono text-[11px]">{modo3D ? '3D' : '2D'}</span>
      </Boton>
    </div>
  )
}
