import { Link } from 'react-router-dom';

export function PendingPage({ kind }: { kind: 'case' | 'history' }) {
  return <section className="pending-page">
    <span className="pending-label">Próximamente</span>
    <h1>{kind === 'case' ? 'Nuevo caso' : 'Historial'}</h1>
    <p className="intro">Esta sección está en preparación. {kind === 'case'
      ? 'Todavía no permite registrar ni analizar ofertas.'
      : 'Todavía no consulta ni muestra casos guardados.'}</p>
    <Link to="/" className="text-link">Volver al inicio <span aria-hidden="true">↗</span></Link>
  </section>;
}
