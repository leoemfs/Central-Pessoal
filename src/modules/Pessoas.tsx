import { MOUSE } from '../mouse';
import { useEffect, useRef, useState } from 'react';
import type { ViewProps } from '../App';
import { cleanAddress, go, useSubAction } from '../router';
import { useStore } from '../store';
import { useListView } from '../listView';
import { usePageMenu } from '../PageMenu';
import type { Person, PersonGroup } from '../types';
import { formatDMY, todayISO } from '../utils';
import { ask, Chips, Empty, Field, Icon, notify, PageHeader, Segmented, Sheet, Toggle } from '../ui';
import {
  agoLabel, avatarOf, eventsWith, locationLabel, mapUrl, byLongestAway, contactStatus, EVERY, everyLabel, inLabel, lastContact, lastSeen, missingPeople, missLabel, newPerson, nextBirthday, offlinePhrase, peopleOf, PERSON_GROUPS, photosWith, relationOptions,
  removePerson, savePerson, telHref, toggleSeen, toggleTalked, upcomingBirthdays, validBirthday, whatsHref,
} from '../pessoas';
import { PessoasGuideCard, PessoasGuideSheet } from './PessoasGuia';
import { isFreeDay } from '../diaLivre';
import { isHidden } from '../setup';
import { dismissToques } from '../toques';
import { useLocked } from '../Cadeado';
import { PhotoThumb, PhotoViewer } from './Fotos';
import { Cols } from '../Cols';

/**
 * Pessoas (N17.1): quem importa e o que a pessoa é para você. Endereços:
 * #/pessoas (casa) · #/pessoas/nova (+) · #/aniversarios · #/visitas (N17.3: intervalo, Vi hoje / Falei hoje, visitas marcadas).
 */

const dm = (mmdd: string) => `${mmdd.slice(3)}/${mmdd.slice(0, 2)}`;
const WEEK = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
/** "sáb 19/12 às 15:00" */
const visitLabel = (v: { date: string; time: string }) => `${WEEK[new Date(`${v.date}T12:00`).getDay()]} ${formatDMY(v.date).slice(0, 5)}${v.time ? ` às ${v.time}` : ''}`;

/** "Viu há 3 dias" / "Falou ontem" / "Ainda sem contato". */
function contactLine(p: Person, today: string): string {
  const c = lastContact(p);
  return c ? `${c.how === 'viu' ? 'Viu' : 'Falou'} ${agoLabel(c.day, today)}` : 'Ainda sem contato';
}

/** Abre a pessoa vinda da Agenda ou do sino (#/<tela>/abrir-<id>). */
function useOpenFromAddress(route: ViewProps['route'], section: string, setOpen: (p: Person) => void) {
  const { data } = useStore();
  useEffect(() => {
    const m = /^abrir-(.+)$/.exec(route.sub);
    if (!m) return;
    const p = data.people.find((x) => x.id === m[1]);
    if (p) setOpen(p);
    cleanAddress(section);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.n, route.sub]);
}

export function Avatar({ p, big }: { p: Pick<Person, 'emoji' | 'name'>; big?: boolean }) {
  return <span className={`person-av${big ? ' big' : ''}`} aria-hidden="true">{avatarOf(p)}</span>;
}

/** Abre a ficha de uma pessoa (ou de uma nova) em qualquer tela do módulo. */
function usePersonSheet() {
  const [open, setOpen] = useState<Person | null>(null);
  const sheet = open && <PersonSheet key={open.id} person={open} onClose={() => setOpen(null)} />;
  return { setOpen, sheet };
}

function PersonRow({ p, meta, onOpen }: { p: Person; meta?: string; onOpen: (p: Person) => void }) {
  return (
    <li>
      <button type="button" className="row" data-item={`pessoa:${p.id}`} onClick={() => onOpen(p)}>
        <Avatar p={p} />
        <span className="row-body">
          <span className="row-title">{p.name || 'Sem nome'}</span>
          {p.relation && <span className="row-meta">{p.relation}</span>}
        </span>
        {meta && <span className="muted small">{meta}</span>}
      </button>
    </li>
  );
}

