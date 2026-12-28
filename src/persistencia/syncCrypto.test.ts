import { describe, expect, it } from 'vitest'
import type { Historial } from '../progreso/tipos'
import {
  cifrarHistorial,
  derivarSyncId,
  descifrarHistorial,
  esLlaveSyncValida,
  extraerLlaveDeTexto,
  fusionarHistoriales,
  generarLlaveSync,
} from './syncCrypto'

describe('syncCrypto', () => {
  it('genera llaves válidas de 256 bits en base64url', () => {
    const k1 = generarLlaveSync()
    const k2 = generarLlaveSync()
    expect(k1).not.toBe(k2)
    expect(esLlaveSyncValida(k1)).toBe(true)
    expect(esLlaveSyncValida('corta')).toBe(false)
    expect(esLlaveSyncValida('a'.repeat(43) + '!')).toBe(false)
  })

  it('extrae llaves desde texto directo o desde URL con ?sync= o #sync=', () => {
    const k = generarLlaveSync()
    expect(extraerLlaveDeTexto(k)).toBe(k)
    expect(extraerLlaveDeTexto(`  https://pensum.example.com/?sync=${k}  `)).toBe(k)
    expect(extraerLlaveDeTexto(`  https://pensum.example.com/#sync=${k}  `)).toBe(k)
    expect(extraerLlaveDeTexto(`?sync=${k}`)).toBe(k)
    expect(extraerLlaveDeTexto(`#sync=${k}`)).toBe(k)
    expect(extraerLlaveDeTexto('https://pensum.example.com/?sync=invalida')).toBeNull()
  })

  it('deriva un syncId determinista de 64 caracteres hexadecimales distinto de la llave', async () => {
    const k = generarLlaveSync()
    const id1 = await derivarSyncId(k)
    const id2 = await derivarSyncId(k)
    expect(id1).toBe(id2)
    expect(id1).toMatch(/^[0-9a-f]{64}$/)
    expect(id1).not.toContain(k)
  })

  it('cifra y descifra un historial con la misma llave', async () => {
    const k = generarLlaveSync()
    const historial: Historial = {
      '0824101': [{ tipo: 'regular', nota: 8, periodo: '2025-1' }],
      '0824102': [{ tipo: 'en-curso', nota: null }],
    }

    const payload = await cifrarHistorial(historial, k)
    expect(typeof payload).toBe('string')
    expect(payload).not.toContain('0824101')

    const recuperado = await descifrarHistorial(payload, k)
    expect(recuperado).toEqual(historial)
  })

  it('falla al descifrar con una llave distinta o payload manipulado', async () => {
    const k1 = generarLlaveSync()
    const k2 = generarLlaveSync()
    const historial: Historial = {
      '0824101': [{ tipo: 'regular', nota: 7 }],
    }
    const payload = await cifrarHistorial(historial, k1)

    await expect(descifrarHistorial(payload, k2)).rejects.toThrow()
    await expect(descifrarHistorial('invalido', k1)).rejects.toThrow()
  })

  it('fusiona historiales sin perder intentos ni duplicar idénticos', () => {
    const local: Historial = {
      '0824101': [
        { tipo: 'regular', nota: 4, periodo: '2024-1' },
        { tipo: 'regular', nota: 7, periodo: '2024-2' },
      ],
      '0824103': [{ tipo: 'en-curso', nota: null }],
    }
    const remoto: Historial = {
      '0824101': [{ tipo: 'regular', nota: 4, periodo: '2024-1' }],
      '0824102': [{ tipo: 'equivalencia', nota: 8 }],
    }

    const fusion = fusionarHistoriales(local, remoto)
    expect(fusion['0824101']).toHaveLength(2)
    expect(fusion['0824102']).toEqual([{ tipo: 'equivalencia', nota: 8 }])
    expect(fusion['0824103']).toEqual([{ tipo: 'en-curso', nota: null }])
  })
})
