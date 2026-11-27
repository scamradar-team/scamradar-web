import { useQuery } from '@apollo/client/react';
import { Link } from 'react-router-dom';
import { DOMAIN_REPORTS } from '../../api/history';
import { Pager, QueryState } from '../../components/Journey';
import { useCursorPage } from '../shared/useCursorPage';

export function DomainReportsPanel({ domain }: { domain: string }) {
  const cursor = useCursorPage();
  const { data, loading, error, refetch } = useQuery(DOMAIN_REPORTS,
    { variables: { domain, page: cursor.page }, notifyOnNetworkStatusChange: true });
  const labels = { PENDING: 'Pendiente · no verificado', VALIDATED: 'Validado', DISCARDED: 'Descartado' };
  return <section className="panel" aria-labelledby="domain-reports-title">
    <h2 id="domain-reports-title">Antecedentes de {domain}</h2>
    <p>La ausencia de antecedentes no significa que la oferta sea segura.</p>
    <QueryState loading={loading} error={error} onRetry={() => { void refetch().catch(() => {}); }} />
    {!loading && !error && data && <>
      {!data.domainReports.nodes.length && <p>No se encontraron reportes de este dominio.</p>}
      <ul className="card-list">{data.domainReports.nodes.map((report) => <li key={report.id}>
        <span className={`badge badge-${report.status.toLowerCase()}`}>{labels[report.status]}</span>
        <p className="field-hint">Reporte {report.id} · {new Date(report.createdAt).toLocaleString('es-CL')}</p>
        {report.reviewedAt && <p>Revisado: {new Date(report.reviewedAt).toLocaleString('es-CL')}</p>}
      </li>)}</ul>
      <Pager hasNextPage={data.domainReports.pageInfo.hasNextPage} canPrevious={cursor.canPrevious}
        onNext={() => cursor.next(data.domainReports.pageInfo.endCursor)} onPrevious={cursor.previous} />
    </>}
    <Link className="text-link" to={`/reports/new?domain=${encodeURIComponent(domain)}`}>Reportar este dominio</Link>
  </section>;
}
