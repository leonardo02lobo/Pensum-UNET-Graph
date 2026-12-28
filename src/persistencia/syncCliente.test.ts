import { describe, expect, it } from 'vitest'
import type { Historial } from '../progreso/tipos'
import type { Almacen } from './historial'
import {
  cargarConfigSync,
  guardarConfigSync,
  limpiarConfigSync,
  sincronizarCambios,
  vincularConLlave,
  type FetchLike,
} from './syncCliente'
import { cifrarHistorial, generarLlaveSync } from './syncCrypto'

function almacenEnMemoria(): Almacen {
  const m = new Map<string, string>()
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => {
      m.set(k, v)
    },
    removeItem: (k) => {
      m.delete(k)
    },
  }
}

describe('syncCliente', () => {
  it('guarda, lee y limpia ConfigSync en Almacen', () => {
    const almacen = almacenEnMemoria()
    const key = generarLlaveSync()

    expect(cargarConfigSync(almacen)).toBeNull()
    expect(
      guardarConfigSync({ syncKey: key, revision: 2, ultimoSyncAt: '2026-12-28T10:00:00Z' }, almacen),
    ).toBe(true)

    const cargada = cargarConfigSync(almacen)
    expect(cargada).toEqual({
      syncKey: key,
      revision: 2,
      ultimoSyncAt: '2026-12-28T10:00:00Z',
    })

    limpiarConfigSync(almacen)
    expect(cargarConfigSync(almacen)).toBeNull()
  })

  it('vincula una llave nueva subiendo el historial local con revision 1', async () => {
    const key = generarLlaveSync()
    const local: Historial = { '0824101': [{ tipo: 'regular', nota: 8 }] }
    let putBody: Record<string, unknown> | null = null

    const fetchMock: FetchLike = async (_url, init) => {
      if (init?.method === 'GET') {
        return new Response(JSON.stringify({ error: 'not found' }), { status: 404 })
      }
      putBody = JSON.parse(String(init?.body))
      return new Response(
        JSON.stringify({ revision: 1, updatedAt: '2026-12-28T10:00:00Z' }),
        { status: 200 },
      )
    }

    const res = await vincularConLlave(key, local, fetchMock)
    expect(res.revision).toBe(1)
    expect(res.historial).toEqual(local)
    expect(putBody).not.toBeNull()
    expect(putBody!.expectedRevision).toBe(0)
  })

  it('fusiona historial local y remoto al vincular un segundo dispositivo', async () => {
    const key = generarLlaveSync()
    const remoto: Historial = { '0824101': [{ tipo: 'regular', nota: 7 }] }
    const local: Historial = { '0824102': [{ tipo: 'en-curso', nota: null }] }
    const payloadRemoto = await cifrarHistorial(remoto, key)

    const fetchMock: FetchLike = async (_url, init) => {
      if (init?.method === 'GET') {
        return new Response(
          JSON.stringify({
            payload: payloadRemoto,
            revision: 3,
            updatedAt: '2026-12-28T09:00:00Z',
          }),
          { status: 200 },
        )
      }
      return new Response(
        JSON.stringify({ revision: 4, updatedAt: '2026-12-28T10:00:00Z' }),
        { status: 200 },
      )
    }

    const res = await vincularConLlave(key, local, fetchMock)
    expect(res.huboFusion).toBe(true)
    expect(res.revision).toBe(4)
    expect(res.historial['0824101']).toEqual([{ tipo: 'regular', nota: 7 }])
    expect(res.historial['0824102']).toEqual([{ tipo: 'en-curso', nota: null }])
  })

  it('resuelve conflicto 409 fusionando y reintentando', async () => {
    const key = generarLlaveSync()
    const remoto: Historial = { '0824101': [{ tipo: 'regular', nota: 9 }] }
    const local: Historial = { '0824103': [{ tipo: 'regular', nota: 6 }] }
    const payloadRemoto = await cifrarHistorial(remoto, key)
    let intentosPut = 0

    const fetchMock: FetchLike = async () => {
      intentosPut++
      if (intentosPut === 1) {
        return new Response(
          JSON.stringify({
            error: 'conflict',
            payload: payloadRemoto,
            revision: 5,
            updatedAt: '2026-12-28T09:30:00Z',
          }),
          { status: 409 },
        )
      }
      return new Response(
        JSON.stringify({ revision: 6, updatedAt: '2026-12-28T10:00:00Z' }),
        { status: 200 },
      )
    }

    const res = await sincronizarCambios(key, local, 4, fetchMock)
    expect(intentosPut).toBe(2)
    expect(res.huboFusion).toBe(true)
    expect(res.revision).toBe(6)
    expect(res.historial['0824101']).toEqual([{ tipo: 'regular', nota: 9 }])
    expect(res.historial['0824103']).toEqual([{ tipo: 'regular', nota: 6 }])
  })
})
