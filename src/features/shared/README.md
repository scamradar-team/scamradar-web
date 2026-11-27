# Comportamiento compartido

`useVisiblePolling.ts`: `useVisiblePolling(refresh, active, intervalMs=5000)` programa
consultas únicamente cuando la vista está visible y el estado lo requiere. Impide
superposiciones, detiene consultas tras un rechazo y limpia temporizador/listener
al desmontar. La pantalla desactiva `active` cuando tiene error o estado terminal.
`refresh` devuelve la promesa de consulta; no se reintentan mutaciones.

`useCursorPage.ts`: `useCursorPage()` devuelve `page`, `canPrevious`, `next(cursor)`,
`previous()` y `reset()`. Mantiene cursores opacos en memoria, con tamaño 20;
no interpreta identidades ni fabrica cursores del servidor.
