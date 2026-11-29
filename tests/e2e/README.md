# Regresión en navegador · SR-T020

Las dos pruebas usan Chromium y hacen todas las operaciones de producto desde
la interfaz compilada. El BFF, los servicios, sus transportes y bases de datos
pertenecen al entorno descartable de kind. El entorno sustituye explícitamente
al proveedor externo de modelo del investigador por el fixture `PolicyProvider`.
La suite cambia su modo desde el endpoint exclusivo de verificación. Usa el
endpoint GraphQL normal del despliegue para registro, consultas y mutaciones.

## Archivos

- `journey.spec.ts` comprueba acceso privado, registro, login, historial, creación
  de caso, resultado inicial con evidencias, reporte pendiente del mismo dominio,
  seguimiento, moderación administrativa, aviso persistido y su lectura, informe
  de investigación y salida de sesión. `createReport(page, domain)` devuelve
  la ruta del nuevo reporte. `followDomain(page, domain)`,
  `validateReport(page, domain)` y `markDomainNotification(page, domain)` ejecutan
  y comprueban su acción en pantalla. La moderación usa otro contexto de navegador.
- `investigation-retry.spec.ts` activa un fallo del proveedor, verifica el error y
  conserva el resultado inicial, lo recupera con el botón de reintento y verifica
  que el informe corresponde al mismo identificador de investigación. Restablece el
  proveedor al finalizar incluso si falla una aserción.
- `fixtures.ts` prepara datos aislados. `requireEnvironment(name)` lee una variable
  obligatoria. `administratorCredentials()` obtiene las credenciales temporales.
  `participant()` devuelve credenciales, un dominio `.example.test` y vendedor
  únicos. `enterAccount(page, credentials, mode)` completa el formulario de acceso
  y comprueba que la sesión abre el espacio privado.
  `setProviderFailure(request, fail)` envía `PUT` autenticado con `{ fail }` y
  exige una respuesta 2xx. El token del control se usa desde el proceso de pruebas.
- `offer.ts` contiene los localizadores `initialResult(page)` e
  `investigationPanel(page)` para las regiones accesibles. `registerOffer(page,
  seller, domain)` registra la oferta, espera puntuación y evidencia y devuelve su
  ruta. `expectInvestigationReport(page)` exige estado completado con resumen y
  evidencia consultada.

## Ejecución reproducible

Usar la guía `docs/quality.md` del repositorio vecino `scamradar-bff` para crear el
entorno kind y ejecutar el Job que inyecta las credenciales descartables. La imagen
contiene Chromium y Node.js 24. El host requiere Docker y las herramientas del
entorno kind para ese flujo.

```bash
docker build -f Dockerfile.e2e -t scamradar-web:quality-e2e .
docker run --rm scamradar-web:quality-e2e npm run test:e2e -- --list
```

Para ejecución manual desde un entorno con Node.js 24 y Chromium de Playwright
instalado, usar `npm ci`, `npx playwright install chromium` y `npm run test:e2e`.
`npm run test:e2e:typecheck` comprueba el código de pruebas por separado.

| Variable | Uso |
| --- | --- |
| `E2E_BASE_URL` | URL de la aplicación accesible desde Chromium. Por defecto `http://127.0.0.1:8080`. La investigación necesita HTTPS o un origen local considerado seguro por Chromium. |
| `E2E_ADMIN_EMAIL`, `E2E_ADMIN_PASSWORD` | Cuenta administradora temporal, creada en el entorno de pruebas. |
| `E2E_PROVIDER_CONTROL_URL` | URL interna del control de fallos del fixture del investigador. |
| `E2E_PROVIDER_CONTROL_TOKEN` | Token efímero Bearer para el control de fallos. |

`playwright.config.ts` ejecuta un trabajador sin reintentos automáticos, con
aserciones que esperan cambios del DOM. Guarda capturas de fallo en
`test-results/e2e`, excluido de Git y del contexto Docker. Las trazas y el video
están desactivados para evitar registrar credenciales o JWT. Usar solo datos
sintéticos, conservar las capturas en el entorno de prueba y destruir las cuentas,
datos y secretos temporales al terminar la verificación.
