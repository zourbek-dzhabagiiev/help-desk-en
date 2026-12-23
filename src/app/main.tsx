import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { setDemoServer } from '@/shared/api';
import '@/app/styles/desk.css';

/* The demo server loads as a separate chunk, and only in demo mode */
setDemoServer(async () => (await import('@/app/demo')).demoFetch);

const root = document.getElementById('root');
if (!root) throw new Error('Element #root not found');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
