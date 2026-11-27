import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { type API, type Deck, busy, errorText, local, statusText } from './api';
import { cloudWorkspace, supabase } from './cloud';
import './styles.css';

const workspaceDate = (date?: string) => date ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(new Date(date)) : '';
const downloads: Record<string, string> = {
  'apresentacao.pdf': 'PDF 4K', 'apresentacao-leve.pdf': 'PDF leve', 'roteiro-do-closer.pdf': 'Roteiro do closer',
  'deck.json': 'Deck JSON', 'pendencias.md': 'Pendências', 'qa.json': 'Qualidade', 'brand-board.pdf': 'Brand Board',
  'roteiro-do-closer.md': 'Roteiro em texto',
};
const tabs = ['Insumos', 'Roteiro', 'Exportação'] as const;
type Tab = typeof tabs[number];
type Filter = 'all' | 'work' | 'review' | 'ready';
const filters: { id: Filter; label: string; icon: string }[] = [
  { id: 'all', label: 'Visão geral', icon: '◫' },
  { id: 'work', label: 'Em andamento', icon: '◷' },
  { id: 'review', label: 'Para revisar', icon: '◇' },
  { id: 'ready', label: 'Exportadas', icon: '▤' },
];

function include(deck: Deck, filter: Filter) {
  return filter === 'all' || (filter === 'work' ? deck.status !== 'ready' && deck.status !== 'review' : deck.status === filter);
}
function openDownload(href: string) {
  const link = document.createElement('a');
  link.href = href;
  link.rel = 'noopener noreferrer';
  link.click();
}

function SlideImage({ api, deck, number = 1, version }: { api: API; deck: Deck; number?: number; version?: string; }) {
  const resolvedVersion = version ?? deck.revision ?? undefined;
  const [source, setSource] = useState('');
  useEffect(() => {
    if (!deck.ready) return;
    let current = true;
    void api.slide(deck.id, number, resolvedVersion).then(url => { if (current) setSource(url); }).catch(() => {});
    return () => { current = false; };
  }, [api, deck.id, deck.ready, number, resolvedVersion]);
  return source && deck.ready
    ? <img src={source} alt={`Slide ${number} · ${deck.title}`} loading="lazy" />
    : <div className="placeholder" aria-hidden="true"><span></span><span></span><span></span></div>;
}

function Badge({ deck }: { deck: Deck }) {
  return <span className={'badge ' + deck.status}><i />{statusText[deck.status]}</span>;
}

function NewDeck({ onCreate, close, businesses }: { onCreate(values: { title: string; business: string }): Promise<void>; close(): void; businesses: string[] }) {
  const [working, setWorking] = useState(false);
  const [issue, setIssue] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setWorking(true);
    setIssue('');
    try { await onCreate({ business: String(form.get('business')), title: String(form.get('title')) }); }
    catch (error) { setIssue(errorText(error)); setWorking(false); }
  }
  return <div className="overlay" onClick={close}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="new-title"
    onClick={event => event.stopPropagation()} onKeyDown={event => { if (event.key === 'Escape') close(); }}>
    <div className="row"><h2 id="new-title">Nova apresentação</h2><button type="button" className="plain" aria-label="Fechar" onClick={close}>×</button></div>
    <form className="form" onSubmit={submit}>
      <label>Empresa<input required name="business" maxLength={150} list="business-options" placeholder="Nome da empresa" autoFocus /></label>
      <datalist id="business-options">{businesses.map(name => <option key={name} value={name} />)}</datalist>
      <label>Produto ou título<input required name="title" maxLength={150} placeholder="Ex. Programa de aceleração" /></label>
      {issue && <p className="warning" role="alert">{issue}</p>}
      <button className="primary" disabled={working}>{working ? 'Criando…' : 'Criar apresentação'}</button>
    </form>
  </section></div>;
}

function ImportedCase(input: string) {
  return JSON.stringify(JSON.parse(input), (key, value) =>
    ['src', 'path', 'brandBoard'].includes(key) && typeof value === 'string' ? value.split(/[/\\]/).pop() : value, 2);
}

