# Diseño Técnico: Sincronización E2E sin login

## 1. Modelo criptográfico (Web Crypto API)
Todo el cifrado ocurre en el navegador mediante `crypto.subtle` (compatible con navegadores modernos y Node 20+ en Vitest):

- **Llave maestra (`syncKey`)**: 32 bytes aleatorios (`crypto.getRandomValues`) codificados en base64url (43 caracteres).
- **Identificador público en servidor (`syncId`)**:
  `SHA-256("pensum-unet:sync-id:v1:" + syncKey)` en hexadecimal (64 caracteres).
  Permite localizar el registro en base de datos sin revelar `syncKey`.
- **Llave de cifrado (`encKey`)**:
  `SHA-256("pensum-unet:enc-key:v1:" + syncKey)` importada como clave AES-GCM de 256 bits.
- **Formato del blob cifrado**:
  JSON serializado `{ version: 1, historial, updatedAt }` cifrado con `AES-GCM` usando un IV aleatorio de 12 bytes por cada subida. Se codifica como `base64(iv || ciphertext)`.

## 2. Persistencia local de la configuración de sync
En `localStorage` bajo `pensum-unet:sync-config`:
```ts
interface ConfigSync {
  syncKey: string
  revision: number
  ultimoSyncAt: string | null
}
```
El historial sigue guardándose en `pensum-unet:historial` para arranque síncrono instantáneo.

## 3. Protocolo HTTP (`/api/sync`)
- **`GET /api/sync?id=<syncId>`**:
  - Valida que `id` sea hex de 64 caracteres.
  - Devuelve `200 { payload, revision, updatedAt }` o `404` si aún no existe.
- **`PUT /api/sync`**:
  - Body: `{ id: string, payload: string, expectedRevision: number }`.
  - Si `expectedRevision === 0` y no existe registro: inserta con `revision = 1` y devuelve `200 { revision: 1, updatedAt }`.
  - Si existe registro y `revision === expectedRevision`: actualiza `payload`, incrementa `revision = revision + 1`, devuelve `200 { revision, updatedAt }`.
  - Si existe conflicto de revisión: devuelve `409 { error: 'conflict', revision, payload, updatedAt }` para que el cliente descargue la versión remota, la combine o resuelva, y reintente.
- **Tamaño máximo de payload**: validado en servidor (ej. 512 KB) para evitar abuso.

## 4. Fusión de historiales al vincular o ante conflicto
Cuando un dispositivo con datos locales se vincula a una llave que ya tiene datos remotos (o ante un `409 Conflict`):
- Se ofrece una función pura `fusionarHistoriales(local, remoto)` que une los intentos por materia evitando duplicados exactos (`tipo`, `nota`, `periodo`, `desincorporado`), preservando todo el progreso de ambos dispositivos sin pérdida silenciosa.

## 5. Flujo de UI
- En el popover de **Respaldo** (`src/ui/Respaldo.tsx`), se añade la sección **Sincronizar dispositivos**:
  - Sin llave activa: botón **"Activar sincronización"** (genera llave y sube historial actual) y opción **"Vincular con llave o enlace"**.
  - Con llave activa: muestra estado (`Sincronizado`, `Sincronizando...`, `Sin conexión` / `Error`), código QR escaneable con el enlace `#sync=<llave>`, botón para copiar llave/enlace y botón **"Desvincular este dispositivo"** (borra solo `sync-config` local, no borra el historial).
- Al abrir la app con `#sync=<llave>` en el hash de la URL:
  - Se limpia el hash de la barra de direcciones (`history.replaceState`) para no exponer la llave en capturas o historial accidentalmente.
  - Se descarga el historial remoto (si existe), se fusiona con el local si había datos previos, se guarda `sync-config` y se muestra confirmación discreta.
