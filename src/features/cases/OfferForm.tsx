import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useApolloClient } from '@apollo/client/react';
import { useNavigate } from 'react-router-dom';
import { createCase } from '../../api/cases';
import { FormField } from '../../components/FormField';
import { getCaseError } from './errors';
import { toOfferInput, validateOffer, type OfferErrors, type OfferValues } from './validation';

export function OfferForm() {
  const client = useApolloClient();
  const navigate = useNavigate();
  const [values, setValues] = useState<OfferValues>({ offerText: '', declaredSeller: '', offerUrl: '' });
  const [errors, setErrors] = useState<OfferErrors>({});
  const [failure, setFailure] = useState('');
  const [loading, setLoading] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const busy = useRef(false);
  const active = useRef(true);
  useEffect(() => { active.current = true; return () => { active.current = false; }; }, []);
  function update(field: keyof OfferValues, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
    setFailure('');
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const nextErrors = validateOffer(values);
    setErrors(nextErrors);
    setFailure('');
    const firstError = Object.keys(nextErrors)[0];
    if (firstError) { form.current?.querySelector<HTMLElement>(`#${firstError}`)?.focus(); return; }
    busy.current = true;
    setLoading(true);
    try {
      const id = await createCase(client, toOfferInput(values));
      if (active.current) navigate(`/cases/${encodeURIComponent(id)}`);
    } catch (error) {
      if (active.current) setFailure(getCaseError(error, true));
    } finally {
      busy.current = false;
      if (active.current) setLoading(false);
    }
  }
  return <form ref={form} onSubmit={submit} noValidate aria-busy={loading} className="offer-form">
    <div className="form-field">
      <label htmlFor="offerText">Texto de la oferta</label>
      <p className="field-hint" id="offerText-hint">Copia las condiciones y lo que te solicitan. No incluyas contraseñas ni códigos personales.</p>
      <textarea id="offerText" name="offerText" value={values.offerText} required maxLength={10000}
        rows={8} disabled={loading} aria-invalid={Boolean(errors.offerText)}
        aria-describedby={`offerText-hint${errors.offerText ? ' offerText-error' : ''}`}
        onChange={(event) => update('offerText', event.target.value)} />
      {errors.offerText && <p className="field-error" id="offerText-error">{errors.offerText}</p>}
    </div>
    <FormField id="declaredSeller" label="Vendedor declarado" name="declaredSeller" required maxLength={200}
      hint="El nombre que aparece en la oferta; no confirma su identidad."
      value={values.declaredSeller} error={errors.declaredSeller} disabled={loading}
      onChange={(event) => update('declaredSeller', event.target.value)} />
    <FormField id="offerUrl" label="Enlace de la oferta (opcional)" name="offerUrl" type="url" maxLength={2048}
      hint="Se guarda como referencia. No se abrirá ni se visitará."
      value={values.offerUrl} error={errors.offerUrl} disabled={loading}
      onChange={(event) => update('offerUrl', event.target.value)} />
    {Object.values(errors).some(Boolean) && <p role="alert" className="form-notice">Revisa los campos indicados.</p>}
    {failure && <p role="alert" className="form-notice">{failure}</p>}
    <button type="submit" className="button button-primary" disabled={loading}>
      {loading ? 'Registrando oferta…' : 'Evaluar oferta'}<span aria-hidden="true">↗</span>
    </button>
    <p role="status" className="loading-status">{loading ? 'Espera mientras guardamos el caso y consultamos sus señales.' : ''}</p>
  </form>;
}
