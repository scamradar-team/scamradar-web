# Registro e inicio

- `validation.ts`: `AccessValues` incluye email, password y confirmation.
  `FieldErrors` relaciona campo con mensaje. `validateAccess(values, mode)` retorna
  errores de correo (requerido, formato básico, máximo 254), contraseña (1–128 al
  iniciar, 12–128 al registrar) y confirmación de registro. No recorta contraseñas.
  Es validación de presentación; el servidor debe validar nuevamente.
- `AccessForm.tsx`: `AccessForm({mode})` retorna el formulario controlado.
  `update(field,value)` cambia valores y limpia errores del campo/solicitud.
  `handleSubmit(event)` valida, enfoca el primer error, bloquea envíos concurrentes,
  invoca `submitAccess`, guarda la sesión recibida y navega al contenedor.
  Muestra carga/errores accesibles; ignora respuestas si el formulario se desmontó.
  Cambiar entre login y registro remonta el formulario y elimina credenciales.

Dependencias: React, Apollo, React Router, `api`, `session` y `FormField`.
La confirmación nunca se envía al BFF; no se aceptan rol ni propietario.
