import { useState, type FormEvent } from 'react';
import { hintOf, MAX_HINT, MIN_PASSWORD, passwordProblem, unprotect } from '../backupSenha';
import { Field, Sheet } from '../ui';

function PasswordInput({ value, onChange, label, show, setShow, auto, focus }: { value: string; onChange: (v: string) => void; label: string; show: boolean; setShow?: (v: boolean) => void; auto: 'new-password' | 'current-password'; focus?: boolean }) {
  return (
    <span className="pw-field">
      <input className="input" type={show ? 'text' : 'password'} aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={auto} autoCapitalize="none" autoCorrect="off" spellCheck={false} autoFocus={focus} />
      {setShow && (
        <button type="button" onClick={() => setShow(!show)}>
          {show ? 'Esconder' : 'Mostrar'}
        </button>
      )}
    </span>
  );
}

/** C9: criar a senha do arquivo, na hora de exportar. `run` faz a exportação. */
export function CriarSenha({ onClose, run }: { onClose: () => void; run: (password: string, hint: string) => Promise<void> | void }) {
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [hint, setHint] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    const problem = passwordProblem(password, again, hint);
    setError(problem ?? '');
    if (problem || busy) return;
    setBusy(true);
    try {
      await run(password, hint);
    } catch {
      setError('Não deu para proteger o arquivo. Tente de novo.');
      setBusy(false);
    }
  }
  return (
    <Sheet title="Senha do backup" onClose={onClose}>
      <form className="form" onSubmit={(e) => void submit(e)}>
        <Field label="Senha" hint={`No mínimo ${MIN_PASSWORD} caracteres.`}>
          <PasswordInput label="Senha" value={password} onChange={setPassword} show={show} setShow={setShow} auto="new-password" focus />
        </Field>
        <Field label="Repita a senha">
          <PasswordInput label="Repita a senha" value={again} onChange={setAgain} show={show} auto="new-password" />
        </Field>
        <Field label="Dica (opcional)" hint="Fica visível para quem tiver o arquivo.">
          <input className="input" value={hint} onChange={(e) => setHint(e.target.value)} maxLength={MAX_HINT} autoComplete="off" />
        </Field>
        <p className="pw-warn">
          <strong>Guarde bem esta senha.</strong> Sem ela, este arquivo não abre mais. Seus dados no app não mudam.
        </p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="btn-row">
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn primary" disabled={busy}>{busy ? 'Protegendo…' : 'Exportar'}</button>
        </div>
      </form>
    </Sheet>
  );
}

/** C9: abrir um backup com senha. `onOpen` recebe o conteúdo já aberto. */
export function AbrirComSenha({ name, text, onClose, onOpen }: { name: string; text: string; onClose: () => void; onOpen: (text: string) => void }) {
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const hint = hintOf(text);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy || !password) return;
    setBusy(true);
    setError('');
    const r = await unprotect(text, password).catch(() => null);
    setBusy(false);
    if (r?.ok) onOpen(r.text);
    else if (!r) setError('Não deu para abrir agora. Tente de novo; nada foi mudado.');
    else setError(r.why === 'senha' ? 'Senha errada. Tente de novo; nada foi mudado.' : 'Este arquivo está com defeito ou incompleto. Baixe-o de novo ou use outro backup.');
  }
  return (
    <Sheet title="Este backup tem senha" onClose={onClose}>
      <form className="form" onSubmit={(e) => void submit(e)}>
        <p className="muted small pw-name">{name}</p>
        {hint && (
          <p className="pw-hint">
            <strong>Dica:</strong> {hint}
          </p>
        )}
        <Field label="Senha">
          <PasswordInput label="Senha" value={password} onChange={setPassword} show={show} setShow={setShow} auto="current-password" focus />
        </Field>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="btn-row">
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn primary" disabled={busy || !password}>{busy ? 'Abrindo…' : 'Abrir'}</button>
        </div>
      </form>
    </Sheet>
  );
}
