import {lazy, StrictMode, Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const BraceletsPage = lazy(() => import('./pages/BraceletsPage'));
const isBraceletsPage = window.location.pathname === '/brazaletes-carta';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isBraceletsPage ? (
      <Suspense fallback={<p role="status" lang="es">Cargando hoja de brazaletes…</p>}>
        <BraceletsPage />
      </Suspense>
    ) : <App />}
  </StrictMode>,
);
