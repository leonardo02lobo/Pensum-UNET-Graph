## ADDED Requirements

### Requirement: Desbloqueo progresivo de Actividades Deportivas
El sistema SHALL mostrar las actividades deportivas (`deportiva-1` a `deportiva-10`) de forma progresiva por etapas, ocultando las etapas posteriores a la siguiente actividad desbloqueada.

#### Scenario: Estudiante con Actividad Deportiva III aprobada
- **WHEN** el estudiante tiene `deportiva-3` aprobada y no tiene `deportiva-4` aprobada ni en curso
- **THEN** `deportiva-4` es visible y está disponible, mientras que `deportiva-5` hasta `deportiva-10` permanecen ocultas en el grafo, el plan y el buscador

#### Scenario: Estudiante sin actividades deportivas registradas
- **WHEN** el historial no contiene intentos aprobados ni en curso en el sector `deportiva`
- **THEN** solo `deportiva-1` es visible y `deportiva-2` hasta `deportiva-10` permanecen ocultas

### Requirement: Evaluación binaria para Servicio Comunitario
Los nodos de Servicio Comunitario (`seminario-servicio-comunitario`, `proyecto-servicio-comunitario` y `1000001`) SHALL evaluarse y mostrarse únicamente en modo **Aprobado** o **Reprobado**, sin escala numérica ni impacto en el índice académico.

#### Scenario: Registro de intento en Servicio Comunitario
- **WHEN** el usuario abre el formulario o panel de detalle de un nodo de Servicio Comunitario
- **THEN** la interfaz solo ofrece los modos **Aprobado** y **Reprobado**, sin selector de nota numérica ni otros tipos de intento

### Requirement: Vista de grafo exclusiva para desktop
La vista de grafo interactivo SHALL estar habilitada únicamente en pantallas de escritorio (`ancho >= 1024px`) y deshabilitada en móviles y tablets de baja resolución.

#### Scenario: Acceso desde móvil o tablet de baja resolución
- **WHEN** el ancho del viewport es menor a `1024px`
- **THEN** la opción de vista `Grafo` no está habilitada en la navegación y la aplicación muestra la vista `Plan`
