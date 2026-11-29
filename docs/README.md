# Navegación y verificación del recorrido

Esta carpeta documenta las pantallas de SR-T013, cómo se conectan y la evidencia de
verificación. Este archivo reúne rutas, estados, permisos y pasos de comprobación.
Los inventarios por archivo están en los README de src/api, pages, components,
features y tests.

## Rutas

| Ruta | Responsabilidad y conexión |
| --- | --- |
| /login, /register | Acceso GraphQL; sesión solo en memoria. |
| / | Inicio y navegación a casos e historial. |
| /cases/new | Oferta con validación; createCase devuelve el ID persistido. |
| /history | cases(page), cursores opacos y navegación por casos propios. |
| /cases/:caseId | case/analysis, puntuación orientativa, reglas versionadas, umbrales y evidencia textual. |
| /reports/new | createReport; permite dominio precargado mediante ?domain=. |
| /reports/:reportId | report(id), detalle privado y revisiones permitidas por el BFF. |
| /admin/reports | pendingReports/reviewReport; ADMIN, motivo y expectedVersion. |
| /tracking | followedDomains/followDomain/unfollowDomain. |
| /notifications | notifications/markNotificationRead, avisos con o sin dominio. |

Todas las rutas salvo acceso requieren sesión. La presentación administrativa se
oculta para USER y una ruta directa muestra Acceso restringido sin consultar
pendientes. El BFF conserva la autorización efectiva, incluso si el rol del
navegador está desactualizado. Ninguna operación acepta propietario del cliente.

## Evidencias y antecedentes

El detalle conserva los datos del análisis, sin recalcular pesos o umbrales.
Los antecedentes de dominio distinguen pendiente no verificado, validado y
descartado. Error de consulta, ausencia de antecedentes y puntuación cero son
estados distintos. Las ofertas, extractos, dominios e informes se presentan como
texto; no se ejecuta contenido ni se visitan enlaces de ofertas.

## Investigación y consulta periódica

Investigar usa startInvestigation con una clave aleatoria por solicitud lógica.
Si la respuesta de inicio o reintento es incierta, la acción manual reutiliza su
clave. Solo FAILED ofrece retryInvestigation; no se reintentan mutaciones
automáticamente. Se consultan PENDING/RUNNING cada cinco segundos mientras la
vista esté visible, sin superponer solicitudes. Error, estado terminal, salida o
fin de sesión detienen la consulta. Avisos y seguimiento siguen la misma pauta
de visibilidad/error.

El ID retornado se conserva en investigationId de la URL y en referencias de
memoria del contenedor autenticado, para retomar desde el historial durante la
sesión. No se guarda el token ni contenido privado en localStorage/sessionStorage.
Salir o recargar elimina la sesión; el enlace no concede autorización. El caso
del resultado debe coincidir antes de mostrar el informe o permitir reintento.
El informe presenta resumen, evidencia identificada, contradicciones, información
faltante y comprobaciones recomendadas; no existe interfaz de chat.

## Formularios y recuperación

Las entradas tienen etiquetas, límites, errores asociados y foco en campos
inválidos. Las rutas trasladan el foco al contenido principal y actualizan título.
La revisión exige un motivo y utiliza la versión consultada; CONFLICT ofrece
actualización manual y conserva el texto mientras se refresca el reporte.
Los errores del servidor se traducen sin mostrar detalles internos.

## Reproducción

La [regresión SR-T020](../tests/e2e/README.md) automatiza este recorrido y el
reintento de investigación con Chromium en el entorno descartable de kind.

Con un BFF que incluya los adaptadores de historial, reportes, seguimiento e
investigación, configurar VITE_GRAPHQL_URL y permitir el origen web en CORS_ORIGINS.
El navegador solo necesita acceso al endpoint GraphQL. Las instrucciones de
arranque Docker y validación del frontend están en el README principal.

Para comprobar manualmente en un entorno descartable:

1. Registrar un usuario temporal y verificar historial vacío.
2. Crear un caso con un dominio reservado .example.test y volver desde historial.
3. Comprobar puntuación, versiones, evidencias y ausencia de antecedentes diferenciada.
4. Reportar el dominio y comprobar su estado pendiente sin verificar.
5. Seguir el dominio; con una cuenta ADMIN preparada en el entorno de prueba,
   revisar el reporte con motivo. El registro público no asigna ADMIN.
6. Volver al usuario: comprobar el aviso real y marcarlo como leído.
7. Investigar el caso, observar sus estados y el informe; en una prueba controlada
   del proveedor comprobar fallo y reintento explícito del mismo trabajo.
8. Revisar teclado, vista pequeña, salida de sesión y denegación administrativa.

## Resultado comprobado

El 27 de noviembre de 2026, el target Docker validation aprobó 114 pruebas en
17 archivos, TypeScript y Vite. Cobertura: 92,50 % sentencias, 88,62 % ramas,
86,85 % funciones y 94,03 % líneas. No se excluyó lógica para elevar cobertura.
Las 18 operaciones se contrastaron con el SDL real del BFF y resultaron válidas.

Se ejecutó el recorrido anterior en navegador contra NestJS/Apollo, gRPC y REST
reales, servidor/cliente MCP sobre HTTP, RabbitMQ y PostgreSQL de cada servicio.
Se observaron casos propios y un historial vacío de otra cuenta ADMIN; validación
de formularios por teclado; reporte pendiente, posterior revisión con motivo y
aviso recibido/marcado; análisis disponible durante fallo del proveedor; estados
RUNNING, FAILED, PENDING y COMPLETED del trabajo, con reintento y mismo ID; informe
con referencias reales de las evidencias y del reporte. El historial retuvo la
referencia de investigación en la sesión. A 320 px no hubo desbordamiento
horizontal del detalle.

Las suites usan dobles explícitos en tests. En el recorrido integrado solo el
proveedor del modelo fue simulado mediante el fixture PolicyProvider existente
del investigador; el resto de servicios, transportes y persistencia fueron reales.
No se usaron credenciales externas ni se contactó al proveedor real. Las bases,
cuentas y secretos temporales del entorno se retiraron al finalizar.
