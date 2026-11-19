import { useEffect, useRef } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation, Link } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { AccessPage } from '../pages/AccessPage';
import { PendingPage } from '../pages/PendingPage';
import { WorkspacePage } from '../pages/WorkspacePage';
import { NewCasePage } from '../pages/NewCasePage';
import { CasePage } from '../pages/CasePage';
import { useSession } from '../session/SessionProvider';

function RequireSession() {
  const { session } = useSession();
  return session ? <Outlet /> : <Navigate to="/login" replace />;
}

export function App() {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);
  useEffect(() => {
    const titles: Record<string, string> = {
      '/login': 'Iniciar sesión', '/register': 'Crear cuenta', '/': 'Inicio',
      '/cases/new': 'Nueva oferta', '/history': 'Historial · Próximamente',
    };
    document.title = `${titles[pathname] ?? (pathname.startsWith('/cases/') ? 'Resultado del caso' : 'Página no encontrada')} · ScamRadar`;
    if (previousPath.current !== pathname) document.querySelector<HTMLElement>('main')?.focus();
    previousPath.current = pathname;
  }, [pathname]);
  return <Routes>
    <Route path="/login" element={<AccessPage mode="login" />} />
    <Route path="/register" element={<AccessPage mode="register" />} />
    <Route element={<RequireSession />}>
      <Route element={<AppLayout />}>
        <Route index element={<WorkspacePage />} />
        <Route path="cases/new" element={<NewCasePage />} />
        <Route path="cases/:caseId" element={<CasePage key={pathname} />} />
        <Route path="history" element={<PendingPage kind="history" />} />
      </Route>
    </Route>
    <Route path="*" element={<main className="pending-page" tabIndex={-1}>
      <h1>Página no encontrada</h1><Link to="/">Volver al inicio</Link>
    </main>} />
  </Routes>;
}
