import { OfferForm } from '../features/cases/OfferForm';

export function NewCasePage() {
  return <section className="case-page">
    <header className="case-heading"><span className="eyebrow">01 / NUEVO CASO</span>
      <h1>Mira la oferta con calma.</h1>
      <p className="intro">Registra lo que recibiste y consulta las señales presentes en el texto.</p>
    </header>
    <div className="case-grid"><OfferForm /><aside className="case-guide">
      <span className="section-index">ANTES DE ENVIAR</span>
      <h2>El contexto importa.</h2>
      <p>Incluye el mensaje completo para conservar las condiciones y las solicitudes de la oferta.</p>
      <p>El resultado es orientativo. Ninguna señal aislada prueba un fraude y la ausencia de señales no garantiza seguridad.</p>
      <p className="case-private">Este caso quedará asociado a tu cuenta.</p>
    </aside></div>
  </section>;
}
