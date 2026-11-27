import { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import type { Connection, FollowedDomain } from '../../api/tracking-types';
import { UNFOLLOW_DOMAIN } from '../../api/tracking';
import { trackingError } from './errors';

export function FollowedDomainList({ connection, onChanged }: {
  connection: Connection<FollowedDomain>; onChanged: () => void;
}) {
  const [unfollow, { loading }] = useMutation(UNFOLLOW_DOMAIN);
  const [failure, setFailure] = useState('');
  async function remove(domain: string) {
    setFailure('');
    try {
      await unfollow({ variables: { input: { domain } } });
      onChanged();
    } catch (error) { setFailure(trackingError(error)); }
  }

  return <section className="panel">
    <div className="section-heading"><h2>Dominios que sigues</h2><span className="badge">{connection.nodes.length}</span></div>
    {failure && <p role="alert" className="notice notice-error">{failure}</p>}
    <ul className="card-list tracking-list">
      {connection.nodes.map((item) => <li key={item.id} className="tracking-card">
        <div><strong>{item.domain}</strong><time dateTime={item.createdAt}>Desde {new Date(item.createdAt).toLocaleDateString('es-CL')}</time></div>
        <button className="button button-secondary" type="button" disabled={loading}
          onClick={() => void remove(item.domain)}>{loading ? 'Guardando…' : 'Dejar de seguir'}</button>
      </li>)}
    </ul>
    {!connection.nodes.length && <p className="empty-state">Todavía no sigues dominios.</p>}
  </section>;
}
