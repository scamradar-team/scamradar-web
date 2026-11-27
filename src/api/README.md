# Acceso a datos

- `config.ts`: `getGraphqlUrl(value?)` recibe la variable pública opcional y
  devuelve `/graphql` o URL HTTP/HTTPS absoluta. Rechaza protocolos, credenciales,
  fragmentos o direcciones inválidas con un error de configuración.
- `client.ts`: `createApiClient(endpoint, token?, fetcher?)` retorna ApolloClient
  con HttpLink POST, credenciales de cookies omitidas y Bearer solo si existe token.
  `fetcher` permite sustituir el transporte en pruebas. Consultas y mutaciones
  usan `no-cache`; se mantiene la política predeterminada de Apollo que rechaza
  errores GraphQL y no acepta éxito parcial. No hay reintentos automáticos.
- `access.ts`: `Credentials`, `Account`, `AccessSession` y `AccessMode` representan
  el contrato público. `LOGIN`/`REGISTER` son documentos tipados. `submitAccess(client,
  mode, input)` devuelve una promesa de sesión o propaga error; solo envía email y
  password. El hash, validación de credenciales y asignación de roles son del servicio.
- `errors.ts`: `getAccessError(error)` devuelve un mensaje español según código
  GraphQL o HTTP 429. Para errores desconocidos/red devuelve texto genérico;
  nunca muestra directamente mensajes o trazas recibidos.

Dependencias: Apollo Client, GraphQL y fetch. Contrato de referencia: GraphQL 2.0.0
del BFF. No se duplican reglas de riesgo ni contratos de servicios internos.

## Casos privados

- `case-types.ts`: OfferInput define texto/vendedor/enlace opcional; CaseSummary
  representa los campos públicos de caso; InitialAnalysis contiene resultado
  inicial, banda, versión, fecha y reglas; CaseResult combina caso y análisis nullable.
- `cases.ts`: CREATE_CASE es TypedDocumentNode con input CreateCaseInput y devuelve
  id. GET_CASE_RESULT recibe id y obtiene case(id) con id, offerText, declaredSeller,
  offerUrl, domain, status, createdAt, updatedAt y analysis(caseId) con id, caseId,
  score, band, rulesVersion, completedAt y activatedRules {id description version weight evidenceIds}, thresholds y evidence.
  createCase(client,input) retorna Promise<string> con ID confirmado o propaga
  error; nunca añade propietario, rol o identidad a las variables.

Estados CaseStatus: PENDING/ANALYZING/COMPLETED/FAILED; bandas LOW/MEDIUM/HIGH,
siempre recibidos del BFF. Análisis null significa resultado aún no disponible.
Errores: BAD_USER_INPUT, UNAUTHENTICATED, NOT_FOUND, SERVICE_UNAVAILABLE, TIMEOUT,
RATE_LIMITED e INTERNAL_ERROR se presentan de forma saneada en features/cases.
Los documentos consumen GraphQL 2.0.0; no se replican protos o reglas de analysis.

## Recorrido completo

`journey-types.ts` define `PageInput`, `PageInfo` y `Connection<T>` compatibles con
GraphQL. `journey-errors.ts` expone `getJourneyError(error)` para errores públicos
saneados; no reproduce texto interno del servidor.
`history.ts`: `LIST_CASES` recibe página privada; `DOMAIN_REPORTS` recibe dominio y
página, y conserva estados pendientes, validados y descartados con sus fechas.
`cases.ts` consulta también umbrales, versiones/pesos de reglas, referencias y
extractos de evidencia, tipados en `case-types.ts`. No recalcula puntuación.

## Seguimiento y avisos

- `tracking-types.ts`: define páginas/cursor, conexiones, dominios seguidos y
  avisos recibidos del BFF; `Notification.domain` es nullable.
- `tracking.ts`: TypedDocumentNode `FOLLOWED_DOMAINS`, `NOTIFICATIONS`,
  `FOLLOW_DOMAIN`, `UNFOLLOW_DOMAIN` y `MARK_NOTIFICATION_READ` reflejan las cinco
  operaciones GraphQL públicas. No envía identidad, usuario ni rol; Apollo añade
  el Bearer de la sesión vigente.


## Reportes

`report-types.ts` refleja el SDL de Report/Review y paginación. `reports.ts` define
`CREATE_REPORT`, `GET_REPORT`, `PENDING_REPORTS`, `REVIEW_REPORT` y el helper
`createReport(client,input)`. Los documentos y variables coinciden con
`scamradar-bff/contracts/schema/reports.graphql`; la identidad viaja en el header
Bearer configurado por Apollo, no dentro de las variables.

## Recorrido completo

`journey-types.ts` define `PageInput`, `PageInfo` y `Connection<T>` compatibles con
GraphQL. `journey-errors.ts` expone `getJourneyError(error)` para errores públicos
saneados; no reproduce texto interno del servidor.
`history.ts`: `LIST_CASES` recibe página privada; `DOMAIN_REPORTS` recibe dominio y
página, y conserva estados pendientes, validados y descartados con sus fechas.
`cases.ts` consulta también umbrales, versiones/pesos de reglas, referencias y
extractos de evidencia, tipados en `case-types.ts`. No recalcula puntuación.

## Seguimiento y avisos

- `tracking-types.ts`: define páginas/cursor, conexiones, dominios seguidos y
  avisos recibidos del BFF; `Notification.domain` es nullable.
- `tracking.ts`: TypedDocumentNode `FOLLOWED_DOMAINS`, `NOTIFICATIONS`,
  `FOLLOW_DOMAIN`, `UNFOLLOW_DOMAIN` y `MARK_NOTIFICATION_READ` reflejan las cinco
  operaciones GraphQL públicas. No envía identidad, usuario ni rol; Apollo añade
  el Bearer de la sesión vigente.


## Recorrido completo

`journey-types.ts` define `PageInput`, `PageInfo` y `Connection<T>` compatibles con
GraphQL. `journey-errors.ts` expone `getJourneyError(error)` para errores públicos
saneados; no reproduce texto interno del servidor.
`history.ts`: `LIST_CASES` recibe página privada; `DOMAIN_REPORTS` recibe dominio y
página, y conserva estados pendientes, validados y descartados con sus fechas.
`cases.ts` consulta también umbrales, versiones/pesos de reglas, referencias y
extractos de evidencia, tipados en `case-types.ts`. No recalcula puntuación.

## Investigaciones

- `investigation-types.ts`: `Investigation`, `InvestigationReport` y sus tipos
  representan estado, intento, error y resultado tipado de GraphQL 2.0.0.
- `investigations.ts`: `START_INVESTIGATION` envía caseId y clave idempotente;
  `RETRY_INVESTIGATION` envía investigationId y una clave nueva por intento;
  `GET_INVESTIGATION` consulta una investigación por ID. Los tres son
  `TypedDocumentNode` y piden los campos del SDL BFF, sin propietario cliente.
