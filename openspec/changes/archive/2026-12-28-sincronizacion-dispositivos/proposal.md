# Propuesta: Sincronización entre dispositivos sin inicio de sesión

## Problema
Actualmente el historial académico del estudiante se guarda exclusivamente en `localStorage` (`pensum-unet:historial`). Si el estudiante usa más de un dispositivo (por ejemplo, teléfono y laptop) o limpia los datos del navegador, debe exportar e importar archivos `.json` manualmente cada vez que registra notas nuevas.

Se necesita una forma de sincronizar el historial entre dispositivos del mismo usuario **sin requerir registro por correo, contraseñas ni inicio de sesión**, evitando fricción y sin almacenar datos académicos legibles en un servidor.

## Solución propuesta (Opción 1: Llave de Sincronización + QR + Cifrado E2E)
1. **Local-first intacto**: La aplicación sigue funcionando en `localStorage` desde el primer momento sin pedir cuenta ni login.
2. **Llave de sincronización secreta**: El usuario puede generar una llave aleatoria de 256 bits (representada en base64url y como código QR / enlace `#sync=<llave>`).
3. **Cifrado de extremo a extremo (Web Crypto API)**:
   - El servidor solo recibe un `syncId` (hash SHA-256 de la llave con separación de dominio) y un payload cifrado con AES-256-GCM.
   - El servidor nunca conoce la llave secreta ni puede leer o modificar el historial académico.
4. **Sincronización continua y resolución simple**:
   - Al vincular un segundo dispositivo (escaneando el QR, abriendo el enlace `#sync=...` o pegando la llave), el dispositivo descarga, descifra y fusiona/carga el historial.
   - Cada cambio posterior en `historial` se sincroniza automáticamente en segundo plano con control de versión optimista (`revision`).
5. **Backend mínimo en Vercel**:
   - Endpoint `/api/sync` (`GET` y `PUT`) respaldado por Postgres (`@neondatabase/serverless` usando `DATABASE_URL` / `POSTGRES_URL`).

## No-objetivos
- No se implementa registro de usuarios por correo, recuperación por email ni Passkeys/WebAuthn.
- No se reemplaza `localStorage` ni el respaldo manual Exportar/Importar JSON (siguen funcionando offline).
