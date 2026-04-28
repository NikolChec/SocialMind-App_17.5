import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import { App } from './App';
import './i18n';
import './index.css';
import { applyTextSize, getStoredTextSize, applyTheme, getStoredTheme } from './lib/preferences';

// Apply stored preferences before first render to avoid flashes.
applyTextSize(getStoredTextSize());
applyTheme(getStoredTheme());

// HashRouter when loaded from file:// (Electron production); BrowserRouter for web/dev.
const Router = window.location.protocol === 'file:' ? HashRouter : BrowserRouter;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router>
      <App />
    </Router>
  </StrictMode>
);
