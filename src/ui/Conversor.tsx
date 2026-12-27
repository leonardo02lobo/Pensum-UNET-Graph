import { useMemo, useState } from 'react'
import {
  URL_TABLA_OFICIAL,
  VERSION_TABLA,
  calificacionesDeLaEscala,
  notaDePorcentaje,
  notaDePuntaje,
  porcentajeMinimoDeNota,
} from '../data/tablaConversion'

/**
 * Conversor compacto del Artículo 42 (UNET).
 */

type ModoConversor = 'puntaje' | 'porcentaje' | 'meta'

export function Conversor() {
  const [modo, setModo] = useState<ModoConversor>('puntaje')
  const [obtenido, setObtenido] = useState('17')
  const [maximo, setMaximo] = useState('20')
  const [porcentaje, setPorcentaje] = useState('51')
  const [notaObjetivo, setNotaObjetivo] = useState('5')

  const desdePuntaje = useMemo(() => {
    const o = Number(obtenido)
    const m = Number(maximo)
    if (obtenido === '' || maximo === '') return null
    return notaDePuntaje(o, m)
  }, [obtenido, maximo])

  const desdePorcentaje = useMemo(() => {
    if (porcentaje === '') return null
    const p = Number(porcentaje)
    if (!Number.isFinite(p)) return null
    return notaDePorcentaje(p)
  }, [porcentaje])

  const pctNecesario = useMemo(() => {
    const n = Number(notaObjetivo)
    try {
      return porcentajeMinimoDeNota(n)
    } catch {
      return null
    }
  }, [notaObjetivo])

  return (
    <section className="flex flex-col gap-3 rounded-md border border-hairline bg-void-soft p-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-ink">Conversor Art. 42</h2>
          <p className="text-[11px] text-ink-muted">
            Tabla oficial ({VERSION_TABLA}) ·{' '}
            <a
              href={URL_TABLA_OFICIAL}
              target="_blank"
              rel="noreferrer"
              className="text-accent hover:underline"
            >
              Ver tabla
            </a>
          </p>
        </div>

        <div className="flex gap-0.5 rounded-sm border border-hairline bg-void p-0.5">
          {(
            [
              ['puntaje', 'Pts'],
              ['porcentaje', '%'],
              ['meta', 'Meta'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setModo(id)}
              className={`rounded-sm px-2 py-0.5 text-[11px] transition ${
                modo === id
                  ? 'bg-surface-alt font-medium text-ink'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {modo === 'puntaje' && (
        <div className="flex flex-col gap-2">
          <div className="flex items-end gap-2">
            <label className="flex flex-1 flex-col gap-1">
              <span className="text-[11px] text-ink-muted">Obtenido</span>
              <input
                type="number"
                step={0.1}
                value={obtenido}
                onChange={(e) => setObtenido(e.target.value)}
                className="w-full rounded-sm border border-hairline bg-void px-2 py-1 font-mono text-sm text-ink tabular-nums outline-none focus:border-ink-muted"
              />
            </label>
            <span className="pb-1.5 text-xs text-ink-faint">de</span>
            <label className="flex flex-1 flex-col gap-1">
              <span className="text-[11px] text-ink-muted">Máximo</span>
              <input
                type="number"
                step={0.1}
                value={maximo}
                onChange={(e) => setMaximo(e.target.value)}
                className="w-full rounded-sm border border-hairline bg-void px-2 py-1 font-mono text-sm text-ink tabular-nums outline-none focus:border-ink-muted"
              />
            </label>
            <CajaResultado
              valor={
                desdePuntaje?.ok
                  ? desdePuntaje.nota.toFixed(1).replace('.', ',')
                  : '—'
              }
              aprobada={desdePuntaje?.ok ? desdePuntaje.nota >= 5 : null}
              detalle={
                desdePuntaje?.ok
                  ? `${desdePuntaje.porcentaje.toFixed(1).replace(/\.0$/, '')} %`
                  : undefined
              }
            />
          </div>
          {desdePuntaje && !desdePuntaje.ok && (
            <p className="text-[11px] text-rose-700 dark:text-rose-300">
              {desdePuntaje.error}
            </p>
          )}
        </div>
      )}

      {modo === 'porcentaje' && (
        <div className="flex items-end gap-2">
          <label className="flex flex-1 flex-col gap-1">
            <span className="text-[11px] text-ink-muted">Porcentaje obtenido (%)</span>
            <input
              type="number"
              step={0.1}
              value={porcentaje}
              onChange={(e) => setPorcentaje(e.target.value)}
              className="w-full rounded-sm border border-hairline bg-void px-2 py-1 font-mono text-sm text-ink tabular-nums outline-none focus:border-ink-muted"
            />
          </label>
          <CajaResultado
            valor={
              desdePorcentaje === null
                ? '—'
                : desdePorcentaje.toFixed(1).replace('.', ',')
            }
            aprobada={desdePorcentaje === null ? null : desdePorcentaje >= 5}
            detalle={desdePorcentaje === 5 ? 'mínimo aprob.' : undefined}
          />
        </div>
      )}

      {modo === 'meta' && (
        <div className="flex items-end gap-2">
          <label className="flex flex-1 flex-col gap-1">
            <span className="text-[11px] text-ink-muted">Nota que quiero sacar</span>
            <select
              value={notaObjetivo}
              onChange={(e) => setNotaObjetivo(e.target.value)}
              className="w-full rounded-sm border border-hairline bg-void px-2 py-1 font-mono text-sm text-ink tabular-nums outline-none focus:border-ink-muted"
            >
              {calificacionesDeLaEscala().map((n) => (
                <option key={n} value={n} className="bg-void-soft">
                  {n.toFixed(1).replace('.', ',')}
                </option>
              ))}
            </select>
          </label>
          <CajaResultado
            valor={pctNecesario === null ? '—' : `${pctNecesario} %`}
            aprobada={null}
            etiqueta="Necesitas"
          />
        </div>
      )}
    </section>
  )
}

function CajaResultado({
  valor,
  aprobada,
  detalle,
  etiqueta = 'Nota',
}: {
  valor: string
  aprobada: boolean | null
  detalle?: string
  etiqueta?: string
}) {
  return (
    <div className="flex min-w-20 flex-col items-center justify-center rounded-sm border border-hairline bg-surface-alt/50 px-2.5 py-1.5">
      <span className="text-[10px] text-ink-muted">{etiqueta}</span>
      <span
        className={`font-mono text-lg leading-tight font-semibold tabular-nums ${
          aprobada === null
            ? 'text-ink'
            : aprobada
              ? 'text-emerald-700 dark:text-emerald-400'
              : 'text-rose-700 dark:text-rose-400'
        }`}
      >
        {valor}
      </span>
      {detalle && <span className="font-mono text-[10px] text-ink-muted">{detalle}</span>}
    </div>
  )
}
