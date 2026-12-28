import type { Tema } from './useTema'

export interface SelectorTemaProps {
  tema: Tema
  onAlternar: () => void
}

/** Botón compacto para alternar entre modo claro (papel) y oscuro (pizarra). */
export function SelectorTema({ tema, onAlternar }: SelectorTemaProps) {
  const esOscuro = tema === 'dark'
  return (
    <button
      type="button"
      onClick={onAlternar}
      aria-label={esOscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      title={esOscuro ? 'Modo claro' : 'Modo oscuro'}
      className="flex h-9 items-center gap-1.5 rounded-full border border-hairline bg-void-soft px-3 text-xs font-medium text-ink-muted shadow-card transition hover:bg-surface-alt hover:text-ink"
    >
      <span aria-hidden="true" className="font-mono text-[13px] leading-none">
        {esOscuro ? '☀' : '☾'}
      </span>
      <span className="hidden sm:inline">{esOscuro ? 'Claro' : 'Oscuro'}</span>
    </button>
  )
}
