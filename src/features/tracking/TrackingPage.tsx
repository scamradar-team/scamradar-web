import { useQuery } from '@apollo/client/react';
import { FOLLOWED_DOMAINS } from '../../api/tracking';
import { PageHeading, Pager, QueryState } from '../../components/Journey';
import { useCursorPage } from '../shared/useCursorPage';
import { FollowDomainForm } from './FollowDomainForm';
import { FollowedDomainList } from './FollowedDomainList';
import { useVisiblePolling } from '../shared/useVisiblePolling';
import '../../styles/tracking.css';

export function TrackingPage() {
  const cursor = useCursorPage();
  const { data, loading, error, refetch } = useQuery(FOLLOWED_DOMAINS, { variables: { page: cursor.page } });
  useVisiblePolling(() => refetch(), !error);
  const connection = error ? undefined : data?.followedDomains;
  function refreshFirstPage() {
    const alreadyFirst = !cursor.canPrevious;
    cursor.reset();
    if (alreadyFirst) void refetch().catch(() => undefined);
  }
  return <section className="journey-page">
    <PageHeading eyebrow="SEGUIMIENTO" title="Dominios que te importan."
      description="Sigue un dominio para recibir avisos cuando se valide un reporte sobre él." />
    <div className="tracking-layout">
      <FollowDomainForm onFollowed={refreshFirstPage} />
      <div className="tracking-results">
        <QueryState loading={loading && !data} error={error}
          onRetry={error ? () => { void refetch().catch(() => undefined); } : undefined} />
        {connection && <>
          <FollowedDomainList connection={connection} onChanged={refreshFirstPage} />
          <Pager hasNextPage={connection.pageInfo.hasNextPage} canPrevious={cursor.canPrevious}
            onNext={() => cursor.next(connection.pageInfo.endCursor)} onPrevious={cursor.previous} />
        </>}
      </div>
    </div>
  </section>;
}
