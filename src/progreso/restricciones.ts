import type { EstadoMateria } from './estados'

/**
 * Restricciones académicas de visibilidad y evaluación especial.
 *
 * - Las actividades deportivas (`deportiva-1`..`deportiva-10`) se desbloquean
 *   por etapas: solo se muestran las etapas cursadas/aprobadas y la siguiente
 *   etapa disponible.
 * - Los nodos de Servicio Comunitario solo se evalúan de forma binaria
 *   (Aprobado / Reprobado), sin nota numérica ni peso en el índice.
 */

const TOTAL_DEPORTIVAS = 10
const PATRON_DEPORTIVA = /^deportiva-(\d+)$/

export const IDS_SERVICIO_COMUNITARIO: ReadonlySet<string> = new Set([
  'seminario-servicio-comunitario',
  'proyecto-servicio-comunitario',
  '1000001',
])

export function esServicioComunitario(id: string): boolean {
  return IDS_SERVICIO_COMUNITARIO.has(id)
}

export function etapaDeportiva(id: string): number | null {
  const m = PATRON_DEPORTIVA.exec(id)
  if (!m) return null
  const n = Number(m[1])
  return n >= 1 && n <= TOTAL_DEPORTIVAS ? n : null
}

/**
 * Etapa máxima visible en el sector `deportiva`: la última etapa aprobada o en
 * curso + 1 (tope 10). Si no hay ninguna, solo es visible la etapa 1.
 */
export function maxDeportivaVisible(
  estados: ReadonlyMap<string, EstadoMateria>,
): number {
  let ultimaActiva = 0
  for (let i = 1; i <= TOTAL_DEPORTIVAS; i++) {
    const est = estados.get(`deportiva-${i}`)
    if (est === 'aprobada' || est === 'en-curso') {
      ultimaActiva = i
    }
  }
  return Math.min(TOTAL_DEPORTIVAS, ultimaActiva + 1)
}

export function esMateriaVisible(
  id: string,
  estados: ReadonlyMap<string, EstadoMateria>,
): boolean {
  const etapa = etapaDeportiva(id)
  if (etapa === null) return true
  return etapa <= maxDeportivaVisible(estados)
}
