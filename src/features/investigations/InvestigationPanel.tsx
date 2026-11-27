import { useMutation, useQuery } from '@apollo/client/react';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { GET_INVESTIGATION, RETRY_INVESTIGATION, START_INVESTIGATION } from '../../api/investigations';
import type { Investigation, InvestigationStatus } from '../../api/investigation-types';
import { useVisiblePolling } from '../shared/useVisiblePolling';
import { getInvestigationError } from './errors';
import { ReportView } from './ReportView';
import { useInvestigationMemory } from './InvestigationMemory';

const statusLabels: Record<InvestigationStatus, string> = {
  PENDING: 'Pendiente', RUNNING: 'En curso', COMPLETED: 'Completada', FAILED: 'Fallida',
};
const failureLabels: Record<string, string> = {
  PROVIDER_UNAVAILABLE: 'El proveedor de análisis no está disponible.',
  TIME_LIMIT_EXCEEDED: 'La investigación superó el tiempo disponible.',
  TOOL_UNAVAILABLE: 'No se pudo consultar una fuente necesaria.',
  INTERNAL_ERROR: 'No se pudo completar la investigación.',
};

export function InvestigationPanel({ caseId }: { caseId: string }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { jobs, remember } = useInvestigationMemory();
  const [investigation, setInvestigation] = useState<Investigation | null>(null);
  const [startKey, setStartKey] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState<string | null>(null);
  const [startError, setStartError] = useState('');
  const [retryError, setRetryError] = useState('');
  const [queryFailed, setQueryFailed] = useState(false);
  const [start, startState] = useMutation(START_INVESTIGATION);
  const [retry, retryState] = useMutation(RETRY_INVESTIGATION);
  const investigationId = searchParams.get('investigationId') ?? investigation?.id ?? jobs[caseId] ?? '';
  const query = useQuery(GET_INVESTIGATION, {
    variables: { id: investigationId }, skip: !investigationId,
    fetchPolicy: 'no-cache', notifyOnNetworkStatusChange: true,
  });
  const queryInvestigation = query.data?.investigation?.id === investigationId ? query.data.investigation : null;
  const current = investigation?.id === investigationId ? investigation : queryInvestigation;
  const caseMismatch = Boolean(current && current.caseId !== caseId);
  const refresh = useCallback(async () => {
    try {
      const result = await query.refetch();
      if (result.error) throw result.error;
      if (result.data?.investigation) setInvestigation(result.data.investigation);
      setQueryFailed(false);
      return result;
    } catch (error) {
      setQueryFailed(true);
      throw error;
    }
  }, [query.refetch]);
  const active = Boolean(current && !caseMismatch && ['PENDING', 'RUNNING'].includes(current.status)
    && !query.error && !queryFailed);
  useVisiblePolling(refresh, active, 5000);

  useEffect(() => {
    if (query.data?.investigation) {
      setInvestigation(query.data.investigation);
      if (query.data.investigation.caseId === caseId) remember(caseId, query.data.investigation.id);
      setQueryFailed(false);
    }
  }, [query.data]);

  useEffect(() => {
    if (query.error) setQueryFailed(true);
  }, [query.error]);

  function rememberInvestigation(id: string) {
    remember(caseId, id);
    setSearchParams((currentParams) => {
      const next = new URLSearchParams(currentParams);
      next.set('investigationId', id);
      return next;
    }, { replace: true });
  }

  function clearInvestigation() {
    setSearchParams((currentParams) => {
      const next = new URLSearchParams(currentParams);
      next.delete('investigationId');
      return next;
    }, { replace: true });
    setInvestigation(null);
    setQueryFailed(false);
  }

  async function startInvestigation() {
    const idempotencyKey = startKey ?? crypto.randomUUID();
    setStartKey(idempotencyKey);
    setStartError('');
    try {
      const result = await start({ variables: { input: { caseId, idempotencyKey } } });
      if (!result.data?.startInvestigation) throw new Error('Respuesta incompleta');
      setInvestigation(result.data.startInvestigation);
      rememberInvestigation(result.data.startInvestigation.id);
      setQueryFailed(false);
      setStartKey(null);
    } catch (error) { setStartError(getInvestigationError(error)); }
  }

  async function retryInvestigation() {
    if (!current || current.caseId !== caseId || current.status !== 'FAILED') return;
    const idempotencyKey = retryKey ?? crypto.randomUUID();
    setRetryKey(idempotencyKey);
    setRetryError('');
    try {
      const result = await retry({ variables: { input: { investigationId: current.id, idempotencyKey } } });
      if (!result.data?.retryInvestigation) throw new Error('Respuesta incompleta');
      setInvestigation(result.data.retryInvestigation);
      setQueryFailed(false);
      setRetryKey(null);
    } catch (error) { setRetryError(getInvestigationError(error)); }
  }

  return <section className="panel investigation-panel" aria-labelledby="investigation-title">
    <div className="section-heading"><div><span className="eyebrow">ANÁLISIS COMPLEMENTARIO</span>
      <h2 id="investigation-title">Investigación</h2></div>
      {current && !caseMismatch && <span className="badge">{statusLabels[current.status]}</span>}
    </div>
    {caseMismatch && <div className="notice" role="alert">
      <p>La investigación asociada a este enlace pertenece a otro caso.</p>
      <button className="button" type="button" onClick={clearInvestigation}>
        Quitar referencia a otro caso
      </button>
    </div>}
    {!current && !investigationId && <><p>Solicita una revisión con fuentes y comprobaciones adicionales.</p>
      <button className="button" type="button" onClick={() => void startInvestigation()} disabled={startState.loading}>
        {startState.loading ? 'Enviando solicitud…' : startError ? 'Reintentar solicitud' : 'Investigar'}
      </button>
      {startError && <p className="notice" role="alert">{startError}</p>}</>}
    {!current && investigationId && query.loading && <p role="status">Consultando investigación…</p>}
    {current && !caseMismatch && ['PENDING', 'RUNNING'].includes(current.status) && <p role="status">
      {current.status === 'PENDING' ? 'La investigación está en espera.' : 'La investigación está en curso.'}
    </p>}
    {!caseMismatch && current?.status === 'FAILED' && <><p className="notice" role="alert">
      {failureLabels[current.failureCode ?? ''] ?? 'La investigación no se completó.'}
    </p><button className="button" type="button" onClick={() => void retryInvestigation()} disabled={retryState.loading}>
      {retryState.loading ? 'Enviando reintento…' : retryError ? 'Reintentar solicitud' : 'Reintentar investigación'}
    </button>{retryError && <p className="notice" role="alert">{retryError}</p>}</>}
    {!caseMismatch && current?.status === 'COMPLETED' && (current.report
      ? <ReportView report={current.report} />
      : <p className="notice" role="status">La investigación terminó sin un informe disponible.</p>)}
    {queryFailed && !caseMismatch && <div className="page-actions"><p className="notice" role="alert">
      No pudimos actualizar el estado de la investigación.
    </p><button className="button" type="button" onClick={() => { void refresh().catch(() => {}); }}>
      Volver a consultar
    </button><button className="button" type="button" onClick={clearInvestigation}>Quitar referencia del enlace</button></div>}
  </section>;
}
