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
    <div className="relative w-full sm:w-80">
      <input
        {...propsDelCampo(c)}
        placeholder="Asociar materia del pensum…"
        aria-label="Asociar materia del pensum"
        className="w-full rounded-full border border-hairline bg-void-soft px-4 py-2 text-sm text-ink shadow-card placeholder:text-ink-faint focus:border-accent"
      />

      <p className="sr-only" role="status" aria-live="polite">
        {c.anuncio}
      </p>

      {c.abierta && (
        <div className="absolute right-0 z-20 mt-1.5 w-full overflow-hidden rounded-2xl border border-hairline bg-void-soft shadow-card-hover">
          {c.resultados.length === 0 ? (
            <p className="px-4 py-2.5 text-sm text-ink-muted">Sin coincidencias.</p>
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
                  className={`flex w-full cursor-pointer items-center gap-2 px-4 py-2 text-left transition ${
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

function TarjetaParcial({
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
  const aporte =
    parcial.np
      ? '0,00'
      : parcial.nota === null
        ? '—'
        : fmt(Math.round(((parcial.nota * parcial.peso) / 100) * 100) / 100)

  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-hairline bg-void-soft p-4 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex size-6 items-center justify-center rounded-full bg-surface-alt font-mono text-xs font-semibold text-ink">
            {indice + 1}
          </span>
          <span className="text-xs font-medium text-ink-muted">Parcial {indice + 1}</span>
          <div
            className={`flex items-center gap-1 rounded-full border px-2.5 py-0.5 ${
              fueraDeNorma
                ? 'border-amber-600/60 bg-amber-500/10'
                : 'border-hairline bg-surface-alt/60'
            }`}
          >
            <input
              type="number"
              min={0}
              max={100}
              step={0.01}
              aria-label={`Peso del parcial ${indice + 1}`}
              value={parcial.peso}
              onChange={(e) => onCambiar({ ...parcial, peso: Number(e.target.value) })}
              className="w-12 bg-transparent text-right font-mono text-xs font-semibold text-ink tabular-nums outline-none"
            />
            <span className="font-mono text-[11px] text-ink-muted">%</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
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
            className="rounded-full border border-hairline bg-surface-alt px-2.5 py-1 font-mono text-[11px] font-medium text-ink-muted transition hover:text-ink"
          >
            {enPuntos ? '0–100' : '1–9'}
          </button>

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
            className={`rounded-full px-2.5 py-1 font-mono text-[11px] font-medium transition ${
              parcial.np
                ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300'
                : 'bg-surface-alt text-ink-muted hover:text-ink'
            }`}
          >
            NP
          </button>

          <button
            type="button"
            aria-label="Eliminar parcial"
            onClick={onEliminar}
            className="ml-1 rounded-full p-1 text-xs text-ink-faint transition hover:bg-surface-alt hover:text-rose-600 dark:hover:text-rose-300"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Entrada numérica + deslizador */}
      <div className="flex items-center gap-3">
        {parcial.np ? (
          <div className="flex flex-1 items-center rounded-xl bg-surface-alt/60 px-3 py-2 font-mono text-sm text-ink-muted">
            NP · No presentó (0 pts)
          </div>
        ) : enPuntos ? (
          <>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              aria-label={`Deslizador de puntos del parcial ${indice + 1}`}
              value={parcial.puntos ?? 0}
              onChange={(e) => {
                const puntos = Number(e.target.value)
                onCambiar({ ...parcial, puntos, nota: notaDePorcentaje(puntos), np: false })
              }}
              className="h-1.5 flex-1 cursor-pointer accent-accent"
            />
            <input
              type="number"
              min={0}
              max={100}
              step={1}
              placeholder="pts"
              aria-label={`Puntos del parcial ${indice + 1}`}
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
              className="w-20 rounded-xl border border-hairline bg-void px-2.5 py-1.5 text-right font-mono text-sm text-ink tabular-nums outline-none focus:border-accent"
            />
          </>
        ) : (
          <>
            <input
              type="range"
              min={1}
              max={9}
              step={0.5}
              aria-label={`Deslizador de nota del parcial ${indice + 1}`}
              value={parcial.nota ?? 1}
              onChange={(e) => {
                const nota = Number(e.target.value)
                onCambiar({ ...parcial, nota, np: false })
              }}
              className="h-1.5 flex-1 cursor-pointer accent-accent"
            />
            <select
              aria-label={`Nota del parcial ${indice + 1}`}
              value={parcial.nota === null ? '' : String(parcial.nota)}
              onChange={(e) => {
                const v = e.target.value
                if (v === '') onCambiar({ ...parcial, nota: null, np: false })
                else onCambiar({ ...parcial, nota: Number(v), np: false })
              }}
              className="w-24 rounded-xl border border-hairline bg-void px-2.5 py-1.5 font-mono text-sm text-ink tabular-nums outline-none focus:border-accent"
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
          </>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-hairline pt-2 text-xs">
        <span className="text-ink-muted">Aporte al acumulado</span>
        <span className="font-mono font-semibold text-ink tabular-nums">
          {aporte === '—' ? '—' : `${aporte} pts aportados`}
        </span>
      </div>
    </article>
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
      <td className="py-1.5 pr-3 font-mono font-semibold text-ink tabular-nums">{n.objetivo}</td>
      <td className={`py-1.5 text-right font-mono tabular-nums ${clase}`}>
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
  const tokens = leerTokens()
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

  const mostrarResultados = resultado !== null && (materia === null || regla !== null)
  const progresoPct =
    resultado && resultado.planCompleto
      ? Math.min(100, Math.max(0, (resultado.acumulado / 9) * 100))
      : 0

  const estadoKpi = (() => {
    if (!resultado || !resultado.planCompleto) {
      return {
        etiqueta: 'Plan incompleto',
        clase: 'bg-surface-alt text-ink-muted',
        detalle: 'Ajusta las ponderaciones para sumar 100 %.',
      }
    }
    if (resultado.definitiva !== null) {
      return resultado.definitiva >= 5
        ? {
            etiqueta: 'Aprobada',
            clase: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
            detalle: `Definitiva ${resultado.definitiva} (mínimo 5).`,
          }
        : {
            etiqueta: 'Reprobada',
            clase: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
            detalle: `Definitiva ${resultado.definitiva} (< 4,50).`,
          }
    }
    if (resultado.aprobar.desenlace === 'asegurado') {
      return {
        etiqueta: 'Aprobando',
        clase: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
        detalle: 'Aprobada pase lo que pase en lo pendiente.',
      }
    }
    if (resultado.aprobar.desenlace === 'inalcanzable') {
      return {
        etiqueta: 'Sin alcance',
        clase: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
        detalle: `Máximo posible: ${resultado.rango.maxima}.`,
      }
    }
    const req = resultado.aprobar.nota ?? 0
    return req > 7
      ? {
          etiqueta: 'En riesgo',
          clase: 'bg-amber-500/15 text-amber-800 dark:text-amber-200',
          detalle: `Necesitas ${fmt(req, 1)} en el ${fmt(resultado.pesoPendiente).replace(',00', '')} % pendiente.`,
        }
      : {
          etiqueta: 'Aprobando',
          clase: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
          detalle: `Necesitas ${fmt(req, 1)} en el ${fmt(resultado.pesoPendiente).replace(',00', '')} % pendiente.`,
        }
  })()

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto flex max-w-5xl flex-col gap-5 px-4 pt-6 pb-24 md:pb-8">
        {/* Cabecera + selector tipo píldora */}
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-ink">
              Calculadora Académica
            </h1>
            <p className="text-xs text-ink-muted">
              Normas UNET (C-3, Art. 39–42) · referencial
            </p>
          </div>

          {materia ? (
            <div className="flex max-w-full items-center gap-2.5 rounded-full border border-hairline bg-void-soft py-1.5 pr-2 pl-3.5 shadow-card">
              <span
                aria-hidden
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: colorDeSector(tokens, materia.sector) }}
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-ink">{materia.nombre}</p>
                <p className="truncate text-[10px] text-ink-muted">
                  <span className="font-mono">{materia.uc} U.C.</span>
                  {regla &&
                    ` · Art. 32${regla.literal} (${regla.parciales} parc.)`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onElegirMateria(null)}
                className="shrink-0 rounded-full bg-surface-alt px-2.5 py-1 text-[11px] font-medium text-ink-muted transition hover:text-ink"
              >
                Quitar
              </button>
            </div>
          ) : (
            <Selector grafo={grafo} onElegir={onElegirMateria} />
          )}
        </header>

        {/* Fila de 3 tarjetas KPI */}
        {mostrarResultados && (
          <section
            aria-label="Resumen de calificaciones"
            className="grid grid-cols-1 gap-3 sm:grid-cols-3"
          >
            {/* 1. Nota acumulada / proyectada */}
            <div className="flex flex-col justify-between gap-2.5 rounded-2xl border border-hairline bg-void-soft p-4 shadow-card">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-ink-muted">
                  Nota acumulada
                </span>
                <span className="font-mono text-[11px] text-ink-faint tabular-nums">
                  / 9,00
                </span>
              </div>
              <p className="font-mono text-2xl font-semibold text-ink tabular-nums">
                {resultado.planCompleto ? fmt(resultado.acumulado) : '—'}
              </p>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-alt">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-200"
                  style={{ width: `${progresoPct}%` }}
                />
              </div>
            </div>

            {/* 2. Definitiva / Rango posible */}
            <div className="flex flex-col justify-between gap-2 rounded-2xl border border-hairline bg-void-soft p-4 shadow-card">
              <span className="text-xs font-medium text-ink-muted">
                {resultado.planCompleto && resultado.definitiva !== null
                  ? 'Definitiva'
                  : 'Rango posible'}
              </span>
              <p
                className={`font-mono text-2xl font-semibold tabular-nums ${
                  !resultado.planCompleto
                    ? 'text-ink-faint'
                    : resultado.definitiva !== null
                      ? resultado.definitiva >= 5
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                      : 'text-ink'
                }`}
              >
                {!resultado.planCompleto
                  ? '—'
                  : resultado.definitiva !== null
                    ? resultado.definitiva
                    : `${resultado.rango.minima}–${resultado.rango.maxima}`}
              </p>
              <p className="text-[11px] text-ink-muted">
                {!resultado.planCompleto
                  ? 'Requiere 100 % de ponderación'
                  : resultado.definitiva !== null
                    ? 'Escala oficial UNET (1–9)'
                    : `Pendiente: ${fmt(resultado.pesoPendiente).replace(',00', '')} %`}
              </p>
            </div>

            {/* 3. Estado según Art. 41–42 */}
            <div className="flex flex-col justify-between gap-2 rounded-2xl border border-hairline bg-void-soft p-4 shadow-card">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-ink-muted">
                  Estado (Art. 41–42)
                </span>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${estadoKpi.clase}`}
                >
                  {estadoKpi.etiqueta}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-ink">{estadoKpi.detalle}</p>
            </div>
          </section>
        )}

        <div className="grid items-start gap-4 lg:grid-cols-[1.35fr_1fr]">
          {/* Columna izquierda: tarjetas de parciales */}
          <div className="flex flex-col gap-3">
            {materia && regla === null ? (
              <p className="rounded-2xl border border-hairline bg-void-soft px-4 py-4 text-sm text-ink-muted shadow-card">
                Esta materia no tiene unidades de crédito ni evaluaciones parciales que
                ponderar.
              </p>
            ) : (
              plan && (
                <>
                  <div className="flex flex-col gap-3">
                    {plan.parciales.map((p, i) => (
                      <TarjetaParcial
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
                  </div>

                  {/* Barra de acciones de parciales */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-hairline bg-void-soft px-4 py-3 shadow-card">
                    <button
                      type="button"
                      onClick={() =>
                        actualizarPlan({
                          ...plan,
                          parciales: [...plan.parciales, { peso: 0, nota: null }],
                        })
                      }
                      className="rounded-full border border-dashed border-hairline px-3.5 py-1.5 text-xs font-medium text-ink-muted transition hover:border-accent hover:text-ink"
                    >
                      + Agregar parcial
                    </button>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {ponderaciones && (
                        <span
                          className={`rounded-full px-3 py-1 font-mono text-xs font-medium tabular-nums ${
                            ponderaciones.completo
                              ? 'bg-surface-alt text-ink-muted'
                              : 'bg-amber-500/15 text-amber-800 dark:text-amber-200'
                          }`}
                        >
                          Total: {fmt(ponderaciones.suma).replace(',00', '')} %
                          {!ponderaciones.completo &&
                            (ponderaciones.falta > 0
                              ? ` (faltan ${fmt(ponderaciones.falta).replace(',00', '')})`
                              : ` (sobran ${fmt(ponderaciones.sobra).replace(',00', '')})`)}
                        </span>
                      )}

                      {resultado?.definitiva !== null &&
                        resultado !== null &&
                        materiaId &&
                        materia && (
                          <button
                            type="button"
                            disabled={yaRegistrada}
                            onClick={() => onRegistrar(materiaId, resultado.definitiva!)}
                            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                              yaRegistrada
                                ? 'cursor-not-allowed bg-surface-alt text-ink-faint'
                                : 'bg-accent text-white shadow-xs hover:opacity-90'
                            }`}
                          >
                            {yaRegistrada ? 'Definitiva guardada' : 'Registrar definitiva'}
                          </button>
                        )}
                    </div>
                  </div>

                  {resultado?.definitiva !== null &&
                    resultado !== null &&
                    materiaId &&
                    materia &&
                    !yaRegistrada &&
                    yaTieneHistorial && (
                      <p className="px-1 text-[11px] text-amber-700 dark:text-amber-300">
                        {materia.nombre} ya tiene intentos previos; al registrar se añadirá este nuevo intento.
                      </p>
                    )}

                  {discrepancias.length > 0 && (
                    <ul className="flex flex-col gap-1.5 rounded-2xl border border-amber-600/30 bg-amber-500/10 p-4">
                      {discrepancias.map((d, i) => (
                        <li
                          key={i}
                          className="text-xs leading-relaxed text-amber-800 dark:text-amber-200"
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

          {/* Columna derecha: metas 5–9 + conversor */}
          <div className="flex flex-col gap-4">
            {mostrarResultados && resultado.planCompleto && (
              <section className="flex flex-col gap-3 rounded-2xl border border-hairline bg-void-soft p-4 shadow-card">
                <button
                  type="button"
                  onClick={() => setVerMetas((v) => !v)}
                  aria-expanded={verMetas}
                  className="flex w-full items-center justify-between text-left text-xs font-semibold text-ink transition hover:text-accent"
                >
                  <span>Metas para sacar 5, 6, 7, 8 o 9</span>
                  <span className="font-mono text-ink-muted">{verMetas ? '▾' : '▸'}</span>
                </button>

                {verMetas && (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-[11px] text-ink-muted">
                        <th className="pb-1.5 text-left font-medium">Para sacar</th>
                        <th className="pb-1.5 text-right font-medium">Necesitas</th>
                      </tr>
                    </thead>
                    <tbody>
                      {resultado.objetivos.map((n) => (
                        <Objetivo key={n.objetivo} n={n} />
                      ))}
                    </tbody>
                  </table>
                )}
              </section>
            )}

            <div className="[&>section]:rounded-2xl [&>section]:shadow-card">
              <Conversor />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function planInicial(materia: Materia): PlanEvaluacion {
  return planSugerido(materia.id, materia.uc)
}
