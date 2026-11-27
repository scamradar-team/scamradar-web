import { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import type { Notification } from '../../api/tracking-types';
import { MARK_NOTIFICATION_READ } from '../../api/tracking';
import { trackingError } from './errors';

export function NotificationCard({ notification, onRead }: { notification: Notification; onRead: () => void }) {
  const [markRead, { loading }] = useMutation(MARK_NOTIFICATION_READ);
  const [failure, setFailure] = useState('');
  async function mark() {
    setFailure('');
    try {
      await markRead({ variables: { id: notification.id } });
      onRead();
    } catch (error) { setFailure(trackingError(error)); }
  }
  return <li className="notification-card">
    <div className="notification-copy">
      <div className="section-heading"><strong>{notification.domain ?? 'Sin dominio asociado'}</strong>
        <span className="badge">{notification.readAt ? 'Leída' : 'Sin leer'}</span></div>
      <p>{notification.message}</p>
      <time dateTime={notification.createdAt}>{new Date(notification.createdAt).toLocaleString('es-CL')}</time>
      {failure && <p className="notice notice-error" role="alert">{failure}</p>}
    </div>
    {!notification.readAt && <button className="button button-secondary" type="button" disabled={loading}
      onClick={() => void mark()}>{loading ? 'Guardando…' : 'Marcar como leída'}</button>}
  </li>;
}