export function PessoasPage({ route }: ViewProps) {
  const { data, update } = useStore();
  const [group, setGroup] = useState<PersonGroup | 'todas'>('todas');
  const [guide, setGuide] = useState(false);
  const { setOpen, sheet } = usePersonSheet();
  const today = todayISO();
  const people = data.people;
  useOpenFromAddress(route, 'pessoas', setOpen);
  useSubAction(route, 'pessoas', { nova: () => setOpen(newPerson(group === 'todas' ? 'familia' : group)) });
  const guideOff = data.settings.guidesOff.includes('pessoas');
  const view = useListView('pessoas');
  usePageMenu([
    people.length > 0 && view.action,
    { id: 'guia', label: 'Como usar Pessoas', icon: 'info', run: () => setGuide(true) },
    guideOff && { id: 'guia-card', label: 'Mostrar o cartão "Como usar"', icon: 'info', run: () => update((d) => ({ ...d, settings: { ...d.settings, guidesOff: d.settings.guidesOff.filter((x) => x !== 'pessoas'), guidesSeen: d.settings.guidesSeen.filter((x) => x !== 'pessoas') } })) },
  ]);

  const shown = peopleOf(people, group);
  const next = upcomingBirthdays(people, today)[0];
  const groups = PERSON_GROUPS.filter((g) => people.some((p) => p.group === g.value));

  return (
    <>
      <PageHeader
        title="Pessoas"
        tabs={
          people.length > 0 && (
            <Chips<PersonGroup | 'todas'>
              filter
              label="Grupo"
              value={group}
              onChange={setGroup}
              options={[{ value: 'todas', label: 'Todas', count: people.length }, ...groups.map((g) => ({ value: g.value, label: g.label, count: people.filter((p) => p.group === g.value).length }))]}
            />
          )
        }
      />
      <PessoasGuideCard />

      <Cols>
      {next && (
        <a className="card row" href="#/aniversarios" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px' }}>
          <span className="tile-icon small"><Icon name="cake" size={20} /></span>
          <span className="row-body">
            <span className="muted small">Próximo aniversário</span>
            <span className="row-title">{next.person.name}, {inLabel(next.days)} · {dm(next.person.birthday!)}</span>
          </span>
          <Icon name="right" size={18} />
        </a>
      )}

      <section className="card">
        {shown.length ? (
          <ul className={view.cls}>
            {shown.map((p) => {
              const b = nextBirthday(p, today);
              const seen = lastSeen(p);
              return <PersonRow key={p.id} p={p} onOpen={setOpen} meta={b && b.days <= 30 ? `aniv. ${inLabel(b.days)}` : seen ? contactLine(p, today).toLowerCase() : p.birthday ? `aniv. ${dm(p.birthday)}` : undefined} />;
            })}
          </ul>
        ) : (
          <Empty>Quem são as pessoas importantes para você? Anote o nome, o que ela é para você e o aniversário. Toque no + para adicionar a primeira.</Empty>
        )}
        {people.length === 0 && (
          <button type="button" className="btn soft block" style={{ marginTop: 12 }} onClick={() => setOpen(newPerson())}>
            <Icon name="plusCircle" size={18} /> Adicionar uma pessoa
          </button>
        )}
      </section>
      {people.length > 0 && <p className="muted small" style={{ textAlign: 'center', fontStyle: 'italic' }}>O melhor do dia pode estar fora da tela.</p>}

      </Cols>

      {sheet}
      {guide && <PessoasGuideSheet onClose={() => setGuide(false)} />}
    </>
  );
}

