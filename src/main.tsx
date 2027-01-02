import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/index.css';
import { applyPrefs, loadPrefs } from './lib/reading';
import { hideSplash } from './lib/splash';
import { setupAutoUpdate } from './lib/pwaUpdate';
import { setupInstall } from './lib/install';

applyPrefs(loadPrefs());
setupInstall();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

requestAnimationFrame(() => requestAnimationFrame(hideSplash));
setupAutoUpdate();
