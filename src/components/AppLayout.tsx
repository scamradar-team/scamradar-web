import { NavLink, Outlet } from 'react-router-dom';
import { useSession } from '../session/SessionProvider';
import { Brand } from './Brand';
import { InvestigationMemoryProvider } from '../features/investigations/InvestigationMemory';

export function AppLayout() {
  const { endSession, session } = useSession();
  return <InvestigationMemoryProvider><div className="app-layout">
    <a className="skip-link" href="#main-content">Ir al contenido</a>
    <header className="app-header"><NavLink to="/" aria-label="ScamRadar, inicio"><Brand /></NavLink>
      <nav aria-label="Navegación principal">
        <NavLink to="/" end>Inicio</NavLink>
        <NavLink to="/cases/new">Nuevo caso</NavLink>
        <NavLink to="/history">Historial</NavLink>
        <NavLink to="/reports/new">Reportar</NavLink>
        <NavLink to="/tracking">Seguimiento</NavLink>
        <NavLink to="/notifications">Avisos</NavLink>
        {session?.account.role === 'ADMIN' && <NavLink to="/admin/reports">Revisión</NavLink>}
      </nav>
      <button className="button button-secondary" onClick={endSession}>Salir</button>
    </header>
    <main id="main-content" className="workspace" tabIndex={-1}><Outlet /></main>
    <footer className="workspace-footer">ScamRadar ofrece orientación; no certifica la seguridad de una oferta.</footer>
  </div></InvestigationMemoryProvider>;
}
