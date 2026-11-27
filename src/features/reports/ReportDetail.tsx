import { useQuery } from '@apollo/client/react';
import { Link, useParams } from 'react-router-dom';
import { GET_REPORT } from '../../api/reports';
import { PageHeading, QueryState } from '../../components/Journey';
import { ReportDate, ReportStatusBadge } from './ReportUI';

export function ReportDetailPage() {
  const { reportId = '' } = useParams();
  const { data, loading, error, refetch } = useQuery(GET_REPORT, { variables: { id: reportId }, skip: !reportId });
  const retry = () => { void refetch().catch(() => {}); };
  if (loading || error || !data) return <section className="journey-page">
    <PageHeading eyebrow="REPORTES / DETALLE" title="Tu reporte" />
    <QueryState loading={loading} error={error} onRetry={retry} />
    {!loading && !error && !data && <p role="alert">No pudimos consultar el reporte.</p>}
  </section>;
  const report = data.report;
  return <section className="journey-page">
    <PageHeading eyebrow="REPORTES / DETALLE" title="Reporte del dominio"
      description="El estado refleja la revisión administrativa del reporte." />
    <article className="panel report-detail">
      <div className="section-heading"><h2>{report.domain}</h2><ReportStatusBadge status={report.status} /></div>
      <dl><dt>Descripción</dt><dd className="report-copy">{report.description}</dd>
        <dt>Vendedor declarado</dt><dd>{report.declaredSeller || 'Sin información declarada'}</dd>
        <dt>Enviado</dt><dd><ReportDate value={report.createdAt} /></dd>
        <dt>Versión</dt><dd>{report.version}</dd></dl>
      {report.reviews.length > 0 && <section aria-labelledby="report-reviews-title">
        <h3 id="report-reviews-title">Historial de revisión</h3>
        <ul className="card-list">{report.reviews.map((review, index) => <li key={`${review.reviewedAt}-${index}`}>
          <strong>{review.decision === 'VALIDATED' ? 'Validado administrativamente' : 'Descartado administrativamente'}</strong>
          <p>{review.reason}</p><ReportDate value={review.reviewedAt} />
        </li>)}</ul>
      </section>}
      <p className="field-hint">Una revisión administrativa no certifica la identidad del vendedor ni la seguridad del sitio.</p>
    </article>
    <div className="page-actions"><Link className="text-link" to="/reports/new">Crear otro reporte</Link></div>
  </section>;
}
