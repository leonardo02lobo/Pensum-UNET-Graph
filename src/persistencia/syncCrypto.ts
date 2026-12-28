import type { Historial, Intento } from '../progreso/tipos'
import { esHistorial, VERSION_ESQUEMA } from './historial'

const PREFIJO_ID = 'pensum-unet:sync-id:v1:'
const PREFIJO_ENC = 'pensum-unet:enc-key:v1:'
const IV_BYTES = 12

function encodeBase64Url(bytes: Uint8Array): string {
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function decodeBase64Url(str: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(str)) return null
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4))
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + pad
  try {
    const bin = atob(b64)
    const out = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
    return out
  } catch {
    return null
  }
}

function encodeBase64(bytes: Uint8Array): string {
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin)
}

function decodeBase64(str: string): Uint8Array | null {
  try {
    const bin = atob(str)
    const out = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
    return out
  } catch {
    return null
  }
}

function bytesToHex(bytes: Uint8Array): string {
  let hex = ''
  for (const b of bytes) hex += b.toString(16).padStart(2, '0')
  return hex
}

async function sha256(texto: string): Promise<ArrayBuffer> {
  const data = new TextEncoder().encode(texto)
  return globalThis.crypto.subtle.digest('SHA-256', data)
}

async function derivarClaveAes(llave: string): Promise<CryptoKey> {
  const digest = await sha256(PREFIJO_ENC + llave)
  return globalThis.crypto.subtle.importKey('raw', digest, { name: 'AES-GCM' }, false, [
    'encrypt',
    'decrypt',
  ])
}

/** Genera una llave aleatoria de 256 bits en formato base64url. */
export function generarLlaveSync(): string {
  const bytes = new Uint8Array(32)
  globalThis.crypto.getRandomValues(bytes)
  return encodeBase64Url(bytes)
}

/** Valida que una cadena sea una llave de sincronización de 256 bits. */
export function esLlaveSyncValida(llave: string): boolean {
  const bytes = decodeBase64Url(llave.trim())
  return bytes !== null && bytes.length === 32
}

/**
 * Extrae una llave válida desde una entrada del usuario: acepta la llave directa
 * o una URL completa que contenga `?sync=<llave>` o `#sync=<llave>`.
 */
export function extraerLlaveDeTexto(entrada: string): string | null {
  const limpio = entrada.trim()
  if (!limpio) return null
  if (esLlaveSyncValida(limpio)) return limpio

  const match = limpio.match(/[?#&]sync=([A-Za-z0-9_-]+)/)
  if (match && esLlaveSyncValida(match[1])) {
    return match[1]
  }
  return null
}

/**
 * Deriva el identificador público (hex SHA-256) que se envía al servidor.
 * El servidor nunca recibe la llave secreta ni puede revertir este hash.
 */
export async function derivarSyncId(llave: string): Promise<string> {
  const digest = await sha256(PREFIJO_ID + llave.trim())
  return bytesToHex(new Uint8Array(digest))
}

/** Cifra el historial con AES-256-GCM en el navegador y devuelve base64(iv || ciphertext). */
export async function cifrarHistorial(historial: Historial, llave: string): Promise<string> {
  const key = await derivarClaveAes(llave.trim())
  const iv = new Uint8Array(IV_BYTES)
  globalThis.crypto.getRandomValues(iv)

  const plano = new TextEncoder().encode(
    JSON.stringify({ version: VERSION_ESQUEMA, historial }),
  )
  const cifrado = new Uint8Array(
    await globalThis.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plano),
  )

  const combinado = new Uint8Array(iv.length + cifrado.length)
  combinado.set(iv, 0)
  combinado.set(cifrado, iv.length)
  return encodeBase64(combinado)
}

/** Descifra un payload base64(iv || ciphertext) y valida que contenga un Historial válido. */
export async function descifrarHistorial(payload: string, llave: string): Promise<Historial> {
  const combinado = decodeBase64(payload)
  if (!combinado || combinado.length < IV_BYTES + 16) {
    throw new Error('El respaldo remoto está dañado o incompleto.')
  }

  const iv = combinado.slice(0, IV_BYTES)
  const cifrado = combinado.slice(IV_BYTES)
  const key = await derivarClaveAes(llave.trim())

  let planoBuf: ArrayBuffer
  try {
    planoBuf = await globalThis.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cifrado)
  } catch {
    throw new Error('No se pudo descifrar el historial. Verifica que la llave sea correcta.')
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(new TextDecoder().decode(planoBuf))
  } catch {
    throw new Error('El contenido descifrado no es un JSON válido.')
  }

  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('El respaldo remoto tiene un formato inválido.')
  }
  const { historial } = parsed as { historial?: unknown }
  if (!esHistorial(historial)) {
    throw new Error('El respaldo remoto no contiene un historial académico válido.')
  }
  return historial
}

function claveIntento(i: Intento): string {
  return JSON.stringify([i.tipo, i.nota, i.periodo ?? null, i.desincorporado ?? false])
}

/**
 * Combina dos historiales preservando los intentos de ambos dispositivos
 * y evitando duplicados exactos por materia.
 */
export function fusionarHistoriales(local: Historial, remoto: Historial): Historial {
  const materias = new Set([...Object.keys(local), ...Object.keys(remoto)])
  const resultado: Record<string, readonly Intento[]> = {}

  for (const id of materias) {
    const listaLocal = local[id] ?? []
    const listaRemota = remoto[id] ?? []
    const vistos = new Set<string>()
    const combinados: Intento[] = []

    for (const intento of [...listaRemota, ...listaLocal]) {
      const k = claveIntento(intento)
      if (!vistos.has(k)) {
        vistos.add(k)
        combinados.push(intento)
      }
    }

    if (combinados.length > 0) {
      resultado[id] = combinados
    }
  }

  return resultado
}
