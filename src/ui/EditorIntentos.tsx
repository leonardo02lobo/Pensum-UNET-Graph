import { useState } from 'react'
import { NOTA_APROBATORIA, pesaEnIndice, type Intento } from '../progreso/tipos'
import { notaEfectiva } from '../progreso/indice'
import { ETIQUETA_TIPO, formatearNota } from './intentos/consecuencia'
import { FormularioIntento } from './intentos/FormularioIntento'

/**
 * Captura de intentos desde el panel de la materia.
 *
 * La escala, los tipos y sus consecuencias viven en `ui/intentos/`: hay más de
 * una superficie de captura y solo puede haber una definición del Art. 39.
 */

interface Props {
  readonly intentos: readonly Intento[]
  readonly soloBinario?: boolean
  readonly onCambiar: (intentos: readonly Intento[]) => void
}

export function EditorIntentos({ intentos, soloBinario = false, onCambiar }: Props) {
  const [editando, setEditando] = useState<number | 'nuevo' | null>(null)
  const efectiva = notaEfectiva(intentos)

  const guardar = (i: Intento) => {
    if (editando === 'nuevo') onCambiar([...intentos, i])
    else if (typeof editando === 'number')
      onCambiar(intentos.map((v, k) => (k === editando ? i : v)))
    setEditando(null)
  }

  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <h3 className="text-[11px] font-medium text-ink-muted">
          Mi historial
        </h3>
        {!soloBinario && efectiva !== null && (
          <span className="text-[11px] text-ink-muted">
            nota efectiva{' '}
            <strong className="font-mono text-ink tabular-nums">{formatearNota(efectiva)}</strong>
          </span>
        )}
      </div>

      {intentos.length === 0 && editando === null && (
        <p className="px-2 text-sm text-ink-faint">Sin intentos registrados.</p>
      )}

      <ul className="flex flex-col gap-1">
        {intentos.map((i, k) =>
          editando === k ? (
            <li key={k}>
              <FormularioIntento
                inicial={i}
                soloBinario={soloBinario}
                onGuardar={guardar}
                onCancelar={() => setEditando(null)}
              />
            </li>
          ) : (
            <li
              key={k}
              className="flex items-center gap-2 rounded-sm border border-hairline bg-surface-alt/40 px-2 py-1.5"
            >
              <span className="font-mono text-[10px] tabular-nums text-ink-faint">{k + 1}</span>
              {soloBinario ? (
                <span
                  className={`rounded-sm px-1.5 text-[11px] font-medium ${
                    i.nota !== null && i.nota >= NOTA_APROBATORIA
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {i.nota !== null && i.nota >= NOTA_APROBATORIA ? 'Aprobado' : 'Reprobado'}
                </span>
              ) : (
                <>
                  <span className="text-[12px] text-ink">{ETIQUETA_TIPO[i.tipo]}</span>
                  {i.tipo === 'retiro' && (
                    <span className="text-[10px] text-ink-muted">
                      {i.desincorporado ? 'con desinc.' : 'sin desinc.'}
                    </span>
                  )}
                  {i.nota !== null && (
                    <span
                      className={`rounded-sm px-1.5 font-mono text-[11px] font-semibold tabular-nums ${
                        i.nota >= NOTA_APROBATORIA
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {i.nota}
                    </span>
                  )}
                  {!pesaEnIndice(i) && (
                    <span className="text-[10px] text-ink-faint" title="No entra al índice">
                      fuera del índice
                    </span>
                  )}
                </>
              )}
              <button
                type="button"
                onClick={() => setEditando(k)}
                className="ml-auto rounded-sm px-1.5 text-[11px] text-ink-muted transition hover:text-ink"
              >
                Editar
              </button>
              <button
                type="button"
                aria-label="Eliminar intento"
                onClick={() => onCambiar(intentos.filter((_, j) => j !== k))}
                className="rounded-sm px-1 text-[11px] text-ink-faint transition hover:text-rose-600 dark:hover:text-rose-300"
              >
                ✕
              </button>
            </li>
          ),
        )}
      </ul>

      {editando === 'nuevo' ? (
        <FormularioIntento
          inicial={null}
          onGuardar={guardar}
          onCancelar={() => setEditando(null)}
        />
      ) : (
        editando === null && (
          <button
            type="button"
            onClick={() => setEditando('nuevo')}
            className="rounded-sm border border-dashed border-hairline px-2 py-1.5 text-[11px] text-ink-muted transition hover:border-ink-muted hover:text-ink"
          >
            + Registrar intento
          </button>
        )
      )}
    </section>
  )
}
