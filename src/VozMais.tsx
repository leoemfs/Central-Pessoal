/**
 * M47 + M56.2: segurar o botão + e falar. Soltou, o app entende e mostra "O que entendi" para conferir;
 * deslizar o dedo para o lado e soltar cancela; tocar no + continua abrindo o menu. As regras da frase ficam em `falar.ts`.
 * M81: a mesma folha serve para escrever (linha no topo dos menus do +, `EscreverLinha`), lendo a cada letra.
 * O reconhecimento é o do próprio navegador (precisa de internet) e só ouve durante o gesto.
 * Sem internet, oferece gravar uma nota em áudio (M56.1).
 * M56.3: comandos das Rotinas e das práticas (`falarRotina.ts`): abrir é direto; marcar e atrasar passam pelo cartão.
 * M87: e os que marcam o que já existe (conta a pagar, remédio, meta de água, hábito; `falarMarcar.ts`).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { barDrag } from './BarPull';
import { ESCREVER } from './EscreverLinha';
import { aplicarComando, faltaComando, ouvirComando, type Comando } from './falarMarcar';
import { entender, falta, juntarFala, salvarVoz, TIPOS, type Entendido, type TipoVoz } from './falar';
import { ACCOUNT_METHODS } from './accounts';
import { PAYMENT_LABEL, splitAmount } from './finance';
import { quickCategories } from './finWidgets';
import { fmtQty } from './habits';
import { doseNames } from './remedios';
import { repeatText } from './repete';
import { motor, type Fala } from './motorFala';
import { NotaEmAudio } from './modules/Audio';
import { EventForm } from './modules/Agenda';
import { EntryForm } from './modules/Diario';
import { TaskForm } from './modules/Tarefas';
import { ExpenseForm } from './modules/financas/ExpenseForm';
import { IncomeForm } from './modules/financas/Receitas';
import { go } from './router';
import { blockWhen } from './rotinas';
import { useStore } from './store';
import type { AppData } from './types';
import { Icon, notify, Sheet, swapSheet, type IconName } from './ui';
import { formatDate, formatMoney, relativeDay, todayISO, uid } from './utils';
import { vozHold } from './vozHold';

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

/**
 * ouvindo: dedo no + · livre: soltou antes de o microfone abrir (ex.: 1ª vez, o navegador pede permissão), termina no "Pronto"
 * · fechando: soltou, esperando as últimas palavras.
 */
