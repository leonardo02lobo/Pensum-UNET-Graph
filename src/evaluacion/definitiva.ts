import { NOTA_MAXIMA, NOTA_MINIMA, notaDePorcentaje } from '../data/tablaConversion'
import {
  MAX_PARCIALES,
  MIN_PARCIALES,
  estaEvaluado,
  sumaDePonderaciones,
  type PlanEvaluacion,
} from './plan'

/**
 * Cálculo de equivalencia 1–9 a partir de parciales evaluados del 1 al 100.
 *
 * Puro: sin React, sin DOM.
 * Solo calcula cuando el plan tiene entre 1 y 4 parciales, todos tienen nota
 * y sus porcentajes suman exactamente 100 %.
 */

/** Calificación mínima aprobatoria en escala UNET (1–9). */
export const DEFINITIVA_APROBATORIA = 5

/**
 * Convierte una calificación de la escala 1,0–9,0 a definitiva entera 1–9
 * (Art. 41: cincuenta o más centésimas suben a la unidad inmediata superior).
 */
export function definitivaDeSuma(suma: number): number {
  const redondeada = Math.floor(Number((suma + 0.5).toPrecision(15)))
  return Math.min(NOTA_MAXIMA, Math.max(NOTA_MINIMA, redondeada))
}

/**
 * Promedio ponderado en escala 0–100 cuando el plan suma 100 % y todos
 * los parciales tienen nota válida.
 */
export function promedioPonderado(plan: PlanEvaluacion): number | null {
  if (plan.parciales.length < MIN_PARCIALES || plan.parciales.length > MAX_PARCIALES) {
    return null
  }
  if (!sumaDePonderaciones(plan).completo) return null
  if (!plan.parciales.every(estaEvaluado)) return null

  const total = plan.parciales.reduce((acc, p) => acc + ((p.puntos ?? 0) * p.peso) / 100, 0)
  return Math.round(Number((total * 100).toPrecision(15))) / 100
}

export interface Resultado {
  readonly planCompleto: boolean
  readonly cantidadValida: boolean
  readonly todosEvaluados: boolean
  /** Equivalencia en escala 1,0–9,0 según Tabla 1 (Art. 42), o `null` si falta algo. */
  readonly notaEscala: number | null
  /** Definitiva entera en escala 1–9 (Art. 41), o `null` si falta algo. */
  readonly definitiva: number | null
  readonly aprobada: boolean | null
}

/** Evalúa el plan completo y devuelve la equivalencia en escala 1–9. */
export function evaluar(plan: PlanEvaluacion): Resultado {
  const planCompleto = sumaDePonderaciones(plan).completo
  const cantidadValida =
    plan.parciales.length >= MIN_PARCIALES && plan.parciales.length <= MAX_PARCIALES
  const todosEvaluados = plan.parciales.length > 0 && plan.parciales.every(estaEvaluado)

  const promedio100 = promedioPonderado(plan)
  if (promedio100 === null) {
    return {
      planCompleto,
      cantidadValida,
      todosEvaluados,
      notaEscala: null,
      definitiva: null,
      aprobada: null,
    }
  }

  const notaEscala = notaDePorcentaje(promedio100)
  const definitiva = definitivaDeSuma(notaEscala)

  return {
    planCompleto,
    cantidadValida,
    todosEvaluados,
    notaEscala,
    definitiva,
    aprobada: definitiva >= DEFINITIVA_APROBATORIA,
  }
}
