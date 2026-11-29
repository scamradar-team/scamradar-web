# ScamRadar Web

Interfaz web desarrollada con React y TypeScript.

Incluye navegación, formularios de registro/inicio de sesión, cliente Apollo y
contenedor inicial. Se comunica exclusivamente con el BFF mediante GraphQL.

Incluye acceso, historial y detalle privados con evidencias, antecedentes, reportes,
revisión administrativa, seguimiento, avisos e investigación sin chat mediante Apollo.
La puntuación y las decisiones pertenecen a los servicios; el navegador las presenta.

## Arranque con Docker

Requisitos: Docker y Docker Compose. Desde esta carpeta:

```bash
docker compose up --build
```

Abrir `http://localhost:5173`. Se publica solo en la interfaz local. Para detener:
`docker compose down`. No se levantan servicios de negocio ni bases de datos.

`compose.yaml` pasa `VITE_GRAPHQL_URL`, por defecto `http://localhost:3000/graphql`.
Para cambiarla, copiar `.env.example` a `.env` y ajustar la dirección del BFF;
recrear el contenedor. La URL la utiliza el navegador, no la red interna Docker.
En otro origen, el BFF debe permitir explícitamente el origen del frontend.
Usar HTTPS en despliegue; las variables `VITE_*` son públicas y nunca llevan secretos.

## Verificación

```bash
docker build --target validation -t scamradar-web-validation .
docker build --target runtime --tag scamradar-web:runtime .
```

`validation` ejecuta Vitest/Testing Library, exige un 60 % de cobertura en
sentencias, ramas, funciones y líneas y compila TypeScript/Vite. Las pruebas
unitarias usan dobles de transporte identificados en `tests`. GitHub Actions
construye ambos targets y valida Nginx con el [pipeline web](.github/workflows/README.md).

Con Node.js 24, ejecutar `npm ci`, `npm run test:coverage` y `npm run build`.
`npm run preview` sirve el compilado para revisión local. La
[regresión Playwright](tests/e2e/README.md) se ejecuta con los servicios reales
del despliegue descartable de kind y un fixture explícito del proveedor externo
del investigador.

### Imagen de producción

`runtime` sirve el compilado con Nginx sin privilegios en el puerto 8080. El
cliente usa `/graphql` por defecto. La entrada del despliegue debe enviar esa
ruta al BFF. Si el BFF tiene un origen propio, pasar su URL con
`--build-arg VITE_GRAPHQL_URL=...` y configurar el origen web en el CORS del BFF.
El [servidor estático](nginx/README.md) documenta las rutas y cabeceras.

### Verificación local del 29 de noviembre de 2026

Los targets de validación y producción y la imagen de Playwright se construyeron
con Docker. Vitest aprobó 114 pruebas en 17 archivos. Cobertura global del 92,50 %
en sentencias, 88,62 % en ramas, 86,85 % en funciones y 94,03 % en líneas.
Una prueba fallida y umbrales temporales de 100 % produjeron código de salida 1
en contenedores descartables. El servidor estático respondió en rutas internas
y devolvió 404 para un asset ausente. Chromium arrancó en la imagen de pruebas y
detectó los dos escenarios con `--list`.

En kind, Chromium aprobó ambos escenarios en 18,7 s. El primero comprobó fallo
controlado del proveedor, conservación del análisis y reintento del mismo
trabajo. El segundo comprobó acceso, resultado, reporte, moderación con motivo,
aviso leído e informe de investigación con el reporte validado. El entorno usó
los servicios, transportes y bases reales. El proveedor externo del investigador
se sustituyó por el fixture documentado.

## Archivos y estructura

