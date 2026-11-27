# Operaciones de reportes

- `report-types.ts`: `CreateReportInput`, `ReviewReportInput`, `ReportReview`,
  `Report` y `ReportConnection` reflejan campos, estados y paginación del SDL.
  `ReportsPageInput` reutiliza el tipo común de página.
- `reports.ts`: `CREATE_REPORT`, `GET_REPORT`, `PENDING_REPORTS` y `REVIEW_REPORT`
  son documentos GraphQL tipados que solicitan solo los campos del contrato.
  `createReport(client,input)` ejecuta el alta y retorna el reporte confirmado o
  propaga el error saneado de Apollo. No envía propietario, rol ni token como datos.

El contrato de referencia es `scamradar-bff/contracts/schema/reports.graphql` y
`operations.graphql`. Apollo envía la sesión Bearer por su contexto HTTP; las
permisos de acceso y propiedad se aplican en el BFF.
