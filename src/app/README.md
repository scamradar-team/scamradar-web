# Composición y navegación

- `ApiProvider.tsx`: `ApiProvider({endpoint, children})` obtiene el token del
  contexto de sesión y envuelve hijos con ApolloProvider. Crea un cliente nuevo
  al cambiar URL/token y detiene el anterior al desmontar; no comparte caché entre
  sesiones. Depende de `api/client` y `session/SessionProvider`.
- `App.tsx`: `App()` retorna las rutas, actualiza el título y enfoca `main` al
  navegar. `RequireSession()` retorna Outlet o redirección a `/login`; es una
  barrera visual y no reemplaza autorización de servidor. Las rutas de caso e
  historial renderizan únicamente avisos pendientes. Incluye página no encontrada.

Depende de React Router, páginas y componentes. La aplicación requiere router,
SessionProvider y ApiProvider, compuestos en `src/main.tsx`.
