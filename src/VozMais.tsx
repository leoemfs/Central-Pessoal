/**
 * M47 + M56.2: segurar o botão + e falar. Soltou, o app entende e mostra "O que entendi" para conferir;
 * deslizar o dedo para o lado e soltar cancela; tocar no + continua abrindo o menu. As regras da frase ficam em `falar.ts`.
 * M81: a mesma folha serve para escrever (linha no topo dos menus do +, `EscreverLinha`), lendo a cada letra.
 * O reconhecimento é o do próprio navegador (precisa de internet) e só ouve durante o gesto.
 * Sem internet, oferece gravar uma nota em áudio (M56.1).
 * M56.3: comandos das Rotinas e das práticas (`falarRotina.ts`): abrir é direto; marcar e atrasar passam pelo cartão.
 * M87: e os que marcam o que já existe (conta a pagar, entrada prevista, remédio, meta de água, hábito; `falarMarcar.ts`).
 * M88: com o treino aberto (`modules/VozTreino.tsx`), o gesto é o mesmo, mas a frase vai para ele e nada é salvo.
 * C49 parte 2: no iPhone, o site abre o microfone e não ouve nada. Segurar o + e soltar abre o Escrever, com o teclado, e quem ouve é o microfone dele.
 * A escuta do iPhone (`falaIPhone.ts`) fica pronta e desligada em `OUVE_NO_IPHONE`.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { barDrag } from './BarPull';
import { ESCREVER } from './EscreverLinha';
import { aplicarComando, faltaComando, ouvirComando, type Comando } from './falarMarcar';
import { entender, falta, juntarFala, pediuNota, salvarVoz, TIPOS, type Entendido, type TipoVoz } from './falar';
import { escutaIPhone, OUVE_NO_IPHONE } from './falaIPhone';
import { quickCategories } from './finWidgets';
import { noIPhone } from './iphone';
import { fmtQty } from './habits';
import { doseNames } from './remedios';
import { motor, type Fala } from './motorFala';
import { NotaEmAudio } from './modules/Audio';
import { EventForm } from './modules/Agenda';
import { EntryForm } from './modules/Diario';
import { TaskForm } from './modules/Tarefas';
import { ExpenseForm } from './modules/financas/ExpenseForm';
import { IncomeForm } from './modules/financas/Receitas';
import { go } from './router';
import { useStore } from './store';
import type { AppData } from './types';
import { Icon, notify, Sheet, swapSheet, type IconName } from './ui';
import { formatMoney, todayISO, uid } from './utils';
import { CARA, linhas, linhasComando } from './vozCartao';
import { MAIS, vozHold, type SemVoz } from './vozHold';

// ---------- Segurar o + ----------

const agoraMin = () => new Date().getHours() * 60 + new Date().getMinutes();
/** Abre a prática ou a ferramenta do bloco. Bloco sem nada ligado: vai para Rotinas. */
function abrir(c: Extract<Comando, { acao: 'abrir' }>) {
  go(c.to || 'rotinas');
  if (!c.to) notify(c.label, 'Este bloco não tem nada ligado para abrir.');
}

const HOLD_MS = 420;
/** Mexeu mais que isto antes da hora: é rolagem ou puxar a barra, não segurar. */
const MOVED = 12;
/** Quanto o dedo desliza para o lado para cancelar; voltando para perto do +, deixa de cancelar. */
const DESLIZE = 72;
const VOLTOU = 44;
const TIP_KEY = 'cp-voz-dica';
const tipSeen = () => {
  try {
    return localStorage.getItem(TIP_KEY) === '1';
  } catch {
    return true;
  }
};
const seeTip = () => {
  try {
    localStorage.setItem(TIP_KEY, '1');
  } catch {
    /* sem armazenamento: a dica só não aparece */
  }
};

const ERROS: Record<string, [string, string]> = {
  'not-allowed': ['Microfone bloqueado', 'Libere o microfone para este site nas permissões do navegador e segure o + de novo.'],
  'service-not-allowed': ['Microfone bloqueado', 'Libere o microfone para este site nas permissões do navegador e segure o + de novo.'],
  'audio-capture': ['Microfone não encontrado', 'Outro app pode estar usando o microfone.'],
  'language-not-supported': ['Este navegador não entende português', 'Toque no + para escrever.'],
};

