# Investigación de un caso

- `InvestigationPanel.tsx`: `InvestigationPanel({caseId})` inicia el trabajo,
  consulta su estado y ofrece reintento explícito solo desde `FAILED`. Guarda el
  ID de investigación en `investigationId` de la query URL para restaurar el informe;
  el BFF sigue validando la propiedad del caso. Crea una
  clave UUID una vez por solicitud lógica y la conserva ante errores de red. Usa
  `useVisiblePolling` cada cinco segundos solo mientras está `PENDING` o `RUNNING`;
  una falla de consulta detiene el refresco automático.
- `ReportView.tsx`: `ReportView({report})` presenta resumen, evidencias con fuente e
  identificador, contradicciones, información faltante y comprobaciones recomendadas
  como texto. No crea enlaces ni ejecuta acciones externas.
- `errors.ts`: `getInvestigationError(error)` traduce errores GraphQL a mensajes
  españoles seguros; no muestra mensajes, trazas ni respuestas internas.

Depende de `api/investigations.ts`, Apollo Client y `features/shared/useVisiblePolling`.
La identidad y propiedad se validan en el BFF. El panel no recalcula riesgo ni incluye
chat, seguimiento o suscripciones.


`InvestigationMemory.tsx` define `InvestigationMemoryProvider` y
`useInvestigationMemory()`: conserva referencias caso→trabajo devueltas por el BFF
mientras el contenedor autenticado esté montado. `remember(caseId,jobId)` actualiza
una referencia; `jobs` permite al historial retomar el informe sin crear otro trabajo.
Se destruye al salir o vencer la sesión; no guarda tokens ni escribe en storage.
El identificador también viaja en `investigationId` de la URL para restaurar la
consulta. Un informe de otro caso nunca se presenta como resultado del caso actual.
