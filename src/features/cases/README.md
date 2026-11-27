# Registro de oferta y resultado inicial

- `validation.ts`: OfferValues/OfferErrors describen formulario y errores por
  campo. validateOffer(values) retorna errores de presencia, longitud y URL HTTP/S
  sin credenciales; toOfferInput(values) recorta y omite enlace vacío. No evalúa riesgo.
- `errors.ts`: caseErrorCode(error) obtiene el código GraphQL o HTTP 429;
  getCaseError(error,creating?) retorna mensajes públicos en español
  según código GraphQL/HTTP. No expone mensajes internos y reconoce incertidumbre
  de una creación fallida para evitar reenvíos automáticos.
- `OfferForm.tsx`: OfferForm() compone campos accesibles, valida/enfoca el primer
  error, conserva datos al fallar y bloquea envíos duplicados. Crea mediante Apollo
  y navega al ID confirmado. Ignora respuestas al abandonar el formulario.
- `InitialResult.tsx`: InitialResult({analysis}) muestra el resultado recibido o
  su ausencia; presenta puntuación, banda, reglas y versión sin calcular riesgo.
  Explica que ausencia de señales no garantiza seguridad.

Dependen de api/cases, componentes compartidos, Apollo y React Router. No abren
URL de oferta, implementan JWT ni consultan servicios internos.

`EvidencePanel.tsx`: recibe el análisis y presenta umbrales, versiones, pesos,
identificadores y extractos como texto, sin ejecutar contenido de la oferta.
`DomainReportsPanel.tsx`: recibe dominio y consulta antecedentes paginados por
GraphQL. Distingue pendientes no verificados, validados y descartados; ofrece alta
de reporte con el dominio preseleccionado. Error y vacío son estados diferentes.
