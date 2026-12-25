import { useMemo, useState, type ReactNode } from 'react';
import { useStore } from '../store';
import { fmtQty } from '../habits';
import { bandsLeft, sleepGoalOn, sleptOn } from '../planoSono';
import { fmtDuration, fmtNap, sleepDefaults, sleepMinutes, sleepMode } from '../saude';
import { confirmNight, doseLate, drinkWater, hasMeds, medsToday, minutesInBed, restoreSleep, sleepAverage, sleepNights, sleepSnap, tapBed, tapDose, tapWake, undoWater, waterDays, waterNow } from '../saudeWidgets';
import { addDays, fromISO, nowTime, todayISO } from '../utils';
import { notify } from '../ui';
import { W, WBig, WBtns, WHead, WMeta, WRow, WSmallBtn, type WBtn } from '../widgetUi';
import { SleepSheet, useTakeGroup } from './Saude';
import { doseGroups, doseNames, type Dose } from '../remedios';

/**
 * E81, Saúde: widgets do Início em P, M e G (catálogo https://claude.ai/artifact/FAEvNGSdtx54kGGYq5pZgf, jeito A).
 * - Água (id `saude`, era "Saúde (água e sono)"): anel com o dia, +passo, +2×passo e "Bati a meta" (E79); tira o toque "Beber água" do sino.
 * - Sono (novo, entra ao lado da Água): "Vou dormir" à noite, "Acordei" com a noite em aberto, depois as horas da noite. De manhã, sem registro: "Foi assim" confirma os horários da última noite (E79).
 * - Remédios (novo, começa fora da grade): a próxima dose e "Tomei"; as da mesma hora vão juntas, num toque (E79).
 * Tudo com Desfazer. Tocar fora dos botões abre Saúde › Hoje.
 */
type Z = 'P' | 'M' | 'G';

const LETTERS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

/** "750 ml", "1,25 L" ou, com hábito de outra unidade, "6 copos". */
function water(v: number, unit: string): string {
  if (unit === 'ml') return v >= 1000 ? `${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} L` : `${fmtQty(v)} ml`;
  return `${fmtQty(v)} ${unit}`;
}

function Ring({ pct, children }: { pct: number; children: ReactNode }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <span className="wd-ring" role="img" aria-label={`${pct}% da meta`}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r={r} className="bg" />
        <circle cx="32" cy="32" r={r} className="fg" strokeDasharray={`${(pct / 100) * c} ${c}`} transform="rotate(-90 32 32)" />
      </svg>
      <b>{children}</b>
    </span>
  );
}

// ---------- Água ----------

export function WaterWidget({ size }: { size: Z }) {
  const { data, update } = useStore();
  const today = todayISO();
  const w = waterNow(data, today);
  const drink = (ml: number) => {
    const prev = w.amount;
    let keys: string[] = [];
    update((d) => {
      const r = drinkWater(d, today, nowTime(), ml);
      keys = r.keys;
      return r.data;
    });
    notify(`+${water(ml, w.unit)} de água`, `${water(prev + ml, w.unit)} de ${water(w.goal, w.unit)}`, { action: { label: 'Desfazer', fn: () => update((d) => undoWater(d, today, prev, keys)) } });
  };
  const btns: WBtn[] = [{ label: `+${fmtQty(w.step)}`, onClick: () => drink(w.step) }];
  if (size !== 'P') btns.push({ label: `+${fmtQty(w.step * 2)}`, onClick: () => drink(w.step * 2) });
  // E79: a meta à vista, num toque (soma só o que falta).
  if (w.left) btns.push({ label: size === 'P' ? 'Meta' : 'Bati a meta', aria: 'Bati a meta de água', onClick: () => drink(w.left) });
  const left = w.left ? `faltam ${water(w.left, w.unit)}` : 'meta batida';

  if (size === 'P') {
    return (
      <W to="saudehoje" label="Água" size="P">
        <WHead>ÁGUA</WHead>
        <div className="wd-ringrow">
          <Ring pct={w.pct}>{w.pct}%</Ring>
          <span className="wd-meta">
            {water(w.amount, w.unit)}
            <br />
            de {water(w.goal, w.unit)}
          </span>
        </div>
        <WBtns items={btns} />
      </W>
    );
  }

  const head = (
    <div className="wd-ringrow">
      <Ring pct={w.pct}>{w.pct}%</Ring>
      <span>
        <WBig>
          {water(w.amount, w.unit)} <small>de {water(w.goal, w.unit)}</small>
        </WBig>
        <WMeta>{left}</WMeta>
      </span>
    </div>
  );

  if (size === 'M') {
    return (
      <W to="saudehoje" label="Água" size="M">
        <WHead>ÁGUA</WHead>
        {head}
        <WBtns items={btns} />
      </W>
    );
  }

  const week = waterDays(data, today);
  const top = Math.max(w.goal, ...week.map((x) => x.amount));
  return (
    <W to="saudehoje" label="Água" size="G">
      <WHead right={`meta em ${week.filter((x) => x.met).length} de 7 dias`}>ÁGUA</WHead>
      {head}
      <div className="wd-cols" role="img" aria-label={week.map((x) => `${x.day.slice(8, 10)}/${x.day.slice(5, 7)}: ${water(x.amount, w.unit)}`).join(', ')}>
        {week.map((x) => (
          <span key={x.day}>
            {x.amount > 0 && <i className={x.met ? '' : 'low'} style={{ height: `${Math.round((x.amount / top) * 100)}%` }} />}
            <small className={x.day === today ? 'today' : ''}>{LETTERS[fromISO(x.day).getDay()]}</small>
          </span>
        ))}
      </div>
      <WBtns items={btns} />
    </W>
  );
}

