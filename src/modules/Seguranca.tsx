import { useState } from 'react';
import { PinCheck, PinCreate, useLocked, usePin } from '../Cadeado';
import { useCloud } from '../cloud';
import { PIN_WAITS, removePin, setPin, setUnlocked, type PinMode } from '../pin';
import { MODULES } from '../setup';
import { ask, Fullscreen, Icon, notify, Segmented, Toggle } from '../ui';

type Flow = 'criar' | 'trocar' | 'desligar' | 'mudar';
const TITLES: Record<Flow, string> = { criar: 'Criar PIN', trocar: 'Trocar PIN', desligar: 'Desligar PIN', mudar: 'Mudar o bloqueio' };

/** C33: Configurações › Segurança e privacidade (PIN de 4 números para o app inteiro ou só alguns módulos, só neste aparelho). */
export function SegurancaPage({ hit }: { hit: string | null }) {
  const pin = usePin();
  const cloud = useCloud();
  const locked = useLocked();
  const [flow, setFlow] = useState<Flow | null>(null);
  const [pending, setPending] = useState<Parameters<typeof setPin>[0] | null>(null);

  /** Com módulo trancado, mudar o bloqueio pede o PIN antes (senão, qualquer um tirava o módulo da lista). */
  function change(c: Parameters<typeof setPin>[0]) {
    if (!locked.length) return setPin(c);
    setPending(c);
    setFlow('mudar');
  }

  async function toggle(on: boolean) {
    if (!on) return setFlow('desligar');
    if (!cloud && !(await ask('Criar PIN sem conta Google?', { text: 'Se você esquecer o PIN, não será possível recuperar. Para poder recuperar, entre antes em Contas e sincronização.', yes: 'Criar mesmo assim', safe: true }))) return;
    setFlow('criar');
  }

  return (
    <>
      <h3 className="set-block">Bloqueio do app</h3>
      <div className="set-group">
        <div id="aj-pin" className={`set-line set-switch${hit === 'pin' ? ' hit' : ''}`}>
          <div className="set-text">
            <strong>Pedir PIN para abrir</strong>
            <span className="set-desc">{pin ? 'Ligado neste aparelho' : 'Um PIN de 4 números, só neste aparelho'}</span>
          </div>
          <Toggle checked={!!pin} onChange={(on) => void toggle(on)} label="Pedir PIN para abrir" />
        </div>
        {pin && (
          <button type="button" className="set-row pin-change" onClick={() => setFlow('trocar')}>
            <span className="set-text"><strong>Trocar PIN</strong></span>
            <Icon name="right" size={18} />
          </button>
        )}
      </div>
      {pin && (
        <>
          <h3 className="set-block" id="aj-pin-modulos">O que bloquear</h3>
          <Segmented<PinMode>
            label="O que bloquear"
            value={pin.mode}
            onChange={(mode) => change({ mode })}
            options={[{ value: 'app', label: 'App inteiro' }, { value: 'modulos', label: 'Só módulos' }]}
          />
          {pin.mode === 'modulos' && (
            <>
              <h3 className="set-block">Módulos com PIN</h3>
              <div className={`set-group${hit === 'pin-modulos' ? ' hit' : ''}`}>
                {MODULES.map((m) => {
                  const on = pin.modules.includes(m.id);
                  return (
                    <div key={m.id} className="set-line set-switch">
                      <div className="set-text"><strong>{m.label}</strong></div>
                      <Toggle checked={on} onChange={() => change({ modules: on ? pin.modules.filter((x) => x !== m.id) : [...pin.modules, m.id] })} label={`Pedir PIN em ${m.label}`} />
                    </div>
                  );
                })}
              </div>
              <p className="muted small pin-note">
                {pin.modules.length
                  ? 'O conteúdo deles também some do Início, da Agenda, da Busca e dos avisos até você digitar o PIN. O Backup também passa a pedir. Digitou uma vez, abre todos.'
                  : 'Escolha pelo menos um módulo. Sem nenhum, o app não pede o PIN.'}
              </p>
              {pin.modules.includes('diario') && <p className="muted small pin-note">No Início, o widget Humor do dia continua, só com os rostos: dá para marcar sem o PIN, mas não para ver o que já foi anotado.</p>}
              {pin.modules.length > 0 && <p className="muted small pin-note">Outros módulos ainda podem mostrar um resumo deles: a revisão da semana, em Evolução, mostra os gastos. Se quiser esconder, ligue esse módulo também.</p>}
            </>
          )}
          <h3 className="set-block">Pedir de novo depois de</h3>
          <Segmented
            label="Pedir de novo depois de"
            value={String(pin.wait)}
            onChange={(v) => change({ wait: Number(v) })}
            options={PIN_WAITS.map((w) => ({ value: String(w), label: w ? `${w} min` : 'Na hora' }))}
          />
          <p className="muted small pin-note">Conta o tempo com o app fora da tela. Fechou o app, pede sempre.</p>
          <p className="muted small pin-note">
            {cloud
              ? 'Esqueceu o PIN? Dá para criar outro entrando com a sua conta Google. Quem usar este aparelho com ela já aberta também consegue, mas o seu PIN antigo deixa de funcionar.'
              : 'Sem conta Google ligada, não dá para recuperar o PIN se você esquecer. Entre em Contas e sincronização para poder recuperar.'}
          </p>
        </>
      )}
      <p className="muted small pin-note">Protege de quem pega o seu aparelho. Não codifica os dados guardados, e os avisos do Google Agenda continuam mostrando o texto.</p>
      {flow && <PinFlow flow={flow} onClose={() => setFlow(null)} onChange={() => pending && setPin(pending)} />}
    </>
  );
}

function PinFlow({ flow, onClose, onChange }: { flow: Flow; onClose: () => void; onChange: () => void }) {
  // Trocar e desligar pedem primeiro o PIN atual.
  const [known, setKnown] = useState(flow === 'criar');
  return (
    <Fullscreen onClose={onClose} label={TITLES[flow]} className="pin-flow">
      <div className="iv-top">
        <button type="button" className="icon-btn" aria-label="Voltar" onClick={onClose}><Icon name="left" /></button>
        <strong>{TITLES[flow]}</strong>
      </div>
      <div className="pin-page">
        {known ? (
          <PinCreate onDone={() => { onClose(); notify(flow === 'criar' ? 'PIN ligado' : 'PIN trocado', flow === 'criar' ? 'O app vai pedir ao abrir.' : undefined); }} />
        ) : (
          <PinCheck
            title="PIN atual"
            text={flow === 'desligar' ? 'Digite para desligar o bloqueio' : flow === 'mudar' ? 'Digite para mudar o bloqueio' : 'Digite para poder trocar'}
            onOk={() => {
              if (flow === 'trocar') return setKnown(true);
              if (flow === 'mudar') {
                setUnlocked(true);
                onChange();
                return onClose();
              }
              removePin();
              onClose();
              notify('PIN desligado');
            }}
          />
        )}
      </div>
    </Fullscreen>
  );
}