- `index.html`: documento raíz en español y metadatos de acceso.
- `package.json` / `package-lock.json`: tareas, dependencias y versiones resueltas.
- `tsconfig.json`: tipado estricto de componentes, configuración y pruebas unitarias.
- `tsconfig.e2e.json`: tipado separado para Playwright.
- `vite.config.ts`: React, Tailwind, entorno de pruebas y umbral de cobertura.
- `playwright.config.ts`: entorno Chromium, tiempos límite y capturas de fallo.
- `Dockerfile`: targets de desarrollo, validación, compilación e imagen estática.
- `Dockerfile.e2e`: imagen del ejecutor de Playwright con Chromium y Node.js 24.
- `compose.yaml`: arranque del frontend; `.dockerignore` limita el contexto.
- `.env.example`: única variable pública, URL GraphQL.
- [src](src/README.md): aplicación y separación de responsabilidades.
- [tests](tests/README.md): validación, errores, navegación y dobles de prueba.

## Contrato y sesión

Los campos `login(input: LoginInput!)` y `register(input: RegisterInput!)`
consumen el contrato GraphQL 2.0.0 definido en `scamradar-bff/contracts`. Ambas
solicitan `accessToken`, `expiresAt` y `account { id email role }`.
Registro envía solo correo y contraseña; la confirmación no sale del formulario.
No se envía propietario ni rol elegido por el cliente.

La sesión vive en memoria: recargar exige iniciar sesión. El token se transmite
sin crearlo, decodificarlo ni verificarlo en el navegador. La fecha `expiresAt`
descarta la sesión visual al vencer. Salir borra la sesión local; no revoca el
token en el servidor. No hay renovación automática ni reintentos de mutaciones.
Las rutas protegidas son navegación visual; la autorización efectiva corresponde
al BFF y a los servicios. Apollo no conserva resultados de acceso en caché.

Rutas públicas: `/login`, `/register`. Contenedor con sesión: `/`.
Rutas de casos: `/cases/new` registra una oferta; `/cases/:caseId` recupera el
caso, resultado y evidencias. `/history` consulta casos propios paginados.
`/reports/new` y `/reports/:reportId` crean y consultan reportes; `/admin/reports`
permite revisión con motivo y versión para ADMIN. `/tracking` y `/notifications`
conectan seguimiento y avisos. No se implementan cuentas ni reglas de riesgo en el navegador.
La guía del recorrido y sus verificaciones está en [docs](docs/README.md).

El formulario envía offerText, declaredSeller y offerUrl opcional mediante
CreateCaseInput. Tras confirmar el ID, consulta case(id) y analysis(caseId).
La URL se muestra como texto; nunca se visita. Las consultas periódicas se pausan en segundo plano, al salir, ante errores o
al alcanzar estados terminales. La recuperación de errores de consulta es manual; una creación incierta no se reintenta automáticamente.
Operaciones tipadas y campos: `src/api/cases.ts` y `src/api/README.md`.

Para el recorrido real, configurar VITE_GRAPHQL_URL con la URL del BFF y permitir
el origen del frontend en CORS_ORIGINS del BFF. El entorno conjunto reproducible
está documentado en `scamradar-bff/docs/cases.md`. El 16 de noviembre de 2026 se
verificó en navegador registro, creación y recuperación reales con PostgreSQL,
resultado 40/MEDIUM, nueva consulta del mismo ID y caso 0/LOW con advertencia de
seguridad. También se comprobó teclado y vista de 320 px sin desbordamiento.
La validación Docker aprobó 74 pruebas, compilación y 97,43 % de líneas cubiertas.

El código del proyecto conserva su [licencia MIT](LICENSE). La dependencia de
pruebas `@playwright/test` usa Apache-2.0. La imagen de pruebas conserva los
archivos `LICENSE` y `NOTICE` del paquete y los avisos incluidos con Chromium.
La imagen web conserva los avisos de la distribución base de Nginx. No se agregan
fuentes, imágenes o servicios externos.

## Recorrido completo · SR-T013

Verificación del 27 de noviembre de 2026: 114 pruebas aprobadas en Docker,
compilación correcta y cobertura de líneas del 94,03 %. Las 18 operaciones Apollo
se validaron contra el esquema real del BFF. En navegador se comprobó el recorrido
con análisis, reportes, tracking, investigador, RabbitMQ y tres PostgreSQL reales;
solo el proveedor del modelo fue simulado de forma identificada para provocar
fallo y recuperación. Detalles, navegación y reproducción en [docs](docs/README.md).