/** M88: os que fazem o treino passar a ser escrevendo. */
const SEM_MIC: Record<string, SemVoz> = { 'not-allowed': 'microfone', 'service-not-allowed': 'microfone', 'audio-capture': 'mudo', 'language-not-supported': 'navegador' };

/**
 * ouvindo: dedo no + · livre: soltou antes de o microfone abrir (ex.: 1ª vez, o navegador pede permissão), termina no "Pronto"
 * · solte: o iPhone parou de ouvir sozinho com o dedo ainda no + · fechando: soltou, esperando as últimas palavras
 * · teclado: no iPhone, sem escutar; soltou, abre o Escrever.
 */
type Fase = 'ouvindo' | 'livre' | 'solte' | 'fechando' | 'teclado';

/** C49: por que o iPhone não ouviu; aparece no Escrever, que abre no lugar. */
const IPHONE: Record<string, string> = {
  nada: 'Não ouvi nada desta vez.',
  meio: 'O iPhone parou de ouvir no meio da frase.',
  'not-allowed': 'O microfone está bloqueado para o MyKhaos.',
  'service-not-allowed': 'O iPhone não deixou o app ouvir a fala agora.',
  'audio-capture': 'O microfone não abriu. Outro app pode estar usando.',
};
/** O iPhone só abre o teclado se um campo ganhar o cursor no próprio toque. Este segura o teclado até o do Escrever aparecer. */
function seguraTeclado() {
  const isca = document.createElement('input');
  isca.setAttribute('aria-hidden', 'true');
  isca.style.cssText = 'position:fixed;left:0;bottom:0;width:1px;height:1px;padding:0;border:0;opacity:0;font-size:16px;pointer-events:none';
  document.body.appendChild(isca);
  isca.focus({ preventScroll: true });
  window.setTimeout(() => isca.remove(), 900);
}

interface Escrita {
  /** O que já tinha sido ouvido. */
  inicial?: string;
  aviso?: string;
  /** iPhone: segurou o + para falar. */
  teclado?: boolean;
}

