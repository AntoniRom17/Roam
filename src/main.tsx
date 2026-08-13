import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import { AppProviders } from './app/AppProviders';
import { router } from './app/router';
import { ToastProvider } from './components/common/ToastProvider';
import { ensureDatabaseReady } from './db/database';
import { applyTheme } from './services/preferences';
import './styles/base.css';
import './styles/components.css';
import './styles/layout.css';
import './styles/features.css';

applyTheme();
void ensureDatabaseReady();
registerSW({ immediate: true, onNeedRefresh() { window.dispatchEvent(new CustomEvent('roam:update-ready')); } });

createRoot(document.getElementById('root')!).render(<StrictMode><AppProviders><ToastProvider><RouterProvider router={router} /></ToastProvider></AppProviders></StrictMode>);
