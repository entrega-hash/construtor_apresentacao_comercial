import { createClient } from '@supabase/supabase-js';
import type { API, Comment, Deck, Version } from './api';

const url = import.meta.env.VITE_SUPABASE_URL;
const publishable = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const supabase = url && publishable ? createClient(url, publishable) : null;

type Row = { id: string; business: string; title: string; status: Deck['status']; result: Partial<Deck>; updated_at: string };
function unwrap<T>(value: { data: T; error: { message: string } | null }): NonNullable<T> {
  if (value.error) throw new Error(value.error.message);
  if (value.data === null) throw new Error('Registro indisponível.');
  return value.data as NonNullable<T>;
}
function asDeck(row: Row): Deck {
  return { revision: null, count: 0, progress: 0, ...row.result, id: row.id, business: row.business, title: row.title,
    status: row.status, updated: row.updated_at, ready: row.status === 'ready' };
}
async function fileKey(name: string) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(name)));
  return [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

export function cloudWorkspace(workspace: string): API {
  const client = supabase!;
  const select = 'id,business,title,status,result,updated_at';
  const from = (table: string) => client.from(table);
  const scope = { workspace_id: workspace };
  const prefix = (id: string) => workspace + '/' + id;
  async function signed(id: string, name: string, version?: string, download = false) {
    if (!version) throw new Error('Abra uma versão exportada.');
    return unwrap(await client.storage.from('presentation-exports')
      .createSignedUrl(prefix(id) + '/' + version + '/' + name, 3600, download ? { download: true } : {})).signedUrl;
  }
  async function get(id: string, version?: string): Promise<Deck> {
    const [record, source, versions, comments, jobs] = await Promise.all([
      from('presentations').select(select).eq('workspace_id', workspace).eq('id', id).single(),
      from('presentation_sources').select('name').eq('workspace_id', workspace).eq('presentation_id', id).order('name'),
      from('presentation_versions').select('id,created_at,snapshot').eq('workspace_id', workspace).eq('presentation_id', id).order('created_at'),
      from('presentation_comments').select('revision,slide,body,created_at').eq('workspace_id', workspace).eq('presentation_id', id).order('created_at'),
      from('presentation_jobs').select('status').eq('workspace_id', workspace).eq('presentation_id', id).in('status', ['queued', 'running']),
    ]);
    const row = unwrap(record) as Row;
    const presentation = asDeck(row);
    const history = unwrap(versions);
    const selected = version ?? presentation.revision ?? undefined;
    const old = history.find(item => item.id === selected);
    if (version && selected !== presentation.revision && !old) throw new Error('Versão indisponível.');
    const active = unwrap(jobs)[0]?.status;
    return {
      ...presentation, ...(old ? old.snapshot as Partial<Deck> : {}), selected,
      status: active === 'queued' ? 'queued' : active === 'running' ? row.status === 'rendering' ? 'rendering' : 'preparing' : row.status,
      uploads: unwrap(source).map(item => item.name),
      versions: history.map(item => ({ id: item.id, date: item.created_at, slides: item.snapshot.count } as Version)),
      comments: unwrap(comments).map(item => ({ slide: item.slide, version: item.revision, text: item.body, date: item.created_at } as Comment)),
    };
  }
  return {
    list: async () => unwrap(await from('presentations').select(select).eq('workspace_id', workspace).order('updated_at', { ascending: false })).map(row => asDeck(row as Row)),
    get,
    create: async (data) => asDeck(unwrap(await from('presentations').insert({ ...scope, ...data }).select(select).single()) as Row),
    async upload(id, file) {
      const key = await fileKey(file.name);
      const bucket = client.storage.from('presentation-inputs');
      const path = prefix(id) + '/' + key;
      const uploaded = await bucket.upload(path, file, { upsert: false });
      if (uploaded.error && Number((uploaded.error as { statusCode?: string }).statusCode) !== 409) throw new Error(uploaded.error.message);
      unwrap(await from('presentation_sources').insert({ ...scope, presentation_id: id, name: file.name }).select('name').single());
      return get(id);
    },
    async action(id, action, body) {
      if (action === 'comments') {
        const comment = body as { slide: number; text: string; revision: string };
        const result = await from('presentation_comments').insert({ ...scope, presentation_id: id, revision: comment.revision, slide: comment.slide, body: comment.text });
        if (result.error) throw new Error(result.error.message);
      } else {
        const result = await from('presentation_jobs').insert({ ...scope, presentation_id: id, kind: action, payload: body });
        if (result.error) throw new Error(result.error.message);
      }
      return get(id);
    },
    file: (id, name, version) => signed(id, name, version, true),
    slide: (id, number, version) => signed(id, 'slides/' + String(number).padStart(3, '0') + '.png', version),
    subscribe(onChange) {
      const channel = client.channel('workspace-' + workspace)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'presentations', filter: 'workspace_id=eq.' + workspace }, onChange)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'presentation_jobs', filter: 'workspace_id=eq.' + workspace }, onChange)
        .subscribe();
      return () => { void client.removeChannel(channel); };
    },
  };
}
