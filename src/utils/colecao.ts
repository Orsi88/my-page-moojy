// A coleção "Desvendando o controle de acesso": o sumário (src/data/colecao.ts) junto com os capítulos
// escritos (src/content/colecao/). Em produção só os publicados viram página; no npm run dev, todos.
import { getCollection, type CollectionEntry } from 'astro:content';
import { colecao, type Capitulo, type Volume } from '../data/colecao';
import { withBase } from './url';

export type Entry = CollectionEntry<'capitulos'>;
export type Estado = 'publicado' | 'desenvolvimento' | 'planejado';
export type Item = Capitulo & { volume: Volume['id']; parte: string; entry?: Entry; estado: Estado; href?: string };

export const ROOT = '/pt-br/colecao/';
export const url = (path = '') => withBase(`${ROOT}${path}`);
/** "v1/33-rbac" → "/pt-br/colecao/v1/33-rbac/" */
export const chapterUrl = (id: string) => url(`${id}/`);
export const visible = (e: Entry) => import.meta.env.DEV || e.data.status === 'publicado';

let cache: Item[] | undefined;
/** Todos os capítulos do sumário, na ordem, com o estado e o arquivo quando existe. */
export async function items() {
  if (cache) return cache;
  const entries = await getCollection('capitulos');
  const byKey = new Map(entries.map((e) => [`${e.data.volume}/${e.data.numero}`, e]));
  for (const e of entries) {
    const v = colecao.volumes.find((v) => v.id === e.data.volume);
    if (!v?.partes.some((p) => p.capitulos.some((c) => c.numero === e.data.numero)))
      throw new Error(`${e.id}: capítulo ${e.data.numero} não existe no sumário do ${e.data.volume}`);
    if (!e.id.startsWith(`${e.data.volume}/${e.data.numero}-`)) throw new Error(`${e.id}: o arquivo deve começar com ${e.data.numero}-`);
  }
  cache = colecao.volumes.flatMap((v) =>
    v.partes.flatMap((p) =>
      p.capitulos.map((c) => {
        const entry = byKey.get(`${v.id}/${c.numero}`);
        const estado: Estado = !entry ? 'planejado' : entry.data.status === 'publicado' ? 'publicado' : 'desenvolvimento';
        return { ...c, volume: v.id, parte: p.numero, entry, estado, href: entry && visible(entry) ? chapterUrl(entry.id) : undefined };
      }),
    ),
  );
  return cache;
}

export const volumeOf = (id: string) => colecao.volumes.find((v) => v.id === id)!;

/** Ids citados no corpo ([@id]) e no cabeçalho de um capítulo. */
export const citedIds = (e: Entry) => [
  ...new Set([
    ...e.data.referencias,
    ...[...(e.body ?? '').matchAll(/\[(@[^\]]+)\]/g)].flatMap((m) => [...m[1].matchAll(/@([\w-]+)/g)].map((x) => x[1])),
  ]),
];

export const ESTADOS: Record<Estado, string> = { publicado: 'Publicado', desenvolvimento: 'Em desenvolvimento', planejado: 'Planejado' };
