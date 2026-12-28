import type { Historial } from '../progreso/tipos'
import type { Almacen } from './historial'
import {
  cifrarHistorial,
  derivarSyncId,
  descifrarHistorial,
  esLlaveSyncValida,
  fusionarHistoriales,
} from './syncCrypto'

export const CLAVE_SYNC_CONFIG = 'pensum-unet:sync-config'

export interface ConfigSync {
  readonly syncKey: string
  readonly revision: number
  readonly ultimoSyncAt: string | null
}

export type FetchLike = typeof globalThis.fetch

export function cargarConfigSync(almacen: Almacen): ConfigSync | null {
  try {
    const crudo = almacen.getItem(CLAVE_SYNC_CONFIG)
    if (!crudo) return null
    const parsed: unknown = JSON.parse(crudo)
    if (typeof parsed !== 'object' || parsed === null) return null
    const obj = parsed as Record<string, unknown>
    if (typeof obj.syncKey !== 'string' || !esLlaveSyncValida(obj.syncKey)) return null
    if (typeof obj.revision !== 'number' || obj.revision < 0) return null
    const ultimoSyncAt = typeof obj.ultimoSyncAt === 'string' ? obj.ultimoSyncAt : null
    return {
      syncKey: obj.syncKey,
      revision: obj.revision,
      ultimoSyncAt,
    }
  } catch {
    return null
  }
}

export function guardarConfigSync(config: ConfigSync, almacen: Almacen): boolean {
  try {
    almacen.setItem(CLAVE_SYNC_CONFIG, JSON.stringify(config))
    return true
  } catch {
    return false
  }
}

export function limpiarConfigSync(almacen: Almacen): void {
  try {
    almacen.removeItem(CLAVE_SYNC_CONFIG)
  } catch {
    // Ignorar en navegadores con almacenamiento bloqueado.
  }
}

export type ResultadoPull =
  | { readonly estado: 'no-existe' }
  | {
      readonly estado: 'ok'
      readonly historial: Historial
      readonly revision: number
      readonly updatedAt: string
    }

export type ResultadoPush =
  | {
      readonly estado: 'ok'
      readonly revision: number
      readonly updatedAt: string
    }
  | {
      readonly estado: 'conflicto'
      readonly historialRemoto: Historial
      readonly revisionRemota: number
      readonly updatedAt: string
    }

async function leerJsonSeguro(res: Response): Promise<Record<string, unknown> | null> {
  try {
    const data: unknown = await res.json()
    return typeof data === 'object' && data !== null ? (data as Record<string, unknown>) : null
  } catch {
    return null
  }
}

export async function pullRemoto(
  llave: string,
  fetchFn: FetchLike = globalThis.fetch,
): Promise<ResultadoPull> {
  const id = await derivarSyncId(llave)
  const res = await fetchFn(`/api/sync?id=${encodeURIComponent(id)}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  })

  if (res.status === 404) {
    return { estado: 'no-existe' }
  }

  const data = await leerJsonSeguro(res)
  if (!res.ok || !data) {
    const msg = typeof data?.error === 'string' ? data.error : `Error del servidor (${res.status})`
    throw new Error(msg)
  }

  if (typeof data.payload !== 'string' || typeof data.revision !== 'number') {
    throw new Error('Respuesta de sincronización inválida.')
  }

  const historial = await descifrarHistorial(data.payload, llave)
  return {
    estado: 'ok',
    historial,
    revision: data.revision,
    updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : new Date().toISOString(),
  }
}

export async function pushRemoto(
  llave: string,
  historial: Historial,
  expectedRevision: number,
  fetchFn: FetchLike = globalThis.fetch,
): Promise<ResultadoPush> {
  const id = await derivarSyncId(llave)
  const payload = await cifrarHistorial(historial, llave)

  const res = await fetchFn('/api/sync', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ id, payload, expectedRevision }),
  })

  const data = await leerJsonSeguro(res)

  if (res.status === 409 && data && typeof data.payload === 'string' && typeof data.revision === 'number') {
    const historialRemoto = await descifrarHistorial(data.payload, llave)
    return {
      estado: 'conflicto',
      historialRemoto,
      revisionRemota: data.revision,
      updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : new Date().toISOString(),
    }
  }

  if (!res.ok || !data || typeof data.revision !== 'number') {
    const msg = typeof data?.error === 'string' ? data.error : `No se pudo sincronizar (${res.status})`
    throw new Error(msg)
  }

  return {
    estado: 'ok',
    revision: data.revision,
    updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : new Date().toISOString(),
  }
}

export interface ResultadoSync {
  readonly historial: Historial
  readonly revision: number
  readonly updatedAt: string
  readonly huboFusion: boolean
}

/**
 * Sube el historial local; si el servidor reporta una revisión más reciente (409),
 * descarga, fusiona ambos historiales sin perder intentos y vuelve a subir.
 */
export async function sincronizarCambios(
  llave: string,
  historialLocal: Historial,
  expectedRevision: number,
  fetchFn: FetchLike = globalThis.fetch,
): Promise<ResultadoSync> {
  const primero = await pushRemoto(llave, historialLocal, expectedRevision, fetchFn)
  if (primero.estado === 'ok') {
    return {
      historial: historialLocal,
      revision: primero.revision,
      updatedAt: primero.updatedAt,
      huboFusion: false,
    }
  }

  const fusionado = fusionarHistoriales(historialLocal, primero.historialRemoto)
  const segundo = await pushRemoto(llave, fusionado, primero.revisionRemota, fetchFn)
  if (segundo.estado !== 'ok') {
    throw new Error('Otro dispositivo actualizó el historial simultáneamente. Intenta de nuevo.')
  }

  return {
    historial: fusionado,
    revision: segundo.revision,
    updatedAt: segundo.updatedAt,
    huboFusion: true,
  }
}

/**
 * Vincula este dispositivo a una llave: si ya hay datos en la nube, los fusiona
 * con los locales; si no hay datos en la nube, sube el historial local.
 */
export async function vincularConLlave(
  llave: string,
  historialLocal: Historial,
  fetchFn: FetchLike = globalThis.fetch,
): Promise<ResultadoSync> {
  const remoto = await pullRemoto(llave, fetchFn)
  if (remoto.estado === 'no-existe') {
    return sincronizarCambios(llave, historialLocal, 0, fetchFn)
  }

  const tieneLocal = Object.values(historialLocal).some((lista) => lista.length > 0)
  if (!tieneLocal) {
    return {
      historial: remoto.historial,
      revision: remoto.revision,
      updatedAt: remoto.updatedAt,
      huboFusion: false,
    }
  }

  const fusionado = fusionarHistoriales(historialLocal, remoto.historial)
  if (JSON.stringify(fusionado) === JSON.stringify(remoto.historial)) {
    return {
      historial: remoto.historial,
      revision: remoto.revision,
      updatedAt: remoto.updatedAt,
      huboFusion: false,
    }
  }

  const res = await sincronizarCambios(llave, fusionado, remoto.revision, fetchFn)
  return { ...res, huboFusion: true }
}
