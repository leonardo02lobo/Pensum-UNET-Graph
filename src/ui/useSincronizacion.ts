import { useCallback, useEffect, useRef, useState } from 'react'
import type { Almacen } from '../persistencia/historial'
import {
  cargarConfigSync,
  guardarConfigSync,
  limpiarConfigSync,
  pullRemoto,
  sincronizarCambios,
  vincularConLlave,
  type ConfigSync,
} from '../persistencia/syncCliente'
import {
  extraerLlaveDeTexto,
  fusionarHistoriales,
  generarLlaveSync,
} from '../persistencia/syncCrypto'
import type { Historial } from '../progreso/tipos'

export type EstadoSync = 'inactivo' | 'sincronizando' | 'sincronizado' | 'error'

export interface ControlSync {
  readonly activo: boolean
  readonly syncKey: string | null
  readonly ultimoSyncAt: string | null
  readonly estado: EstadoSync
  readonly error: string | null
  readonly activar: () => Promise<void>
  readonly vincular: (entrada: string) => Promise<boolean>
  readonly sincronizarAhora: () => Promise<void>
  readonly desvincular: () => void
}

interface Opciones {
  readonly almacen: Almacen | null
  readonly historial: Historial
  readonly setHistorial: (h: Historial) => void
}

export function useSincronizacion({
  almacen,
  historial,
  setHistorial,
}: Opciones): ControlSync {
  const [config, setConfig] = useState<ConfigSync | null>(() =>
    almacen ? cargarConfigSync(almacen) : null,
  )
  const [estado, setEstado] = useState<EstadoSync>(() =>
    config ? 'sincronizado' : 'inactivo',
  )
  const [error, setError] = useState<string | null>(null)

  // Referencias para evitar bucles de auto-push cuando el cambio vino de la nube.
  const historialRef = useRef(historial)
  historialRef.current = historial
  const configRef = useRef(config)
  configRef.current = config
  const omitirSiguientePush = useRef(false)

  const aplicarConfig = useCallback(
    (nueva: ConfigSync | null) => {
      configRef.current = nueva
      setConfig(nueva)
      if (!almacen) return
      if (nueva) guardarConfigSync(nueva, almacen)
      else limpiarConfigSync(almacen)
    },
    [almacen],
  )

  const vincular = useCallback(
    async (entrada: string): Promise<boolean> => {
      const llave = extraerLlaveDeTexto(entrada)
      if (!llave) {
        setError('Llave o enlace de sincronización inválido.')
        setEstado('error')
        return false
      }

      setEstado('sincronizando')
      setError(null)
      try {
        const res = await vincularConLlave(llave, historialRef.current)
        if (JSON.stringify(res.historial) !== JSON.stringify(historialRef.current)) {
          omitirSiguientePush.current = true
          setHistorial(res.historial)
        }
        aplicarConfig({
          syncKey: llave,
          revision: res.revision,
          ultimoSyncAt: res.updatedAt,
        })
        setEstado('sincronizado')
        return true
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Error al vincular dispositivo.')
        setEstado('error')
        return false
      }
    },
    [aplicarConfig, setHistorial],
  )

  const activar = useCallback(async () => {
    const llave = generarLlaveSync()
    await vincular(llave)
  }, [vincular])

  const sincronizarAhora = useCallback(async () => {
    const actual = configRef.current
    if (!actual) return
    setEstado('sincronizando')
    setError(null)
    try {
      const res = await sincronizarCambios(
        actual.syncKey,
        historialRef.current,
        actual.revision,
      )
      if (res.huboFusion) {
        omitirSiguientePush.current = true
        setHistorial(res.historial)
      }
      aplicarConfig({
        syncKey: actual.syncKey,
        revision: res.revision,
        ultimoSyncAt: res.updatedAt,
      })
      setEstado('sincronizado')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo sincronizar.')
      setEstado('error')
    }
  }, [aplicarConfig, setHistorial])

  const desvincular = useCallback(() => {
    aplicarConfig(null)
    setEstado('inactivo')
    setError(null)
  }, [aplicarConfig])

  // Captura síncrona durante el render inicial para que ningún efecto de enrutado
  // (ej. redirección móvil a `#/plan`) borre `#sync=` antes de leerlo.
  const llaveUrlInicial = useRef<string | null | undefined>(undefined)
  if (llaveUrlInicial.current === undefined) {
    llaveUrlInicial.current =
      typeof window !== 'undefined'
        ? extraerLlaveDeTexto(window.location.search) ??
          extraerLlaveDeTexto(window.location.hash)
        : null
  }

  const limpiarUrlSync = useCallback(() => {
    if (typeof window === 'undefined') return
    const url = new URL(window.location.href)
    url.searchParams.delete('sync')
    if (extraerLlaveDeTexto(url.hash)) {
      url.hash = ''
    }
    const limpia = url.pathname + url.search + url.hash
    window.history.replaceState(null, '', limpia)
  }, [])

  // Al montar: procesa `?sync=` / `#sync=` si viene en la URL, o refresca desde la nube.
  useEffect(() => {
    if (typeof window === 'undefined') return
    const llaveUrl = llaveUrlInicial.current
    if (llaveUrl) {
      llaveUrlInicial.current = null
      limpiarUrlSync()
      void vincular(llaveUrl)
      return
    }

    const actual = configRef.current
    if (!actual) return

    let cancelado = false
    void (async () => {
      try {
        const remoto = await pullRemoto(actual.syncKey)
        if (cancelado || remoto.estado === 'no-existe') return
        if (remoto.revision > actual.revision) {
          const fusion = fusionarHistoriales(historialRef.current, remoto.historial)
          omitirSiguientePush.current = true
          setHistorial(fusion)
          aplicarConfig({
            syncKey: actual.syncKey,
            revision: remoto.revision,
            ultimoSyncAt: remoto.updatedAt,
          })
          setEstado('sincronizado')
        }
      } catch {
        // Silencioso al arrancar: la app sigue funcionando offline con localStorage.
      }
    })()

    return () => {
      cancelado = true
    }
  }, [aplicarConfig, limpiarUrlSync, setHistorial, vincular])

  // Si el usuario pega `#sync=<llave>` con la pestaña ya abierta, `hashchange` lo captura.
  useEffect(() => {
    if (typeof window === 'undefined') return
    const alCambiarHash = () => {
      const llave = extraerLlaveDeTexto(window.location.hash)
      if (!llave) return
      limpiarUrlSync()
      void vincular(llave)
    }
    window.addEventListener('hashchange', alCambiarHash)
    return () => window.removeEventListener('hashchange', alCambiarHash)
  }, [limpiarUrlSync, vincular])

  // Auto-push con debounce cada vez que cambia el historial local.
  const primerRender = useRef(true)
  useEffect(() => {
    if (primerRender.current) {
      primerRender.current = false
      return
    }
    if (omitirSiguientePush.current) {
      omitirSiguientePush.current = false
      return
    }
    if (!configRef.current) return

    const timer = window.setTimeout(() => {
      void sincronizarAhora()
    }, 800)
    return () => window.clearTimeout(timer)
  }, [historial, sincronizarAhora])

  return {
    activo: config !== null,
    syncKey: config?.syncKey ?? null,
    ultimoSyncAt: config?.ultimoSyncAt ?? null,
    estado,
    error,
    activar,
    vincular,
    sincronizarAhora,
    desvincular,
  }
}
