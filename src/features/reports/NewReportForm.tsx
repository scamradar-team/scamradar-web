import { useState, type FormEvent } from 'react';
import { useMutation } from '@apollo/client/react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CREATE_REPORT } from '../../api/reports';
import { FormField } from '../../components/FormField';
import { reportError } from './errors';
import { toCreateReportInput, validateReport, type ReportErrors, type ReportValues } from './validation';

const empty: ReportValues = { domain: '', description: '', declaredSeller: '' };
export function NewReportForm() {
  const [searchParams] = useSearchParams();
  const [values, setValues] = useState(() => ({ ...empty, domain: searchParams.get('domain') ?? '' }));
  const [errors, setErrors] = useState<ReportErrors>({});
  const [notice, setNotice] = useState('');
  const [create, { loading }] = useMutation(CREATE_REPORT);
  const navigate = useNavigate();
  function update(field: keyof ReportValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setNotice('');
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const invalid = validateReport(values);
    setErrors(invalid);
    if (Object.keys(invalid).length) {
      const field = Object.keys(invalid)[0];
      event.currentTarget.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
      return;
    }
    setNotice('');
    try {
      const result = await create({ variables: { input: toCreateReportInput(values) } });
      const id = result.data?.createReport.id;
      if (!id) throw new Error('Sin confirmación');
      navigate(`/reports/${encodeURIComponent(id)}`);
    } catch (error) { setNotice(reportError(error)); }
  }
  return <form className="panel field-stack report-form" onSubmit={submit} noValidate>
    <FormField id="report-domain" name="domain" label="Dominio" placeholder="ejemplo.cl"
      autoComplete="url" maxLength={253} value={values.domain} error={errors.domain}
      hint="Escribe el hostname sin https:// ni una ruta. No abriremos el sitio."
      onChange={(event) => update('domain', event.target.value)} />
    <div className="form-field"><label htmlFor="report-description">Descripción</label>
      <textarea id="report-description" name="description" rows={6} maxLength={5000}
        aria-invalid={Boolean(errors.description)}
        aria-describedby={`report-description-help report-description-count${errors.description ? ' report-description-error' : ''}`}
        value={values.description} onChange={(event) => update('description', event.target.value)} />
      <p id="report-description-help" className="field-hint">Describe qué observaste en el dominio.</p>
      <p id="report-description-count" className="field-hint">{values.description.length} de 5000 caracteres</p>
      {errors.description && <p id="report-description-error" className="field-error" role="alert">{errors.description}</p>}
    </div>
    <FormField id="report-seller" name="declaredSeller" label="Vendedor declarado (opcional)"
      maxLength={200} value={values.declaredSeller} error={errors.declaredSeller}
      onChange={(event) => update('declaredSeller', event.target.value)} />
    {notice && <div className="notice" role="alert">{notice}</div>}
    <button className="button button-primary" type="submit" disabled={loading}>
      {loading ? 'Enviando reporte…' : 'Enviar reporte'}
    </button>
  </form>;
}
