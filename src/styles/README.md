# Estilos

- `base.css`: integra Tailwind, define colores del tema, tipografía del sistema,
  botones, foco visible, enlace de salto, marca y etiquetas de estado.
- `access.css`: composición de acceso en dos columnas, formularios y estados;
  se convierte en una columna en pantallas de hasta 800 px.
- `workspace.css`: cabecera, navegación activa, contenedor y rutas pendientes;
  adapta navegación y enlaces al ancho disponible.

Importados por `main.tsx`; las clases conectan componentes y páginas sin recursos
remotos. Contraste, ayudas de formulario y foco son parte de la interfaz base.
Se respeta la preferencia de movimiento reducido.

- `cases.css`: formulario de oferta, dos columnas de contenido/guía y resultado,
  puntuación/bandas, texto de referencia y acciones. Adapta las columnas a pantallas
  pequeñas y permite partir IDs/URL largos; conserva tema y foco compartidos.

`journey.css` extiende la identidad visual existente para historial, evidencias,
formularios y avisos. Define paneles, estados diferenciados por texto/color,
retícula adaptable y navegación que admite pantallas pequeñas.

`tracking.css` complementa `journey.css` con columnas, tarjetas y ajustes móviles
para dominios seguidos y avisos; no reemplaza botones, paneles ni paginación común.
