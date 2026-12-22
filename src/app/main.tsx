import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { setDemoServer } from '@/shared/api/transport';
import '@/app/styles/desk.css';

/* Демо-сервер грузится отдельным чанком и только в демо-режиме */
setDemoServer(async () => (await import('@/app/demo')).demoFetch);

const root = document.getElementById('root');
if (!root) throw new Error('Не найден элемент #root');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
