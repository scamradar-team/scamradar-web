# Páginas

- `AccessPage.tsx`: `AccessPage({mode})` compone identidad visual, introducción y
  formulario; `mode` distingue login/register. Redirige al inicio si ya existe
  sesión. Depende de `AccessForm`, `Brand`, sesión y router.
- `WorkspacePage.tsx`: `WorkspacePage()` presenta el contenedor inicial con
  enlaces a caso e historial, ambos identificados como próximos. No consulta datos.
- `PendingPage.tsx`: `PendingPage({kind})` recibe `case | history`, explica que
  la sección todavía no funciona y ofrece volver al inicio. No crea ni carga casos.

Todos retornan elementos React; dependen de estilos y navegación compartidos.
