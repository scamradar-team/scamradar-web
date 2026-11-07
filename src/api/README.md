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

Dependencias: Apollo Client, GraphQL y fetch. Contrato de referencia: GraphQL v1
del BFF. No se duplican reglas de riesgo ni contratos de servicios internos.
