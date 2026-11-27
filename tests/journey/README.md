# Pruebas del recorrido y comportamiento compartido

`shared.test.tsx` prueba polling visible, solicitudes sin superposición, parada por
error/inactividad y limpieza; verifica navegación de cursores mediante renderHook.
`history.test.tsx` ejecuta navegación, errores públicos, paginación y rechazo visual
de moderación para USER. Usa fetch con respuestas ficticias identificadas en el test;
no demuestra por sí solo integración con un BFF desplegado.

Dependencias: Vitest, Testing Library, providers reales de sesión/Apollo y fixtures
de tests/cases. Se ejecutan en el target Docker `validation` con el resto de la suite.

`evidence.test.tsx` distingue estados de antecedentes, conserva advertencias y verifica
que extractos se rendericen como texto. `memory.test.tsx` comprueba referencias
por caso y su eliminación al desmontar el contenedor de sesión.
