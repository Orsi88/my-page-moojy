import { getCollection } from 'astro:content';
import { link, type Lang } from '../i18n';
import { ui } from '../i18n/ui';
import { versionsFor, type LibraryEntry, type Version } from './articles';
import { withBase } from './url';

export type LibraryItem = LibraryEntry;
export type LibraryAction = { href: string; label: string; external: boolean; download: boolean };

/** Materiais publicados no idioma (rascunhos só no npm run dev), em ordem alfabética. */
export async function libraryItems(lang: Lang) {
  const items = await getCollection('biblioteca', ({ data }) => import.meta.env.DEV || !data.draft);
  return versionsFor(items, lang).sort((a, b) => a.entry.data.title.localeCompare(b.entry.data.title, lang));
}

/** Guia: material sem arquivo nem link, com o texto no próprio .md; tem página em /library/<slug>/. */
export const isGuide = (item: LibraryItem) => !item.data.file && !item.data.url && Boolean(item.body?.trim());

/** O que o clique faz: abrir o guia, baixar um arquivo do site, abrir um link externo ou nada (em breve). */
export function actionOf({ entry, slug }: Version<LibraryItem>, lang: Lang): LibraryAction | null {
  const t = ui(lang).library;
  const data = entry.data;
  if (isGuide(entry)) return { href: link(lang, `/library/${slug}/`), label: t.readGuide, external: false, download: false };
  if (data.file) {
    const ext = data.file.split('.').pop()?.toUpperCase() ?? 'file';
    return { href: withBase(data.file), label: t.downloadFile(ext), external: false, download: true };
  }
  if (data.url) return { href: data.url, label: t.openLink, external: true, download: false };
  return null;
}
