// M22 (PDF do currículo em 3 modelos) e Carreira × LinkedIn (trazer o arquivo
// de dados do LinkedIn e copiar texto pronto para colar lá). 15/12.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../store';
import type { CvHead, ResumeItem } from '../types';
import { CV_MODELS, cvFileName, cvHtml, type CvModel } from '../curriculoPdf';
import { cvPdf } from '../curriculoArquivo';
import { ExportarDrive } from './ExportarDrive';
import { fromLinkedIn, linkedinText, newFromLinkedIn, readZipCsv, type LinkedInImport } from '../linkedin';
import { Field, Icon, notify, Segmented, Sheet, Toggle } from '../ui';
import { uid } from '../utils';
import { RESUME_KINDS } from '../carreira';

const A4_W = 794;
const A4_H = 1123;

/** Folha A4 em miniatura, do mesmo HTML que vai para o PDF. */
function Paper({ html }: { html: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(320);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const s = w / A4_W;
  return (
    <div ref={box} className="cv-paper" style={{ height: A4_H * s }}>
      <iframe title="Prévia do currículo" srcDoc={html} sandbox="" style={{ width: A4_W, height: A4_H, transform: `scale(${s})` }} />
    </div>
  );
}

function printHtml(html: string, name: string) {
  const f = document.createElement('iframe');
  f.className = 'cv-print-frame';
  f.setAttribute('aria-hidden', 'true');
  f.srcdoc = html;
  const old = document.title;
  f.onload = () => {
    document.title = name; // nome sugerido do arquivo PDF
    f.contentWindow?.focus();
    f.contentWindow?.print();
    window.setTimeout(() => {
      document.title = old;
      f.remove();
    }, 1500);
  };
  document.body.appendChild(f);
}

const HEAD_FIELDS: { k: keyof CvHead; label: string; type?: string; area?: boolean; hint?: string }[] = [
  { k: 'name', label: 'Nome', hint: 'Vazio = o nome do seu perfil' },
  { k: 'headline', label: 'Título (ex.: Analista financeiro)' },
  { k: 'email', label: 'E-mail', type: 'email' },
  { k: 'phone', label: 'Telefone', type: 'tel' },
  { k: 'city', label: 'Cidade' },
  { k: 'link', label: 'LinkedIn ou site', type: 'url' },
  { k: 'summary', label: 'Resumo profissional', area: true, hint: 'Duas ou três frases. No Resumido, só a 1ª linha.' },
];

export function CvExportSheet({ onClose }: { onClose: () => void }) {
  const { data, update } = useStore();
  const [model, setModel] = useState<CvModel>('classico');
  const [editHead, setEditHead] = useState(false);
  const head = data.career.cvHead;
  const doc = { model, name: head.name.trim() || data.profile.name || '', head, items: data.career.resume };
  const html = useMemo(() => cvHtml(doc), [model, head, data.career.resume, data.profile.name]); // eslint-disable-line react-hooks/exhaustive-deps
  const setHead = (k: keyof CvHead, v: string) => update((d) => ({ ...d, career: { ...d.career, cvHead: { ...d.career.cvHead, [k]: v } } }));
  const missing = !head.headline.trim() && !head.email.trim() && !head.summary.trim();

  return (
    <Sheet
      title="Exportar em PDF"
      onClose={onClose}
      size="wide"
      footer={
        <div className="btn-row">
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              if (!data.career.resume.length) return notify('Currículo vazio', 'Adicione experiências, formação ou habilidades antes.');
              printHtml(html, cvFileName(doc));
            }}
          >
            <Icon name="download" size={18} /> Salvar em PDF
          </button>
          <ExportarDrive
            label="Salvar no Drive"
            blocked={() => {
              if (data.career.resume.length) return false;
              notify('Currículo vazio', 'Adicione experiências, formação ou habilidades antes.');
              return true;
            }}
            make={async () => ({ name: `${cvFileName(doc)}.pdf`, mark: `curriculo-${model}`, blob: new Blob([(await cvPdf(doc)) as BlobPart], { type: 'application/pdf' }) })}
          />
        </div>
      }
    >
      <Segmented label="Modelo" value={model} onChange={setModel} options={CV_MODELS.map((m) => ({ value: m.id, label: m.label }))} />
      <p className="muted small" style={{ margin: '8px 0 0' }}>
        {CV_MODELS.find((m) => m.id === model)!.hint}
      </p>
      <button type="button" className="row cv-head-toggle" onClick={() => setEditHead(!editHead)} aria-expanded={editHead}>
        <div className="row-body">
          <span className="row-title">Dados do topo</span>
          <span className="row-meta">{missing ? 'Falta título, contato e resumo' : 'Nome, título, contato e resumo'}</span>
        </div>
        <Icon name={editHead ? 'up' : 'down'} size={18} />
      </button>
      {editHead &&
        HEAD_FIELDS.map((f) => (
          <Field key={f.k} label={f.label} hint={f.hint}>
            {f.area ? (
              <textarea className="input" rows={3} value={head[f.k]} onChange={(e) => setHead(f.k, e.target.value)} />
            ) : (
              <input className="input" type={f.type ?? 'text'} value={head[f.k]} placeholder={f.k === 'name' ? data.profile.name : undefined} onChange={(e) => setHead(f.k, e.target.value)} />
            )}
          </Field>
        ))}
      <Paper html={html} />
      <p className="muted small" style={{ margin: 0 }}>
        <b>Salvar em PDF</b> abre a tela de imprimir do aparelho: escolha <b>Salvar como PDF</b>. Dica: numa experiência, linhas começadas com "-" viram tópicos.
      </p>
    </Sheet>
  );
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function LinkedInSheet({ onClose }: { onClose: () => void }) {
  const { data, update } = useStore();
  const [found, setFound] = useState<LinkedInImport | null>(null);
  const [useHead, setUseHead] = useState(true);
  const [busy, setBusy] = useState(false);
  const fresh = found ? newFromLinkedIn(found.items, data.career.resume) : [];
  const headFill = found ? (Object.keys(found.head) as (keyof CvHead)[]).filter((k) => !data.career.cvHead[k].trim()) : [];

  async function read(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      const all: Record<string, string> = {};
      for (const f of Array.from(files)) {
        if (/\.zip$/i.test(f.name)) Object.assign(all, await readZipCsv(await f.arrayBuffer()));
        else if (/\.csv$/i.test(f.name)) all[f.name] = await f.text();
      }
      const r = fromLinkedIn(all);
      if (!r.items.length && !Object.keys(r.head).length) notify('Nada encontrado', 'Use o arquivo .zip que o LinkedIn mandou por e-mail.');
      setFound(r);
    } catch {
      notify('Não deu para abrir', 'Use o arquivo .zip que o LinkedIn mandou, sem mudar nada nele.');
    }
    setBusy(false);
  }

  function bring() {
    const now = new Date().toISOString();
    update((d) => {
      const cvHead = { ...d.career.cvHead };
      if (useHead && found) for (const k of headFill) cvHead[k] = found.head[k] ?? '';
      return { ...d, career: { ...d.career, cvHead, resume: [...d.career.resume, ...fresh.map((i) => ({ ...i, id: uid(), createdAt: now }))] } };
    });
    notify('Trouxe do LinkedIn', `${plural(fresh.length, 'item novo', 'itens novos')} no currículo.`);
    onClose();
  }

  return (
    <Sheet title="Trazer do LinkedIn" onClose={onClose}>
      {!found ? (
        <>
          <p className="small" style={{ marginTop: 0 }}>
            O LinkedIn não deixa apps lerem o seu perfil direto. Mas ele manda os seus dados num arquivo:
          </p>
          <ol className="small cv-steps">
            <li>
              No LinkedIn: <b>Eu › Configurações › Privacidade dos dados › Obter uma cópia dos seus dados</b>.
            </li>
            <li>
              Marque <b>Perfil</b>, <b>Cargos</b>, <b>Formação acadêmica</b>, <b>Competências</b>, <b>Idiomas</b> e <b>Certificados</b> (ou "Tudo") e peça o arquivo.
            </li>
            <li>Chega por e-mail em alguns minutos (o completo, em até 1 dia). Baixe o .zip.</li>
            <li>Escolha o arquivo aqui embaixo. Nada sai do aparelho.</li>
          </ol>
          <label className="btn primary block">
            <Icon name="upload" size={18} /> {busy ? 'Lendo…' : 'Escolher o arquivo .zip'}
            <input type="file" accept=".zip,.csv,application/zip,text/csv" multiple hidden onChange={(e) => read(e.target.files)} />
          </label>
        </>
      ) : (
        <>
          {RESUME_KINDS.map((k) => {
            const n = fresh.filter((i) => i.kind === k.id).length;
            return n ? (
              <div key={k.id} className="row">
                <Icon name={k.icon as 'briefcase'} size={18} />
                <div className="row-body">
                  <span className="row-title">{k.plural}</span>
                  <span className="row-meta">{plural(n, 'novo', 'novos')}</span>
                </div>
              </div>
            ) : null;
          })}
          {fresh.length === 0 && <p className="muted small">Tudo o que veio do LinkedIn já está no seu currículo.</p>}
          {headFill.length > 0 && (
            <div className="toggle-row">
              <span>
                Preencher o topo do PDF
                <small className="muted">Só o que está vazio: {headFill.map((k) => HEAD_FIELDS.find((f) => f.k === k)!.label.split(' (')[0].toLowerCase()).join(', ')}</small>
              </span>
              <Toggle checked={useHead} onChange={setUseHead} label="Preencher o topo do PDF" />
            </div>
          )}
          <p className="muted small">O que já está no currículo (mesmo nome e empresa) não é repetido. Datas sem mês entram como janeiro.</p>
          <div className="btn-row">
            <button type="button" className="btn primary" disabled={!fresh.length && !(useHead && headFill.length)} onClick={bring}>
              Trazer para o currículo
            </button>
            <button type="button" className="btn soft" onClick={() => setFound(null)}>
              Outro arquivo
            </button>
          </div>
        </>
      )}
    </Sheet>
  );
}

/** Botão da ficha do item: copia o texto na ordem do formulário do LinkedIn. */
export function CopyToLinkedIn({ item }: { item: ResumeItem }) {
  return (
    <button
      type="button"
      className="btn soft"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(linkedinText(item));
          notify('Copiado', 'Cole no LinkedIn, em Adicionar seção do perfil.');
        } catch {
          notify('Não deu para copiar', 'O aparelho bloqueou a cópia.');
        }
      }}
    >
      <Icon name="link" size={18} /> Copiar para o LinkedIn
    </button>
  );
}
