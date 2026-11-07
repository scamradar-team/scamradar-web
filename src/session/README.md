# Sesión de presentación

`SessionProvider.tsx` contiene `SessionContextValue`, `SessionProvider({children})`
y `useSession()`. El proveedor conserva `AccessSession | null` en memoria,
expone `startSession(session)` y `endSession()`, y cancela su temporizador al
cambiar o desmontar. Usa `expiresAt` del servidor para descartar el estado visual;
una fecha vencida o inválida lo descarta inmediatamente.

`useSession()` retorna el contexto y lanza error si falta el proveedor. Depende
de React y del tipo `AccessSession` de `api/access`; no consulta el backend.
No usa almacenamiento persistente, cookies ni interpretación de JWT. No concede
permisos por rol: esa responsabilidad sigue en el servidor.
