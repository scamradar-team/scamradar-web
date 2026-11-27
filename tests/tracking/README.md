# Pruebas de seguimiento

- `helpers.tsx`: crea un fetch GraphQL simulado por `operationName` y monta la
  página con Router, sesión ficticia y `ApiProvider`.
- `validation.test.ts`: comprueba normalización y rechazo de URL, ruta, usuario y
  dirección IPv4.
- `pages.test.tsx`: verifica consulta fallida con reintento, estado vacío,
  validación local, error GraphQL de seguimiento, mutación y refresco; también
  comprueba lectura, estado del aviso y dominio ausente.

Ejecutar con `npm test -- tests/tracking`. Los dobles solo verifican la interfaz y
las variables GraphQL; no prueban autorización ni persistencia del BFF.
