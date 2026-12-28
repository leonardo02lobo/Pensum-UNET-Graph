import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import type { Historial } from '../progreso/tipos'
import { exportarJSON, importarJSON } from '../persistencia/historial'
import type { ControlSync } from './useSincronizacion'

/**
 * Respaldo y sincronización del historial.
 *
 * `localStorage` desaparece al limpiar los datos del sitio, no existe en
 * ventana privada y no cruza dispositivos. Se mantiene exportar/importar JSON
 * para respaldo offline y se añade sincronización cifrada de extremo a extremo
 * mediante llave secreta / QR sin necesidad de correo ni inicio de sesión.
 */

interface Props {
  readonly historial: Historial
  readonly onImportar: (h: Historial) => void
  readonly sync?: ControlSync
}

export function Respaldo({ historial, onImportar, sync }: Props) {
  const archivo = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [mostrarVincular, setMostrarVincular] = useState(false)
  const [entradaLlave, setEntradaLlave] = useState('')
  const [mostrarQr, setMostrarQr] = useState(false)
  const [qrUrl, setQrUrl] = useState<string | null>(null)
  const [copiado, setCopiado] = useState<'enlace' | 'llave' | null>(null)

  const enlaceSync =
    sync?.syncKey && typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?sync=${sync.syncKey}`
      : null

  useEffect(() => {
    if (!mostrarQr || !enlaceSync) {
      setQrUrl(null)
      return
    }
    let cancelado = false
    void QRCode.toDataURL(enlaceSync, {
      width: 176,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
    }).then((url) => {
      if (!cancelado) setQrUrl(url)
    })
    return () => {
      cancelado = true
    }
  }, [mostrarQr, enlaceSync])

  const exportar = () => {
    const blob = new Blob([exportarJSON(historial)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `historial-pensum-unet-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const importar = async (f: File) => {
    const r = importarJSON(await f.text())
    if (r.ok) {
      onImportar(r.historial)
      setError(null)
    } else {
      // El historial existente no se toca si el archivo no es válido.
      setError(r.error)
    }
  }

  const copiar = async (texto: string, tipo: 'enlace' | 'llave') => {
    try {
      await navigator.clipboard.writeText(texto)
      setCopiado(tipo)
      window.setTimeout(() => setCopiado(null), 1800)
    } catch {
      // Ignorar si el navegador bloquea el portapapeles.
    }
  }

  const registradas = Object.values(historial).filter((i) => i.length > 0).length

  return (
    <div className="flex flex-col gap-3 px-2 py-1.5">
      <div className="flex flex-col gap-2">
        <p className="text-[11px] leading-relaxed text-ink-muted">
          Tu historial vive <strong className="text-ink">en este navegador</strong>.
          Puedes exportarlo como archivo o sincronizarlo con otros dispositivos usando una
          llave privada (sin correo ni contraseña).
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={exportar}
            disabled={registradas === 0}
            className="rounded-sm border border-hairline bg-surface-alt px-2.5 py-1 text-[11px] font-medium text-ink transition hover:bg-void-soft disabled:cursor-not-allowed disabled:text-ink-faint"
          >
            Exportar
          </button>
          <button
            type="button"
            onClick={() => archivo.current?.click()}
            className="rounded-sm border border-hairline bg-surface-alt px-2.5 py-1 text-[11px] font-medium text-ink transition hover:bg-void-soft"
          >
            Importar
          </button>
          <input
            ref={archivo}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) void importar(f)
              e.target.value = ''
            }}
          />
        </div>

        {error && <p className="text-[11px] text-rose-700 dark:text-rose-300">{error}</p>}

        <p className="font-mono text-[10px] text-ink-faint">
          {registradas === 0
            ? 'Sin materias registradas.'
            : `${registradas} materias con historial.`}
        </p>
      </div>

      {sync && (
        <div className="flex flex-col gap-2 border-t border-hairline pt-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-ink">
              Sincronización entre dispositivos
            </span>
            {sync.activo && (
              <span
                className={`font-mono text-[10px] ${
                  sync.estado === 'error'
                    ? 'text-rose-700 dark:text-rose-300'
                    : sync.estado === 'sincronizando'
                      ? 'text-amber-700 dark:text-amber-300'
                      : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {sync.estado === 'sincronizando'
                  ? 'sincronizando…'
                  : sync.estado === 'error'
                    ? 'sin conexión'
                    : 'sincronizado'}
              </span>
            )}
          </div>

          {!sync.activo ? (
            <>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={sync.estado === 'sincronizando'}
                  onClick={() => void sync.activar()}
                  className="rounded-sm border border-hairline bg-surface-alt px-2.5 py-1 text-[11px] font-medium text-ink transition hover:bg-void-soft disabled:opacity-50"
                >
                  {sync.estado === 'sincronizando' ? 'Activando…' : 'Activar sincronización'}
                </button>
                <button
                  type="button"
                  onClick={() => setMostrarVincular((v) => !v)}
                  className="rounded-sm border border-hairline px-2.5 py-1 text-[11px] text-ink-muted transition hover:text-ink"
                >
                  Ya tengo llave
                </button>
              </div>

              {mostrarVincular && (
                <form
                  className="flex flex-col gap-1.5"
                  onSubmit={(e) => {
                    e.preventDefault()
                    void sync.vincular(entradaLlave).then((ok) => {
                      if (ok) {
                        setEntradaLlave('')
                        setMostrarVincular(false)
                      }
                    })
                  }}
                >
                  <input
                    type="text"
                    value={entradaLlave}
                    onChange={(e) => setEntradaLlave(e.target.value)}
                    placeholder="Pega tu llave o enlace #sync=…"
                    className="w-full rounded-sm border border-hairline bg-surface px-2 py-1 font-mono text-[11px] text-ink placeholder:text-ink-faint focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!entradaLlave.trim() || sync.estado === 'sincronizando'}
                    className="self-start rounded-sm border border-hairline bg-surface-alt px-2.5 py-1 text-[11px] font-medium text-ink transition hover:bg-void-soft disabled:opacity-50"
                  >
                    Vincular dispositivo
                  </button>
                </form>
              )}
            </>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setMostrarQr((v) => !v)}
                  className="rounded-sm border border-hairline bg-surface-alt px-2 py-1 text-[11px] font-medium text-ink transition hover:bg-void-soft"
                >
                  {mostrarQr ? 'Ocultar QR' : 'Mostrar QR'}
                </button>
                {enlaceSync && (
                  <button
                    type="button"
                    onClick={() => void copiar(enlaceSync, 'enlace')}
                    className="rounded-sm border border-hairline bg-surface-alt px-2 py-1 text-[11px] font-medium text-ink transition hover:bg-void-soft"
                  >
                    {copiado === 'enlace' ? 'Enlace copiado' : 'Copiar enlace'}
                  </button>
                )}
                {sync.syncKey && (
                  <button
                    type="button"
                    onClick={() => void copiar(sync.syncKey!, 'llave')}
                    className="rounded-sm border border-hairline px-2 py-1 text-[11px] text-ink-muted transition hover:text-ink"
                  >
                    {copiado === 'llave' ? 'Llave copiada' : 'Copiar llave'}
                  </button>
                )}
                <button
                  type="button"
                  disabled={sync.estado === 'sincronizando'}
                  onClick={() => void sync.sincronizarAhora()}
                  className="rounded-sm border border-hairline px-2 py-1 text-[11px] text-ink-muted transition hover:text-ink disabled:opacity-50"
                >
                  Sincronizar
                </button>
                <button
                  type="button"
                  onClick={sync.desvincular}
                  className="rounded-sm border border-hairline px-2 py-1 text-[11px] text-rose-700 transition hover:bg-void-soft dark:text-rose-300"
                >
                  Desvincular
                </button>
              </div>

              {mostrarQr && qrUrl && (
                <div className="flex flex-col items-start gap-1 rounded-sm border border-hairline bg-white p-2">
                  <img
                    src={qrUrl}
                    alt="Código QR para sincronizar otro dispositivo"
                    className="h-36 w-36"
                  />
                  <span className="text-[10px] text-slate-600">
                    Escanea este QR en tu otro dispositivo para vincularlo.
                  </span>
                </div>
              )}
            </div>
          )}

          {sync.error && (
            <p className="text-[11px] text-rose-700 dark:text-rose-300">{sync.error}</p>
          )}
        </div>
      )}
    </div>
  )
}
