import { describe, expect, it } from 'vitest'
import { CLAVE_TEMA, temaInicial } from './useTema'

describe('temaInicial', () => {
  it('devuelve light en entorno sin window', () => {
    expect(temaInicial()).toBe('light')
  })

  it('usa la clave esperada para persistir el tema', () => {
    expect(CLAVE_TEMA).toBe('pensum-unet-tema')
  })
})
