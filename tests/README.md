# Pruebas de interfaz y transporte simulado

Ejecutar `npm run test:coverage` o construir el target Docker `validation`.
Vitest usa jsdom, React Testing Library y user-event. Se exige 60 % en statements,
branches, functions y lines de todos los archivos propios de `src`, sin excluir
lógica de aplicación para aumentar cobertura.

- `setup.ts`: registra matchers y limpieza de DOM, globals, spies y temporizadores.
- `helpers.tsx`: `sessionFixture()` devuelve una sesión ficticia de 15 minutos;
  `jsonResponse(body,status?)` crea una respuesta HTTP simulada;
  `renderApp(path?,fetcher?)` monta router/proveedores y reemplaza fetch solo para
  pruebas. Retorna utilidades de render y el doble de transporte.
- `validation.test.ts`: formatos/límites de acceso, URL de servicio y traducción
  saneada de errores públicos GraphQL/HTTP.
- `api.test.ts`: dobles fetch verifican variables exactas del contrato, Bearer,
  omisión de cookies, ausencia de caché, sesiones ausentes y errores parciales.
- `access.test.tsx`: validación/foco, confirmación, teclado/Enter, visibilidad de
  contraseña, carga, errores saneados, bloqueo de duplicados y cambio de formulario.
- `navigation.test.tsx`: entrada, historial y rutas privadas, foco/título, salida local,
  falta de sesión, red fallida y respuesta tardía de un formulario abandonado.
- `session.test.tsx`: `SessionProbe({expiresAt?})` prueba el proveedor mediante
  una interacción local; comprueba expiración, fechas inválidas, desmontaje y
  ausencia de persistencia. No crea ni valida tokens reales.

Los callbacks de prueba reciben los casos indicados y hacen aserciones; no
exportan servicios. Todos los accesos exitosos de pruebas usan datos ficticios.
Estos dobles no demuestran integración real con el BFF o cuentas. Ningún doble
se importa desde la aplicación y no existe un modo de acceso simulado en producción.

`cases/` documenta y prueba el formulario, sus operaciones Apollo, resultados
y recuperación de errores usando dobles de transporte identificados.

`tracking/` prueba normalización de hostnames sin URL, variables de las cinco
operaciones, estados vacíos/error/reintento, mutaciones de seguimiento y lectura
de avisos con dominio nullable. No sustituye la integración contra servicios reales.


`reports/` usa MockedProvider con operaciones y variables explícitas para probar
validaciones, permisos de interfaz, estados de reporte y conflictos de revisión.




`investigations/` usa MockedProvider para comprobar estados, informes, claves
idempotentes, errores y activación del polling de cinco segundos. La visibilidad
del documento se prueba por separado en el hook compartido.

`journey/` comprueba evidencias, navegación de historial, visibilidad/errores del
polling y referencias de investigación aisladas por sesión. La verificación real
por navegador y los resultados Docker están en docs/README.md.

[`e2e/`](e2e/README.md) contiene la regresión automatizada en Chromium para el
despliegue descartable de kind. Playwright ejecuta estas pruebas y Vitest cubre
los archivos de `src` con la suite unitaria.
