# Pruebas de creación y consulta

- `helpers.tsx`: resultFixture es un caso/análisis ficticio. AuthenticatedApp()
  instala una sesión doble únicamente para pruebas. renderCaseApp(path?,fetcher?)
  monta router, sesión y Apollo y retorna render/fetcher. El transporte es simulado.
- `validation.test.ts`: presencia, longitudes, URL, variables recortadas, códigos
  públicos y saneamiento de errores desconocidos/HTTP 429.
- `form.test.tsx`: validación/foco, teclado, variables/Bearer, ID recuperado,
  carga, bloqueo de duplicados y conservación de datos ante fallos sin reintento.
- `result.test.tsx`: carga, puntuación/reglas, contenido no ejecutable, ausencia de
  análisis, recuperación de error y nueva consulta sin repetir creación.

Ejecutar npm run test:coverage o el target Docker validation. Los callbacks hacen
aserciones con Testing Library/Vitest; los dobles no son integración real. El
recorrido real de navegador y su reproducción están en docs/cases.md del BFF.
