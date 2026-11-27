import { useState, type FormEvent } from 'react';
import { useMutation } from '@apollo/client/react';
import { FOLLOW_DOMAIN } from '../../api/tracking';
import { trackingError } from './errors';
import { domainError, normalizeDomain } from './validation';

export function FollowDomainForm({ onFollowed }: { onFollowed: () => void }) {
  const [domain, setDomain] = useState('');
  const [validation, setValidation] = useState('');
  const [failure, setFailure] = useState('');
  const [success, setSuccess] = useState('');
  const [follow, { loading }] = useMutation(FOLLOW_DOMAIN);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const error = domainError(domain);
    setValidation(error ?? '');
    setFailure('');
    setSuccess('');
    if (error) { document.getElementById('tracking-domain')?.focus(); return; }
    try {
      const normalized = normalizeDomain(domain)!;
      await follow({ variables: { input: { domain: normalized } } });
      setDomain('');
      setSuccess(`Ahora sigues ${normalized}.`);
      onFollowed();
    } catch (requestError) { setFailure(trackingError(requestError)); }
  }

  return <form className="panel tracking-form field-stack" onSubmit={submit} noValidate aria-busy={loading}>
    <h2>Seguir un dominio</h2>
    <p>Recibe avisos cuando se valide un reporte sobre ese dominio.</p>
    <label htmlFor="tracking-domain">Dominio</label>
    <input id="tracking-domain" name="domain" value={domain} maxLength={253} autoComplete="off"
      placeholder="tienda.example.cl" aria-invalid={Boolean(validation)}
      aria-describedby={validation ? 'tracking-domain-error' : 'tracking-domain-hint'}
      disabled={loading} onChange={(event) => setDomain(event.target.value)} />
    <span className="field-hint" id="tracking-domain-hint">Escribe solo el hostname, sin https:// ni rutas.</span>
    {validation && <p className="notice notice-error" id="tracking-domain-error" role="alert">{validation}</p>}
    {failure && <p className="notice notice-error" role="alert">{failure}</p>}
    {success && <p className="notice notice-success" role="status">{success}</p>}
    <button className="button button-primary" type="submit" disabled={loading}>
      {loading ? 'Guardando…' : 'Seguir dominio'}
    </button>
  </form>;
}
