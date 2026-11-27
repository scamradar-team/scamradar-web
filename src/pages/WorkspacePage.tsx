import { Link } from 'react-router-dom';

export function WorkspacePage() {
  return <section className="workspace-intro">
    <span className="eyebrow">TU ESPACIO PERSONAL</span>
    <h1>Todo empieza<br />con una pausa.</h1>
    <p className="intro">Registra una oferta y consulta sus señales con el contexto a la vista.</p>
    <div className="workspace-options">
      <Link to="/cases/new"><span className="section-index">01 / CASOS</span><h2>Una oferta, bajo la lupa <span aria-hidden="true">↗</span></h2><p>Registra una oferta y consulta su resultado inicial.</p><span className="text-link">Evaluar oferta</span></Link>
      <Link to="/history"><span className="section-index">02 / HISTORIAL</span><h2>Volver a tus consultas <span aria-hidden="true">↗</span></h2><p>Revisa tus ofertas guardadas, evidencias y antecedentes.</p><span className="text-link">Consultar historial</span></Link>
    </div>
  </section>;
}
