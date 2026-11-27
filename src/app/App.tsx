import { useEffect, useRef } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation, Link } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { AccessPage } from '../pages/AccessPage';
import { HistoryPage } from '../pages/HistoryPage';
import { NewReportPage, ReportDetailPage, AdminReportsPage } from '../features/reports/ReportsPage';
import { TrackingPage } from '../features/tracking/TrackingPage';
import { NotificationsPage } from '../features/tracking/NotificationsPage';
import { WorkspacePage } from '../pages/WorkspacePage';
import { NewCasePage } from '../pages/NewCasePage';
import { CasePage } from '../pages/CasePage';
import { useSession } from '../session/SessionProvider';

function RequireSession() {
  const { session } = useSession();
  return session ? <Outlet /> : <Navigate to="/login" replace />;
}

function RequireAdministrator() {
  const { session } = useSession();
  return session?.account.role === 'ADMIN' ? <Outlet /> : <section className="journey-page">
    <h1>Acceso restringido</h1><p role="alert">Esta sección requiere una cuenta administradora.</p>
    <Link className="text-link" to="/">Volver al inicio</Link></section>;
}

export function App() {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);
  useEffect(() => {
    const titles: Record<string, string> = {
      '/login': 'Iniciar sesión', '/register': 'Crear cuenta', '/': 'Inicio',
      '/cases/new': 'Nueva oferta', '/history': 'Historial', '/reports/new': 'Nuevo reporte',
      '/admin/reports': 'Revisión de reportes', '/tracking': 'Dominios seguidos', '/notifications': 'Avisos',
    };
    document.title = `${titles[pathname] ?? (pathname.startsWith('/cases/') ? 'Resultado del caso' : pathname.startsWith('/reports/') ? 'Detalle del reporte' : 'Página no encontrada')} · ScamRadar`;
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
        <Route path="history" element={<HistoryPage />} />
        <Route path="reports/new" element={<NewReportPage />} />
        <Route path="reports/:reportId" element={<ReportDetailPage key={pathname} />} />
        <Route path="tracking" element={<TrackingPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route element={<RequireAdministrator />}><Route path="admin/reports" element={<AdminReportsPage />} /></Route>
      </Route>
    </Route>
    <Route path="*" element={<main className="pending-page" tabIndex={-1}>
      <h1>Página no encontrada</h1><Link to="/">Volver al inicio</Link>
    </main>} />
  </Routes>;
}
