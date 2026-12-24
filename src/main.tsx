import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { ErrorBoundary, recoverStaleChunks } from './components/ErrorBoundary';
import { applyPrefs } from './lib/theme';

applyPrefs();
recoverStaleChunks();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
