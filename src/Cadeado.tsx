import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { confirmAccount, loadGis, useCloud } from './cloud';
import { lockDue, lockedKey, missText, onPinChange, parsePin, PIN_SIZE, pinRaw, readPin, readTries, savePin, setUnlocked, tryPin, waitLeft } from './pin';
import { clearShots } from './router';
import { StoreContext, useStore } from './store';
import { hideLocked } from './trancados';
import { Icon, notify } from './ui';

/** O PIN deste aparelho (null = desligado). */
export function usePin() {
  return parsePin(useSyncExternalStore(onPinChange, pinRaw));
}

/** Módulos trancados agora (vazio = nada trancado, ou o PIN já foi digitado). */
export function useLocked(): string[] {
  const key = useSyncExternalStore(onPinChange, lockedKey);
  return useMemo(() => (key ? key.split(',') : []), [key]);
}

/** O que está aqui dentro lê os dados sem o conteúdo dos módulos trancados (`on` = false: dados inteiros). */
export function Trancado({ on = true, children }: { on?: boolean; children: ReactNode }) {
  const store = useStore();
  const locked = useLocked();
  const data = useMemo(() => (on ? hideLocked(store.full, locked) : store.full), [on, store.full, locked]);
  const value = useMemo(() => ({ ...store, data }), [store, data]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

/** Segundos que faltam da espera depois de 5 erros (0 = pode digitar). */
function useWait(): [number, () => void] {
  const [left, setLeft] = useState(() => waitLeft(readTries(), Date.now()));
  useEffect(() => {
    if (!left) return;
    const t = window.setTimeout(() => setLeft(waitLeft(readTries(), Date.now())), 250);
    return () => window.clearTimeout(t);
  });
  return [Math.ceil(left / 1000), () => setLeft(waitLeft(readTries(), Date.now()))];
}

/** Título, bolinhas e teclado de números (o teclado do computador também vale). */
export function PinPad({ title, text, error, icon, disabled, onPin }: { title: string; text: string; error?: string; icon?: boolean; disabled?: boolean; onPin: (pin: string) => Promise<void> }) {
  const [n, setN] = useState(0);
  const typed = useRef('');
  const busy = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  async function press(k: string) {
    if (busy.current || disabled) return;
    typed.current = k === 'x' ? typed.current.slice(0, -1) : typed.current + k;
    setN(typed.current.length);
    if (typed.current.length < PIN_SIZE) return;
    busy.current = true;
    try {
      await onPin(typed.current);
    } finally {
      busy.current = false;
      typed.current = '';
      setN(0);
    }
  }
  const latest = useRef(press);
  latest.current = press;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Com o app bloqueado por cima da tela de trocar o PIN, só o teclado da frente escuta.
      if (e.ctrlKey || e.metaKey || e.altKey || box.current?.closest('[inert]')) return;
      const k = /^\d$/.test(e.key) ? e.key : e.key === 'Backspace' ? 'x' : null;
      if (!k) return;
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) void latest.current(k);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);
  return (
    <>
      <div className="pin-head">
        {icon && <span className="pin-icon"><Icon name="lock" size={30} /></span>}
        <h2>{title}</h2>
        <p className={error ? 'pin-error' : 'muted'} role={error ? 'alert' : undefined}>{error || text}</p>
        <div className="pin-dots" role="status" aria-label={`${n} de ${PIN_SIZE} números`}>
          {Array.from({ length: PIN_SIZE }, (_, i) => <i key={i} className={i < n ? 'on' : ''} />)}
        </div>
      </div>
      <div className="pin-pad" ref={box}>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((k) => (
          <button key={k} type="button" className={k === '0' ? 'zero' : ''} disabled={disabled} onClick={() => void press(k)}>{k}</button>
        ))}
        <button type="button" className="del" aria-label="Apagar" disabled={disabled} onClick={() => void press('x')}><Icon name="backspace" size={24} /></button>
      </div>
    </>
  );
}

/** Pede o PIN atual, com a conta de erros e a espera. */
export function PinCheck({ title, text, icon, onOk }: { title: string; text: string; icon?: boolean; onOk: () => void }) {
  const [wait, refresh] = useWait();
  const [error, setError] = useState('');
  return (
    <PinPad
      title={title}
      text={text}
      icon={icon}
      disabled={wait > 0}
      error={wait > 0 ? `Muitas tentativas. Espere ${wait} s` : error}
      onPin={async (pin) => {
        if (await tryPin(pin)) return onOk();
        const t = readTries();
        setError(t.n ? missText(t) : '');
        refresh();
      }}
    />
  );
}

/** Cria o PIN: digita duas vezes. */
export function PinCreate({ onDone }: { onDone: () => void }) {
  const [first, setFirst] = useState('');
  const [error, setError] = useState('');
  return (
    <PinPad
      key={first ? 'de-novo' : 'novo'}
      title={first ? 'Digite de novo' : 'Crie um PIN'}
      text={first ? 'O mesmo PIN, para confirmar' : 'Depois, digite de novo para confirmar'}
      error={error}
      onPin={async (pin) => {
        setError('');
        if (!first) return setFirst(pin);
        if (pin !== first) {
          setFirst('');
          return setError('Os dois PINs não são iguais. Crie de novo');
        }
        try {
          await savePin(pin);
        } catch {
          setFirst('');
          return setError('Não foi possível guardar o PIN neste aparelho');
        }
        onDone();
      }}
    />
  );
}

