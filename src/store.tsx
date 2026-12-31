import { syncAgendaCopies } from './agendaCopias';
import { rollMeetings } from './carreira';
import { syncPeopleEvents } from './pessoas';
import { syncRoutineAgenda } from './rotinaAgenda';
import { settle } from './umaVez';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { AppData } from './types';
import { normalize } from './data';
import { FIXA_AHEAD, materialize } from './finance';
import { checkUnlock, markActive, markVisit } from './journey';
import { INCOME_AHEAD, materializeIncomes } from './incomes';
import { materializeVouchers } from './vouchers';
import { materializeEvents } from './repete';
import { rollTasks } from './repeteTarefa';
import { readData, saveData } from './dados';
import { requestPersistence } from './db';
import { addMonths, monthKey, todayISO } from './utils';
import { mergeData, pruneDeleted, trackChanges } from './sync';
import { guardarDoGrupo, separar, verNoGrupo } from './aparelho';
import { noComputador, useComputador } from './useAparelho';
import { flushSave, scheduleSave, setDataSource, startCloud } from './cloud';
import { cleanFiles } from './files';
import { referencedFiles } from './attachments';

const LEGACY_LOCALSTORAGE_KEY = 'central-pessoal:v1';
// C7: nome novo, para uma aba ainda na versão antiga não reler o registro único, que parou no tempo.
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('central-pessoal:partes') : null;

/** Gera as contas fixas que já deveriam existir (ex.: virou o mês com o app aberto) e registra a visita do dia. */
const generate = (d: AppData) =>
  rollTasks(syncRoutineAgenda(syncPeopleEvents(syncAgendaCopies(rollMeetings(markVisit(checkUnlock(materializeVouchers(materializeIncomes(materialize(materializeEvents(d), addMonths(monthKey(todayISO()), FIXA_AHEAD)), addMonths(monthKey(todayISO()), INCOME_AHEAD))))), todayISO()), todayISO()), todayISO()), todayISO()));
/** Igual, registrando as datas de alteração e as exclusões (N9.0). */
const catchUp = (d: AppData) => trackChanges(d, generate(d));

async function loadData(): Promise<AppData> {
  // C4: se a última gravação foi para a reserva, ela é a mais nova e vale ela.
  let raw = await readData();
  if (raw === undefined) {
    // Primeira vez nesta versão: traz os dados do protótipo (localStorage), se houver.
    try {
      const old = localStorage.getItem(LEGACY_LOCALSTORAGE_KEY);
      if (old) raw = JSON.parse(old);
    } catch {
      /* ignora */
    }
  }
  return catchUp(pruneDeleted(separar(normalize(raw))));
}

type Updater = (d: AppData) => AppData;
export type SaveProblem = null | 'reserva' | 'falhou';

interface Store {
  data: AppData;
  /** C33: os dados inteiros. `data` pode vir sem os módulos trancados (`Trancado`); para gravar algo a partir do que se leu, use este. */
  full: AppData;
  /** E111: o que está gravado, com os ajustes dos dois grupos de aparelho. Só para backup; `data` e `full` já vêm com os deste aparelho. */
  raw: AppData;
  /** `both`: os ajustes que mudam por aparelho valem para os dois grupos (a montagem do app). */
  update: (fn: Updater, both?: boolean) => void;
  replace: (d: AppData) => void;
  /** N11.4: dados juntados de um arquivo, já com as datas de alteração certas (como o que chega da nuvem). */
  absorb: (fn: Updater) => void;
  /** C4: 'reserva' = salvo só na cópia de reserva; 'falhou' = não salvou em lugar nenhum. */
  saveError: SaveProblem;
  persisted: boolean;
}

