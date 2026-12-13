import { getCollection, type CollectionEntry } from 'astro:content';
import { DEFAULT_LANG, isLang, type Lang } from '../i18n';

export type Article = CollectionEntry<'artigos'>;
export type LibraryEntry = CollectionEntry<'biblioteca'>;

/** Um texto no idioma pedido: a tradução, ou o original quando não houver (fallback). */
export type Version<E> = {
  slug: string; // endereço, igual em todos os idiomas: meu-texto
  entry: E;
  lang: Lang; // idioma em que este texto está escrito
  fallback: boolean; // true = não há versão no idioma pedido; mostra o original
};

type Entry = { id: string; data: { lang: Lang } };

/** meu-texto.pt-br → { slug: 'meu-texto', lang: 'pt-br' }; meu-texto → idioma do campo lang. */
export function splitId(entry: Entry) {
  const m = entry.id.match(/^(.*)\.([a-z]{2}(?:-[a-z]{2})?)$/);
  return m && isLang(m[2]) ? { slug: m[1], lang: m[2] } : { slug: entry.id, lang: entry.data.lang };
}

/** Uma versão de cada texto no idioma pedido: a tradução, o original, ou o original em outro idioma. */
export function versionsFor<E extends Entry>(entries: E[], lang: Lang): Version<E>[] {
  const bySlug = new Map<string, { entry: E; lang: Lang; original: boolean }[]>();
  for (const entry of entries) {
    const { slug, lang: l } = splitId(entry);
    const original = entry.id === slug; // sem sufixo de idioma no nome do arquivo
    bySlug.set(slug, [...(bySlug.get(slug) ?? []), { entry, lang: l, original }]);
  }
  return [...bySlug].map(([slug, all]) => {
    const exact = all.find((v) => v.lang === lang);
    const chosen = exact ?? all.find((v) => v.original) ?? all.find((v) => v.lang === DEFAULT_LANG) ?? all[0];
    return { slug, entry: chosen.entry, lang: chosen.lang, fallback: !exact };
  });
}

/** Artigos publicados no idioma, do mais recente ao mais antigo. Rascunhos só no `npm run dev`. */
export async function publishedArticles(lang: Lang) {
  const all = await getCollection('artigos', ({ data }) => import.meta.env.DEV || !data.draft);
  return versionsFor(all, lang).sort((a, b) => b.entry.data.date.getTime() - a.entry.data.date.getTime());
}

/** Minutos de leitura, a ~200 palavras por minuto. */
export function readingTime(text: { body?: string }) {
  const words = (text.body ?? '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