export function VozHost({ home, screen }: { home: boolean; screen: string }) {
  const { data } = useStore();
  const dados = useRef(data);
  dados.current = data;
  const [fase, setFase] = useState<Fase | null>(null);
  const [texto, setTexto] = useState('');
  const [cancela, setCancela] = useState(false);
  const [plus, setPlus] = useState<DOMRect | null>(null);
  const [frase, setFrase] = useState<string | null>(null);
  const [form, setForm] = useState<Entendido | null>(null);
  const [semNet, setSemNet] = useState<'aviso' | 'gravar' | null>(null);
  const [escrever, setEscrever] = useState<Escrita | null>(null);
  /** O microfone já está ouvindo: antes disso, a tela não diz "Pode falar". */
  const [aberto, setAberto] = useState(false);
  const ctl = useRef<{ pronto: () => void; cancelar: () => void } | null>(null);

  useEffect(() => {
    let timer = 0;
    let press: { id: number; x: number; y: number; el: HTMLElement } | null = null;
    let sair = false;
    /** iPhone: dedo no +, sem escutar. */
    let teclado = false;
    /** Não deu para ouvir com o dedo ainda no +: o que abre no lugar espera o soltar (o próprio soltar o fecharia). */
    let aoSoltar: (() => void) | null = null;
    const depois = (f: () => void) => {
      if (press) aoSoltar = f;
      else f();
    };
    /** C49: o iPhone não ouviu: escrevendo, o microfone do teclado faz o mesmo trabalho. */
    const escreve = (motivo: string, inicial = '') =>
      depois(() => {
        const treino = vozHold.treino;
        if (!treino) setEscrever({ inicial, aviso: inicial ? IPHONE.meio : (IPHONE[motivo] ?? IPHONE.nada) });
        else if (inicial) treino.ouvi(inicial);
        else treino.semVoz(motivo === 'not-allowed' ? 'microfone' : 'iphone');
      });
    const oferece = () => depois(() => (vozHold.treino ? vozHold.treino.semVoz('internet') : setSemNet('aviso')));
    /** Uma escuta por vez; `fim` evita tratar duas vezes o fim da mesma. */
    let ses: { rec: Fala; partes: string[]; base: string; fase: Fase; abriu: boolean; fim: boolean; voltas: number; espera: number } | null = null;

    const muda = (f: Fase) => {
      if (ses) ses.fase = f;
      setFase(f);
    };
    const encerra = () => {
      if (ses) {
        ses.fim = true;
        window.clearTimeout(ses.espera);
      }
      ses = null;
      setFase(null);
      setCancela(false);
    };
    const falado = () => (ses ? juntarFala([ses.base, ...ses.partes]) : '');
    const entrega = () => {
      if (!ses || ses.fim) return;
      const t = falado();
      const rec = ses.rec;
      encerra();
      rec.abort();
      if (t && vozHold.treino) return vozHold.treino.ouvi(t); // M88: treino, nada é aberto nem salvo
      const c = t ? ouvirComando(dados.current, t, todayISO(), agoraMin()) : null;
      if (c?.acao === 'abrir') abrir(c); // nada é salvo: não precisa do cartão
      else if (t) setFrase(t);
      else if (noIPhone()) escreve('nada');
      else notify('Não ouvi nada', 'Segure o + e fale perto do celular. Exemplo: "gastei 35 no mercado".');
    };
    const cancelar = () => {
      if (!ses) return;
      const rec = ses.rec;
      encerra();
      rec.abort();
    };
    const pronto = () => {
      if (!ses || ses.fase === 'fechando') return;
      muda('fechando');
      ses.rec.stop();
      ses.espera = window.setTimeout(entrega, 1800); // o navegador às vezes não avisa que terminou
    };
    ctl.current = { pronto, cancelar };

    const comeca = (el: HTMLElement) => {
      const iphone = noIPhone();
      const Motor = motor();
      if (!Motor && iphone) return escreve('service-not-allowed');
      if (!Motor) return notify('Este navegador não entende a fala', 'Use o Chrome, ou toque no + para escrever.');
      if (!navigator.onLine) {
        navigator.vibrate?.(35);
        return oferece();
      }
      const rec = new Motor();
      rec.lang = 'pt-BR';
      rec.continuous = true;
      rec.interimResults = true;
      const s = (ses = { rec, partes: [] as string[], base: '', fase: 'ouvindo' as Fase, abriu: false as boolean, fim: false as boolean, voltas: 0, espera: 0 });
      const guarda = iphone ? escutaIPhone() : null;
      const abriu = () => {
        if (s.fim) return;
        s.abriu = true;
        setAberto(true);
      };
      // O iPhone avisa que começou antes de o microfone abrir; quem diz que abriu é o `onaudiostart`.
      if (iphone) rec.onaudiostart = abriu;
      else rec.onstart = abriu;
      rec.onresult = (e) => {
        if (s.fim) return;
        abriu();
        const lista = Array.from(e.results, (r) => r[0].transcript);
        s.partes = guarda ? guarda(lista, performance.now()) : lista;
        setTexto(falado());
      };
      rec.onerror = (e) => {
        if (s.fim || e.error === 'aborted' || e.error === 'no-speech') return;
        const ouvido = falado();
        if (iphone && ouvido && s.fase === 'fechando') return entrega(); // já tinha soltado: a frase está inteira
        encerra();
        if (e.error === 'network') return oferece();
        if (iphone) return escreve(e.error, ouvido);
        const sem = SEM_MIC[e.error];
        if (sem && vozHold.treino) return depois(() => vozHold.treino?.semVoz(sem));
        const [t, d] = ERROS[e.error] ?? ['Não deu para ouvir agora', 'Tente de novo ou toque no + para escrever.'];
        notify(t, d);
      };
      rec.onend = () => {
        if (s.fim) return;
        // No iPhone, só a primeira escuta é de confiança: não reabre, e espera o soltar.
        if (iphone && s.fase === 'ouvindo' && press) return muda('solte');
        // Pausa na fala: o Chrome para sozinho. Com o dedo ainda no +, continua ouvindo de onde parou.
        if (!iphone && s.fase === 'ouvindo' && s.voltas < 5) {
          s.voltas++;
          s.base = falado();
          s.partes = [];
          try {
            return rec.start();
          } catch {
            /* não reabriu: entrega o que já ouviu */
          }
        }
        entrega();
      };
      setTexto('');
      setAberto(false);
      setCancela(false);
      setPlus(el.getBoundingClientRect());
      setFase('ouvindo');
      try {
        rec.start();
      } catch {
        encerra();
        if (iphone) return escreve('service-not-allowed');
        return notify('Não deu para ouvir agora', 'Tente de novo ou toque no + para escrever.');
      }
      navigator.vibrate?.(35);
    };

    const solta = () => {
      window.clearTimeout(timer);
      press = null;
      if (vozHold.active) {
        vozHold.active = false;
        vozHold.until = performance.now() + 350;
      }
    };
    const down = (e: PointerEvent) => {
      const el = (e.target as Element).closest?.<HTMLElement>(MAIS);
      if (!el || e.button !== 0 || ses || press) return;
      press = { id: e.pointerId, x: e.clientX, y: e.clientY, el };
      sair = false;
      timer = window.setTimeout(() => {
        if (!press || barDrag.active) return;
        vozHold.active = true;
        setTip(false);
        seeTip();
        if (noIPhone() && !OUVE_NO_IPHONE) {
          teclado = true;
          setTexto('');
          setAberto(false);
          setCancela(false);
          setPlus(press.el.getBoundingClientRect());
          return setFase('teclado');
        }
        comeca(press.el);
      }, HOLD_MS);
    };
    const move = (e: PointerEvent) => {
      if (!press || e.pointerId !== press.id) return;
      if (!vozHold.active) {
        if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > MOVED) solta();
        return;
      }
      const dx = e.clientX - press.x;
      const fora = Math.abs(dx) > (sair ? VOLTOU : DESLIZE);
      // O microfone acompanha o dedo (direto no estilo: é a cada movimento).
      document.querySelector<HTMLElement>('.voz-mic')?.style.setProperty('translate', `${Math.max(-DESLIZE, Math.min(DESLIZE, dx))}px`);
      if ((ses || teclado) && fora !== sair) {
        sair = fora;
        setCancela(fora);
        if (fora) navigator.vibrate?.(15);
      }
    };
    const up = (e: PointerEvent) => {
      if (!press || e.pointerId !== press.id) return;
      const falando = vozHold.active;
      solta();
      if (aoSoltar) {
        window.setTimeout(aoSoltar, 80);
        aoSoltar = null;
      }
      if (teclado) {
        teclado = false;
        setFase(null);
        setCancela(false);
        if (sair || e.type === 'pointercancel') return;
        if (vozHold.treino) return vozHold.treino.semVoz('iphone');
        seguraTeclado();
        return void window.setTimeout(() => setEscrever({ teclado: true }), 80); // depois do clique que vem do soltar
      }
      if (!falando || !ses) return;
      if (sair) return cancelar();
      if (ses.fase === 'solte') return void window.setTimeout(entrega, 80); // depois do clique que vem do soltar
      // Ainda não abriu o microfone (1ª vez: o navegador está pedindo a permissão): segue sem precisar segurar.
      if (!ses.abriu || e.type === 'pointercancel') return muda('livre');
      pronto();
    };
    const click = (e: MouseEvent) => {
      if (e.isTrusted && performance.now() < vozHold.until) {
        vozHold.until = 0; // só o clique que vem do soltar; o próximo toque já vale
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const menu = (e: Event) => {
      if ((e.target as Element).closest?.(MAIS)) e.preventDefault();
    };
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('pointermove', move, true);
    document.addEventListener('pointerup', up, true);
    document.addEventListener('pointercancel', up, true);
    document.addEventListener('click', click, true);
    document.addEventListener('contextmenu', menu);
    return () => {
      solta();
      cancelar();
      document.removeEventListener('pointerdown', down, true);
      document.removeEventListener('pointermove', move, true);
      document.removeEventListener('pointerup', up, true);
      document.removeEventListener('pointercancel', up, true);
      document.removeEventListener('click', click, true);
      document.removeEventListener('contextmenu', menu);
    };
  }, []);

  useEffect(() => {
    const abre = () => setEscrever({});
    window.addEventListener(ESCREVER, abre);
    return () => window.removeEventListener(ESCREVER, abre);
  }, []);

  // Trocou de tela (voltar do celular) no meio da fala: cancela.
  useEffect(() => () => ctl.current?.cancelar(), [screen]);

  // Balão da 1ª vez, no Início, para quem já passou pela montagem e pelo tutorial da barra.
  const [tip, setTip] = useState(false);
  const podeDica = home && data.settings.tutorialSeen && data.settings.menuTipSeen;
  useEffect(() => {
    if (!podeDica || tipSeen() || !motor()) return;
    const a = window.setTimeout(() => setTip(true), 1500);
    const b = window.setTimeout(() => {
      setTip(false);
      seeTip();
    }, 11500);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
      setTip(false);
    };
  }, [podeDica]);

  const fecha = () => setForm(null);
  return (
    <>
      {tip && !fase && !semNet && (
        <div className="voz-tip" role="status">
          Segure o + para falar
        </div>
      )}
      {fase && (
        <div className={`voz${cancela ? ' out' : ''}`} role="dialog" aria-label="Falar">
          <div className="voz-talk">
            <p className="voz-said" aria-live="polite">{texto || (fase === 'teclado' ? 'Solte e fale pelo teclado' : fase === 'fechando' ? 'Entendendo…' : fase === 'solte' ? 'Não ouvi nada' : aberto ? 'Pode falar…' : 'Abrindo o microfone…')}</p>
            {fase === 'teclado' && <p className="muted small">O teclado abre: toque no microfone dele e diga a frase.</p>}
            {!texto && fase !== 'fechando' && fase !== 'solte' && fase !== 'teclado' && <p className="muted small">"compra no débito 27,50 farmácia" · "compromisso dentista sexta às 15h" · "água 250"</p>}
            {fase === 'livre' ? (
              <div className="btn-row">
                <button type="button" className="btn soft" onClick={() => ctl.current?.cancelar()}>Cancelar</button>
                {aberto || !noIPhone() ? (
                  <button type="button" className="btn primary" onClick={() => ctl.current?.pronto()}>Pronto</button>
                ) : (
                  // O microfone pode não abrir nunca: há saída sem esperar.
                  <button type="button" className="btn soft" onClick={() => (ctl.current?.cancelar(), setEscrever({ aviso: IPHONE['audio-capture'] }))}>Escrever</button>
                )}
              </div>
            ) : (
              <p className="muted small">{fase === 'fechando' ? 'Só um instante.' : cancela ? 'Solte para cancelar' : fase === 'teclado' ? 'Deslize para o lado para cancelar' : fase === 'solte' ? (texto ? 'O iPhone parou de ouvir. Solte para ver o que entendi.' : 'Solte para escrever.') : 'Solte para terminar · deslize para o lado para cancelar'}</p>
            )}
          </div>
          {fase !== 'livre' && plus && (
            <>
              <span className="voz-cancel" style={{ left: plus.left + plus.width / 2 + (plus.left > 160 ? -150 : 98), top: plus.top + plus.height / 2 - 26 }} aria-hidden="true">
                <Icon name="x" size={22} />
              </span>
              <span className={`voz-mic${(aberto && fase !== 'solte') || fase === 'teclado' ? ' on' : ''}`} style={{ left: plus.left + plus.width / 2 - 36, top: plus.top + plus.height / 2 - 36 }} aria-hidden="true">
                <Icon name="mic" size={30} />
              </span>
            </>
          )}
        </div>
      )}
      {(frase !== null || escrever !== null) && (
        <Entendi
          key={frase === null ? 'escrever' : 'voz'}
          frase={frase}
          escrita={escrever ?? undefined}
          onClose={() => (setFrase(null), setEscrever(null))}
          onForm={(e) => {
            setFrase(null);
            setEscrever(null);
            // Espera o cartão sair do histórico (voltar do celular) antes de abrir a janela seguinte.
            window.setTimeout(() => setForm(e), 140);
          }}
        />
      )}
      {semNet === 'aviso' && (
        <Sheet
          title="Sem internet"
          onClose={() => setSemNet(null)}
          footer={
            <div className="btn-row">
              <button type="button" className="btn soft" onClick={() => setSemNet(null)}>Agora não</button>
              <button
                type="button"
                className="btn primary"
                onClick={() => swapSheet(() => setSemNet('gravar'))}
              >
                <Icon name="mic" size={18} /> Gravar
              </button>
            </div>
          }
        >
          <p className="ask-text">Não dá para entender a fala agora. Quer gravar uma nota em áudio?</p>
        </Sheet>
      )}
      {semNet === 'gravar' && (
        <NotaEmAudio
          onClose={() => setSemNet(null)}
          onSaved={(n) => notify('Nota em áudio guardada', n.title || undefined, { action: { label: 'Abrir', fn: () => go(`arquivo/abrir-${n.id}`) } })}
        />
      )}
      {form?.tipo === 'despesa' && <ExpenseForm preset={form} onClose={fecha} />}
      {form?.tipo === 'receita' && <IncomeForm preset={form} onClose={fecha} />}
      {form?.tipo === 'tarefa' && <TaskForm preset={form} onClose={fecha} />}
      {form?.tipo === 'compromisso' && <EventForm preset={form} defaultDate={todayISO()} onClose={fecha} />}
      {form?.tipo === 'diario' && <EntryForm preset={form.text} onClose={fecha} />}
    </>
  );
}

