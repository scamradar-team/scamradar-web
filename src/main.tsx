import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './app/App';
import { ApiProvider } from './app/ApiProvider';
import { getGraphqlUrl } from './api/config';
import { SessionProvider } from './session/SessionProvider';
import './styles/base.css';
import './styles/access.css';
import './styles/workspace.css';
import './styles/cases.css';
import './styles/journey.css';

const root = createRoot(document.getElementById('root')!);
try {
  const endpoint = getGraphqlUrl(import.meta.env.VITE_GRAPHQL_URL);
  root.render(<StrictMode><BrowserRouter><SessionProvider><ApiProvider endpoint={endpoint}>
    <App />
  </ApiProvider></SessionProvider></BrowserRouter></StrictMode>);
} catch {
  root.render(<main className="pending-page"><h1>No se pudo iniciar la aplicación</h1>
    <p role="alert">La configuración del servicio no es válida. Contacta al administrador.</p></main>);
}