type Fase = 'ouvindo' | 'livre' | 'fechando';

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
  const [escrever, setEscrever] = useState(false);
  const ctl = useRef<{ pronto: () => void; cancelar: () => void } | null>(null);

  useEffect(() => {
    let timer = 0;
    let press: { id: number; x: number; y: number; el: HTMLElement } | null = null;
    let sair = false;
    /** Sem internet com o dedo ainda no +: o cartão só abre ao soltar (o próprio soltar o fecharia). */
    let aoSoltar = false;
    const oferece = () => {
      if (press) aoSoltar = true;
      else setSemNet('aviso');
    };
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
      const c = t ? ouvirComando(dados.current, t, todayISO(), agoraMin()) : null;
      if (c?.acao === 'abrir') abrir(c); // nada é salvo: não precisa do cartão
      else if (t) setFrase(t);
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
      const Motor = motor();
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
      rec.onstart = () => {
        s.abriu = true;
      };
      rec.onresult = (e) => {
        if (s.fim) return;
        s.partes = Array.from(e.results, (r) => r[0].transcript);
        setTexto(falado());
      };
      rec.onerror = (e) => {
        if (s.fim || e.error === 'aborted' || e.error === 'no-speech') return;
        encerra();
        if (e.error === 'network') return oferece();
        const [t, d] = ERROS[e.error] ?? ['Não deu para ouvir agora', 'Tente de novo ou toque no + para escrever.'];
        notify(t, d);
      };
      rec.onend = () => {
        if (s.fim) return;
        // Pausa na fala: o Chrome para sozinho. Com o dedo ainda no +, continua ouvindo de onde parou.
        if (s.fase === 'ouvindo' && s.voltas < 5) {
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
      setCancela(false);
      setPlus(el.getBoundingClientRect());
      setFase('ouvindo');
      try {
        rec.start();
      } catch {
        encerra();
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
      const el = (e.target as Element).closest?.<HTMLElement>('.tb-plus, .fab');
      if (!el || e.button !== 0 || ses || press) return;
      press = { id: e.pointerId, x: e.clientX, y: e.clientY, el };
      sair = false;
      timer = window.setTimeout(() => {
        if (!press || barDrag.active) return;
        vozHold.active = true;
        setTip(false);
        seeTip();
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
      if (ses && fora !== sair) {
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
        aoSoltar = false;
        window.setTimeout(() => setSemNet('aviso'), 80);
      }
      if (!falando || !ses) return;
      if (sair) return cancelar();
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
      if ((e.target as Element).closest?.('.tb-plus, .fab')) e.preventDefault();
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
    const abre = () => setEscrever(true);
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
            <p className="voz-said" aria-live="polite">{texto || (fase === 'fechando' ? 'Entendendo…' : 'Pode falar…')}</p>
            {!texto && fase !== 'fechando' && <p className="muted small">"compra no débito 27,50 farmácia" · "compromisso dentista sexta às 15h" · "água 250"</p>}
            {fase === 'livre' ? (
              <div className="btn-row">
                <button type="button" className="btn soft" onClick={() => ctl.current?.cancelar()}>Cancelar</button>
                <button type="button" className="btn primary" onClick={() => ctl.current?.pronto()}>Pronto</button>
              </div>
            ) : (
              <p className="muted small">{fase === 'fechando' ? 'Só um instante.' : cancela ? 'Solte para cancelar' : 'Solte para terminar · deslize para o lado para cancelar'}</p>
            )}
          </div>
          {fase !== 'livre' && plus && (
            <>
              <span className="voz-cancel" style={{ left: plus.left + plus.width / 2 + (plus.left > 160 ? -150 : 98), top: plus.top + plus.height / 2 - 26 }} aria-hidden="true">
                <Icon name="x" size={22} />
              </span>
              <span className="voz-mic" style={{ left: plus.left + plus.width / 2 - 36, top: plus.top + plus.height / 2 - 36 }} aria-hidden="true">
                <Icon name="mic" size={30} />
              </span>
            </>
          )}
        </div>
      )}
      {(frase !== null || escrever) && (
        <Entendi
          key={frase === null ? 'escrever' : 'voz'}
          frase={frase}
          onClose={() => (setFrase(null), setEscrever(false))}
          onForm={(e) => {
            setFrase(null);
            setEscrever(false);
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
const dia = (iso: string) => {
  const rel = relativeDay(iso);
  const data = formatDate(iso, { weekday: 'short', day: '2-digit', month: '2-digit' });
  return /^(hoje|amanhã|ontem)$/i.test(rel) ? `${rel}, ${data}` : data;
};
const qtd = (n: number) => n.toLocaleString('pt-BR');

function linhas(d: AppData, e: Entendido): [string, string][] {
  switch (e.tipo) {
    case 'despesa': {
      const como = e.method === 'cartao' ? d.cards.find((c) => c.id === e.cardId)?.name : e.method === 'vale' ? d.vouchers.find((v) => v.id === e.voucherId)?.name : ACCOUNT_METHODS.includes(e.method) ? d.accounts.find((a) => a.id === e.accountId)?.name : undefined;
      const valor = e.cents / 100;
      const n = e.parcelas?.count ?? 1;
      const aPagar = !e.paid && e.method !== 'cartao';
      return [
        ['Valor', !e.cents ? '' : !e.parcelas ? formatMoney(valor) : e.parcelas.mode === 'total' ? `${n}x de ${formatMoney(splitAmount(valor, n)[0])} (${formatMoney(valor)})` : `${n}x de ${formatMoney(valor)} (${formatMoney(valor * n)})`],
        // Na compra avulsa a descrição é opcional (E79): sem ela, entra o nome da categoria.
        ...(e.description || e.parcelas ? [['Descrição', e.description] as [string, string]] : []),
        ['Categoria', d.categories.find((c) => c.id === e.categoryId)?.name ?? ''],
        [aPagar ? 'Pagar com' : 'Pago com', [PAYMENT_LABEL[e.method], como].filter(Boolean).join(' · ')],
        [aPagar ? 'Vence' : 'Data', dia(e.date)],
      ];
    }
    case 'receita':
      return [['Valor', e.cents ? formatMoney(e.cents / 100) : ''], ['Descrição', e.description], ['Fonte', d.incomeSources.find((s) => s.id === e.sourceId)?.name ?? ''], ...(e.accountId ? [['Conta', d.accounts.find((a) => a.id === e.accountId)?.name ?? ''] as [string, string]] : []), ['Data', dia(e.date)]];
    case 'tarefa':
      return [['Tarefa', e.title], ['Prazo', e.due ? dia(e.due) : 'Sem prazo']];
    case 'compromisso':
      return [['Título', e.title], ['Data', dia(e.date)], ['Horário', e.time || 'Dia todo'], ...(e.repeat ? [['Repete', repeatText(e.repeat, e.date)] as [string, string]] : []), ...(e.location ? [['Local', e.location] as [string, string]] : [])];
    case 'agua':
      return [['Água', `+${qtd(e.qty)} ${e.unit}`]];
    case 'compras':
      return [['Lista', e.listName], [e.items.length === 1 ? 'Item' : 'Itens', e.items.join(' · ')]];
    default:
      return [[e.tipo === 'nota' ? 'Nota' : 'Diário', e.text]];
  }
}
/** M56.3 e M87: as linhas do cartão para os comandos (rotina, água, remédio, hábito, conta). */
function linhasComando(d: AppData, c: Comando): [string, string][] {
  switch (c.acao) {
    case 'marcar':
      return [['Bloco', c.block.name], ['Horário', blockWhen(c.block)], ['Marcar como', c.mark === 'feito' ? 'Feito' : 'Pulei']];
    case 'abrir':
      return [['Abrir', c.label]];
    case 'agua':
      return [['Meta de hoje', `${fmtQty(c.goal)} ${c.unit}`], ['Completar com', c.qty ? `+${fmtQty(c.qty)} ${c.unit}` : 'Nada: já bateu']];
    case 'remedio':
      return [['Remédio', doseNames(c.doses)], ['Horário', [...new Set(c.doses.map((x) => x.time))].join(' · ')], ['Tomei às', c.ja ?? c.at]];
    case 'habito':
      return [['Hábito', c.habit.name], ['Marcar como', c.habit.goal ? `Feito (${fmtQty(c.habit.goal)} ${c.habit.unit})` : 'Feito hoje']];
    case 'conta': {
      const conta = d.accounts.find((a) => a.id === (c.accountId ?? c.bill.expense?.accountId))?.name;
      return [
        ['Conta', c.bill.title],
        ['Valor', `${formatMoney(c.amount)}${Math.round(c.amount * 100) !== Math.round(c.bill.amount * 100) ? ` (era ${formatMoney(c.bill.amount)})` : ''}`],
        ['Vence', dia(c.bill.dueDate)],
        ['Paga', dia(c.date)],
        ...(conta ? [['Saiu de', conta] as [string, string]] : []),
      ];
    }
    case 'atrasar': {
      const mais = c.blocks.length - 5;
      return [
        ['Atrasar', c.minutes ? `${c.minutes} min, só hoje` : ''],
        ...(c.minutes ? c.blocks.slice(0, 5).map((b): [string, string] => [b.name, `${b.de} → ${b.para}`]) : []),
        ...(c.minutes && mais > 0 ? [['E mais', `${mais} ${mais === 1 ? 'bloco' : 'blocos'}`] as [string, string]] : []),
      ];
    }
    default:
      return [];
  }
}
/** O nome do comando no cartão e em "Trocar". */
const CARA: Record<Comando['acao'], { icon: IconName; label: string }> = {
  abrir: { icon: 'right', label: 'Começar' }, marcar: { icon: 'clock', label: 'Rotina' }, atrasar: { icon: 'clock', label: 'Rotina' }, nada: { icon: 'note', label: 'Nota' },
  agua: { icon: 'drop', label: 'Meta de água' }, remedio: { icon: 'pill', label: 'Remédio' }, habito: { icon: 'checkCircle', label: 'Hábito' }, conta: { icon: 'receipt', label: 'Marcar como paga' },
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
    default:
      return ['Pronto'];
  }
};

/** Tipos corrigidos na janela completa; os outros corrigem a frase ali mesmo. */
const TEM_JANELA: TipoVoz[] = ['despesa', 'receita', 'tarefa', 'compromisso', 'diario'];

/** `frase`: a que foi falada; null = a pessoa vai escrever, com o campo embaixo, colado no teclado. */
function Entendi({ frase: ouvida, onClose, onForm }: { frase: string | null; onClose: () => void; onForm: (e: Entendido) => void }) {
  const { data, update } = useStore();
  const escrevendo = ouvida === null;
  const [frase, setFrase] = useState(ouvida ?? '');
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
    </Sheet>
  );
}
