import { Navigate } from 'react-router-dom';
import type { AccessMode } from '../api/access';
import { Brand } from '../components/Brand';
import { AccessForm } from '../features/access/AccessForm';
import { useSession } from '../session/SessionProvider';

export function AccessPage({ mode }: { mode: AccessMode }) {
  const { session } = useSession();
  if (session) return <Navigate to="/" replace />;
  const register = mode === 'register';
  return <div className="access-layout">
    <a className="skip-link" href="#access-content">Ir al formulario</a>
    <aside className="access-story" aria-label="Acerca de ScamRadar">
      <Brand light />
      <div className="story-copy">
        <span className="eyebrow">ANTES DE DAR EL SIGUIENTE PASO</span>
        <h2>Una pausa.<br />Una mirada<br /><span>más atenta.</span></h2>
        <p>Un espacio para evaluar ofertas digitales con señales explicables y evidencia a la vista.</p>
        <div className="story-rule"><span aria-hidden="true">↗</span><p>La información ayuda.<br />La decisión sigue siendo tuya.</p></div>
      </div>
      <p className="story-footer">CRITERIO ANTES QUE IMPULSO</p>
    </aside>
    <main id="access-content" className="access-main" tabIndex={-1}>
      <div className="access-heading"><span className="section-index">01 / TU ESPACIO</span><span className="privacy-note">Acceso privado</span></div>
      <div className="access-card">
        <span className="eyebrow">{register ? 'COMIENZA AQUÍ' : 'BIENVENIDO DE NUEVO'}</span>
        <h1>{register ? 'Crea tu cuenta.' : 'Vuelve con calma.'}</h1>
        <p className="intro">{register ? 'Prepara tu espacio personal en ScamRadar.' : 'Inicia sesión para entrar a tu espacio personal.'}</p>
        <AccessForm key={mode} mode={mode} />
        <div className="access-footnote"><span aria-hidden="true">ⓘ</span>
          <p>ScamRadar orienta, no certifica seguridad. La ausencia de antecedentes no garantiza que una oferta sea segura.</p>
        </div>
      </div>
      <footer className="access-footer">Casos e historial estarán disponibles en una próxima entrega.</footer>
    </main>
  </div>;
}