function Detail({ api, deck, onUpdate, back, reloadVersion, operator, readOnly }: { api: API; deck: Deck; onUpdate(deck: Deck): void; back(): void;
  reloadVersion(version?: string): Promise<void>; operator: string; readOnly: boolean; }) {
  const [tab, setTab] = useState<Tab>(deck.ready ? 'Exportação' : deck.status === 'review' ? 'Roteiro' : 'Insumos');
  const [draft, setDraft] = useState<string | null>(null);
  const [issue, setIssue] = useState('');
  const [working, setWorking] = useState(false);
  const [slideIndex, setSlide] = useState(1);
  const [comment, setComment] = useState('');
  const [approver, setApprover] = useState(operator);
  const [editing, setEditing] = useState<{ slide: number; text: string } | null>(null);
  const locked = working || busy(deck.status);
  const caseText = draft ?? JSON.stringify(deck.input ?? { documents: [] }, null, 2);
  const selectedSlide = deck.slides?.find(slide => slide.slide === slideIndex);
  const comments = deck.comments?.filter(c => c.slide === slideIndex && c.version === deck.selected) ?? [];
  const slides = deck.slides ?? [];
  const canChange = !deck.sample && !readOnly;
  const canEdit = canChange && !locked && deck.input && deck.selected === deck.revision;

  async function handle(work: () => Promise<void>) {
    setIssue(''); setWorking(true);
    try { await work(); } catch (error) { setIssue(errorText(error)); } finally { setWorking(false); }
  }
  async function run(kind: 'prepare' | 'propose') {
    await handle(async () => {
      const data = JSON.parse(caseText);
      onUpdate(await api.action(deck.id, kind, data));
      setDraft(null);
      if (kind === 'prepare') setTab('Roteiro');
    });
  }
  async function approve(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await handle(async () => {
      onUpdate(await api.action(deck.id, 'approve', { digest: deck.digest, operator: approver.trim() }));
      setTab('Exportação');
    });
  }
  const canMove = (from: number, to: number) => slides[from]?.archetype === slides[to]?.archetype && slides[from]?.block === slides[to]?.block;
  function move(from: number, to: number) {
    if (!canMove(from, to)) return;
    const order = slides.map(slide => slide.sourceSlide ?? slide.slide);
    [order[from], order[to]] = [order[to], order[from]];
    void handle(async () => onUpdate(await api.action(deck.id, 'prepare', { ...deck.input, ordem: order })));
  }

  return <div className="detail">
    <button className="back" onClick={back}>← Apresentações</button>
    <header className="detail-title"><div><p className="eyebrow">{deck.business}</p><h1>{deck.title}</h1></div><Badge deck={deck} /></header>
    <nav className="tabs" aria-label="Etapas da apresentação">{tabs.map(name => <button className={tab === name ? 'active' : ''} key={name} onClick={() => setTab(name)}>{name}</button>)}</nav>
    {deck.message && <div className={'notice ' + (deck.status === 'failed' ? 'warning' : '')} role="status">
      {deck.message}{busy(deck.status) && <progress max="100" value={deck.status === 'rendering' ? 65 : Math.max(10, deck.progress)} />}
    </div>}
    {issue && <p className="warning" role="alert">{issue}</p>}
    {tab === 'Insumos' && <section className="panel">
      <div className="row"><h2>Arquivos do caso</h2>{canChange && <label className="secondary upload">Enviar arquivos<input type="file" multiple disabled={locked} aria-label="Enviar arquivos"
        onChange={event => { const files = [...(event.currentTarget.files ?? [])]; event.currentTarget.value = ''; void handle(async () => {
          for (const file of files) onUpdate(await api.upload(deck.id, file));
        }); }} /></label>}</div>
      <ul className="files">{deck.uploads?.map(file => <li key={file}>{file}</li>)}</ul>
      {deck.sample && <p>Este caso faz parte do histórico local de calibração.</p>}
      {canChange && <>
        {!deck.uploads?.length && <p className="muted">Envie PDF, DOCX, Markdown ou texto. Logos, fotos e fontes podem ser enviados junto com os insumos.</p>}
        <div className="row"><h3>Briefing</h3><label className="secondary upload">Importar caso JSON<input type="file" accept=".json" aria-label="Importar caso JSON" disabled={locked}
          onChange={event => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ''; if (file) void handle(async () => setDraft(ImportedCase(await file.text()))); }} /></label></div>
        <p className="muted">Gere uma proposta a partir dos arquivos ou importe um caso. Nas referências de arquivo, use o nome exibido na lista.</p>
        <textarea className="editor" aria-label="Briefing em JSON" spellCheck={false} value={caseText} onChange={event => setDraft(event.target.value)} disabled={locked} />
        <div className="actions"><button className="secondary" disabled={locked} onClick={() => void run('propose')}>Gerar proposta</button>
          <button className="primary" disabled={locked} onClick={() => void run('prepare')}>Preparar roteiro</button></div>
        {deck.proposal && <details><summary>Proposta gerada e fontes</summary><pre>{deck.proposal}</pre></details>}
      </>}
    </section>}
    {(tab === 'Roteiro' || tab === 'Exportação') && deck.gaps?.length ? <section className="panel"><h2>Pendências do briefing</h2>
      <ul>{deck.gaps.map((gap, index) => <li key={index}>{gap}</li>)}</ul>
      {canChange && <button className="secondary" onClick={() => setTab('Insumos')}>Editar briefing</button>}</section> : null}
    {tab === 'Roteiro' && <section className="panel">
      <div className="row"><h2>Roteiro</h2><span className="muted">{deck.slides?.length ?? 0} slides</span></div>
      {!deck.slides?.length && !deck.gaps?.length && <p>Prepare o roteiro a partir dos insumos.</p>}
      {!!deck.warnings?.length && <details><summary>Pontos de revisão</summary><ul>{deck.warnings.map((line, index) => <li key={index}>{line}</li>)}</ul></details>}
      <div className="slide-list">{slides.map((slide, index) => <details key={slide.slide}>
        <summary><span className="slide-number">{String(slide.slide).padStart(2, '0')}</span><strong>{slide.block}</strong><span>{slide.objective}</span></summary>
        <dl>{Object.entries(slide.copy).map(([key, value]) => <div key={key}><dt>{key.replaceAll('-', ' ')}</dt><dd>{Array.isArray(value) ? value.join(' · ') : value}</dd></div>)}</dl>
        {slide.pact && <p><strong>Pacto</strong> {slide.pact}</p>}
        {!!slide.factRefs?.length && <ul className="sources">{slide.factRefs.map((ref, index) => <li key={index}>{ref.documento} · {ref.trecho}</li>)}</ul>}
        {canEdit &&
          (editing?.slide === slide.slide
            ? <form onSubmit={event => {
              event.preventDefault();
              void handle(async () => {
                const data = deck.input as { edicoes?: { slide: number; copy: object }[] };
                const source = slide.sourceSlide ?? slide.slide;
                const edicoes = [...(data.edicoes ?? []).filter(entry => entry.slide !== source), { slide: source, copy: JSON.parse(editing.text) }];
                onUpdate(await api.action(deck.id, 'prepare', { ...data, edicoes }));
                setEditing(null);
              });
            }}>
              <textarea className="editor" aria-label={`Editar texto do slide ${slide.slide}`} value={editing.text}
                onChange={event => setEditing({ slide: slide.slide, text: event.target.value })} />
              <button className="secondary">Salvar para nova revisão</button>
            </form>
            : <button className="secondary" onClick={() => setEditing({ slide: slide.slide, text: JSON.stringify(slide.copy, null, 2) })}>Editar texto</button>)}
        {canEdit && (canMove(index, index - 1) || canMove(index, index + 1)) && <div className="actions">
          <button className="secondary" disabled={!canMove(index, index - 1)} onClick={() => move(index, index - 1)}>↑ Subir</button>
          <button className="secondary" disabled={!canMove(index, index + 1)} onClick={() => move(index, index + 1)}>↓ Descer</button>
        </div>}
      </details>)}</div>
      {canChange && deck.status === 'review' && <form className="approval" onSubmit={approve}><label>Operador<input required value={approver} onChange={event => setApprover(event.target.value)} maxLength={150} /></label>
        <button className="primary" disabled={locked}>Aprovar roteiro e exportar</button></form>}
    </section>}
    {tab === 'Exportação' && <section className="panel">
      <div className="row"><h2>Pacote da apresentação</h2>{(deck.versions?.length ?? 0) > 1 && <label className="version">Versão
        <select value={deck.selected ?? ''} onChange={event => { const value = event.target.value; setSlide(1); void handle(() => reloadVersion(value)); }}>
          {deck.versions?.map((version, index) => <option key={version.id} value={version.id}>Versão {index + 1} {workspaceDate(version.date)}</option>)}</select></label>}</div>
      {deck.ready ? <>
        <div className="viewer"><SlideImage api={api} deck={deck} number={slideIndex} version={deck.selected} /></div>
        <div className="row viewer-nav"><button className="secondary" disabled={slideIndex <= 1} onClick={() => setSlide(slideIndex - 1)}>← Anterior</button>
          <span aria-live="polite">{slideIndex} / {deck.slides?.length || deck.count}{selectedSlide ? ' · ' + selectedSlide.block : ''}</span>
          <button className="secondary" disabled={slideIndex >= (deck.slides?.length || deck.count)} onClick={() => setSlide(slideIndex + 1)}>Próximo →</button></div>
        <div className="actions">{deck.files?.map(file => <button key={file} className={file === 'apresentacao.pdf' ? 'primary' : 'secondary'} onClick={() => void handle(async () => openDownload(await api.file(deck.id, file, deck.selected)))}>
          ↓ {downloads[file] ?? file}</button>)}</div>
        {!deck.sample && <div className="comment"><h3>Comentários do slide</h3>{comments.map((item, index) => <p key={index}>{item.text}</p>)}
          {canChange && <form className="row" onSubmit={event => { event.preventDefault(); void handle(async () => {
            onUpdate(await api.action(deck.id, 'comments', { slide: slideIndex, text: comment.trim(), revision: deck.selected }));
            setComment('');
          }); }}><input aria-label="Comentário" placeholder="Adicionar comentário" required maxLength={2000} value={comment} onChange={event => setComment(event.target.value)} />
          <button className="secondary" disabled={locked}>Enviar</button></form>}</div>}
      </> : <p className="muted">O pacote fica disponível após a aprovação e a exportação do roteiro.</p>}
    </section>}
  </div>;
}

