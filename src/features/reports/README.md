# Reportes

- `NewReportForm.tsx`: formulario accesible de dominio, descripción y vendedor
  opcional; precarga `?domain=` si viene desde antecedentes, valida antes de mutar
  y navega al ID confirmado. El dominio se usa como texto y no se visita.
- `ReportDetail.tsx`: consulta un ID y presenta detalles, estado administrativo,
  revisiones y acciones de recuperación.
- `AdminReportsPage.tsx`: consulta pendientes solo si `useSession()` indica ADMIN;
  cada formulario envía decisión, motivo y la versión recibida.
- `ReportsPage.tsx`: exporta `NewReportPage`, `ReportDetailPage` y
  `AdminReportsPage` para que el router las monte en sus rutas dedicadas.
- `ReportUI.tsx`: muestra estados administrativos sin afirmar que el dominio o
  vendedor sean seguros, y formatea fechas recibidas.
- `ReportsPage.tsx`: expone los tres componentes de ruta; `NewReportPage()` añade
  encabezado y `NewReportForm`, mientras `ReportDetailPage()` y `AdminReportsPage()`
  se exportan desde sus módulos especializados.
- `validation.ts`: valida hostname, límites de texto y motivo; convierte a los
  inputs del SDL sin incluir identidad o rol.
- `errors.ts`: convierte conflicto y demás errores conocidos en mensajes seguros.

Las páginas usan `api/reports.ts`, Apollo Client, `useSession`, React Router,
`FormField` y los estados comunes de `components/Journey.tsx`. No abren el dominio,
no enlazan ofertas y no sustituyen las comprobaciones de permisos del BFF.
