import { useMemo, useState } from 'react'
import type { Materia } from '../data/types'
import {
  calificacionesDeLaEscala,
  notaDePorcentaje,
  porcentajeMinimoDeNota,
} from '../data/tablaConversion'
import type { PensumGraph } from '../model/graph'
import type { Intento } from '../progreso/tipos'
import {
  planSugerido,
  reglaArticulo32,
  sumaDePonderaciones,
  validarArticulo32,
  type Discrepancia,
  type Parcial,
  type PlanEvaluacion,
} from '../evaluacion/plan'
import { evaluar, type Necesario } from '../evaluacion/definitiva'
import { colorDeSector, leerTokens } from '../view/tokens'
import { Conversor } from './Conversor'
import { propsDelCampo, useComboMaterias } from './useComboMaterias'

interface Props {
  readonly grafo: PensumGraph
  readonly planes: Readonly<Record<string, PlanEvaluacion>>
  readonly onCambiarPlan: (plan: PlanEvaluacion) => void
  readonly materiaId: string | null
  readonly onElegirMateria: (id: string | null) => void
  readonly intentosDe: (id: string) => readonly Intento[]
  readonly registradas: Readonly<Record<string, number>>
  readonly onRegistrar: (id: string, nota: number) => void
}

const NOTAS = calificacionesDeLaEscala()

const PLAN_RAPIDO_INICIAL: PlanEvaluacion = {
  materiaId: '__rapido__',
  parciales: [
    { peso: 30, nota: null },
    { peso: 35, nota: null },
    { peso: 35, nota: null },
  ],
}

function fmt(n: number, dec = 2): string {
  return n.toFixed(dec).replace('.', ',')
}

