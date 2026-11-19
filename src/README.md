# Aplicación web

`main.tsx` es la entrada sin argumentos: valida la URL pública, monta React con
BrowserRouter, sesión y Apollo; muestra un error de configuración saneado si la
URL es inválida. Importa los estilos globales. No exporta funciones.

- `app/`: proveedores de aplicación, rutas y foco después de navegar.
- `api/`: configuración GraphQL, transporte, documentos y traducción de errores.
- `session/`: estado efímero recibido del servidor; sin lógica de cuentas o JWT.
- `components/`: elementos visuales compartidos y contenedor con navegación.
- `features/`: formularios de acceso y oferta, validación de presentación y resultado inicial.
- `pages/`: acceso, inicio, nuevo caso, consulta de resultado e historial pendiente.
- `styles/`: tema, formularios, navegación y diseño adaptable.

Flujo: formulario → módulo `api/access` → Apollo → BFF; respuesta de sesión →
proveedor en memoria → navegación. Ningún componente accede a servicios internos.
