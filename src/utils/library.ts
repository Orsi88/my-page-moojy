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

export const accessEncyclopedia = {
  title: 'Desvendando o controle de acesso',
  path: '/library/desvendando-controle-de-acesso/',
  copy: {
    en: { section: 'Encyclopedias', kind: 'Encyclopedia', action: 'Open encyclopedia', description: 'Authentication and authorization, from concepts to testing.' },
    'pt-br': { section: 'Enciclopédias', kind: 'Enciclopédia', action: 'Abrir enciclopédia', description: 'Autenticação e autorização, dos conceitos à prática de testes.' },
    es: { section: 'Enciclopedias', kind: 'Enciclopedia', action: 'Abrir enciclopedia', description: 'Autenticación y autorización, de los conceptos a las pruebas.' },
  },
};

export const isAccessGuide = (entry: LibraryItem) =>
  entry.data.category === accessEncyclopedia.title;

export function encyclopediaPosters(lang: Lang, hasAccessGuides: boolean) {
  const copy = accessEncyclopedia.copy[lang];
  const upcoming = {
    en: [
      ['The whole system under test', 'Validate end-to-end workflows, integrations and business rules.'],
      ['The art of choosing what to test', 'Test design techniques with examples.'],
      ['Every component on trial', 'Validate states, interactions and accessibility.'],
    ],
    'pt-br': [
      ['O sistema inteiro em teste', 'Validação de fluxos de ponta a ponta, integrações e regras de negócio.'],
      ['A arte de escolher o que testar', 'Técnicas de teste com exemplos práticos.'],
      ['Cada componente sob lupa', 'Validação de estados, interações e acessibilidade.'],
    ],
    es: [
      ['El sistema entero a prueba', 'Validación de flujos de extremo a extremo, integraciones y reglas de negocio.'],
      ['El arte de elegir qué probar', 'Técnicas de prueba con ejemplos prácticos.'],
      ['Cada componente bajo la lupa', 'Valida estados, interacciones y accesibilidad.'],
    ],
  }[lang];
  const soon = ui(lang).projects.comingSoon;
  return [
    ...(hasAccessGuides ? [{ theme: 'access', title: accessEncyclopedia.title, description: copy.description, href: link(lang, accessEncyclopedia.path), label: copy.action }] : []),
    ...['system', 'tests', 'components'].map((theme, index) => ({
      theme, title: upcoming[index][0], description: upcoming[index][1], href: undefined, label: soon,
    })),
  ];
}
