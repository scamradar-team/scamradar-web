# Componentes compartidos

- `Brand.tsx`: `Brand({light?})` retorna la marca tipográfica con un símbolo SVG
  decorativo propio; `light` adapta el contraste a fondos oscuros.
- `FormField.tsx`: `FormField({id,label,error?,hint?,...inputProps})` retorna etiqueta,
  input y ayudas vinculadas por ID. Gestiona `aria-invalid`/`aria-describedby` y
  visibilidad de contraseña mediante botón con estado anunciado. Props de input
  controlan valor, eventos, longitud, autocompletado y deshabilitado.
- `AppLayout.tsx`: `AppLayout()` retorna cabecera, navegación, enlace de salto,
  Outlet y pie. `Salir` descarta la sesión local mediante `useSession`.

Dependencias: React, React Router, sesión y clases de `styles`. No realizan
solicitudes ni validan credenciales o propiedad de recursos.

`Journey.tsx`: `PageHeading(eyebrow,title,description?)` presenta la cabecera;
`QueryState(loading,error,onRetry?)` muestra carga o error saneado con reconsulta;
`Pager(hasNextPage,canPrevious,onNext,onPrevious)` presenta navegación accesible.
`AppLayout` incorpora reportes, seguimiento y avisos; solo ADMIN ve Revisión.

AppLayout monta InvestigationMemoryProvider alrededor del contenedor autenticado;
las referencias de trabajos se conservan al cambiar de vista y se eliminan cuando
el contenedor se desmonta al terminar la sesión.
