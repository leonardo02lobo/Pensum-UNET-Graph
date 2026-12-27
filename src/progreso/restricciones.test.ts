import { describe, expect, it } from 'vitest'
import { pensum } from '../data/pensum'
import { construirGrafo } from '../model/graph'
import { estadosDeTodas } from './estados'
import { detalleIndice } from './indice'
import {
  esMateriaVisible,
  esServicioComunitario,
  etapaDeportiva,
  maxDeportivaVisible,
} from './restricciones'
import { HISTORIAL_VACIO, NOTA_APROBATORIA, NOTA_MINIMA } from './tipos'

const grafo = construirGrafo(pensum)

describe('etapas de Actividad Deportiva', () => {
  it('etapaDeportiva extrae el número 1..10 y retorna null para otras materias', () => {
    expect(etapaDeportiva('deportiva-1')).toBe(1)
    expect(etapaDeportiva('deportiva-10')).toBe(10)
    expect(etapaDeportiva('0411101T')).toBeNull()
  })

  it('sin deportivas registradas solo es visible deportiva-1', () => {
    const estados = estadosDeTodas(HISTORIAL_VACIO, grafo)
    expect(maxDeportivaVisible(estados)).toBe(1)
    expect(esMateriaVisible('deportiva-1', estados)).toBe(true)
    expect(esMateriaVisible('deportiva-2', estados)).toBe(false)
    expect(esMateriaVisible('deportiva-4', estados)).toBe(false)
  })

  it('con deportiva-3 aprobada solo es visible hasta deportiva-4', () => {
    const historial = {
      'deportiva-1': [{ tipo: 'regular' as const, nota: 7 }],
      'deportiva-2': [{ tipo: 'regular' as const, nota: 7 }],
      'deportiva-3': [{ tipo: 'regular' as const, nota: 7 }],
    }
    const estados = estadosDeTodas(historial, grafo)
    expect(maxDeportivaVisible(estados)).toBe(4)
    expect(esMateriaVisible('deportiva-3', estados)).toBe(true)
    expect(esMateriaVisible('deportiva-4', estados)).toBe(true)
    expect(esMateriaVisible('deportiva-5', estados)).toBe(false)
    expect(esMateriaVisible('deportiva-10', estados)).toBe(false)
  })
})

describe('Servicio Comunitario binario', () => {
  it('identifica los tres nodos de Servicio Comunitario', () => {
    expect(esServicioComunitario('seminario-servicio-comunitario')).toBe(true)
    expect(esServicioComunitario('proyecto-servicio-comunitario')).toBe(true)
    expect(esServicioComunitario('1000001')).toBe(true)
    expect(esServicioComunitario('0411101T')).toBe(false)
  })

  it('no afecta el índice académico aunque tenga intentos registrados', () => {
    const historial = {
      '1000001': [{ tipo: 'regular' as const, nota: NOTA_APROBATORIA }],
      'seminario-servicio-comunitario': [{ tipo: 'regular' as const, nota: NOTA_MINIMA }],
    }
    const det = detalleIndice(historial, grafo.materias)
    expect(det.indice).toBeNull()
    expect(det.materiasComputadas).toBe(0)
  })
})
