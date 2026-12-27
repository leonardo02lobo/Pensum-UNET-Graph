/**
 * Referencia de atajos, en la propia interfaz.
 *
 * La tabla de teclas vivía en `docs/05-interfaz.md`. Un atajo que nadie
 * descubre no existe, y `Esc` —que limpia selección y los tres filtros a la
 * vez— era la única forma rápida de salir de un estado filtrado.
 *
 * Va junto a los controles de cámara y no como quinta pestaña de la leyenda:
 * esa barra ya lleva cuatro a `text-[10px]` y una quinta la dejaría ilegible.
 */

interface Atajo {
  readonly teclas: readonly string[]
  readonly hace: string
}

const ATAJOS: readonly Atajo[] = [
  { teclas: ['/'], hace: 'Buscar una materia' },
  { teclas: ['←'], hace: 'La primera prelación: lo que hace falta antes' },
  { teclas: ['→'], hace: 'Lo primero que se desbloquea' },
  { teclas: ['↑', '↓'], hace: 'Rota entre materias hermanas' },
  { teclas: ['Esc'], hace: 'Limpia la selección y los filtros' },
]

function Tecla({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded-sm border border-hairline bg-surface-alt px-1.5 py-0.5 font-mono text-[11px] text-ink">
      {children}
    </kbd>
  )
}

interface Props {
  readonly abierta: boolean
  readonly onAlternar: () => void
}

export function AyudaTeclado({ abierta, onAlternar }: Props) {
  return (
    <div className="pointer-events-auto flex flex-col items-end gap-1.5">
      <button
        type="button"
        onClick={onAlternar}
        aria-expanded={abierta}
        aria-label="Atajos de teclado"
        title="Atajos de teclado"
        className={`flex size-9 items-center justify-center rounded-md border border-hairline font-mono text-[13px] shadow-xs transition ${
          abierta ? 'bg-surface-alt text-ink' : 'bg-void-soft text-ink-muted hover:bg-surface-alt hover:text-ink'
        }`}
      >
        ?
      </button>

      {abierta && (
        <div className="w-64 rounded-md border border-hairline bg-void-soft p-3 shadow-sm">
          <p className="px-1 pb-2 text-[11px] font-medium text-ink-muted">
            Atajos de teclado
          </p>
          <dl className="flex flex-col gap-1.5">
            {ATAJOS.map((a) => (
              <div key={a.hace} className="flex items-start gap-2">
                <dt className="flex shrink-0 gap-1">
                  {a.teclas.map((t) => (
                    <Tecla key={t}>{t}</Tecla>
                  ))}
                </dt>
                <dd className="text-[11px] leading-relaxed text-ink-muted">{a.hace}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 border-t border-hairline px-1 pt-2 text-[10px] leading-relaxed text-ink-faint">
            Las flechas caminan el grafo por sus propias aristas. Mientras escribes en un
            campo se comportan como siempre.
          </p>
        </div>
      )}
    </div>
  )
}