/** Bloqueado: o resto da página não recebe toque, foco nem leitor de tela. */
function useCover(on: boolean) {
  useLayoutEffect(() => {
    if (!on) return;
    const off = [...document.body.children].filter((el) => !el.classList.contains('pin-lock') && !el.hasAttribute('inert'));
    off.forEach((el) => el.setAttribute('inert', ''));
    document.documentElement.classList.add('trancado');
    // Atalhos do app (busca, Esc) ficam parados; o teclado do PIN escuta antes, na captura.
    const stop = (e: KeyboardEvent) => e.stopPropagation();
    document.body.addEventListener('keydown', stop);
    return () => {
      off.forEach((el) => el.removeAttribute('inert'));
      document.documentElement.classList.remove('trancado');
      document.body.removeEventListener('keydown', stop);
    };
  }, [on]);
}

/** Parte 2: cobre a tela de um módulo trancado. Dá para sair sem o PIN. */
export function ModuleLock({ title, leaveLabel, onLeave }: { title: string; leaveLabel: string; onLeave: () => void }) {
  useCover(true);
  return <LockScreen title={title} onUnlock={() => setUnlocked(true)} leaveLabel={leaveLabel} onLeave={onLeave} />;
}

function LockScreen({ title = 'MyKhaos', onUnlock, leaveLabel, onLeave }: { title?: string; onUnlock: () => void; leaveLabel?: string; onLeave?: () => void }) {
  const cloud = useCloud();
  const [mode, setMode] = useState<'pin' | 'esqueci' | 'criar'>('pin');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  // Carrega o Google antes do toque, para a janela dele abrir na hora.
  useEffect(() => {
    if (mode === 'esqueci' && cloud) loadGis().catch(() => undefined);
  }, [mode, cloud]);

  async function recover() {
    setBusy(true);
    setError('');
    const r = await confirmAccount();
    setBusy(false);
    if (r === 'ok') setMode('criar');
    else if (r === 'outra') setError('Essa não é a conta Google ligada a este aparelho.');
    else if (r === 'erro') setError('Não deu para falar com o Google. Confira a internet e tente de novo.');
  }

  return createPortal(
    <div className="pin-lock" role="dialog" aria-modal="true" aria-label={`${onLeave ? title : 'App'} bloqueado`}>
      <div className="pin-page">
        {mode === 'pin' && (
          <>
            <PinCheck icon title={title} text={onLeave ? 'Digite seu PIN para abrir' : 'Digite seu PIN'} onOk={onUnlock} />
            <button type="button" className="btn ghost pin-link" onClick={() => setMode('esqueci')}>Esqueci o PIN</button>
            {onLeave && <button type="button" className="btn ghost pin-link pin-leave" onClick={onLeave}>{leaveLabel}</button>}
          </>
        )}
        {mode === 'esqueci' && (
          <>
            <div className="pin-head">
              <span className="pin-icon"><Icon name="lock" size={30} /></span>
              <h2>Esqueceu o PIN?</h2>
              <p className="muted">
                {cloud
                  ? 'Entre com a mesma conta Google da sincronização. Depois, você cria um PIN novo.'
                  : 'Este aparelho não está ligado a uma conta Google, por isso não dá para recuperar o PIN.'}
              </p>
              {error && <p className="pin-error" role="alert">{error}</p>}
            </div>
            <div className="pin-acts">
              {cloud && <button type="button" className="btn primary" disabled={busy} onClick={() => void recover()}>{busy ? 'Aguardando o Google…' : 'Entrar com o Google'}</button>}
              <button type="button" className="btn" onClick={() => { setError(''); setMode('pin'); }}>Voltar</button>
            </div>
          </>
        )}
        {mode === 'criar' && <PinCreate onDone={() => { onUnlock(); notify('PIN novo criado'); }} />}
      </div>
    </div>,
    document.body,
  );
}

/**
 * C33: com PIN, o app só é montado depois do desbloqueio (nada do conteúdo existe na página antes).
 * Só módulos (parte 2): o app abre, e cada tela trancada é coberta em `App.tsx`.
 * Ao voltar depois do tempo escolhido, a tela cobre o app, que continua montado: o que estava sendo escrito não se perde.
 */
export function Cadeado({ children }: { children: ReactNode }) {
  const [locked, setLocked] = useState(() => readPin()?.mode === 'app');
  const [started, setStarted] = useState(!locked);

  useEffect(() => {
    let leftAt: number | null = null;
    const lock = () =>
      flushSync(() => {
        if (readPin()?.mode === 'app') return setLocked(true);
        clearShots();
        setUnlocked(false);
      });
    const onVisible = () => {
      const pin = readPin();
      if (document.visibilityState === 'hidden') {
        leftAt = Date.now();
        if (pin && pin.wait === 0) lock(); // já cobre antes de o celular guardar a imagem da tela
      } else {
        if (pin && leftAt !== null && lockDue(leftAt, Date.now(), pin.wait)) lock();
        leftAt = null;
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  useCover(locked);

  return (
    <>
      {started && children}
      {locked && <LockScreen onUnlock={() => { setUnlocked(true); setStarted(true); setLocked(false); }} />}
    </>
  );
}