function Selector({
  grafo,
  onElegir,
}: {
  grafo: PensumGraph
  onElegir: (id: string) => void
}) {
  const tokens = leerTokens()
  const c = useComboMaterias(grafo, onElegir)

  return (
    <div className="relative">
      <input
        {...propsDelCampo(c)}
        placeholder="Asociar materia del pensum (opcional)…"
        aria-label="Asociar materia del pensum"
        className="w-full rounded-sm border border-hairline bg-void-soft px-3 py-1.5 text-sm text-ink shadow-xs placeholder:text-ink-faint focus:border-ink-muted"
      />

      <p className="sr-only" role="status" aria-live="polite">
        {c.anuncio}
      </p>

      {c.abierta && (
        <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-md border border-hairline bg-void-soft shadow-sm">
          {c.resultados.length === 0 ? (
            <p className="px-3 py-2 text-sm text-ink-muted">Sin coincidencias.</p>
          ) : (
            <ul id={c.idLista} role="listbox" aria-label="Resultados de la búsqueda">
              {c.resultados.map((m, i) => (
                <li
                  key={m.id}
                  id={c.idOpcion(i)}
                  role="option"
                  aria-selected={i === c.activo}
                  onMouseEnter={() => c.setActivo(i)}
                  onClick={() => c.elegir(m.id)}
                  className={`flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left transition ${
                    i === c.activo ? 'bg-surface-alt' : ''
                  }`}
                >
                  <span
                    aria-hidden
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: colorDeSector(tokens, m.sector) }}
                  />
                  <span className="truncate text-sm text-ink">{m.nombre}</span>
                  <span className="ml-auto shrink-0 font-mono text-xs text-ink-faint">
                    {m.uc} U.C.
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

function textoDiscrepancia(d: Discrepancia): string {
  if (d.tipo === 'numero-de-parciales') {
    const base = `El Art. 32${d.literal} exige ${d.esperados} evaluaciones parciales y tu plan declara ${d.declarados}.`
    return d.admiteExcepcion
      ? `${base} Se admiten 3 con autorización de la Unidad de Evaluación.`
      : base
  }
  return `Parcial ${d.indice + 1}: el Art. 32${d.literal} limita cada evaluación al rango ${d.minimo} %–${d.maximo} %, y tiene ${fmt(d.peso, 2).replace(',00', '')} %.`
}

function FilaParcial({
  parcial,
  indice,
  fueraDeNorma,
  onCambiar,
  onEliminar,
}: {
  parcial: Parcial
  indice: number
  fueraDeNorma: boolean
  onCambiar: (p: Parcial) => void
  onEliminar: () => void
}) {
  const enPuntos = parcial.puntos !== undefined
  return (
    <tr className="border-t border-hairline">
      <td className="py-1.5 pr-2 font-mono text-xs text-ink-faint tabular-nums">
        {indice + 1}
      </td>
      <td className="py-1.5 pr-2">
        <div className="flex items-center gap-1">
          <input
            type="number"
            min={0}
            max={100}
            step={0.01}
            value={parcial.peso}
            onChange={(e) => onCambiar({ ...parcial, peso: Number(e.target.value) })}
            className={`w-16 rounded-sm border bg-void px-2 py-1 font-mono text-sm text-ink tabular-nums outline-none focus:border-ink-muted ${
              fueraDeNorma ? 'border-amber-600/60' : 'border-hairline'
            }`}
          />
          <span className="font-mono text-xs text-ink-muted">%</span>
        </div>
      </td>
      <td className="py-1.5 pr-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            title="Cambiar entre puntos (0–100) y escala (1,0–9,0)"
            onClick={() =>
              onCambiar(
                enPuntos
                  ? { peso: parcial.peso, nota: parcial.nota, np: parcial.np }
                  : {
                      ...parcial,
                      puntos:
                        parcial.nota === null ? null : porcentajeMinimoDeNota(parcial.nota),
                      nota: parcial.nota,
                    },
              )
            }
            className="rounded-sm border border-hairline bg-surface-alt px-1.5 py-1 font-mono text-[10px] text-ink-muted transition hover:text-ink"
          >
            {enPuntos ? '0–100' : '1–9'}
          </button>

          {parcial.np ? (
            <span className="w-24 px-2 py-1 font-mono text-sm text-ink-muted">NP</span>
          ) : enPuntos ? (
            <input
              type="number"
              min={0}
              max={100}
              step={1}
              placeholder="pts"
              value={parcial.puntos ?? ''}
              onChange={(e) => {
                const v = e.target.value
                if (v === '') {
                  onCambiar({ ...parcial, puntos: null, nota: null, np: false })
                  return
                }
                const puntos = Math.min(100, Math.max(0, Number(v)))
                onCambiar({ ...parcial, puntos, nota: notaDePorcentaje(puntos), np: false })
              }}
              className="w-24 rounded-sm border border-hairline bg-void px-2 py-1 font-mono text-sm text-ink tabular-nums outline-none focus:border-ink-muted"
            />
          ) : (
            <select
              value={parcial.nota === null ? '' : String(parcial.nota)}
              onChange={(e) => {
                const v = e.target.value
                if (v === '') onCambiar({ ...parcial, nota: null, np: false })
                else onCambiar({ ...parcial, nota: Number(v), np: false })
              }}
              className="w-24 rounded-sm border border-hairline bg-void px-2 py-1 font-mono text-sm text-ink tabular-nums outline-none focus:border-ink-muted"
            >
              <option value="" className="bg-void-soft">
                pendiente
              </option>
              {NOTAS.map((n) => (
                <option key={n} value={n} className="bg-void-soft">
                  {fmt(n, 1)}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            title="No presentó (Art. 31)"
            onClick={() =>
              onCambiar(
                parcial.np
                  ? { ...parcial, np: false }
                  : { peso: parcial.peso, nota: null, np: true },
              )
            }
            className={`rounded-sm px-1.5 py-1 font-mono text-[10px] transition ${
              parcial.np
                ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300'
                : 'bg-surface-alt text-ink-muted hover:text-ink'
            }`}
          >
            NP
          </button>
        </div>
      </td>
      <td className="py-1.5 pr-2 text-right font-mono text-sm tabular-nums">
        {parcial.np ? (
          <span className="text-ink-muted">0,00</span>
        ) : parcial.nota === null ? (
          <span className="text-ink-faint">—</span>
        ) : (
          <span className="text-ink">
            {fmt(Math.round(((parcial.nota * parcial.peso) / 100) * 100) / 100)}
          </span>
        )}
      </td>
      <td className="py-1.5 text-right">
        <button
          type="button"
          aria-label="Eliminar parcial"
          onClick={onEliminar}
          className="rounded-sm px-1 text-ink-faint transition hover:text-rose-600 dark:hover:text-rose-300"
        >
          ✕
        </button>
      </td>
    </tr>
  )
}

function Objetivo({ n }: { n: Necesario }) {
  const clase =
    n.desenlace === 'asegurado'
      ? 'text-emerald-700 dark:text-emerald-300'
      : n.desenlace === 'inalcanzable'
        ? 'text-ink-faint'
        : 'text-ink'
  return (
    <tr className="border-t border-hairline">
      <td className="py-1 pr-3 font-mono font-semibold text-ink tabular-nums">{n.objetivo}</td>
      <td className={`py-1 text-right font-mono tabular-nums ${clase}`}>
        {n.desenlace === 'asegurado'
          ? 'asegurado'
          : n.desenlace === 'inalcanzable'
            ? 'inalcanzable'
            : fmt(n.nota!, 1)}
      </td>
    </tr>
  )
}

export function Calculadora({
  grafo,
  planes,
  onCambiarPlan,
  materiaId,
  onElegirMateria,
  intentosDe,
  registradas,
  onRegistrar,
}: Props) {
  const [planRapido, setPlanRapido] = useState<PlanEvaluacion>(PLAN_RAPIDO_INICIAL)
  const [verMetas, setVerMetas] = useState(false)

  const materia: Materia | null = materiaId ? (grafo.materias.get(materiaId) ?? null) : null
  const regla = materia ? reglaArticulo32(materia.uc) : null
  const plan = materiaId ? planes[materiaId] : planRapido

  const actualizarPlan = (siguiente: PlanEvaluacion) => {
    if (materiaId) onCambiarPlan(siguiente)
    else setPlanRapido(siguiente)
  }

  const resultado = useMemo(() => (plan ? evaluar(plan) : null), [plan])
  const ponderaciones = useMemo(() => (plan ? sumaDePonderaciones(plan) : null), [plan])
  const discrepancias = useMemo(
    () => (plan && materia ? validarArticulo32(plan, materia.uc) : []),
    [plan, materia],
  )
  const pesosFueraDeNorma = useMemo(
    () =>
      new Set(
        discrepancias
          .filter((d) => d.tipo === 'peso-fuera-de-norma')
          .map((d) => (d.tipo === 'peso-fuera-de-norma' ? d.indice : -1)),
      ),
    [discrepancias],
  )

  const cambiarParcial = (indice: number, p: Parcial) => {
    if (!plan) return
    actualizarPlan({
      ...plan,
      parciales: plan.parciales.map((q, i) => (i === indice ? p : q)),
    })
  }

  const yaTieneHistorial = materiaId ? intentosDe(materiaId).length > 0 : false
  const yaRegistrada =
    materiaId !== null &&
    resultado?.definitiva !== null &&
    registradas[materiaId] === resultado?.definitiva

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-6">
        <header className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="text-base font-semibold tracking-tight text-ink">
              Calculadora de nota final
            </h1>
            <p className="text-xs text-ink-muted">
              Normas UNET (C-3, Art. 39–42) · referencial
            </p>
          </div>
        </header>

        <div className="grid items-start gap-4 lg:grid-cols-[1.35fr_1fr]">
          {/* Columna izquierda: materia opcional + tabla de parciales */}
          <div className="flex flex-col gap-3">
            {materia ? (
              <div className="flex items-center justify-between gap-2 rounded-md border border-hairline bg-void-soft px-3 py-2 shadow-xs">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{materia.nombre}</p>
                  <p className="text-[11px] text-ink-muted">
                    <span className="font-mono">{materia.uc} U.C.</span>
                    {regla &&
                      ` · Art. 32${regla.literal}: ${regla.parciales} parciales (${regla.pesoMinimo}–${regla.pesoMaximo} %)`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onElegirMateria(null)}
                  className="shrink-0 rounded-sm px-2 py-1 text-[11px] text-ink-muted transition hover:bg-surface-alt hover:text-ink"
                >
                  Quitar
                </button>
              </div>
            ) : (
              <Selector grafo={grafo} onElegir={onElegirMateria} />
            )}

            {materia && regla === null ? (
              <p className="rounded-md border border-hairline bg-void-soft px-4 py-3 text-sm text-ink-muted">
                Esta materia no tiene unidades de crédito ni evaluaciones parciales que
                ponderar.
              </p>
            ) : (
              plan && (
                <>
                  <section className="rounded-md border border-hairline bg-void-soft p-3.5 shadow-xs">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-[11px] font-medium text-ink-muted">
                          <th className="pb-1 text-left font-medium">#</th>
                          <th className="pb-1 text-left font-medium">Peso</th>
                          <th className="pb-1 text-left font-medium">Nota / Pts</th>
                          <th className="pb-1 text-right font-medium">Aporte</th>
                          <th />
                        </tr>
                      </thead>
                      <tbody>
                        {plan.parciales.map((p, i) => (
                          <FilaParcial
                            key={i}
                            parcial={p}
                            indice={i}
                            fueraDeNorma={pesosFueraDeNorma.has(i)}
                            onCambiar={(q) => cambiarParcial(i, q)}
                            onEliminar={() =>
                              actualizarPlan({
                                ...plan,
                                parciales: plan.parciales.filter((_, j) => j !== i),
                              })
                            }
                          />
                        ))}
                      </tbody>
                    </table>

                    <div className="mt-3 flex items-center justify-between border-t border-hairline pt-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          actualizarPlan({
                            ...plan,
                            parciales: [...plan.parciales, { peso: 0, nota: null }],
                          })
                        }
                        className="rounded-sm border border-dashed border-hairline px-2.5 py-1 text-[11px] text-ink-muted transition hover:border-ink-muted hover:text-ink"
                      >
                        + Parcial
                      </button>
                      {ponderaciones && (
                        <p
                          className={`font-mono text-xs tabular-nums ${
                            ponderaciones.completo
                              ? 'text-ink-muted'
                              : 'text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          Total: {fmt(ponderaciones.suma).replace(',00', '')} %
                          {!ponderaciones.completo &&
                            (ponderaciones.falta > 0
                              ? ` (faltan ${fmt(ponderaciones.falta).replace(',00', '')})`
                              : ` (sobran ${fmt(ponderaciones.sobra).replace(',00', '')})`)}
                        </p>
                      )}
                    </div>
                  </section>

                  {discrepancias.length > 0 && (
                    <ul className="flex flex-col gap-1 rounded-md border border-amber-600/30 bg-amber-500/10 p-3">
                      {discrepancias.map((d, i) => (
                        <li
                          key={i}
                          className="text-[12px] leading-relaxed text-amber-800 dark:text-amber-200"
                        >
                          {textoDiscrepancia(d)}
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )
            )}
          </div>

          {/* Columna derecha: resultado práctico + registro + conversor */}
          <div className="flex flex-col gap-3">
            {resultado && (materia === null || regla !== null) && (
              <section className="flex flex-col gap-3 rounded-md border border-hairline bg-void-soft p-4 shadow-xs">
                {!resultado.planCompleto ? (
                  <p className="text-sm text-ink-muted">
                    Ajusta las ponderaciones para que sumen <strong className="font-mono text-ink">100 %</strong> y ver tu nota.
                  </p>
                ) : (
                  <>
                    <div className="flex items-baseline gap-3">
                      <div>
                        <p className="text-[11px] text-ink-muted">Acumulado</p>
                        <p className="font-mono text-xl font-semibold text-ink tabular-nums">
                          {fmt(resultado.acumulado)}
                        </p>
                      </div>
                      <div className="ml-auto text-right">
                        <p className="text-[11px] text-ink-muted">
                          {resultado.definitiva !== null ? 'Definitiva' : 'Rango posible'}
                        </p>
                        <p
                          className={`font-mono text-2xl font-semibold tabular-nums ${
                            resultado.definitiva !== null
                              ? resultado.definitiva >= 5
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-rose-700 dark:text-rose-400'
                              : 'text-ink'
                          }`}
                        >
                          {resultado.definitiva !== null
                            ? resultado.definitiva
                            : `${resultado.rango.minima}–${resultado.rango.maxima}`}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`rounded-sm px-3 py-2 text-sm ${
                        resultado.aprobar.desenlace === 'asegurado'
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                          : resultado.aprobar.desenlace === 'inalcanzable'
                            ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300'
                            : 'bg-surface-alt/60 text-ink'
                      }`}
                    >
                      {resultado.aprobar.desenlace === 'asegurado' ? (
                        <>Aprobada, pase lo que pase en lo que falta.</>
                      ) : resultado.aprobar.desenlace === 'inalcanzable' ? (
                        <>
                          Ya no alcanza el 4,50 (máximo posible:{' '}
                          <strong className="font-mono">{resultado.rango.maxima}</strong>).
                        </>
                      ) : (
                        <>
                          Necesitas{' '}
                          <strong className="font-mono font-semibold text-ink">
                            {fmt(resultado.aprobar.nota!, 1)}
                          </strong>{' '}
                          en lo pendiente ({fmt(resultado.pesoPendiente).replace(',00', '')} %) para aprobar.
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setVerMetas((v) => !v)}
                      aria-expanded={verMetas}
                      className="self-start text-[11px] font-medium text-ink-muted transition hover:text-ink"
                    >
                      {verMetas ? '▾ Ocultar metas 5–9' : '▸ Ver metas para sacar 5, 6, 7, 8 o 9'}
                    </button>

                    {verMetas && (
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-[11px] text-ink-muted">
                            <th className="pb-1 text-left font-medium">Para sacar</th>
                            <th className="pb-1 text-right font-medium">Necesitas</th>
                          </tr>
                        </thead>
                        <tbody>
                          {resultado.objetivos.map((n) => (
                            <Objetivo key={n.objetivo} n={n} />
                          ))}
                        </tbody>
                      </table>
                    )}
                  </>
                )}
              </section>
            )}

            {resultado?.definitiva !== null && resultado !== null && materiaId && materia && (
              <div
                className={`flex items-center gap-3 rounded-md border p-3.5 shadow-xs ${
                  yaRegistrada
                    ? 'border-emerald-600/30 bg-emerald-500/10'
                    : 'border-hairline bg-void-soft'
                }`}
              >
                <div className="min-w-0 flex-1">
                  {yaRegistrada ? (
                    <p className="text-xs text-emerald-700 dark:text-emerald-300">
                      Registrada (<strong className="font-mono">{resultado.definitiva}</strong>) en{' '}
                      {materia.nombre}.
                    </p>
                  ) : (
                    <>
                      <p className="text-xs text-ink">
                        Guardar <strong className="font-mono">{resultado.definitiva}</strong> en tu
                        historial de {materia.nombre}.
                      </p>
                      {yaTieneHistorial && (
                        <p className="mt-0.5 text-[11px] text-amber-700 dark:text-amber-300">
                          Ya tiene intentos previos; se añadirá este nuevo intento.
                        </p>
                      )}
                    </>
                  )}
                </div>
                <button
                  type="button"
                  disabled={yaRegistrada}
                  onClick={() => onRegistrar(materiaId, resultado.definitiva!)}
                  className={`shrink-0 rounded-sm px-3 py-1.5 text-xs font-medium transition ${
                    yaRegistrada
                      ? 'cursor-not-allowed bg-surface-alt text-ink-faint'
                      : 'bg-accent text-white hover:opacity-90'
                  }`}
                >
                  {yaRegistrada ? 'Guardada' : 'Guardar'}
                </button>
              </div>
            )}

            <Conversor />
          </div>
        </div>
      </div>
    </div>
  )
}

export function planInicial(materia: Materia): PlanEvaluacion {
  return planSugerido(materia.id, materia.uc)
}
