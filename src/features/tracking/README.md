# Seguimiento de dominios y avisos

- `TrackingPage.tsx` consulta `followedDomains` con cursor y polling visible; deja
  reintentar errores y permite seguir o dejar de seguir dominios.
- `FollowDomainForm.tsx` valida hostname, normaliza minúsculas/IDNA mediante URL
  del navegador y llama `followDomain`; nunca acepta ni envía una URL.
- `FollowedDomainList.tsx` presenta los resultados públicos y llama
  `unfollowDomain` por dominio; la propiedad queda en el servidor.
- `NotificationsPage.tsx` pagina `notifications`, separa avisos leídos/no leídos
  y refresca cada cinco segundos solo mientras la página está visible y sin error.
- `NotificationCard.tsx` conserva `domain: null` como aviso sin dominio y permite
  marcar como leído mediante `markNotificationRead`.
- `validation.ts` retorna el hostname canónico o `null`; `errors.ts` traduce códigos
  GraphQL conocidos a texto español genérico; `useCursorPage` y
  `useVisiblePolling` se importan desde `features/shared/`.

Las páginas usan `api/tracking.ts`, Apollo, componentes Journey compartidos y
`styles/tracking.css`. No leen ni envían IDs de usuario: el BFF determina el sujeto
desde la sesión autenticada.
