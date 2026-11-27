# Páginas

- `AccessPage.tsx`: `AccessPage({mode})` compone identidad visual, introducción y
  formulario; `mode` distingue login/register. Redirige al inicio si ya existe
  sesión. Depende de `AccessForm`, `Brand`, sesión y router.
- `WorkspacePage.tsx`: `WorkspacePage()` presenta el contenedor inicial con
  acceso a nueva oferta e historial privado. No consulta datos.
- `PendingPage.tsx`: `PendingPage({kind})` recibe `case | history`, explica que
  la sección está pendiente. Es un componente legado sin rutas activas; no crea ni carga casos.

Todos retornan elementos React; dependen de estilos y navegación compartidos.

- `NewCasePage.tsx`: NewCasePage() compone OfferForm y explicación del registro privado.
- `CasePage.tsx`: CasePage() toma caseId de la ruta y usa GET_CASE_RESULT con
  Apollo. Muestra carga, error saneado con reconsulta manual, ID, oferta y resultado
  inicial. retry() vuelve a consultar sin crear casos; URL/texto se renderizan como texto.

`HistoryPage.tsx` consulta los casos propios con Apollo y cursores del BFF, maneja
carga/error/vacío y enlaza al detalle mediante ID opaco.
`CasePage.tsx` integra evidencias, antecedentes por dominio e investigación. Solo
consulta periódicamente estados de caso PENDING/ANALYZING sin errores y con vista
visible. `WorkspacePage` enlaza al historial operativo.
