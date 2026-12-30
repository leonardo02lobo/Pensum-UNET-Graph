import { describe, expect, it } from 'vitest'
import {
  esPuntosValidos,
  estaEvaluado,
  planSugerido,
  sumaDePonderaciones,
  type Parcial,
  type PlanEvaluacion,
} from './plan'
import { definitivaDeSuma, evaluar, promedioPonderado } from './definitiva'

const parcial = (peso: number, puntos: number | null = null): Parcial => ({ peso, puntos })
const plan = (...parciales: Parcial[]): PlanEvaluacion => ({ materiaId: 'x', parciales })

describe('validación de parciales y ponderaciones', () => {
  it('acepta notas entre 1 y 100', () => {
    expect(esPuntosValidos(1)).toBe(true)
    expect(esPuntosValidos(51)).toBe(true)
    expect(esPuntosValidos(100)).toBe(true)
    expect(estaEvaluado(parcial(50, 75))).toBe(true)
  })

  it('rechaza notas fuera de 1–100 o nulas', () => {
    expect(esPuntosValidos(null)).toBe(false)
    expect(esPuntosValidos(0)).toBe(false)
    expect(esPuntosValidos(-5)).toBe(false)
    expect(esPuntosValidos(101)).toBe(false)
    expect(estaEvaluado(parcial(50, null))).toBe(false)
  })

  it('detecta cuando los porcentajes suman 100, faltan o sobran', () => {
    expect(sumaDePonderaciones(plan(parcial(40), parcial(60))).completo).toBe(true)

    const falta = sumaDePonderaciones(plan(parcial(30), parcial(40)))
    expect(falta.completo).toBe(false)
    expect(falta.falta).toBe(30)
    expect(falta.sobra).toBe(0)

    const sobra = sumaDePonderaciones(plan(parcial(60), parcial(50)))
    expect(sobra.completo).toBe(false)
    expect(sobra.falta).toBe(0)
    expect(sobra.sobra).toBe(10)
  })

  it('planSugerido reparte 100 % entre 2, 3 o 4 parciales según U.C.', () => {
    expect(sumaDePonderaciones(planSugerido('m1', 1)).completo).toBe(true)
    expect(planSugerido('m1', 1).parciales).toHaveLength(2)

    expect(sumaDePonderaciones(planSugerido('m2', 3)).completo).toBe(true)
    expect(planSugerido('m2', 3).parciales).toHaveLength(3)

    expect(sumaDePonderaciones(planSugerido('m3', 4)).completo).toBe(true)
    expect(planSugerido('m3', 4).parciales).toHaveLength(4)

    expect(planSugerido('sc', 0).parciales).toHaveLength(0)
  })
})

describe('cálculo de equivalencia 1–9', () => {
  it('no calcula si las ponderaciones no suman 100 %', () => {
    const r = evaluar(plan(parcial(30, 80), parcial(50, 90)))
    expect(r.planCompleto).toBe(false)
    expect(r.definitiva).toBeNull()
    expect(r.notaEscala).toBeNull()
  })

  it('no calcula si falta la nota de algún parcial', () => {
    const r = evaluar(plan(parcial(50, 80), parcial(50, null)))
    expect(r.planCompleto).toBe(true)
    expect(r.todosEvaluados).toBe(false)
    expect(r.definitiva).toBeNull()
  })

  it('no calcula si hay más de 4 parciales o 0 parciales', () => {
    expect(evaluar(plan()).definitiva).toBeNull()
    const cinco = evaluar(
      plan(parcial(20, 80), parcial(20, 80), parcial(20, 80), parcial(20, 80), parcial(20, 80)),
    )
    expect(cinco.cantidadValida).toBe(false)
    expect(cinco.definitiva).toBeNull()
  })

  it('calcula equivalencia 1–9 con 1 parcial al 100 %', () => {
    const r = evaluar(plan(parcial(100, 51)))
    expect(r.notaEscala).toBe(5.0)
    expect(r.definitiva).toBe(5)
    expect(r.aprobada).toBe(true)
  })

  it('calcula equivalencia 1–9 con 3 parciales de porcentajes variables', () => {
    // 80*0.3 + 70*0.35 + 90*0.35 = 24 + 24.5 + 31.5 = 80 -> 7.6 -> definitiva 8
    const p = plan(parcial(30, 80), parcial(35, 70), parcial(35, 90))
    expect(promedioPonderado(p)).toBe(80)
    const r = evaluar(p)
    expect(r.notaEscala).toBe(7.6)
    expect(r.definitiva).toBe(8)
    expect(r.aprobada).toBe(true)
  })

  it('identifica correctamente una materia reprobada (< 5)', () => {
    // 30*0.5 + 40*0.5 = 35 -> 3.6 -> definitiva 4
    const r = evaluar(plan(parcial(50, 30), parcial(50, 40)))
    expect(r.notaEscala).toBe(3.6)
    expect(r.definitiva).toBe(4)
    expect(r.aprobada).toBe(false)
  })

  it('redondea en la frontera de ,50 hacia arriba (Art. 41)', () => {
    expect(definitivaDeSuma(4.5)).toBe(5)
    expect(definitivaDeSuma(4.49)).toBe(4)
  })
})