export const StoreContext = createContext<Store | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData | null>(null);
  const [loadError, setLoadError] = useState<Error | null>(null);
  const [saveError, setSaveError] = useState<SaveProblem>(null);
  const [persisted, setPersisted] = useState(false);
  const fromOtherTab = useRef(false);
  const pending = useRef<AppData | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    loadData()
      .then(setData)
      .catch((e: unknown) => setLoadError(e instanceof Error ? e : new Error(String(e))));
    requestPersistence().then(setPersisted);
  }, []);

  const flush = useCallback(() => {
    window.clearTimeout(timer.current);
    const d = pending.current;
    if (!d) return;
    pending.current = null;
    saveData(d)
      .then(({ where, changed, data: saved }) => {
        setSaveError(where === 'reserva' ? 'reserva' : null);
        if (changed) channel?.postMessage('saved');
        // Outra aba tinha gravado antes: o que foi juntado passa a valer aqui também.
        if (saved !== d) setData((prev) => (prev === d || !prev ? saved : mergeData(prev, saved)));
        // N9.3: fotos excluídas saem do aparelho.
        cleanFiles(referencedFiles(saved), saved.deleted).catch(() => undefined);
      })
      .catch(() => setSaveError('falhou'));
  }, []);

  // Salva com um pequeno atraso para agrupar alterações seguidas (ex.: digitação numa nota).
  useEffect(() => {
    if (!data) return;
    if (fromOtherTab.current) {
      fromOtherTab.current = false;
      return;
    }
    pending.current = data;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(flush, 250);
    // N9.1: cópia na nuvem, alguns segundos depois da última mudança (se a conta Google estiver ligada).
    scheduleSave();
  }, [data, flush]);

  // A cópia na nuvem lê sempre os dados mais recentes.
  const latest = useRef<AppData | null>(null);
  latest.current = data;
  // N9.2: o que veio da nuvem é juntado com os dados mais atuais deste aparelho, sem mudar as datas
  // de alteração (só o que as regras geram depois da junção ganha data nova).
  useEffect(() => {
    setDataSource(
      () => latest.current,
      (remote) =>
        setData((prev) => {
          if (!prev) return prev;
          const merged = mergeData(prev, remote);
          return trackChanges(merged, generate(merged));
        }),
    );
  }, []);
  useEffect(() => {
    if (data) startCloud();
  }, [data]);

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState !== 'hidden') return;
      flush();
      flushSave();
    };
    const onShow = () => document.visibilityState === 'visible' && setData((d) => (d ? catchUp(d) : d));
    document.addEventListener('visibilitychange', onHide);
    document.addEventListener('visibilitychange', onShow);
    window.addEventListener('pagehide', flush);
    // Outra aba salvou: recarrega.
    const onMessage = () => {
      // Há mudança daqui esperando para gravar: a gravação já junta as duas.
      if (pending.current) return;
      readData()
        .then((raw) => {
          if (raw === undefined) return;
          const other = separar(normalize(raw));
          if (pending.current) {
            // Mudou aqui durante a leitura: junta, e a gravação que já está marcada leva o resultado.
            pending.current = mergeData(pending.current, other);
            setData((prev) => (prev ? mergeData(prev, other) : other));
            return;
          }
          fromOtherTab.current = true;
          setData(other);
        })
        .catch(() => undefined);
    };
    channel?.addEventListener('message', onMessage);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      document.removeEventListener('visibilitychange', onShow);
      window.removeEventListener('pagehide', flush);
      channel?.removeEventListener('message', onMessage);
    };
  }, [flush]);

  // Toda alteração feita pela pessoa conta o dia como "dia de uso" (para desbloquear a Jornada).
  const update = useCallback(
    (fn: Updater, both = false) =>
      setData((d) => {
        if (!d) return d;
        // E111: a tela vê e muda os ajustes do grupo deste aparelho.
        const pc = noComputador();
        const next = guardarDoGrupo(d, fn(verNoGrupo(d, pc)), pc, both);
        // N21B.1: a rotina e a Agenda andam juntas (feito num lugar vale no outro).
        // I1: Carreira, Saúde e Estudos também: a cópia na Agenda muda na hora, venha a mudança de onde vier.
        const today = todayISO();
        if (next === d) return d;
        // E79: marcar uma vez só (hábito, bloco da rotina, sono e treino), antes e depois das tarefas da rotina.
        const once = settle(d, next);
        // M77: concluir uma tarefa que se repete cria a próxima, venha o toque de onde vier (por último: depois do que as regras marcam).
        return trackChanges(d, rollTasks(settle(once, syncRoutineAgenda(syncAgendaCopies(checkUnlock(markActive(once)), today), today)), today));
      }),
    [],
  );
  // Backup restaurado: o que não está nele conta como excluído; o que está, como alterado agora.
  const replace = useCallback((x: AppData) => {
    const d = separar(x);
    setData((prev) => (prev ? trackChanges(prev, generate({ ...d, deleted: { ...prev.deleted, ...d.deleted } })) : catchUp(d)));
  }, []);
  const absorb = useCallback((fn: Updater) => setData((prev) => (prev ? catchUp(fn(prev)) : prev)), []);

  const pc = useComputador();

  // Os dados não abriram: a rede de proteção (ErrorBoundary) mostra a saída.
  if (loadError) throw loadError;
  if (!data) {
    return (
      <div className="splash" aria-busy="true">
        <img src="./icon.svg" alt="" width={56} height={56} />
      </div>
    );
  }
  const view = verNoGrupo(data, pc);
  return <StoreContext.Provider value={{ data: view, full: view, raw: data, update, replace, absorb, saveError, persisted }}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const s = useContext(StoreContext);
  if (!s) throw new Error('useStore precisa estar dentro de <DataProvider>');
  return s;
}
