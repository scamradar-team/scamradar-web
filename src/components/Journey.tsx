import { getJourneyError } from '../api/journey-errors';

export function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return <header className="journey-heading"><span className="eyebrow">{eyebrow}</span>
    <h1>{title}</h1>{description && <p className="intro">{description}</p>}</header>;
}
export function QueryState({ loading, error, onRetry }: { loading: boolean; error?: unknown; onRetry?: () => void }) {
  if (error) return <div className="notice"><p role="alert">{getJourneyError(error)}</p>
    {onRetry && <button className="button button-secondary" onClick={onRetry}>Volver a consultar</button>}</div>;
  return loading ? <p role="status">Consultando información…</p> : null;
}
export function Pager({ hasNextPage, canPrevious, onNext, onPrevious }: {
  hasNextPage: boolean; canPrevious: boolean; onNext: () => void; onPrevious: () => void;
}) {
  return <nav className="page-actions" aria-label="Paginación">
    <button className="button button-secondary" disabled={!canPrevious} onClick={onPrevious}>Anterior</button>
    <button className="button button-secondary" disabled={!hasNextPage} onClick={onNext}>Siguiente</button>
  </nav>;
}
