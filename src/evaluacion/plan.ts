/**
 * Plan de evaluación simplificado para la calculadora UNET.
 *
 * Puro: sin React, sin DOM.
 * Cada materia se evalúa con 1 a 4 parciales, cada uno con nota de 1 a 100
 * y un porcentaje variable cuya suma debe ser exactamente 100 %.
 */

export const MIN_PARCIALES = 1
export const MAX_PARCIALES = 4
export const MIN_PUNTOS = 1
export const MAX_PUNTOS = 100

export interface Parcial {
  /** Ponderación en porcentaje del total de la materia (0–100). */
  readonly peso: number
  /** Calificación del parcial en escala de 1 a 100, o `null` si está pendiente. */
  readonly puntos: number | null
}

export interface PlanEvaluacion {
  readonly materiaId: string
  readonly parciales: readonly Parcial[]
}

/** Verifica si una calificación en puntos está en el rango válido [1, 100]. */
export function esPuntosValidos(puntos: number | null): puntos is number {
  return (
    puntos !== null &&
    Number.isFinite(puntos) &&
    puntos >= MIN_PUNTOS &&
    puntos <= MAX_PUNTOS
  )
}

/** Un parcial ya evaluado tiene una nota válida entre 1 y 100. */
export function estaEvaluado(p: Parcial): boolean {
  return esPuntosValidos(p.puntos)
}

export function estaPendiente(p: Parcial): boolean {
  return !estaEvaluado(p)
}

export interface EstadoPonderaciones {
  readonly suma: number
  readonly completo: boolean
  /** Puntos porcentuales que faltan para llegar a 100. */
  readonly falta: number
  /** Puntos porcentuales que sobran por encima de 100. */
  readonly sobra: number
}

export function sumaDePonderaciones(plan: PlanEvaluacion): EstadoPonderaciones {
  const suma = Math.round(plan.parciales.reduce((a, p) => a + p.peso, 0) * 100) / 100
  return {
    suma,
    completo: suma === 100,
    falta: Math.max(0, Math.round((100 - suma) * 100) / 100),
    sobra: Math.max(0, Math.round((suma - 100) * 100) / 100),
  }
}

/**
 * Plan sugerido según las unidades de crédito de la materia (2 a 4 parciales)
 * con ponderaciones repartidas por igual sumando exactamente 100 %.
 */
export function planSugerido(materiaId: string, uc: number): PlanEvaluacion {
  if (uc <= 0) return { materiaId, parciales: [] }

  const cantidad = uc === 1 ? 2 : uc <= 3 ? 3 : 4
  const base = Math.floor((100 / cantidad) * 100) / 100
  const parciales: Parcial[] = Array.from({ length: cantidad }, (_, i) => ({
    peso: i === cantidad - 1 ? Math.round((100 - base * (cantidad - 1)) * 100) / 100 : base,
    puntos: null,
  }))

  return { materiaId, parciales }
}
