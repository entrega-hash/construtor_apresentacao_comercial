export type Status = 'draft' | 'queued' | 'preparing' | 'review' | 'rendering' | 'ready' | 'failed';
export type Slide = { slide: number; sourceSlide?: number; archetype: string; block: string; objective: string; pact?: string; copy: Record<string, string | string[]>; factRefs: { documento: string; trecho: string }[] };
export type Version = { id: string; slides: number; date?: string };
export type Comment = { slide: number; version: string; text: string; date: string };
export type Deck = {
  id: string; title: string; business: string; status: Status; progress: number; message?: string; updated?: string;
  count: number; ready?: boolean; sample?: boolean; digest?: string; revision: string | null; selected?: string;
  uploads?: string[]; input?: object; gaps?: string[]; proposal?: string; warnings?: string[];
  versions?: Version[]; comments?: Comment[]; slides?: Slide[]; files?: string[];
};

export type Action = 'propose' | 'prepare' | 'approve' | 'comments';
export type API = {
  list(): Promise<Deck[]>;
  get(id: string, version?: string): Promise<Deck>;
  create(data: { title: string; business: string }): Promise<Deck>;
  upload(id: string, file: File): Promise<Deck>;
  action(id: string, action: Action, body: object): Promise<Deck>;
  file(id: string, name: string, version?: string): Promise<string>;
  slide(id: string, slide: number, version?: string): Promise<string>;
  subscribe?(onChange: () => void): () => void;
};

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch('/api/decks' + path, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Não foi possível concluir a operação.');
  return data;
}
const post = (body: object): RequestInit => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const query = (version?: string) => version ? '?version=' + encodeURIComponent(version) : '';
export const local: API = {
  list: () => request(''),
  get: (id, version) => request('/' + id + query(version)),
  create: (data) => request('', post(data)),
  upload: (id, file) => request('/' + id + '/sources/' + encodeURIComponent(file.name), { method: 'PUT', body: file }),
  action: (id, action, body) => request('/' + id + '/' + action, post(body)),
  file: async (id, file, version) => '/api/decks/' + id + '/download/' + encodeURIComponent(file) + query(version),
  slide: async (id, number, version) => '/api/decks/' + id + '/slides/' + String(number).padStart(3, '0') + query(version),
};

export const statusText: Record<Status, string> = {
  draft: 'Rascunho', queued: 'Na fila', preparing: 'Preparando', review: 'Em revisão',
  rendering: 'Exportando', ready: 'Exportada', failed: 'Precisa de atenção',
};

export const busy = (status: Status) => ['queued', 'preparing', 'rendering'].includes(status);
export const errorText = (error: unknown) => error instanceof Error ? error.message : 'Não foi possível concluir a operação.';