// ---------- Sono ----------

export function SleepWidget({ size }: { size: Z }) {
  const { data, update } = useStore();
  const today = todayISO();
  const now = nowTime();
  const [sheet, setSheet] = useState(false);
  const mode = sleepMode(data, today, now);
  const s = data.health.sleep[today];
  const open = data.health.sleepOpen;
  const inBed = minutesInBed(data, today, now);
  const avg = useMemo(() => sleepAverage(data, today), [data, today]);

  const act = (kind: 'bed' | 'wake') => {
    const t = nowTime();
    const snap = sleepSnap(data, today);
    update((d) => (kind === 'bed' ? tapBed(d, today, t) : tapWake(d, today, t)));
    const undo = { action: { label: 'Desfazer', fn: () => update((d) => restoreSleep(d, snap)) } };
    if (kind === 'bed') notify('Boa noite', `Deitou às ${t}. De manhã, toque em "Acordei".`, undo);
    else notify('Bom dia', open ? `Dormiu ${fmtDuration(sleepMinutes({ bed: open.bed, wake: t }))}.` : 'Noite registrada.', undo);
  };

  // M64: o dia soma a noite e os cochilos; com um plano, a hora de deitar dele.
  const slept = sleptOn(data, today);
  const goal = <small>de {fmtDuration(sleepGoalOn(data, today))}</small>;
  const plan = bandsLeft(data, today, today).find((b) => b.kind === 'noite')?.start;

  // O que o widget mostra agora: deitar, acordar, registrar a noite ou as horas da noite.
  let main: ReactNode;
  let btns: WBtn[] = [];
  if (mode === 'acordei' && open) {
    main = (
      <>
        <WBig>
          {open.bed} <small>deitou</small>
        </WBig>
        <WMeta>{inBed !== null ? `há ${fmtDuration(inBed)}` : ''}</WMeta>
      </>
    );
    btns = [{ label: 'Acordei', onClick: () => act('wake') }];
  } else if (mode === 'dormir') {
    main = s ? (
      <>
        <WBig>{fmtDuration(slept.total)} {goal}</WBig>
        <WMeta>{plan ? `plano: deitar às ${plan}` : slept.naps ? 'noite e cochilo de hoje' : 'na última noite'}</WMeta>
      </>
    ) : (
      <>
        <div className="wd-title">Hora de descansar?</div>
        <WMeta>{plan ? `plano: deitar às ${plan}` : avg !== null ? `média ${fmtDuration(avg)}` : 'Toque ao deitar'}</WMeta>
      </>
    );
    btns = [{ label: 'Vou dormir', onClick: () => act('bed') }];
  } else if (mode === 'registrar') {
    // E79: os horários da última noite já prontos; um toque confirma.
    const usual = sleepDefaults(data, data.profile.wake, data.profile.sleep);
    main = (
      <>
        <div className="wd-title">Dormiu neste horário?</div>
        <WMeta>
          {usual.bed} → {usual.wake} · {fmtDuration(sleepMinutes(usual))}
        </WMeta>
      </>
    );
    const same = () => {
      const snap = sleepSnap(data, today);
      update(confirmNight(today));
      notify('Sono registrado', `${usual.bed} → ${usual.wake} · ${fmtDuration(sleepMinutes(usual))}`, { action: { label: 'Desfazer', fn: () => update((d) => restoreSleep(d, snap)) } });
    };
    btns = [
      { label: size === 'P' ? 'Sim' : 'Foi assim', aria: `Foi assim: ${usual.bed} a ${usual.wake}`, onClick: same },
      { label: 'Corrigir', aria: 'Corrigir os horários do sono', onClick: () => setSheet(true) },
    ];
  } else {
    main = (
      <>
        <WBig>{fmtDuration(slept.total)} {goal}</WBig>
        <WMeta>
          {s ? `${s.bed} → ${s.wake}` : ''}
          {slept.naps ? ` · cochilo ${fmtNap(slept.naps)}` : ''}
        </WMeta>
      </>
    );
  }

  const sheetEl = sheet && <SleepSheet day={today} onClose={() => setSheet(false)} />;

  if (size === 'P') {
    return (
      <W to="saudehoje" label="Sono" size="P">
        <WHead>SONO</WHead>
        {main}
        {btns.length > 0 && <WBtns items={btns} />}
        {sheetEl}
      </W>
    );
  }

  if (size === 'M') {
    return (
      <W to="saudehoje" label="Sono" size="M">
        <WHead right={avg !== null ? `média ${fmtDuration(avg)}` : undefined}>SONO</WHead>
        {main}
        {btns.length > 0 && <WBtns items={btns} />}
        {sheetEl}
      </W>
    );
  }

  // G: as últimas 7 noites em barras (7 a 9 h = faixa boa).
  const nights = sleepNights(data, today);
  const top = Math.max(9 * 60, ...nights.map((x) => x.min ?? 0));
  return (
    <W to="saudehoje" label="Sono" size="G">
      <WHead right={avg !== null ? `média ${fmtDuration(avg)}` : undefined}>SONO</WHead>
      {main}
      <div className="wd-cols" role="img" aria-label={nights.map((x) => `${x.day.slice(8, 10)}/${x.day.slice(5, 7)}: ${x.min !== null ? fmtDuration(x.min) : 'sem registro'}`).join(', ')}>
        {nights.map((x) => (
          <span key={x.day}>
            {x.min !== null && <i className={x.min < 7 * 60 ? 'low' : ''} style={{ height: `${Math.round((x.min / top) * 100)}%` }} />}
            <small className={x.day === today ? 'today' : ''}>{LETTERS[fromISO(x.day).getDay()]}</small>
          </span>
        ))}
      </div>
      {btns.length > 0 && <WBtns items={btns} />}
      {sheetEl}
    </W>
  );
}

