import { Link } from 'react-router-dom';

export function WorkspacePage() {
  return <section className="workspace-intro">
    <span className="eyebrow">TU ESPACIO PERSONAL</span>
    <h1>Todo empieza<br />con una pausa.</h1>
    <p className="intro">El acceso está preparado. Las herramientas para registrar ofertas y consultar casos se incorporarán en próximas entregas.</p>
    <div className="workspace-options">
      <Link to="/cases/new"><span className="section-index">01 / CASOS</span><h2>Una oferta, bajo la lupa <span aria-hidden="true">↗</span></h2><p>Registro y evaluación de ofertas.</p><span className="pending-label">Próximamente</span></Link>
      <Link to="/history"><span className="section-index">02 / HISTORIAL</span><h2>Volver a tus consultas <span aria-hidden="true">↗</span></h2><p>Un lugar para consultar tus casos.</p><span className="pending-label">Próximamente</span></Link>
    </div>
  </section>;
}
