# ScamRadar Web

Interfaz web desarrollada con React y TypeScript.

Incluye navegación, formularios de registro/inicio de sesión, cliente Apollo y
contenedor inicial. Se comunica exclusivamente con el BFF mediante GraphQL.

Incluye sesiones reales y creación/consulta de casos privados mediante Apollo.
Muestra identificador y resultado inicial recibido del servicio de análisis.
El historial conserva su aviso pendiente.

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
```

La construcción ejecuta Vitest/Testing Library con cobertura mínima del 60 % en
todas las métricas y compila TypeScript/Vite. Las pruebas usan dobles de transporte
identificados en `tests`; no demuestran integración real. No hay dobles en la aplicación.

Alternativa con Node.js 24: `npm ci`, `npm run dev`, `npm run test:coverage` y
`npm run build`. `npm run preview` sirve el compilado para revisión local.
Sin variable de entorno, el cliente usa `/graphql` en el mismo origen; requiere
un proxy del despliegue, no incluido aquí. Vite integra Tailwind CSS.

## Archivos y estructura

- `index.html`: documento raíz en español y metadatos de acceso.
- `package.json` / `package-lock.json`: tareas, dependencias y versiones resueltas.
- `tsconfig.json`: tipado estricto de componentes, configuración y pruebas.
- `vite.config.ts`: React, Tailwind, entorno de pruebas y umbral de cobertura.
- `Dockerfile`: targets de desarrollo y validación; no configura publicación.
- `compose.yaml`: arranque del frontend; `.dockerignore` limita el contexto.
- `.env.example`: única variable pública, URL GraphQL.
- [src](src/README.md): aplicación y separación de responsabilidades.
- [tests](tests/README.md): validación, errores, navegación y dobles de prueba.

## Contrato y sesión

Las mutaciones `Login(input: LoginInput!)` y `Register(input: RegisterInput!)`
consumen el contrato GraphQL v1 definido en `scamradar-bff/contracts`. Ambas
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
caso y resultado. `/history` conserva el aviso pendiente. No se implementan cuentas
ni reglas de riesgo en el navegador.

El formulario envía offerText, declaredSeller y offerUrl opcional mediante
CreateCaseInput. Tras confirmar el ID, consulta case(id) y analysis(caseId).
La URL se muestra como texto; nunca se visita. La recuperación de errores de
consulta es manual; una creación incierta no se reintenta automáticamente.
Operaciones tipadas y campos: `src/api/cases.ts` y `src/api/README.md`.

Para el recorrido real, configurar VITE_GRAPHQL_URL con la URL del BFF y permitir
el origen del frontend en CORS_ORIGINS del BFF. El entorno conjunto reproducible
está documentado en `scamradar-bff/docs/cases.md`. El 16 de noviembre de 2026 se
verificó en navegador registro, creación y recuperación reales con PostgreSQL,
resultado 40/MEDIUM, nueva consulta del mismo ID y caso 0/LOW con advertencia de
seguridad. También se comprobó teclado y vista de 320 px sin desbordamiento.
La validación Docker aprobó 74 pruebas, compilación y 97,43 % de líneas cubiertas.

Se conserva la licencia MIT. No se agregan fuentes, imágenes o servicios externos.
