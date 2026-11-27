import { useState, type FormEvent } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { PENDING_REPORTS, REVIEW_REPORT } from '../../api/reports';
import { useSession } from '../../session/SessionProvider';
import { useCursorPage } from '../shared/useCursorPage';
import { PageHeading, Pager, QueryState } from '../../components/Journey';
import type { Report, ReviewDecision } from '../../api/report-types';
import { ReportDate, ReportStatusBadge } from './ReportUI';
import { reportError } from './errors';
import { toReviewInput, validateReview } from './validation';

export function AdminReportsPage() {
  const { session } = useSession();
  const isAdmin = session?.account.role === 'ADMIN';
  const cursor = useCursorPage();
  const { data, loading, error, refetch } = useQuery(PENDING_REPORTS, {
    variables: { page: cursor.page }, skip: !isAdmin,
    notifyOnNetworkStatusChange: true,
  });
  if (!isAdmin) return <section className="journey-page">
    <PageHeading eyebrow="REVISIÓN" title="Acceso restringido" />
    <p role="alert" className="notice">Esta página está disponible solo para administradores.</p>
  </section>;
  const refresh = () => { void refetch().catch(() => {}); };
  const connection = data?.pendingReports;
  return <section className="journey-page">
    <PageHeading eyebrow="ADMINISTRACIÓN / REPORTES" title="Revisar reportes pendientes"
      description="La revisión registra una decisión y un motivo. No certifica la seguridad del dominio." />
    <QueryState loading={loading && !data} error={error} onRetry={refresh} />
    {!error && connection && <>
      {connection.nodes.length === 0 ? <p className="notice">No hay reportes pendientes en esta página.</p>
        : <ul className="card-list">{connection.nodes.map((report) => <li className="panel report-card" key={report.id}>
          <ReportReviewForm report={report} onRefresh={refresh} refreshing={loading} />
        </li>)}</ul>}
      <Pager hasNextPage={connection.pageInfo.hasNextPage} canPrevious={cursor.canPrevious}
        onNext={() => cursor.next(connection.pageInfo.endCursor)} onPrevious={cursor.previous} />
    </>}
  </section>;
}

function ReportReviewForm({ report, onRefresh, refreshing }: { report: Report; onRefresh: () => void; refreshing: boolean }) {
  const [decision, setDecision] = useState<ReviewDecision>('VALIDATED');
  const [reason, setReason] = useState('');
  const [validation, setValidation] = useState('');
  const [notice, setNotice] = useState('');
  const [review, { loading }] = useMutation(REVIEW_REPORT);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const issue = validateReview({ decision, reason });
    setValidation(issue ?? '');
    if (issue) { event.currentTarget.querySelector('textarea')?.focus(); return; }
    setNotice('');
    try {
      await review({ variables: { input: toReviewInput(report.id, report.version, { decision, reason }) } });
      onRefresh();
    } catch (error) { setNotice(reportError(error)); }
  }
  return <>
    <div className="section-heading"><div><h2>{report.domain}</h2><ReportDate value={report.createdAt} /></div>
      <ReportStatusBadge status={report.status} /></div>
    <p className="report-copy">{report.description}</p>
    <p className="field-hint">Vendedor declarado: {report.declaredSeller || 'Sin información declarada'}</p>
    <form className="field-stack" onSubmit={submit} noValidate>
      <label htmlFor={`decision-${report.id}`}>Decisión</label>
      <select id={`decision-${report.id}`} value={decision} onChange={(event) => setDecision(event.target.value as ReviewDecision)}>
        <option value="VALIDATED">Validar reporte</option><option value="DISCARDED">Descartar reporte</option>
      </select>
      <label htmlFor={`reason-${report.id}`}>Motivo de la revisión</label>
      <textarea id={`reason-${report.id}`} rows={3} maxLength={2000} value={reason}
        aria-invalid={Boolean(validation)} aria-describedby={`review-hint-${report.id}${validation ? ` review-error-${report.id}` : ''}`}
        onChange={(event) => { setReason(event.target.value); setValidation(''); }} />
      <p id={`review-hint-${report.id}`} className="field-hint">Versión consultada: {report.version}. Si cambió, actualiza antes de reintentar.</p>
      {validation && <p id={`review-error-${report.id}`} role="alert" className="field-error">{validation}</p>}
      {notice && <div className="notice" role="alert">{notice}
        {notice.startsWith('El reporte cambió') && <button className="button button-secondary" type="button" onClick={onRefresh}>
          Actualizar reportes
        </button>}
      </div>}
      <button className="button button-secondary" type="submit" disabled={loading || refreshing}>
        {loading ? 'Guardando revisión…' : 'Guardar revisión'}
      </button>
    </form>
  </>;
}
