import { useQuery } from '@apollo/client/react';
import { Link, useParams } from 'react-router-dom';
import { GET_CASE_RESULT } from '../api/cases';
import { InitialResult } from '../features/cases/InitialResult';
import { getCaseError } from '../features/cases/errors';
import { EvidencePanel } from '../features/cases/EvidencePanel';
import { DomainReportsPanel } from '../features/cases/DomainReportsPanel';
import { InvestigationPanel } from '../features/investigations/InvestigationPanel';
import { useVisiblePolling } from '../features/shared/useVisiblePolling';

export function CasePage() {
  const { caseId = '' } = useParams();
  const { data, loading, error, refetch } = useQuery(GET_CASE_RESULT, { variables: { id: caseId }, notifyOnNetworkStatusChange: true });
  useVisiblePolling(() => refetch(), !loading && !error && Boolean(data && ['PENDING', 'ANALYZING'].includes(data.case.status)));
  const retry = () => { void refetch().catch(() => {}); };
  if (loading) return <section className="case-page"><p role="status">Consultando el caso…</p></section>;
  if (error || !data) return <section className="case-page">
    <h1>No pudimos consultar el caso</h1><p role="alert" className="form-notice">{getCaseError(error)}</p>
    <button className="button button-secondary" onClick={retry}>Volver a consultar</button>
    <Link className="text-link" to="/cases/new">Registrar otra oferta</Link>
  </section>;
  const item = data.case;
  const statuses = { PENDING: 'Pendiente', ANALYZING: 'Analizando', COMPLETED: 'Analizado', FAILED: 'Fallido' };
  return <section className="case-page">
    <header className="case-heading"><span className="eyebrow">01 / TU CASO</span><h1>La oferta, a la vista.</h1>
      <p className="case-id">Identificador del caso: <span>{item.id}</span></p></header>
    <div className="case-grid"><section className="offer-review" aria-labelledby="offer-title">
      <div className="case-section-heading"><h2 id="offer-title">Oferta registrada</h2><span className="pending-label">{statuses[item.status]}</span></div>
      <dl><dt>Vendedor declarado</dt><dd>{item.declaredSeller || 'Sin información declarada'}</dd>
        <dt>Texto de la oferta</dt><dd className="offer-copy">{item.offerText}</dd>
        {item.offerUrl && <><dt>Enlace de referencia</dt><dd className="offer-reference">{item.offerUrl}</dd></>}</dl>
      <p className="field-hint">El nombre declarado no verifica la identidad del vendedor.</p>
    </section><InitialResult analysis={data.analysis} /></div>
    <div className="journey-grid"><EvidencePanel analysis={data.analysis} />
      {item.domain ? <DomainReportsPanel key={item.domain} domain={item.domain} />
        : <section className="panel"><h2>Antecedentes por dominio</h2><p>Este caso no tiene un dominio asociado.</p></section>}</div>
    <InvestigationPanel caseId={item.id} />
    <div className="case-actions"><button className="button button-secondary" onClick={retry}>Volver a consultar</button>
      <Link className="text-link" to="/cases/new">Registrar otra oferta <span aria-hidden="true">↗</span></Link></div>
  </section>;
}
