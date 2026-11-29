# Servidor estático de producción

El target `runtime` del Dockerfile copia estos archivos y los recursos generados
por Vite a la imagen Nginx unprivileged. Nginx sirve por el puerto TCP 8080 con
UID y GID 101.

- `default.conf` configura la raíz estática, devuelve 404 para assets inexistentes
  e implementa el fallback a `index.html` para rutas del navegador.
- `security-headers.conf` configura CSP, `nosniff`, protección contra iframes,
  política de referencia y políticas de cámara, micrófono y geolocalización.
  La política permite conexiones HTTP(S) para compilaciones con un endpoint BFF
  de otro origen. El BFF debe permitir explícitamente el origen web en ese caso.

El parámetro de compilación `VITE_GRAPHQL_URL` puede ser una URL HTTP(S) pública
del BFF o `/graphql`. Con `/graphql`, la entrada del despliegue debe enviar esa
ruta al BFF. El endpoint se resuelve durante el build. Configurar TLS en la
entrada del despliegue.
