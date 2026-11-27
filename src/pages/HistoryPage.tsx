import { useQuery } from '@apollo/client/react';
import { Link } from 'react-router-dom';
import { LIST_CASES } from '../api/history';
import { PageHeading, Pager, QueryState } from '../components/Journey';
import { useCursorPage } from '../features/shared/useCursorPage';
import { useInvestigationMemory } from '../features/investigations/InvestigationMemory';

export function HistoryPage() {
  const cursor = useCursorPage();
  const { jobs } = useInvestigationMemory();
  const { data, loading, error, refetch } = useQuery(LIST_CASES, { variables: { page: cursor.page }, notifyOnNetworkStatusChange: true });
  const statuses = { PENDING: 'Pendiente', ANALYZING: 'Analizando', COMPLETED: 'Analizado', FAILED: 'Fallido' };
  return <section className="journey-page">
    <PageHeading eyebrow="TUS CASOS" title="Retoma cada oferta." description="Tu historial privado conserva las ofertas y sus resultados." />
    <Link className="text-link" to="/cases/new">Registrar una oferta</Link>
    <QueryState loading={loading} error={error} onRetry={() => { void refetch().catch(() => {}); }} />
    {error && cursor.canPrevious && <button className="button button-secondary" onClick={cursor.reset}>Primera página</button>}
    {!loading && !error && data && <>
      {!data.cases.nodes.length && <p className="notice">Todavía no has registrado ofertas.</p>}
      <ul className="card-list">{data.cases.nodes.map((item) => <li className="panel" key={item.id}>
        <div className="section-heading"><h2><Link to={`/cases/${encodeURIComponent(item.id)}${jobs[item.id]
          ? `?investigationId=${encodeURIComponent(jobs[item.id])}` : ''}`}>{item.declaredSeller}</Link></h2>
          <span className="badge">{statuses[item.status]}</span></div>
        <p>{item.offerText.slice(0, 220)}</p><p className="field-hint">{item.domain ?? 'Sin dominio'} · {new Date(item.createdAt).toLocaleString('es-CL')}</p>
      </li>)}</ul>
      <Pager hasNextPage={data.cases.pageInfo.hasNextPage} canPrevious={cursor.canPrevious}
        onNext={() => cursor.next(data.cases.pageInfo.endCursor)} onPrevious={cursor.previous} />
    </>}
  </section>;
}
