import { useCallback } from 'react'
import type { Materia } from '../data/types'
import type { PensumGraph } from '../model/graph'
import type { EstadoMateria } from '../progreso/estados'
import { esMateriaVisible } from '../progreso/restricciones'
import { colorDeSector, leerTokens } from '../view/tokens'
import { propsDelCampo, useComboMaterias } from './useComboMaterias'

/**
 * Búsqueda del grafo.
 *
 * Era el camino más rápido de la aplicación —escribir tres letras y saltar a
 * cualquier materia— y estaba construido como ocho botones que solo respondían
 * a `onClick`: había que escribir con el teclado y elegir con el ratón. En una
 * app cuyo argumento es «apuntar a discos de 17 px que se mueven es mal camino,
 * usa las flechas», eso desentonaba.
 *
 * El comportamiento vive en `useComboMaterias`, compartido con el selector de
 * la calculadora.
 */

interface Props {
  readonly grafo: PensumGraph
  readonly estados?: ReadonlyMap<string, EstadoMateria>
  readonly onElegir: (id: string) => void
  /** El atajo de teclado enfoca el campo a través de esta referencia. */
  readonly campoRef?: React.RefObject<HTMLInputElement | null>
}

export function Buscador({ grafo, estados, onElegir, campoRef }: Props) {
  const tokens = leerTokens()
  const esVisible = useCallback(
    (m: Materia) => !estados || esMateriaVisible(m.id, estados),
    [estados],
  )
  const c = useComboMaterias(grafo, onElegir, campoRef, esVisible)

  return (
    <div className="pointer-events-auto w-80 max-w-[calc(100vw-2rem)]">
      <input
        {...propsDelCampo(c)}
        placeholder="Buscar materia o código…   /"
        aria-label="Buscar materia o código. Atajo: barra inclinada"
        className="w-full rounded-md border border-hairline bg-void-soft px-3 py-2 text-sm text-ink shadow-xs placeholder:text-ink-faint focus:border-ink-muted"
      />

      <p className="sr-only" role="status" aria-live="polite">
        {c.anuncio}
      </p>

      {c.abierta && (
        <div className="mt-1.5 overflow-hidden rounded-md border border-hairline bg-void-soft shadow-sm">
          {c.resultados.length === 0 ? (
            <p className="px-3 py-2.5 text-sm text-ink-muted">
              Ninguna materia coincide con «{c.texto.trim()}».
            </p>
          ) : (
            <ul id={c.idLista} role="listbox" aria-label="Resultados de la búsqueda">
              {c.resultados.map((m, i) => (
                <li
                  key={m.id}
                  id={c.idOpcion(i)}
                  role="option"
                  aria-selected={i === c.activo}
                  // El ratón mueve el activo para que no haya dos marcas a la
                  // vez peleándose por decir cuál se elegiría.
                  onMouseEnter={() => c.setActivo(i)}
                  onClick={() => c.elegir(m.id)}
                  className={`flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left transition ${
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
                    S{m.semestre}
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