// ---------- Remédios ----------

export function MedsWidget({ size }: { size: Z }) {
  const { data, update } = useStore();
  const today = todayISO();
  const now = nowTime();
  const t = medsToday(data, today);
  const takeAll = useTakeGroup(today);
  // As que faltam, juntas por horário.
  const groups = doseGroups(t.doses).filter((g) => g.open.length > 0);
  const count = t.doses.length ? `${t.taken} de ${t.doses.length}` : undefined;

  const take = (x: Dose) => {
    const was = x.taken !== null;
    const at = nowTime();
    update((d) => tapDose(d, today, x, at));
    notify(was ? 'Desmarcado' : 'Tomei', `${x.med.name || 'Remédio'} · ${x.time}`, { action: { label: 'Desfazer', fn: () => update((d) => tapDose(d, today, x, at)) } });
  };

  if (!t.doses.length) {
    const any = hasMeds(data, today);
    const tomorrow = any ? medsToday(data, addDays(today, 1)).doses[0] : undefined;
    return (
      <W to={any ? 'saudehoje' : 'saude/remedio'} label="Remédios" size={size}>
        <WHead>REMÉDIOS</WHead>
        <WBig>{any ? 'Nada hoje' : 'Nenhum'}</WBig>
        <WMeta>{any ? (tomorrow ? `amanhã ${tomorrow.time} · ${tomorrow.med.name}` : 'Sem doses para hoje') : 'Cadastre em Saúde › Remédios'}</WMeta>
      </W>
    );
  }

  if (size === 'P') {
    const x = t.next;
    const g = groups[0];
    return (
      <W to="saudehoje" label="Remédios" size="P">
        <WHead right={count}>REMÉDIOS</WHead>
        {g && g.open.length > 1 ? (
          <>
            <div className="wd-title">{g.open.length} remédios</div>
            <WMeta>
              <span className={doseLate(g.open[0], now) ? 'red' : ''}>{g.time}</span> · {doseNames(g.open)}
            </WMeta>
            <WBtns items={[{ label: `Tomei os ${g.open.length}`, aria: `Tomei os das ${g.time}`, onClick: () => takeAll(g) }]} />
          </>
        ) : x ? (
          <>
            <div className="wd-title">{x.med.name || 'Remédio'}</div>
            <WMeta>
              <span className={doseLate(x, now) ? 'red' : ''}>{x.time}</span>
              {x.med.dose ? ` · ${x.med.dose}` : ''}
            </WMeta>
            <WBtns items={[{ label: 'Tomei', onClick: () => take(x) }]} />
          </>
        ) : (
          <>
            <WBig>Tudo tomado</WBig>
            <WMeta>Os de hoje estão em dia</WMeta>
          </>
        )}
      </W>
    );
  }

  // M: os próximos 2 horários por tomar, cada um numa linha (com os nomes juntos).
  if (size === 'M' && groups.length) {
    return (
      <W to="saudehoje" label="Remédios" size="M">
        <WHead right={count}>REMÉDIOS</WHead>
        <div className="wd-list">
          {groups.slice(0, 2).map((g) => (
            <WRow
              key={g.time}
              alert={doseLate(g.open[0], now)}
              detail={g.time}
              action={
                <WSmallBtn label={`Tomei: ${doseNames(g.open)} às ${g.time}`} onClick={() => takeAll(g)}>
                  {g.open.length > 1 ? `Tomei os ${g.open.length}` : 'Tomei'}
                </WSmallBtn>
              }
            >
              {doseNames(g.open)}
            </WRow>
          ))}
        </div>
      </W>
    );
  }

  // G: o dia inteiro (tomadas com ✓, tocar de novo desmarca), com um botão só para as da mesma hora.
  const many = groups[0]?.open.length > 1 ? groups[0] : null;
  const list = t.doses.slice(0, many ? 5 : 6);
  return (
    <W to="saudehoje" label="Remédios" size={size}>
      <WHead right={count}>{size === 'G' ? 'REMÉDIOS DE HOJE' : 'REMÉDIOS'}</WHead>
      {size === 'G' ? (
        <div className="wd-list">
          {list.map((x) => (
            <WRow
              key={x.key}
              alert={doseLate(x, now)}
              detail={x.taken ? `✓ ${x.taken}` : x.time}
              action={
                <WSmallBtn label={`${x.taken ? 'Desmarcar' : 'Tomei'}: ${x.med.name} às ${x.time}`} ghost={!!x.taken} onClick={() => take(x)}>
                  {x.taken ? '✓' : 'Tomei'}
                </WSmallBtn>
              }
            >
              {x.med.name || 'Remédio'}
            </WRow>
          ))}
          {t.doses.length > list.length && <WMeta>e mais {t.doses.length - list.length}</WMeta>}
        </div>
      ) : (
        <>
          <WBig>Tudo tomado</WBig>
          <WMeta>Os de hoje estão em dia</WMeta>
        </>
      )}
      {size === 'G' && many && <WBtns items={[{ label: `Tomei os das ${many.time} (${many.open.length})`, onClick: () => takeAll(many) }]} />}
    </W>
  );
}
