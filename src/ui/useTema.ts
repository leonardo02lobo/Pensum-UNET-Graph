import { useCallback, useLayoutEffect, useState } from 'react'

export type Tema = 'light' | 'dark'

export const CLAVE_TEMA = 'pensum-unet-tema'

/** Resuelve el tema inicial desde localStorage o la preferencia del sistema. */
export function temaInicial(): Tema {
  if (typeof window === 'undefined') return 'light'
  try {
    const guardado = window.localStorage.getItem(CLAVE_TEMA)
    if (guardado === 'light' || guardado === 'dark') return guardado
  } catch {
    // Sin acceso a almacenamiento: usar preferencia del sistema.
  }
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark'
  }
  return 'light'
}

/** Aplica y persiste el tema activo (`light` | `dark`) en `document.documentElement`. */
export function useTema() {
  const [tema, setTema] = useState<Tema>(() => temaInicial())

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = tema
    try {
      window.localStorage.setItem(CLAVE_TEMA, tema)
    } catch {
      // Modo privado o almacenamiento bloqueado.
    }
  }, [tema])

  const alternarTema = useCallback(() => {
    setTema((actual) => {
      const siguiente: Tema = actual === 'light' ? 'dark' : 'light'
      document.documentElement.dataset.theme = siguiente
      return siguiente
    })
  }, [])

  return { tema, setTema, alternarTema }
}
