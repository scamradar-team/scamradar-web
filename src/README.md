# Aplicación web

`main.tsx` es la entrada sin argumentos: valida la URL pública, monta React con
BrowserRouter, sesión y Apollo; muestra un error de configuración saneado si la
URL es inválida. Importa los estilos globales. No exporta funciones.

- `app/`: proveedores de aplicación, rutas y foco después de navegar.
- `api/`: configuración GraphQL, transporte, documentos y traducción de errores.
- `session/`: estado efímero recibido del servidor; sin lógica de cuentas o JWT.
- `components/`: elementos visuales compartidos y contenedor con navegación.
- `features/`: formulario de acceso y validación de presentación.
- `pages/`: composición visual de acceso, inicio y secciones pendientes.
- `styles/`: tema, formularios, navegación y diseño adaptable.

Flujo: formulario → módulo `api/access` → Apollo → BFF; respuesta de sesión →
proveedor en memoria → navegación. Ningún componente accede a servicios internos.