function Workspace({ api, name, operator, signOut, readOnly = false }: { api: API; name: string; operator: string; signOut?: () => void; readOnly?: boolean }) {
  const [items, setItems] = useState<Deck[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [deck, setDeck] = useState<Deck | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [issue, setIssue] = useState('');
  const [loaded, setLoaded] = useState(false);
  const selectedId = deck?.id;
  const refresh = useCallback(async () => {
    try { setItems(await api.list()); setIssue(''); } catch (error) { setIssue(errorText(error)); } finally { setLoaded(true); }
  }, [api]);
  const update = useCallback((value: Deck) => {
    setDeck(value);
    setItems(list => list.some(item => item.id === value.id) ? list.map(item => item.id === value.id ? value : item) : [value, ...list]);
  }, []);
  const refreshSelected = useCallback(async () => {
    if (!selectedId) return;
    try {
      const value = await api.get(selectedId);
      setDeck(current => current?.id === selectedId && (!current.selected || current.selected === current.revision) ? value : current);
      setItems(list => list.map(item => item.id === value.id ? value : item));
    } catch (error) { setIssue(errorText(error)); }
  }, [api, selectedId]);
  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => api.subscribe?.(() => { void refresh(); void refreshSelected(); }), [api, refresh, refreshSelected]);
  const isBusy = deck && busy(deck.status);
  const backgroundBusy = items.some(item => busy(item.status));
  useEffect(() => {
    if (!isBusy && !backgroundBusy) return;
    const timer = setInterval(() => void (isBusy ? refreshSelected() : refresh()), 1100);
    return () => clearInterval(timer);
  }, [isBusy, backgroundBusy, refresh, refreshSelected]);

  const filtered = items.filter(item => include(item, filter) && (item.title + ' ' + item.business).toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR').trim()));
  const choose = (value: Filter) => { setFilter(value); setDeck(null); };
  async function open(id: string) {
    try { update(await api.get(id)); } catch (error) { setIssue(errorText(error)); }
  }
  return <div className="shell">
    <aside className="sidebar" inert={showCreate}>
      <button className="brand" onClick={() => choose('all')}><span className="brand-icon" aria-hidden="true">▱</span><span><strong>Estúdio comercial</strong><small>APRESENTAÇÕES</small></span></button>
      <div className="nav-group">{filters.map(item => <button key={item.id} aria-current={!deck && filter === item.id ? 'page' : undefined} onClick={() => choose(item.id)}>
        <span className="nav-icon" aria-hidden="true">{item.icon}</span>{item.label}</button>)}</div>
      <div className="workspace"><span className="workspace-icon" aria-hidden="true">◈</span><div><small>ESPAÇO DE TRABALHO</small><strong>{name}</strong></div>
        {signOut && <button className="plain" onClick={signOut} aria-label="Sair">↪</button>}</div>
    </aside>
    <main className="workspace-main" inert={showCreate}>
      {issue && <p className="warning" role="alert">{issue}</p>}
      {deck ? <Detail key={deck.id} api={api} deck={deck} onUpdate={update} operator={operator} readOnly={readOnly} back={() => { setDeck(null); void refresh(); }}
        reloadVersion={async (version) => update(await api.get(deck.id, version))} /> : <>
        <header className="hero"><div><h1>Apresentações comerciais</h1><p>Organize os insumos, revise o roteiro e exporte seu deck.</p></div>
          {!readOnly && <button className="primary hero-button" onClick={() => setShowCreate(true)}><span aria-hidden="true">＋</span> Nova apresentação</button>}</header>
        <div className="stats" aria-label="Filtrar por etapa">{filters.slice(1).map(item => <button key={item.id} className={filter === item.id ? 'chosen' : ''} onClick={() => choose(item.id)}>
          <span className={'stat-icon ' + item.id}>{item.icon}</span><span>{item.label}<strong>{items.filter(deck => include(deck, item.id)).length}</strong></span></button>)}</div>
        <section aria-label="Lista de apresentações">
          <div className="list-header"><div><h2>{filter === 'all' ? 'Apresentações' : filters.find(item => item.id === filter)?.label}</h2>
            <p className="muted">{filtered.length} {filtered.length === 1 ? 'apresentação' : 'apresentações'}</p></div>
            <input aria-label="Buscar apresentações" type="search" placeholder="Buscar por título ou empresa" value={search} onChange={event => setSearch(event.target.value)} /></div>
          {!loaded && <p role="status">Carregando apresentações…</p>}
          {loaded && !filtered.length && <div className="empty"><p>Nenhuma apresentação encontrada.</p>{(!readOnly || filter !== 'all' || search) && <button className="secondary" onClick={() => filter !== 'all' || search ? (choose('all'), setSearch('')) : setShowCreate(true)}>
            {filter !== 'all' || search ? 'Ver todas' : 'Criar apresentação'}</button>}</div>}
          <div className="deck-grid">{filtered.map(item => <button className="deck-card" onClick={() => void open(item.id)} key={item.id}>
            <div className="thumb"><SlideImage api={api} deck={item} /></div>
            <div className="card-body"><p className="card-business">{item.business}</p><h3>{item.title}</h3>
              <div className="card-bottom"><Badge deck={item} /><span>{item.count > 0 ? `${item.count} slides` : 'Briefing'}</span></div></div>
          </button>)}</div>
        </section>
      </>}
    </main>
    {showCreate && <NewDeck businesses={[...new Set(items.map(item => item.business))]} close={() => setShowCreate(false)}
      onCreate={async values => { update(await api.create(values)); setShowCreate(false); }} />}
  </div>;
}

type Membership = { id: string; name: string; role: string };
function CloudApp() {
  const client = supabase!;
  const [user, setUser] = useState<string | null>(null);
  const [membership, setMembership] = useState<Membership[]>([]);
  const [chosen, setChosen] = useState('');
  const [issue, setIssue] = useState('');
  const [loading, setLoading] = useState(true);
  const [register, setRegister] = useState(false);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    const { data } = client.auth.onAuthStateChange((_event, session) => { setUser(session?.user.email ?? null); setLoading(false); });
    return () => data.subscription.unsubscribe();
  }, [client]);
  const load = useCallback(async () => {
    const [result, roles] = await Promise.all([client.from('workspaces').select('id,name').order('name'),
      client.from('workspace_members').select('workspace_id,role')]);
    if (result.error) { setIssue(result.error.message); return; }
    if (roles.error) { setIssue(roles.error.message); return; }
    setMembership(result.data.map(item => ({ ...item, role: roles.data.find(row => row.workspace_id === item.id)?.role ?? 'viewer' })));
    setChosen(previous => result.data.some(item => item.id === previous) ? previous : result.data[0]?.id ?? '');
  }, [client]);
  useEffect(() => { if (user) void load(); }, [user, load]);
  const api = useMemo(() => chosen ? cloudWorkspace(chosen) : null, [chosen]);
  if (loading) return <div className="auth"><p>Carregando…</p></div>;
  if (api && user) {
    const selected = membership.find(item => item.id === chosen);
    return <><Workspace key={chosen} api={api} name={selected?.name ?? 'Organização'} operator={user} readOnly={selected?.role === 'viewer'}
      signOut={() => { void client.auth.signOut(); setChosen(''); setMembership([]); }} />
      {membership.length > 1 && <label className="switch">Organização<select value={chosen} onChange={event => setChosen(event.target.value)}>
        {membership.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}</>;
  }
  return <main className="auth"><section className="panel auth-panel">
    <span className="brand-icon" aria-hidden="true">▱</span><h1>{user ? 'Criar organização' : register ? 'Criar conta' : 'Entrar'}</h1>
    <form className="form" onSubmit={event => {
      event.preventDefault(); setIssue(''); setNotice('');
      const form = new FormData(event.currentTarget);
      void (async () => {
        if (user) {
          const result = await client.rpc('create_presentation_workspace', { workspace_name: String(form.get('name')) });
          if (result.error) throw new Error(result.error.message);
          await load(); return;
        }
        const data = { email: String(form.get('email')), password: String(form.get('password')) };
        const result = register ? await client.auth.signUp(data) : await client.auth.signInWithPassword(data);
        if (result.error) throw new Error(result.error.message);
        if (register && !result.data.session) setNotice('Confira seu e-mail para confirmar a conta.');
      })().catch(error => setIssue(errorText(error)));
    }}>
      {user ? <label>Organização<input name="name" required maxLength={150} /></label> : <>
        <label>E-mail<input name="email" type="email" autoComplete="email" required /></label>
        <label>Senha<input name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'} minLength={6} required /></label></>}
      {issue && <p className="warning" role="alert">{issue}</p>}{notice && <p role="status">{notice}</p>}
      <button className="primary">{user || register ? 'Criar' : 'Entrar'}</button>
      {!user && <button type="button" className="plain" onClick={() => setRegister(!register)}>{register ? 'Usar conta existente' : 'Criar conta'}</button>}
      {user && <button type="button" className="plain" onClick={() => { void client.auth.signOut(); setChosen(''); }}>Sair</button>}
    </form>
  </section></main>;
}

createRoot(document.getElementById('root')!).render(supabase ? <CloudApp /> : <Workspace api={local} name="Projeto local" operator="" />);
