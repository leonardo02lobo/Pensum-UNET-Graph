import { useMemo, useState } from 'react'
import type { Materia } from '../data/types'
import type { PensumGraph } from '../model/graph'
import type { Intento } from '../progreso/tipos'
import {
  MAX_PARCIALES,
  MAX_PUNTOS,
  MIN_PARCIALES,
  MIN_PUNTOS,
  planSugerido,
  sumaDePonderaciones,
  type Parcial,
  type PlanEvaluacion,
} from '../evaluacion/plan'
import { evaluar } from '../evaluacion/definitiva'
import { colorDeSector, leerTokens } from '../view/tokens'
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

const PLAN_RAPIDO_INICIAL: PlanEvaluacion = {
  materiaId: '__rapido__',
  parciales: [
    { peso: 30, puntos: null },
    { peso: 35, puntos: null },
    { peso: 35, puntos: null },
  ],
}

function fmt(n: number, dec = 1): string {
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

function FilaParcial({
  parcial,
  indice,
  puedeEliminar,
  onCambiar,
  onEliminar,
}: {
  parcial: Parcial
  indice: number
  puedeEliminar: boolean
  onCambiar: (p: Parcial) => void
  onEliminar: () => void
}) {
  return (
    <div className="grid grid-cols-[auto_1fr_1fr_auto] items-center gap-2.5 rounded-2xl border border-hairline bg-void-soft px-4 py-3 shadow-card sm:gap-3">
      <span className="inline-flex size-7 items-center justify-center rounded-full bg-surface-alt font-mono text-xs font-semibold text-ink">
        P{indice + 1}
      </span>

      <label className="flex flex-col gap-1">
        <span className="text-[11px] font-medium text-ink-muted">Nota (1–100)</span>
        <input
          type="number"
          min={MIN_PUNTOS}
          max={MAX_PUNTOS}
          step={1}
          placeholder="1–100"
          aria-label={`Nota del parcial ${indice + 1}`}
          value={parcial.puntos ?? ''}
          onChange={(e) => {
            const v = e.target.value
            if (v === '') {
              onCambiar({ ...parcial, puntos: null })
              return
            }
            const num = Number(v)
            if (!Number.isFinite(num)) return
            const puntos = Math.min(MAX_PUNTOS, Math.max(MIN_PUNTOS, num))
            onCambiar({ ...parcial, puntos })
          }}
          className="w-full rounded-xl border border-hairline bg-void px-3 py-1.5 font-mono text-sm text-ink tabular-nums outline-none focus:border-accent"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-[11px] font-medium text-ink-muted">Porcentaje</span>
        <div className="flex items-center rounded-xl border border-hairline bg-void px-3 py-1.5 focus-within:border-accent">
          <input
            type="number"
            min={0}
            max={100}
            step={0.01}
            aria-label={`Porcentaje del parcial ${indice + 1}`}
            value={parcial.peso}
            onChange={(e) => {
              const num = Number(e.target.value)
              if (!Number.isFinite(num)) return
              onCambiar({ ...parcial, peso: Math.min(100, Math.max(0, num)) })
            }}
            className="w-full bg-transparent font-mono text-sm text-ink tabular-nums outline-none"
          />
          <span className="ml-1 font-mono text-xs text-ink-muted">%</span>
        </div>
      </label>

      <button
        type="button"
        disabled={!puedeEliminar}
        aria-label={`Eliminar parcial ${indice + 1}`}
        onClick={onEliminar}
        className={`mt-4 rounded-full p-1.5 text-xs transition ${
          puedeEliminar
            ? 'text-ink-faint hover:bg-surface-alt hover:text-rose-600 dark:hover:text-rose-300'
            : 'cursor-not-allowed text-ink-faint/30'
        }`}
      >
        ✕
      </button>
    </div>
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

  const materia: Materia | null = materiaId ? (grafo.materias.get(materiaId) ?? null) : null
  const plan = materiaId ? planes[materiaId] : planRapido

  const actualizarPlan = (siguiente: PlanEvaluacion) => {
    if (materiaId) onCambiarPlan(siguiente)
    else setPlanRapido(siguiente)
  }

  const resultado = useMemo(() => (plan ? evaluar(plan) : null), [plan])
  const ponderaciones = useMemo(() => (plan ? sumaDePonderaciones(plan) : null), [plan])

  const cambiarParcial = (indice: number, p: Parcial) => {
    if (!plan) return
    actualizarPlan({
      ...plan,
      parciales: plan.parciales.map((q, i) => (i === indice ? p : q)),
    })
  }

  const sinEvaluacion = materia !== null && materia.uc <= 0
  const yaTieneHistorial = materiaId ? intentosDe(materiaId).length > 0 : false
  const yaRegistrada =
    materiaId !== null &&
    resultado?.definitiva !== null &&
    registradas[materiaId] === resultado?.definitiva

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto flex max-w-2xl flex-col gap-5 px-4 pt-6 pb-24 md:pb-8">
        {/* Cabecera + selector opcional de materia */}
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-ink">Calculadora</h1>
            <p className="text-xs text-ink-muted">
              1 a 4 parciales (1–100) · equivalencia UNET 1–9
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
                <p className="truncate font-mono text-[10px] text-ink-muted">
                  {materia.uc} U.C.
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

        {sinEvaluacion ? (
          <p className="rounded-2xl border border-hairline bg-void-soft px-4 py-4 text-sm text-ink-muted shadow-card">
            Esta materia no tiene unidades de crédito ni evaluaciones parciales que ponderar.
          </p>
        ) : (
          plan &&
          resultado &&
          ponderaciones && (
            <>
              {/* Lista de 1 a 4 parciales */}
              <section aria-label="Parciales" className="flex flex-col gap-3">
                {plan.parciales.map((p, i) => (
                  <FilaParcial
                    key={i}
                    parcial={p}
                    indice={i}
                    puedeEliminar={plan.parciales.length > MIN_PARCIALES}
                    onCambiar={(q) => cambiarParcial(i, q)}
                    onEliminar={() =>
                      actualizarPlan({
                        ...plan,
                        parciales: plan.parciales.filter((_, j) => j !== i),
                      })
                    }
                  />
                ))}

                {/* Barra de acciones: agregar parcial + suma de porcentajes */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-hairline bg-void-soft px-4 py-3 shadow-card">
                  {plan.parciales.length < MAX_PARCIALES ? (
                    <button
                      type="button"
                      onClick={() =>
                        actualizarPlan({
                          ...plan,
                          parciales: [...plan.parciales, { peso: 0, puntos: null }],
                        })
                      }
                      className="rounded-full border border-dashed border-hairline px-3.5 py-1.5 text-xs font-medium text-ink-muted transition hover:border-accent hover:text-ink"
                    >
                      + Agregar parcial
                    </button>
                  ) : (
                    <span className="text-xs text-ink-faint">Máximo 4 parciales</span>
                  )}

                  <span
                    className={`rounded-full px-3 py-1 font-mono text-xs font-medium tabular-nums ${
                      ponderaciones.completo
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-500/15 text-amber-800 dark:text-amber-200'
                    }`}
                  >
                    Total: {String(ponderaciones.suma).replace('.', ',')} %
                    {!ponderaciones.completo &&
                      (ponderaciones.falta > 0
                        ? ` (faltan ${String(ponderaciones.falta).replace('.', ',')} %)`
                        : ` (sobran ${String(ponderaciones.sobra).replace('.', ',')} %)`)}
                  </span>
                </div>
              </section>

              {/* Resultado calculado debajo */}
              <section
                aria-label="Resultado"
                className="flex flex-col gap-3 rounded-2xl border border-hairline bg-void-soft p-5 shadow-card"
              >
                {!resultado.planCompleto ? (
                  <p className="text-sm text-ink-muted">
                    Ajusta los porcentajes para que sumen <strong>100 %</strong> y calcular la nota.
                  </p>
                ) : !resultado.todosEvaluados ||
                  resultado.definitiva === null ||
                  resultado.notaEscala === null ? (
                  <p className="text-sm text-ink-muted">
                    Ingresa la nota (1–100) en todos los parciales para ver la equivalencia.
                  </p>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-baseline gap-3">
                      <div>
                        <span className="block text-xs font-medium text-ink-muted">
                          Equivalencia UNET (1–9)
                        </span>
                        <p
                          className={`mt-0.5 font-mono text-4xl font-semibold tabular-nums ${
                            resultado.aprobada
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-700 dark:text-rose-400'
                          }`}
                        >
                          {resultado.definitiva}
                        </p>
                      </div>

                      <div className="flex flex-col gap-1">
                        <span
                          className={`inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            resultado.aprobada
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {resultado.aprobada ? 'Aprobada' : 'Reprobada'}
                        </span>
                        <span className="font-mono text-xs text-ink-muted tabular-nums">
                          Tabla: {fmt(resultado.notaEscala)}
                        </span>
                      </div>
                    </div>

                    {materiaId && materia && (
                      <div className="flex flex-col items-end gap-1.5">
                        <button
                          type="button"
                          disabled={yaRegistrada}
                          onClick={() => onRegistrar(materiaId, resultado.definitiva!)}
                          className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                            yaRegistrada
                              ? 'cursor-not-allowed bg-surface-alt text-ink-faint'
                              : 'bg-accent text-white shadow-xs hover:opacity-90'
                          }`}
                        >
                          {yaRegistrada ? 'Definitiva guardada' : 'Registrar definitiva'}
                        </button>
                        {!yaRegistrada && yaTieneHistorial && (
                          <p className="text-[11px] text-amber-700 dark:text-amber-300">
                            Se añadirá un nuevo intento a {materia.nombre}.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </section>
            </>
          )
        )}
      </div>
    </div>
  )
}

export function planInicial(materia: Materia): PlanEvaluacion {
  return planSugerido(materia.id, materia.uc)
}
