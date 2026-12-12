import { getCollection } from 'astro:content';
import type { Lang } from '../i18n';
import { ui } from '../i18n/ui';
import { versionsFor, type LibraryEntry } from './articles';
import { withBase } from './url';

export type LibraryItem = LibraryEntry;
export type LibraryAction = { href: string; label: string; external: boolean; download: boolean };

/** Materiais publicados (sem rascunhos) no idioma, em ordem alfabética. */
export async function libraryItems(lang: Lang) {
  const items = await getCollection('biblioteca', ({ data }) => !data.draft);
  return versionsFor(items, lang).sort((a, b) => a.entry.data.title.localeCompare(b.entry.data.title, lang));
}

/** O que o clique faz: baixar um arquivo do site, abrir um link externo ou nada (em breve). */
export function actionOf(data: LibraryItem['data'], lang: Lang): LibraryAction | null {
  const t = ui(lang).library;
  if (data.file) {
    const ext = data.file.split('.').pop()?.toUpperCase() ?? 'file';
    return { href: withBase(data.file), label: t.downloadFile(ext), external: false, download: true };
  }
  if (data.url) return { href: data.url, label: t.openLink, external: true, download: false };
  return null;
}
