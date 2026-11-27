import { useQuery } from '@apollo/client/react';
import { NOTIFICATIONS } from '../../api/tracking';
import type { Notification } from '../../api/tracking-types';
import { PageHeading, Pager, QueryState } from '../../components/Journey';
import { useCursorPage } from '../shared/useCursorPage';
import { useVisiblePolling } from '../shared/useVisiblePolling';
import { NotificationCard } from './NotificationCard';
import '../../styles/tracking.css';

export function NotificationsPage() {
  const cursor = useCursorPage();
  const { data, loading, error, refetch } = useQuery(NOTIFICATIONS, { variables: { page: cursor.page } });
  useVisiblePolling(() => refetch(), !error);
  const connection = error ? undefined : data?.notifications;
  const unread = connection?.nodes.filter((item) => !item.readAt) ?? [];
  const read = connection?.nodes.filter((item) => Boolean(item.readAt)) ?? [];
  const refresh = () => { void refetch().catch(() => undefined); };
  return <section className="journey-page">
    <PageHeading eyebrow="AVISOS" title="Novedades de tus casos y dominios."
      description="Consulta avisos de seguimiento y marca como leídos los que ya revisaste." />
    <div className="panel notification-panel">
      <QueryState loading={loading && !data} error={error} onRetry={error ? refresh : undefined} />
      {connection && <>
        {!connection.nodes.length && <p className="empty-state">Todavía no tienes avisos.</p>}
        {unread.length > 0 && <NotificationSection title="Sin leer" notifications={unread} onRead={refresh} />}
        {read.length > 0 && <NotificationSection title="Leídos" notifications={read} onRead={refresh} />}
        <Pager hasNextPage={connection.pageInfo.hasNextPage} canPrevious={cursor.canPrevious}
          onNext={() => cursor.next(connection.pageInfo.endCursor)} onPrevious={cursor.previous} />
      </>}
    </div>
  </section>;
}

function NotificationSection({ title, notifications, onRead }: {
  title: string; notifications: Notification[]; onRead: () => void;
}) {
  return <section className="notification-section">
    <div className="section-heading"><h2>{title}</h2><span className="badge">{notifications.length}</span></div>
    <ul className="card-list">{notifications.map((item) =>
      <NotificationCard key={item.id} notification={item} onRead={onRead} />)}</ul>
  </section>;
}
