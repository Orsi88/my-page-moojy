// Idiomas do site. Inglês é o padrão e fica sem prefixo (/); os outros ganham o seu (/pt-br/, /es/).
// Para incluir um idioma: acrescente em LOCALES (e em astro.config.mjs), em LABELS, HTML_LANG e
// nos dicionários (ui.ts e os textos com as três versões).
import { withBase } from '../utils/url';

export const LOCALES = ['en', 'pt-br', 'es'] as const;
export type Lang = (typeof LOCALES)[number];
export const DEFAULT_LANG: Lang = 'en';

/** Sigla mostrada no seletor, como no Moki. */
export const LABELS: Record<Lang, string> = { en: 'EN', 'pt-br': 'PT-BR', es: 'ES' };
/** Nome do idioma no próprio idioma (dica do seletor). */
export const NAMES: Record<Lang, string> = { en: 'English', 'pt-br': 'Português', es: 'Español' };
/** Valor de <html lang> e das datas. */
export const HTML_LANG: Record<Lang, string> = { en: 'en', 'pt-br': 'pt-BR', es: 'es' };

export const isLang = (v: unknown): v is Lang => LOCALES.includes(v as Lang);

/** O idioma da página atual (Astro.currentLocale), com o padrão quando não houver. */
export const langOf = (current: string | undefined): Lang => (isLang(current) ? current : DEFAULT_LANG);

/** Um texto com uma versão por idioma. */
export type Localized<T = string> = Record<Lang, T>;
/** A versão do idioma de um texto traduzido; um texto simples (nome próprio, link) vale para todos. */
export const tx = <T>(value: Localized<T> | T, lang: Lang): T =>
  value && typeof value === 'object' && !Array.isArray(value) && DEFAULT_LANG in (value as object)
    ? (value as Localized<T>)[lang]
    : (value as T);

/** getStaticPaths das páginas em src/pages/[...lang]/: uma por idioma (inglês sem prefixo). */
export const langParams = () =>
  LOCALES.map((lang) => ({ params: { lang: lang === DEFAULT_LANG ? undefined : lang }, props: {} }));

/** Caminho interno no idioma, já com a base: link('pt-br', '/articles/') → '/pt-br/articles/'. */
export const link = (lang: Lang, path: string) =>
  withBase(lang === DEFAULT_LANG ? path : `/${lang}${path === '/' ? '/' : path}`);

/** Tira o prefixo de idioma de um caminho (sem a base): '/pt-br/articles/' → '/articles/'. */
const PREFIX = new RegExp(`^/(${LOCALES.filter((l) => l !== DEFAULT_LANG).join('|')})(?=/|$)`);
export const unprefixed = (path: string) => path.replace(PREFIX, '') || '/';

export const formatDate = (d: Date, lang: Lang, style: 'long' | 'medium' = 'long') =>
  new Intl.DateTimeFormat(HTML_LANG[lang], { dateStyle: style, timeZone: 'UTC' }).format(d);
