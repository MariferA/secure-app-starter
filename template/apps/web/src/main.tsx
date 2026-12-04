import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { App } from './App';
import { initializeTheme } from './features/theme/store';
import { Notifications } from './components/Notifications';
import './index.css';
const stopThemeSync = initializeTheme();
if (import.meta.hot) import.meta.hot.dispose(stopThemeSync);
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
        <Notifications />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);