export function AniversariosPage({ route }: ViewProps) {
  const { data } = useStore();
  const { setOpen, sheet } = usePersonSheet();
  // Vindo da Agenda ou do sino: #/aniversarios/abrir-<id> abre a pessoa.
  useOpenFromAddress(route, 'aniversarios', setOpen);
  const list = upcomingBirthdays(data.people);
  return (
    <>
      <PageHeader title="Aniversários" />
      <section className="card">
        {list.length ? (
          <ul className="duas list">
            {list.map((b) => (
              <PersonRow key={b.person.id} p={b.person} onOpen={setOpen} meta={`${dm(b.person.birthday!)} · ${inLabel(b.days)}${b.age ? ` · faz ${b.age}` : ''}`} />
            ))}
          </ul>
        ) : (
          <Empty>Os aniversários das suas pessoas aparecem aqui, do mais perto para o mais longe. Abra uma pessoa e preencha o aniversário.</Empty>
        )}
      </section>
      {sheet}
    </>
  );
}

export function VisitasPage({ route }: ViewProps) {
  const { data, update } = useStore();
  const { setOpen, sheet } = usePersonSheet();
  const today = todayISO();
  useOpenFromAddress(route, 'visitas', setOpen);
  const list = byLongestAway(data.people);
  const planned = data.people.filter((p) => p.visit && p.visit.date >= today).sort((a, b) => `${a.visit!.date}${a.visit!.time}`.localeCompare(`${b.visit!.date}${b.visit!.time}`));
  return (
    <>
      <PageHeader title="Visitas" />
      <Cols>
      {planned.length > 0 && (
        <section className="card">
          <div className="card-head"><h2>Visitas marcadas</h2></div>
          <ul className="duas list">
            {planned.map((p) => <PersonRow key={p.id} p={p} onOpen={setOpen} meta={visitLabel(p.visit!)} />)}
          </ul>
        </section>
      )}
      <section className="card" data-lista>
        {list.length ? (
          <ul className="duas list">
            {list.map((p) => {
              const c = contactStatus(p, today);
              const late = c !== null && c.late > 0;
              const saw = p.seen[0] === today;
              const talked = p.talked[0] === today;
              return (
                <li key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button type="button" className="row" data-item={`pessoa:${p.id}`} style={{ flex: 1, minWidth: 0, padding: 0 }} onClick={() => setOpen(p)}>
                    <Avatar p={p} />
                    <span className="row-body">
                      <span className="row-title">{p.name || 'Sem nome'}</span>
                      <span className="row-meta" style={late ? { color: 'var(--orange-text)' } : undefined}>
                        {contactLine(p, today)}
                        {p.every ? ` · ${late ? 'passou do prazo' : everyLabel(p.every)}` : ''}
                      </span>
                    </span>
                  </button>
                  <button type="button" className={`chip-btn${saw ? ' on' : ''}`} aria-pressed={saw} onClick={() => update(savePerson(toggleSeen(p, today)))}>
                    {saw ? '✓ Vi' : 'Vi'}
                  </button>
                  <button type="button" className={`chip-btn${talked ? ' on' : ''}`} aria-pressed={talked} onClick={() => update(savePerson(toggleTalked(p, today)))}>
                    {talked ? '✓ Falei' : 'Falei'}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <Empty>Aqui você marca quando viu ou falou com alguém. Quem está há mais tempo sem contato aparece primeiro.</Empty>
        )}
        {list.length > 0 && <p className="muted small" style={{ marginTop: 8 }}>{MOUSE ? 'Clique' : 'Toque'} em "Vi" ou "Falei" quando encontrar ou falar com alguém hoje. Na ficha da pessoa você escolhe de quanto em quanto tempo quer ter contato e marca uma visita.</p>}
      </section>
      </Cols>
      {sheet}
    </>
  );
}

/**
 * Ficha da pessoa. N17.6: abre como **perfil** (ver e agir: contato rápido, Vi/Falei hoje,
 * "O que significa pra você", contato, "Fotos juntos" vindas do Diário, 4E); **Editar** abre o formulário.
 * Pessoa nova abre direto no formulário.
 */
/** Quantas fotos aparecem na ficha; as outras abrem na tela cheia. */
const PHOTOS_SHOWN = 6;

function PersonSheet({ person, onClose }: { person: Person; onClose: () => void }) {
  const { data, update } = useStore();
  const isNew = !data.people.some((p) => p.id === person.id);
  const [p, setP] = useState<Person>(person);
  const [editing, setEditing] = useState(isNew);
  const today = todayISO();
  // Aniversário num campo de data só, como em Despesa; "Não sei o ano" guarda só dia e mês.
  const [noYear, setNoYear] = useState(!!person.birthday && !person.birthYear);
  const setBirthday = (iso: string) => {
    const birthday = validBirthday(iso.slice(5));
    const y = Number(iso.slice(0, 4));
    setP({ ...p, birthday, birthYear: birthday && !noYear && y > 1900 && y < 2200 ? y : null });
  };
  const tel = telHref(p.phone);
  const whats = whatsHref(p.phone);
  const map = mapUrl(p.address);
  const b = nextBirthday(p, today);
  const seen = p.seen[0] === today;
  const talked = p.talked[0] === today;
  const c = contactStatus(p, today);
  const soon = isNew ? [] : eventsWith(data.events, p.id, today, 3);
  // 4E: as fotos são do Diário; com ele guardado ou trancado pelo PIN, o cartão não aparece.
  const locked = useLocked();
  const diary = !isHidden(data, 'diario') && !locked.includes('diario');
  const photos = isNew || !diary ? [] : photosWith(data.journal, p.id);
  const [viewing, setViewing] = useState<number | null>(null);
  // E93: o que já está guardado, para o painel perguntar antes de perder o que foi escrito.
  const saved = useRef(JSON.stringify(person));
  const markNow = (next: Person) => {
    saved.current = JSON.stringify(next);
    setP(next);
    update(savePerson(next));
  };

  function save() {
    if (!p.name.trim()) return notify('Escreva o nome', 'Ex.: "Vó Maria".');
    const next = { ...p, name: p.name.trim(), relation: p.relation.trim(), why: p.why.trim(), address: p.address.trim() };
    update(savePerson(next));
    if (isNew) return onClose();
    saved.current = JSON.stringify(next);
    setP(next);
    setEditing(false);
  }

  return (
    <>
    <Sheet
      size="side"
      item={`pessoa:${p.id}`}
      dirty={editing && JSON.stringify(p) !== saved.current}
      title={isNew ? 'Nova pessoa' : p.name || 'Pessoa'}
      onClose={onClose}
      badge={!editing && <button type="button" className="btn soft small" onClick={() => setEditing(true)}><Icon name="edit" size={16} /> Editar</button>}
      footer={editing ? <button type="button" className="btn primary block" onClick={save}>Salvar</button> : undefined}
    >
      {!editing && (
        <>
          <div className="person-head">
            <Avatar p={p} big />
            {(p.relation || p.group) && <span className="muted">{[p.relation, PERSON_GROUPS.find((g) => g.value === p.group)?.label].filter(Boolean).join(' · ')}</span>}
            <span className="muted small">
              {b ? `Aniversário ${dm(p.birthday!)} · ${inLabel(b.days)}${b.age ? ` · faz ${b.age}` : ''}` : 'Sem aniversário anotado'}
              {' · '}
              {contactLine(p, today).toLowerCase()}
            </span>
            {c && c.late > 0 && <span className="small" style={{ color: 'var(--orange-text)' }}>Passou do prazo ({everyLabel(p.every)})</span>}
            {p.visit && p.visit.date >= today && <span className="small">🤝 Visita marcada: {visitLabel(p.visit)}</span>}
          </div>
          <div className="btn-row" style={{ marginBottom: 16 }}>
            {tel && <a className="btn soft" href={tel}><Icon name="phone" size={18} /> Ligar</a>}
            {whats && <a className="btn soft" href={whats} target="_blank" rel="noreferrer"><Icon name="message" size={18} /> Mensagem</a>}
            <button type="button" className={`btn ${seen ? 'primary' : 'soft'}`} aria-pressed={seen} onClick={() => markNow(toggleSeen(p, today))}>
              <Icon name="check" size={18} /> Vi hoje
            </button>
            <button type="button" className={`btn ${talked ? 'primary' : 'soft'}`} aria-pressed={talked} onClick={() => markNow(toggleTalked(p, today))}>
              <Icon name="check" size={18} /> Falei hoje
            </button>
          </div>
          {soon.length > 0 && (
            <div className="card person-card">
              <h3>Próximos com {p.name.trim().split(/\s+/)[0] || 'a pessoa'}</h3>
              <ul className="list">
                {soon.map((e) => (
                  <li key={e.id}>
                    <button type="button" className="row" onClick={() => { onClose(); window.setTimeout(() => go(`agenda/editar/${e.id}`), 200); }}>
                      <span className="event-time">{formatDMY(e.date).slice(0, 5)}</span>
                      <span className="row-body">
                        <span className="row-title">{e.title}</span>
                        <span className="row-meta">{[e.time, e.location ? locationLabel(e.location) : ''].filter(Boolean).join(' · ') || 'Dia todo'}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="card person-card">
            <h3>O que significa pra você</h3>
            {p.why ? <p className="person-why">{p.why}</p> : <button type="button" className="btn soft small" onClick={() => setEditing(true)}>Escrever</button>}
          </div>
          <div className="card person-card">
            <h3>Contato</h3>
            <p>{p.every ? `Ver ou falar ${everyLabel(p.every)}` : 'Sem lembrete'}{p.phone ? ` · ${p.phone}` : ''}</p>
            {map && (
              <>
                <p className="person-why" style={{ marginTop: 8 }}>{locationLabel(p.address)}</p>
                <a className="btn soft small" style={{ marginTop: 8 }} href={map} target="_blank" rel="noreferrer"><Icon name="mapPin" size={16} /> Ver no mapa</a>
              </>
            )}
          </div>
          {diary && (
            <div className="card person-card">
              <h3>Fotos juntos{photos.length > 0 && <span className="muted small"> · {photos.length}</span>}</h3>
              {photos.length === 0 ? (
                <p className="muted small">No Diário, ponha uma foto no registro e marque {p.name.trim().split(/\s+/)[0] || 'a pessoa'} em “Com quem foi o dia”. Ela aparece aqui.</p>
              ) : (
                <div className="photo-grid">
                  {photos.slice(0, PHOTOS_SHOWN).map((x, i) => (
                    <PhotoThumb key={x.id} photo={x} onClick={() => setViewing(i)} />
                  ))}
                </div>
              )}
              {photos.length > PHOTOS_SHOWN && <button type="button" className="btn soft small" style={{ marginTop: 10 }} onClick={() => setViewing(PHOTOS_SHOWN)}>Ver as outras {photos.length - PHOTOS_SHOWN}</button>}
            </div>
          )}
        </>
      )}
      {editing && (<>
      <Field label="Nome">
        <input className="input" value={p.name} maxLength={80} placeholder="Ex.: Vó Maria" onChange={(e) => setP({ ...p, name: e.target.value })} autoFocus={isNew} />
      </Field>
      <Field label="O que ela é para você">
        <input className="input" value={p.relation} maxLength={40} placeholder="Ex.: avó, melhor amigo" onChange={(e) => setP({ ...p, relation: e.target.value })} />
      </Field>
      <div className="chips wrap" role="group" aria-label="Sugestões" style={{ marginBottom: 12 }}>
        {relationOptions(data.people).slice(0, 14).map((r) => (
          <button key={r} type="button" className={`chip-btn${p.relation.trim().toLowerCase() === r ? ' on' : ''}`} onClick={() => setP({ ...p, relation: r })}>{r}</button>
        ))}
      </div>
      <Field label="Grupo">
        <Segmented<PersonGroup> label="Grupo" value={p.group} onChange={(group) => setP({ ...p, group })} options={PERSON_GROUPS} />
      </Field>
      <Field label="Aniversário (opcional)">
        <input className="input" type="date" aria-label="Data do aniversário" max={today} value={p.birthday ? `${p.birthYear ?? 2000}-${p.birthday}` : ''} onChange={(e) => setBirthday(e.target.value)} />
        <div className="toggle-row">
          <span><strong>Não sei o ano</strong><span className="muted small"> (guarda só o dia e o mês)</span></span>
          <Toggle label="Não sei o ano" checked={noYear} onChange={(v) => { setNoYear(v); if (v) setP({ ...p, birthYear: null }); }} />
        </div>
      </Field>
      {p.birthday && <button type="button" className="btn soft" style={{ marginBottom: 12 }} onClick={() => setP({ ...p, birthday: null, birthYear: null })}>Tirar aniversário</button>}
      <Field label="De quanto em quanto tempo quer ver ou falar" hint="Passou do prazo, o sino lembra de leve.">
        <div className="chips wrap" role="group" aria-label="De quanto em quanto tempo">
          {EVERY.map((e) => (
            <button key={e.value} type="button" className={`chip-btn${p.every === e.value ? ' on' : ''}`} aria-pressed={p.every === e.value} onClick={() => setP({ ...p, every: e.value })}>{e.label}</button>
          ))}
        </div>
      </Field>
      <Field label="Visita marcada (opcional)" hint="Entra na Agenda como compromisso.">
        <div className="btn-row">
          <input className="input" type="date" aria-label="Dia da visita" min={today} value={p.visit?.date ?? ''} onChange={(e) => setP({ ...p, visit: e.target.value ? { date: e.target.value, time: p.visit?.time ?? '' } : null })} />
          <input className="input" type="time" aria-label="Hora da visita (opcional)" value={p.visit?.time ?? ''} disabled={!p.visit} onChange={(e) => p.visit && setP({ ...p, visit: { ...p.visit, time: e.target.value } })} />
        </div>
      </Field>
      {p.visit && <button type="button" className="btn soft" style={{ marginBottom: 12 }} onClick={() => setP({ ...p, visit: null })}>Tirar visita</button>}
      <Field label="O que significa pra você (opcional)">
        <textarea className="input" rows={4} maxLength={1000} value={p.why} placeholder="Ex.: Me ensinou a cozinhar e sempre tem um café pronto." onChange={(e) => setP({ ...p, why: e.target.value })} />
      </Field>
      <Field label="Telefone (opcional)" hint="Para ligar ou mandar mensagem com um toque.">
        <input className="input" type="tel" value={p.phone} maxLength={30} placeholder="(11) 98765-4321" onChange={(e) => setP({ ...p, phone: e.target.value })} />
      </Field>
      <Field label="Endereço (opcional)" hint="Texto ou link do Google Maps. O perfil ganha o botão Ver no mapa.">
        <textarea className="input" rows={2} value={p.address} maxLength={500} placeholder="Rua, número, bairro, complemento" onChange={(e) => setP({ ...p, address: e.target.value })} />
      </Field>
      <Field label="Letra ou emoji (opcional)" hint="Aparece no lugar da foto. Vazio: a primeira letra do nome.">
        <input className="input" value={p.emoji} maxLength={4} onChange={(e) => setP({ ...p, emoji: e.target.value })} />
      </Field>
      {!isNew && (
        <button
          type="button"
          className="btn danger"
          onClick={async () => {
            if (await ask(`Excluir ${person.name}?`, { text: 'Some da sua lista de pessoas, com as datas, as visitas e as fotos, e não dá para desfazer.' })) {
              update(removePerson(person.id));
              onClose();
            }
          }}
        >
          <Icon name="trash" size={16} /> Excluir
        </button>
      )}
      </>)}
    </Sheet>
    {viewing !== null && photos[viewing] && <PhotoViewer photos={photos} start={viewing} onClose={() => setViewing(null)} />}
    </>
  );
}

/** Widget do Início (N17.2): o próximo aniversário (e quem mais faz nos próximos 7 dias). Some sem aniversários. */
export function BirthdayHomeCard() {
  const { data } = useStore();
  const list = upcomingBirthdays(data.people);
  if (!list.length) return null;
  const shown = list.filter((b, i) => i === 0 || b.days <= 7).slice(0, 3);
  return (
    <section className="card">
      <div className="card-head">
        <h2>Próximo aniversário</h2>
        <a className="link" href="#/aniversarios">Ver tudo</a>
      </div>
      <ul className="list">
        {shown.map((b) => (
          <li key={b.person.id}>
            <a className="row" href={`#/aniversarios/abrir-${b.person.id}`}>
              <Avatar p={b.person} />
              <span className="row-body">
                <span className="row-title">{b.days === 0 ? `🎂 ${b.person.name}` : b.person.name}</span>
                <span className="row-meta">{[b.person.relation, b.age && b.age > 0 ? `faz ${b.age}` : ''].filter(Boolean).join(' · ') || dm(b.person.birthday!)}</span>
              </span>
              <span className="muted small">{b.days === 0 ? 'hoje' : `${inLabel(b.days)} · ${dm(b.person.birthday!)}`}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** N17.5b: widget "Faz tempo que não vê" (até 3 pessoas, com Vi hoje). Só mostra, sem cobrança; some no Dia livre. */
export function MissHomeCard() {
  const { data, update } = useStore();
  const today = todayISO();
  if (isHidden(data, 'pessoas') || isFreeDay(data, today)) return null;
  const list = missingPeople(data.people, today, undefined, data.events);
  if (!list.length) return null;
  return (
    <section className="card">
      <div className="card-head">
        <h2>Faz tempo que não vê</h2>
        <a className="link" href="#/visitas">Ver tudo</a>
      </div>
      <ul className="list">
        {list.map((m) => (
          <li key={m.person.id} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <a className="row" style={{ flex: 1, minWidth: 0 }} href={`#/visitas/abrir-${m.person.id}`}>
              <Avatar p={m.person} />
              <span className="row-body">
                <span className="row-title">{m.person.name || 'Sem nome'}</span>
                <span className="row-meta">{[m.person.relation, missLabel(m)].filter(Boolean).join(' · ')}</span>
              </span>
            </a>
            <button
              type="button"
              className="chip-btn"
              onClick={() => {
                update(savePerson(toggleSeen(m.person, today)));
                notify('Que bom!', `Encontro com ${m.person.name.trim() || 'essa pessoa'} anotado.`);
              }}
            >
              Vi hoje
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** N17.4: frase leve no Início, de vez em quando (some no Dia livre; × dispensa por hoje). */
export function OfflineCard() {
  const { data, update } = useStore();
  const today = todayISO();
  const key = `toque:fora:${today}`;
  const phrase = offlinePhrase(data.people, today);
  if (!phrase || isHidden(data, 'pessoas') || isFreeDay(data, today) || key in data.settings.notices.dismissed) return null;
  return (
    <div className="card rhythm-card offline-card">
      <Icon name="people" size={22} />
      <a href="#/visitas">
        <strong>{phrase}</strong>
        <span className="muted small">Ver suas pessoas</span>
      </a>
      <button type="button" className="icon-btn" aria-label="Dispensar por hoje" onClick={() => update((d) => dismissToques(d, [key], today))}>
        <Icon name="x" size={18} />
      </button>
    </div>
  );
}
