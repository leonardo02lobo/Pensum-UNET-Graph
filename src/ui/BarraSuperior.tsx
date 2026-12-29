import { PestanasVista } from './PestanasVista'
import { SelectorTema } from './SelectorTema'
import type { Tema } from './useTema'
import type { Vista } from './useVista'

interface Props {
  readonly vista: Vista
  readonly disponibles: readonly Vista[]
  readonly inicioActivo?: boolean
  readonly onIrInicio: () => void
  readonly onIr: (v: Vista) => void
  readonly tema: Tema
  readonly onAlternarTema: () => void
  /** Slot central opcional en desktop/tablet (ej. Buscador). En móvil nunca
   *  rompe la altura fija de 64px de la barra superior. */
  readonly centro?: React.ReactNode
}

/**
 * Barra superior unificada y proporcional (h-16 / 64px en todas las
 * resoluciones y vistas) para evitar saltos de layout al cambiar de vista.
 */
export function BarraSuperior({
  vista,
  disponibles,
  inicioActivo = false,
  onIrInicio,
  onIr,
  tema,
  onAlternarTema,
  centro,
}: Props) {
  return (
    <header className="glass-panel sticky top-0 z-30 h-16 shrink-0 border-b border-hairline px-4">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4">
        <button
          type="button"
          onClick={onIrInicio}
          className="flex shrink-0 items-center gap-2 rounded-xl py-1 pr-2 text-left transition duration-200 hover:opacity-85 active:scale-[0.98]"
        >
          <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-accent font-mono text-xs font-bold text-white shadow-xs">
            UN
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold tracking-tight text-ink">
              Pensum UNET
            </span>
            <span className="hidden rounded-full border border-hairline bg-surface-alt px-3 py-1 text-xs font-medium text-ink-muted lg:inline-block">
              Ing. Informática
            </span>
          </div>
        </button>

        {centro && (
          <div className="hidden min-w-0 flex-1 justify-center md:flex">
            {centro}
          </div>
        )}

        <div className="flex shrink-0 items-center gap-2">
          <SelectorTema tema={tema} onAlternar={onAlternarTema} />
          <div className="hidden md:block">
            <PestanasVista
              vista={vista}
              onIr={onIr}
              disponibles={disponibles}
              inicioActivo={inicioActivo}
              onIrInicio={onIrInicio}
            />
          </div>
        </div>
      </div>
    </header>
  )
}
