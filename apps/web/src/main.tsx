import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AccountProvider } from './app/Account';
import { App } from './app/App';
import { PreferencesProvider } from './app/Preferences';
import './styles/global.css';
import './styles/learning.css';
import '../../../design-system/tokens.css';
import './styles/anime.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AccountProvider><PreferencesProvider><App /></PreferencesProvider></AccountProvider>
    </BrowserRouter>
  </StrictMode>,
);
