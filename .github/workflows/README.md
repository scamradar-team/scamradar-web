# Pipeline de calidad web

`ci.yml` ejecuta el trabajo `quality` en Ubuntu 24.04 con un máximo de
15 minutos. Se activa en cada push, pull request y ejecución manual. Solo
solicita lectura de contenido y desactiva la persistencia de credenciales.

1. Construye `validation` con `npm ci`, Vitest/Testing Library, mínimo global
   del 60 % en sentencias, ramas, funciones y líneas, y compilación TypeScript/Vite.
2. Construye `runtime` para verificar la imagen estática de producción.
3. Ejecuta `nginx -t` dentro de la imagen para validar su configuración.

Cada paso devuelve error al fallar. Las imágenes quedan en el runner de CI.
El [recorrido Playwright](../../tests/e2e/README.md) se ejecuta con el entorno
kind descartable, que aporta los servicios y datos requeridos por las pruebas.
