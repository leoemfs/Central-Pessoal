import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { Cadeado } from './Cadeado';
import { DataProvider } from './store';
import { ErrorBoundary } from './ErrorScreen';
import '@fontsource/pixelify-sans/latin-600.css'; // também usada fora da Jornada (passagem, avisos)
import './styles.css';
import { initHScroll } from './hscroll';
import { initIPhone } from './iphone';
import { initKeyboard } from './keyboard';
import { initToque } from './toque';
import { startNavigation } from './router';
import { keepOffline } from './offline';
import { catchShared } from './compartilhado';
import { noAppAndroid } from './contaAndroid';

// M34: o que veio do Compartilhar do celular vira endereço do app, antes da navegação.
catchShared();

// Voltar que sobe um nível (E20): precisa estar ligado antes da primeira tela.
startNavigation();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary scope="app">
      <DataProvider>
        <Cadeado>
          <App />
        </Cadeado>
      </DataProvider>
    </ErrorBoundary>
  </StrictMode>,
);

// Permite usar offline e instalar como app (PWA) — apenas no build de produção.
// No app Android os arquivos já vêm dentro dele, e a cópia guardada mostraria a versão antiga depois de atualizar (N4).
if (import.meta.env.PROD && 'serviceWorker' in navigator && !noAppAndroid()) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then(() => navigator.serviceWorker.ready)
      .then(keepOffline)
      .catch(() => {
        /* sem suporte ou contexto inseguro: o app funciona normalmente */
      });
  });
}

initHScroll();
initIPhone();
initKeyboard();
initToque();

// Rotação: no celular, o app instalado fica sempre em pé; em tablet (tela com o lado menor de 600 px ou mais)
// a rotação fica livre. Só funciona no app instalado (Android); na aba do navegador, vale a configuração do celular.
try {
  const small = Math.min(window.screen.width, window.screen.height) < 600;
  const installed = window.matchMedia?.('(display-mode: standalone)').matches;
  const o = window.screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
  if (small && installed && o?.lock) o.lock('portrait').catch(() => undefined);
} catch {
  /* aparelho sem suporte: segue a configuração do celular */
}
