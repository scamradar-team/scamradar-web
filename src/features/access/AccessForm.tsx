import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useApolloClient } from '@apollo/client/react';
import { Link, useNavigate } from 'react-router-dom';
import { submitAccess, type AccessMode } from '../../api/access';
import { getAccessError } from '../../api/errors';
import { FormField } from '../../components/FormField';
import { useSession } from '../../session/SessionProvider';
import { validateAccess, type AccessValues, type FieldErrors } from './validation';

export function AccessForm({ mode }: { mode: AccessMode }) {
  const register = mode === 'register';
  const client = useApolloClient();
  const { startSession } = useSession();
  const navigate = useNavigate();
  const [values, setValues] = useState<AccessValues>({ email: '', password: '', confirmation: '' });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failure, setFailure] = useState('');
  const [loading, setLoading] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const busy = useRef(false);
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  function update(field: keyof AccessValues, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
    setFailure('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const nextErrors = validateAccess(values, mode);
    setErrors(nextErrors);
    setFailure('');
    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      form.current?.querySelector<HTMLInputElement>(`#${firstError}`)?.focus();
      return;
    }
    busy.current = true;
    setLoading(true);
    try {
      const session = await submitAccess(client, mode, { email: values.email.trim(), password: values.password });
      if (!active.current) return;
      startSession(session);
      navigate('/', { replace: true });
    } catch (error) {
      if (active.current) setFailure(getAccessError(error));
    } finally {
      busy.current = false;
      if (active.current) setLoading(false);
    }
  }

  return <form ref={form} onSubmit={handleSubmit} noValidate aria-busy={loading}>
    <FormField id="email" label="Correo electrónico" type="email" autoComplete="email"
      name="email" required maxLength={254} value={values.email} error={errors.email} disabled={loading}
      onChange={(event) => update('email', event.target.value)} />
    <FormField id="password" label="Contraseña" type="password" name="password" required
      autoComplete={register ? 'new-password' : 'current-password'} maxLength={128}
      hint={register ? 'Entre 12 y 128 caracteres. Puedes usar una frase.' : undefined}
      value={values.password} error={errors.password} disabled={loading}
      onChange={(event) => update('password', event.target.value)} />
    {register && <FormField id="confirmation" label="Confirmar contraseña" type="password"
      name="confirmation" required autoComplete="new-password" maxLength={128}
      value={values.confirmation} error={errors.confirmation} disabled={loading}
      onChange={(event) => update('confirmation', event.target.value)} />}
    {Object.values(errors).some(Boolean) && <p role="alert" className="form-notice">Revisa los campos indicados.</p>}
    {failure && <p role="alert" className="form-notice">{failure}</p>}
    <button type="submit" className="button button-primary" disabled={loading}>
      {loading ? 'Enviando…' : register ? 'Crear cuenta' : 'Iniciar sesión'}
      <span aria-hidden="true">{loading ? '◌' : '↗'}</span>
    </button>
    <p className="loading-status" role="status">{loading ? 'Espera mientras procesamos tu solicitud.' : ''}</p>
    <p className="switch-access">{register ? '¿Ya tienes cuenta?' : '¿Es tu primera visita?'}{' '}
      <Link to={register ? '/login' : '/register'}>{register ? 'Inicia sesión' : 'Crea una cuenta'}</Link>
    </p>
  </form>;
}
