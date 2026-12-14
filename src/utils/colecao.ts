// As enciclopédias da coleção: o sumário de cada uma (src/data/) junto com os capítulos escritos
// (src/content/colecao/<enciclopédia>/v1/7-campo-de-texto.md). Em produção só os publicados viram página.
import { getCollection, type CollectionEntry } from 'astro:content';
import { controleDeAcesso, type Capitulo, type Colecao, type Volume } from '../data/colecao';
import { anatomiaDosComponentes } from '../data/colecao-componentes';
import { porDentroDosRequisitos } from '../data/colecao-requisitos';
import { withBase } from './url';

export type { Colecao };
export type Entry = CollectionEntry<'capitulos'>;
export type Estado = 'publicado' | 'desenvolvimento' | 'planejado';
export type Item = Capitulo & { colecao: Colecao; volume: Volume; parte: string; entry?: Entry; estado: Estado; href?: string; rotulo: string };

export const colecoes: Colecao[] = [controleDeAcesso, porDentroDosRequisitos, anatomiaDosComponentes];
export const colecaoOf = (slug: string) => {
  const c = colecoes.find((x) => x.slug === slug);
  if (!c) throw new Error(`enciclopédia "${slug}" não existe em src/utils/colecao.ts`);
  return c;
};

export const ROOT = '/pt-br/colecao/';
export const url = (path = '') => withBase(`${ROOT}${path}`);
/** "controle-de-acesso/v1/33-rbac" → "/pt-br/colecao/controle-de-acesso/v1/33-rbac/" */
export const chapterUrl = (id: string) => url(`${id}/`);
export const visible = (e: Entry) => import.meta.env.DEV || e.data.status === 'publicado';
/** Número de capítulo igual em todas as enciclopédias: volume em romano e capítulo com dois dígitos, "I.07". */
export const rotulo = (v: Volume, numero: number) => `${v.numero}.${String(numero).padStart(2, '0')}`;

let cache: Item[] | undefined;
/** Todos os capítulos de todas as enciclopédias, na ordem, com o estado e o arquivo quando existe. */
export async function items() {
  if (cache) return cache;
  const entries = await getCollection('capitulos');
  const byKey = new Map(entries.map((e) => [`${e.id.split('/')[0]}/${e.data.volume}/${e.data.numero}`, e]));
  for (const e of entries) {
    const [slug, vol, file] = e.id.split('/');
    const v = colecaoOf(slug).volumes.find((x) => x.id === e.data.volume);
    if (vol !== e.data.volume) throw new Error(`${e.id}: a pasta é ${vol}, mas o cabeçalho diz volume ${e.data.volume}`);
    if (!v?.partes.some((p) => p.capitulos.some((c) => c.numero === e.data.numero)))
      throw new Error(`${e.id}: capítulo ${e.data.numero} não existe no sumário do ${e.data.volume}`);
    if (!file.startsWith(`${e.data.numero}-`)) throw new Error(`${e.id}: o arquivo deve começar com ${e.data.numero}-`);
  }
  cache = colecoes.flatMap((col) =>
    col.volumes.flatMap((v) =>
      v.partes.flatMap((p) =>
        p.capitulos.map((c) => {
          const entry = byKey.get(`${col.slug}/${v.id}/${c.numero}`);
          const estado: Estado = !entry ? 'planejado' : entry.data.status === 'publicado' ? 'publicado' : 'desenvolvimento';
          const href = entry && visible(entry) ? chapterUrl(entry.id) : undefined;
          return { ...c, colecao: col, volume: v, parte: p.numero, entry, estado, href, rotulo: rotulo(v, c.numero) };
        }),
      ),
    ),
  );
  return cache;
}

/** Ids citados no corpo ([@id]) e no cabeçalho de um capítulo. */
export const citedIds = (e: Entry) => [
  ...new Set([
    ...e.data.referencias,
    ...[...(e.body ?? '').matchAll(/\[(@[^\]]+)\]/g)].flatMap((m) => [...m[1].matchAll(/@([\w-]+)/g)].map((x) => x[1])),
  ]),
];

export const ESTADOS: Record<Estado, string> = { publicado: 'Publicado', desenvolvimento: 'Em desenvolvimento', planejado: 'Planejado' };