// ---------- Cartão "O que entendi" ----------

const SALVO: Record<TipoVoz, string> = {
  despesa: 'Despesa lançada', receita: 'Entrada lançada', tarefa: 'Tarefa criada', compromisso: 'Compromisso marcado',
  nota: 'Nota guardada', diario: 'Registro no Diário', agua: 'Água registrada', compras: 'Na lista',
};
/** O aviso depois de salvar. */
const feito = (c: Comando): [string, string?] => {
  switch (c.acao) {
    case 'marcar':
      return [`${c.mark === 'feito' ? 'Feito' : 'Pulei'}: ${c.block.name}`];
    case 'atrasar':
      return [`Empurrado +${c.minutes} min`, 'Vale só hoje.'];
    case 'agua':
      return ['Meta de água batida', `+${fmtQty(c.qty)} ${c.unit}`];
    case 'remedio':
      return ['Remédio tomado', `${doseNames(c.doses)} · ${c.at}`];
    case 'habito':
      return [`Feito: ${c.habit.name}`];
    case 'conta':
      return ['Conta paga', `${c.bill.title} · ${formatMoney(c.amount)}`];
    case 'entrada':
      return ['Entrada recebida', `${c.income.description} · ${formatMoney(c.amount)}`];
    default:
      return ['Pronto'];
  }
};

