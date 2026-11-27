# Composición y navegación

- `ApiProvider.tsx`: `ApiProvider({endpoint, children})` obtiene el token del
  contexto de sesión y envuelve hijos con ApolloProvider. Crea un cliente nuevo
  al cambiar URL/token y detiene el anterior al desmontar; no comparte caché entre
  sesiones. Depende de `api/client` y `session/SessionProvider`.
- `App.tsx`: `App()` retorna las rutas, actualiza el título y enfoca `main` al
  navegar. `RequireSession()` retorna Outlet o redirección a `/login`; es una
  barrera visual y no reemplaza autorización de servidor. Las rutas de caso
  renderizan NewCasePage/CasePage; HistoryPage consulta el historial privado. La página
  del caso se remonta al cambiar su ruta para aislar resultados. Incluye página no encontrada.

Depende de React Router, páginas y componentes. La aplicación requiere router,
SessionProvider y ApiProvider, compuestos en `src/main.tsx`.

`App.tsx` incorpora /history, /reports/new, /reports/:reportId, /tracking,
/notifications y /admin/reports. RequireAdministrator evita montar consultas
administrativas para USER; el BFF conserva la autorización efectiva. Cambios de
ruta mantienen título y foco en el contenido principal.
