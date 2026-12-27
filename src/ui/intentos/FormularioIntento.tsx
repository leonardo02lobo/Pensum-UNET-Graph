import { useState } from 'react'
import {
  NOTA_APROBATORIA,
  NOTA_MINIMA,
  admiteNota,
  requiereNota,
  type Intento,
  type TipoIntento,
} from '../../progreso/tipos'
import { ETIQUETA_TIPO, consecuencia } from './consecuencia'
import { SelectorNota } from './SelectorNota'

/**
 * Captura completa de un intento: tipo, nota y, para el retiro, si hubo
 * desincorporación.
 *
 * Es la única superficie donde entran los tipos especiales. La lista del
 * pensum solo ofrece la escala directa para el caso regular (design.md, D4):
 * cada tipo especial arrastra una consecuencia normativa que hay que leer
 * antes de elegir, y ese texto no cabe en una fila.
 */

interface Props {
  readonly inicial: Intento | null
  readonly soloBinario?: boolean
  readonly onGuardar: (i: Intento) => void
  readonly onCancelar: () => void
}

export function FormularioIntento({
  inicial,
  soloBinario = false,
  onGuardar,
  onCancelar,
}: Props) {
  const [tipo, setTipo] = useState<TipoIntento>(inicial?.tipo ?? 'regular')
  const [nota, setNota] = useState<number | null>(inicial?.nota ?? null)
  const [desincorporado, setDesincorporado] = useState(inicial?.desincorporado ?? false)

  if (soloBinario) {
    const esAprobado = nota !== null && nota >= NOTA_APROBATORIA
    const esReprobado = nota !== null && nota < NOTA_APROBATORIA
    return (
      <div className="flex flex-col gap-3 rounded-md border border-hairline bg-surface-alt/40 p-3">
        <div className="flex gap-2">
          <button
            type="button"
            aria-pressed={esAprobado}
            onClick={() => onGuardar({ tipo: 'regular', nota: NOTA_APROBATORIA })}
            className={`flex-1 rounded-sm border px-3 py-1.5 text-[11px] font-medium transition ${
              esAprobado
                ? 'border-emerald-600/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'border-hairline bg-void-soft text-ink hover:bg-surface-alt'
            }`}
          >
            Aprobado
          </button>
          <button
            type="button"
            aria-pressed={esReprobado}
            onClick={() => onGuardar({ tipo: 'regular', nota: NOTA_MINIMA })}
            className={`flex-1 rounded-sm border px-3 py-1.5 text-[11px] font-medium transition ${
              esReprobado
                ? 'border-rose-600/40 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                : 'border-hairline bg-void-soft text-ink hover:bg-surface-alt'
            }`}
          >
            Reprobado
          </button>
        </div>
        <p className="text-[10px] leading-relaxed text-ink-muted">
          Servicio Comunitario: solo se registra como Aprobado o Reprobado (no afecta el índice).
        </p>
        <button
          type="button"
          onClick={onCancelar}
          className="self-start rounded-sm px-2 py-1 text-[11px] text-ink-muted transition hover:text-ink"
        >
          Cancelar
        </button>
      </div>
    )
  }

  const notaAplica = admiteNota(tipo)
  const falta = requiereNota(tipo) && nota === null
  const previo: Intento = { tipo, nota: notaAplica ? nota : null, desincorporado }

  return (
    <div className="flex flex-col gap-3 rounded-md border border-hairline bg-surface-alt/40 p-3">
      <div className="flex flex-wrap gap-1">
        {(Object.keys(ETIQUETA_TIPO) as TipoIntento[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setTipo(t)
              if (!admiteNota(t)) setNota(null)
            }}
            aria-pressed={tipo === t}
            className={`rounded-sm px-2 py-1 text-[11px] transition ${
              tipo === t
                ? 'bg-void-soft font-medium text-ink shadow-xs'
                : 'bg-surface-alt text-ink-muted hover:text-ink'
            }`}
          >
            {ETIQUETA_TIPO[t]}
          </button>
        ))}
      </div>

      {tipo === 'retiro' && (
        <label className="flex items-center gap-2 text-[11px] text-ink">
          <input
            type="checkbox"
            checked={desincorporado}
            onChange={(e) => setDesincorporado(e.target.checked)}
            className="size-3.5 accent-accent"
          />
          Con desincorporación del semestre
        </label>
      )}

      {notaAplica && (
        <div className="flex flex-col gap-1.5">
          <SelectorNota valor={nota} onCambiar={setNota} />
          {tipo === 'retiro' && nota === null && (
            <p className="text-[10px] text-ink-faint">
              Sin nota, el retiro no aporta nada al índice.
            </p>
          )}
        </div>
      )}

      <p className="text-[10px] leading-relaxed text-ink-muted">{consecuencia(previo)}</p>

      <div className="flex gap-2">
        <button
          type="button"
          disabled={falta}
          onClick={() => onGuardar(previo)}
          className="rounded-sm bg-accent px-3 py-1 text-[11px] font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-surface-alt disabled:text-ink-faint"
        >
          {inicial ? 'Guardar' : 'Añadir'}
        </button>
        <button
          type="button"
          onClick={onCancelar}
          className="rounded-sm px-3 py-1 text-[11px] text-ink-muted transition hover:text-ink"
        >
          Cancelar
        </button>
      </div>
    </div>
  )
}