/** Tipos corrigidos na janela completa; os outros corrigem a frase ali mesmo. */
const TEM_JANELA: TipoVoz[] = ['despesa', 'receita', 'tarefa', 'compromisso', 'diario'];

/** `frase`: a que foi falada; null = a pessoa vai escrever, com o campo embaixo, colado no teclado. */
function Entendi({ frase: ouvida, escrita, onClose, onForm }: { frase: string | null; escrita?: Escrita; onClose: () => void; onForm: (e: Entendido) => void }) {
  const { data, update } = useStore();
  const escrevendo = ouvida === null;
  const inicial = escrita?.inicial ?? '';
  const [frase, setFrase] = useState(ouvida ?? inicial);
  const [tipo, setTipo] = useState<TipoVoz | undefined>(undefined);
  const [trocar, setTrocar] = useState(false);
  const [editar, setEditar] = useState(false);
  const today = todayISO();
  /** M87: a categoria tocada no cartão, quando a frase não disse nenhuma. */
  const [categoria, setCategoria] = useState<string | null>(null);
  const lido = useMemo(() => entender(data, frase, today, tipo), [data, frase, today, tipo]);
  const semCategoria = lido.tipo === 'despesa' && !lido.categoryId;
  const e: Entendido = lido.tipo === 'despesa' && semCategoria && categoria ? { ...lido, categoryId: categoria } : lido;
  // M56.3 e M87: o comando (rotina, remédio, conta…) vem na frente, até a pessoa escolher outro tipo em "Trocar".
  const [agora] = useState(agoraMin);
  const cmd = useMemo(() => ouvirComando(data, frase, today, agora), [data, frase, today, agora]);
  const comando = cmd && cmd.acao !== 'nada' ? cmd : null;
  const rot = tipo ? null : comando;
  const t = rot ? CARA[rot.acao] : TIPOS.find((x) => x.id === e.tipo)!;
  const falha = rot ? null : falta(e);
  const avisoRotina = rot ? faltaComando(rot) : cmd?.acao === 'nada' && !tipo ? cmd.aviso : null;
  const janela = !rot && TEM_JANELA.includes(e.tipo);
  const vazia = !frase.trim();
  /** Não dá para salvar: falta algo que só a frase resolve. */
  const preso = Boolean((falha && !janela) || (rot && avisoRotina));

  const salvarComando = (c: Comando) => {
    onClose();
    if (c.acao === 'abrir') return void window.setTimeout(() => abrir(c), 140); // depois de o cartão sair do histórico
    const { fn, undo } = aplicarComando(c, today, agora);
    const volta = undo(data);
    update(fn);
    const [titulo, texto] = feito(c);
    notify(titulo, texto, { action: { label: 'Desfazer', fn: () => update(volta) } });
  };
  const salvar = () => {
    if (rot) return salvarComando(rot);
    const now = new Date().toISOString();
    const ids = Array.from({ length: 1 + (e.tipo === 'compras' ? e.items.length : 0) }, uid);
    // Os mesmos ids nas duas contas (a gravação e o desfazer).
    const roda = (d: AppData) => {
      let i = 0;
      return salvarVoz(d, e, today, now, () => ids[i++] ?? uid());
    };
    let undo = roda(data).undo;
    update((d) => {
      const r = roda(d);
      undo = r.undo;
      return r.data;
    });
    const [a, b] = linhas(data, e);
    notify(SALVO[e.tipo], e.tipo === 'compras' ? `${e.items.join(', ')} · ${e.listName}` : [a[1], b?.[1]].filter(Boolean).join(' · ').slice(0, 90), { action: { label: 'Desfazer', fn: () => update((d) => undo(d)) } });
    onClose();
  };
  const corrigir = () => (janela ? onForm(e) : setEditar(true));

  const tipos = (
    <>
      <div className="voz-got">
        <Icon name={t.icon as IconName} size={20} />
        <strong>{t.label}</strong>
        {escrevendo && janela && !falha && (
          <button type="button" className="btn soft small" onClick={corrigir}>Corrigir</button>
        )}
        <button type="button" className="btn soft small" aria-expanded={trocar} onClick={() => setTrocar((x) => !x)}>Trocar</button>
      </div>
      {trocar && (
        <div className="chips wrap" role="radiogroup" aria-label="Tipo">
          {comando && (
            <button type="button" role="radio" aria-checked={!!rot} className={`chip-btn${rot ? ' on' : ''}`} onClick={() => { setTipo(undefined); setTrocar(false); }}>
              {CARA[comando.acao].label}
            </button>
          )}
          {TIPOS.map((x) => (
            <button key={x.id} type="button" role="radio" aria-checked={!rot && x.id === e.tipo} className={`chip-btn${!rot && x.id === e.tipo ? ' on' : ''}`} onClick={() => { setTipo(x.id); setTrocar(false); }}>
              {x.label}
            </button>
          ))}
        </div>
      )}
    </>
  );
  const campos = (
    <dl className="voz-rows">
      {(rot ? linhasComando(data, rot) : linhas(data, e)).map(([k, v], i) => (
        <div key={`${i}-${k}`}>
          <dt>{k}</dt>
          <dd className={v ? undefined : 'miss'}>{v || 'Falta'}</dd>
        </div>
      ))}
    </dl>
  );

  // Só falta a categoria: um toque aqui resolve, sem abrir o formulário.
  const categorias = !rot && semCategoria && e.tipo === 'despesa' && e.cents > 0 && (
    <div className="chips wrap" role="radiogroup" aria-label="Categoria">
      {quickCategories(data, today, data.categories.length).ids.map((id) => (
        <button key={id} type="button" role="radio" aria-checked={categoria === id} className={`chip-btn${categoria === id ? ' on' : ''}`} onClick={() => setCategoria(id)}>
          {data.categories.find((c) => c.id === id)?.name}
        </button>
      ))}
    </div>
  );
  const avisos = (
    <>
      {categorias}
      {falha && <p className="muted small">{falha.startsWith('conferir') ? `Toque em Completar para ${falha}.` : categorias ? 'Falta a categoria: toque em uma acima.' : `Falta ${falha}.`}</p>}
      {avisoRotina && <p className="muted small">{avisoRotina}</p>}
    </>
  );
  const acaoSalvar = rot?.acao === 'abrir' ? 'Começar' : 'Salvar';

  if (escrevendo) {
    const vai = () => (vazia || preso ? undefined : !falha ? salvar() : corrigir());
    return (
      <Sheet
        title="Escrever"
        onClose={onClose}
        footer={
          <form
            className="esc-line"
            onSubmit={(ev) => {
              ev.preventDefault();
              vai();
            }}
          >
            <input
              className="input"
              value={frase}
              autoFocus
              autoComplete="off"
              enterKeyHint="done"
              aria-label="Escreva qualquer coisa"
              placeholder="Escreva qualquer coisa…"
              onChange={(ev) => {
                setFrase(ev.target.value);
                // Apagou tudo: o app volta a decidir o tipo.
                if (!ev.target.value.trim()) setTipo(undefined);
              }}
            />
            <button type="submit" className="btn primary" disabled={vazia || preso}>{!vazia && falha && janela ? 'Completar' : acaoSalvar}</button>
          </form>
        }
      >
        {escrita?.teclado && vazia && (
          <div className="esc-aviso dica">
            <p><b>Toque no microfone do teclado</b> e diga a frase.</p>
            <p className="muted small">Não aparece o microfone? Ligue em Ajustes › Geral › Teclado › Ativar Ditado.</p>
          </div>
        )}
        {escrita?.aviso && frase === inicial && (
          <div className="esc-aviso">
            <p>{escrita.aviso}</p>
            <p><b>Fale pelo teclado:</b> toque no campo e no microfone do teclado do iPhone. O app entende do mesmo jeito.</p>
            <p className="muted small">Não aparece o microfone? Ligue em Ajustes › Geral › Teclado › Ativar Ditado.</p>
          </div>
        )}
        {vazia ? (
          <p className="muted small esc-ex">"32 mercado débito" · "dentista sexta 15h" · "comprar leite e ovos" · "água 250" · "paguei a luz" · "remédio 6:30". O que não couber em nada vira nota.</p>
        ) : (
          <>
            {tipos}
            {campos}
            {avisos}
          </>
        )}
      </Sheet>
    );
  }

  return (
    <Sheet
      title="O que entendi"
      onClose={onClose}
      footer={
        <div className="btn-row">
          <button type="button" className="btn soft" onClick={onClose}>Cancelar</button>
          {!editar && !(falha && janela) && (
            <button type="button" className="btn soft" onClick={corrigir}>Corrigir</button>
          )}
          {falha && janela ? (
            <button type="button" className="btn primary" onClick={corrigir}>Completar</button>
          ) : (
            <button type="button" className="btn primary" disabled={preso} onClick={salvar}>{acaoSalvar}</button>
          )}
        </div>
      }
    >
      {tipos}
      {editar ? (
        <textarea className="input" rows={3} value={frase} autoFocus aria-label="Frase" onChange={(ev) => { if (!cmd || tipo) setTipo(e.tipo); setFrase(ev.target.value); }} />
      ) : (
        <p className="voz-heard">"{frase}"</p>
      )}
      {!(editar && !rot && e.tipo === 'nota') && campos}
      {avisos}
      {/* M88: virou nota sem ninguém pedir nota: o app não entendeu a frase. */}
      {!rot && !tipo && !editar && e.tipo === 'nota' && !pediuNota(frase) && (
        <button type="button" className="voz-frases" onClick={() => { onClose(); window.setTimeout(() => go('ajuda/voz'), 140); }}>
          Não era uma nota? Veja as frases que eu entendo
        </button>
      )}
    </Sheet>
  );
}
