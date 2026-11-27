# Funcionalidades de interfaz

- `access/`: formularios y validación de presentación de registro/inicio.
- `cases/`: oferta, resultado, evidencias y antecedentes distinguidos por estado.
- `reports/`: alta, detalle privado y revisión administrativa con motivo/versión.
- `tracking/`: dominios seguidos y avisos paginados, mutaciones y errores.
- `investigations/`: trabajo e informe sin chat, reintento explícito y referencias
  en memoria para retomar desde el historial durante la sesión.
- `shared/`: consulta periódica visible sin superposición y navegación de cursores.

Cada carpeta documenta sus componentes y funciones. Consumen exclusivamente GraphQL
mediante Apollo y componentes compartidos. No ejecutan reglas de riesgo ni sustituyen
la autorización de los servicios.
