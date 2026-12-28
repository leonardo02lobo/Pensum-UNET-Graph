# sincronizacion-dispositivos Specification

## Purpose
TBD - created by archiving change sincronizacion-dispositivos. Update Purpose after archive.
## Requirements
### Requirement: Cifrado y derivación de llaves en cliente
El cliente SHALL derivar `syncId` y `encKey` a partir de `syncKey` usando funciones hash criptográficas con separación de dominio, de modo que el servidor nunca reciba `syncKey` ni texto plano del historial.

#### Scenario: Cifrar y descifrar un historial
- **WHEN** se cifra un `Historial` válido con una `syncKey` y luego se descifra con la misma `syncKey`
- **THEN** se recupera exactamente el mismo `Historial`
- **AND** si se intenta descifrar con una `syncKey` distinta, la operación falla de forma controlada.

### Requirement: Fusión sin pérdida al vincular dispositivos
Al vincular un dispositivo o resolver un conflicto de revisión, los intentos de ambos dispositivos SHALL combinarse sin duplicar registros idénticos.

#### Scenario: Fusión de historiales disjuntos y solapados
- **WHEN** se ejecuta `fusionarHistoriales(local, remoto)` con intentos propios en local, propios en remoto y un intento idéntico compartido
- **THEN** el resultado contiene todos los intentos de ambos sin duplicar el intento compartido.

### Requirement: Sincronización vía API y manejo de errores
La aplicación SHALL seguir funcionando offline con `localStorage` aunque `/api/sync` no esté disponible o falle.

#### Scenario: Vinculación por URL `#sync=<llave>`
- **WHEN** el usuario abre la aplicación con `#sync=<llave>` en el hash
- **THEN** la aplicación lee la llave, limpia el hash de la URL, sincroniza con el servidor y actualiza el estado local sin perder datos previos.

