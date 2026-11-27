# Pruebas de reportes

- `helpers.tsx`: `renderReportView(element,role,mocks,path?)` monta React Router,
  SessionProvider y Apollo `MockedProvider` con operaciones/variables identificadas;
  `SessionSeed` instala una sesión ficticia solo para la prueba.
- `validation.test.ts`: valida dominio, límites, normalización y captura del
  `expectedVersion` sin realizar solicitudes.
- `pages.test.tsx`: verifica formulario/variables Apollo, detalle seguro, errores
  saneados, omisión de pendientes para USER, moderación ADMIN y conflicto con
  actualización manual que conserva el motivo escrito.

Ejecutar desde scamradar-web con `npm test -- tests/reports`. Los mocks son datos
locales y no validan los permisos del servicio desplegado.
