# Pruebas de investigación

- `fixtures.ts`: `investigationFixture(status,overrides)` crea respuestas
  tipadas ficticias para estados del BFF; `reportFixture` contiene un informe
  de ejemplo sin llamadas externas.
- `panel.test.tsx`: MockedProvider verifica solicitud de inicio, estados
  pendientes/en curso/completados/fallidos, consulta manual tras error, reintento
  explícito e idempotencia. Comprueba activación del polling a cinco segundos;
  las reglas de visibilidad se verifican en las pruebas del hook compartido.

Las respuestas son locales y no demuestran disponibilidad del agente o del BFF real.
