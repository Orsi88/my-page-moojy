// Blocos do Moki (```mermaid, ```math, ```chart…) e fórmulas ($…$, $$…$$) nos artigos e na biblioteca.
// Plugin do Sätteri, o processador de Markdown do Astro 7. Cada bloco vira um
// <figure class="moki-block"> com o tipo em data-moki. Os tipos ainda sem desenho mostram um
// aviso em vez do código cru; as próximas fases trocam o aviso pelo desenho.
import { renderBlock } from '@mooju/moki-render/blocks';
import { errorsOf, validateLabBlock } from '@mooju/moki-render/lab';
import katex from 'katex';
import { readFileSync } from 'node:fs';
import { defineMdastPlugin, markdownToHtml } from 'satteri';
import { chartHtml } from './chart-svg';
import type { Lang } from '../i18n';
import { ui } from '../i18n/ui';

export const MOKI_BLOCKS = ['mermaid', 'math', 'chart', 'kpi', 'steps', 'excalidraw', 'lab'] as const;
export type MokiBlock = (typeof MOKI_BLOCKS)[number];

const isMokiBlock = (lang: unknown): lang is MokiBlock => MOKI_BLOCKS.includes(lang as MokiBlock);

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const figure = (lang: MokiBlock, inner: string) =>
  `<figure class="moki-block" data-moki="${lang}">${inner}</figure>`;

// Uma linha de Markdown de um KPI ou passo (negrito, código, links), com o HTML escapado, como no Moki.
const inline = (text: string) =>
  markdownToHtml(text.replace(/</g, '&lt;').replace(/>/g, '&gt;')).html.trim().replace(/^<p>|<\/p>$/g, '');

type Texts = ReturnType<typeof ui>['blocks'];

// O idioma do texto, como em utils/articles.ts: o sufixo do arquivo (texto.pt-br.md), senão o campo
// lang do frontmatter, senão inglês.
type Ctx = { fileURL?: URL; data?: { astro?: { frontmatter?: { lang?: unknown } } } };
const LANG_SUFFIX = /\.(pt-br|es)\.md$/;
const textsOf = (ctx: Ctx): Texts => {
  const fm = ctx.data?.astro?.frontmatter?.lang;
  const lang = ctx.fileURL?.pathname.match(LANG_SUFFIX)?.[1] ?? (fm === 'pt-br' || fm === 'es' ? fm : 'en');
  return ui(lang as Lang).blocks;
};

const block = (lang: MokiBlock, source: string, t: Texts) => {
  // Mermaid: o código fica num <pre> (o que se vê sem JavaScript); MokiMermaid.astro desenha.
  if (lang === 'mermaid') return figure(lang, `<pre class="moki-mermaid">${escape(source)}</pre>`);
  if (lang === 'chart') return chartHtml(source, t);
  if (lang === 'kpi' || lang === 'steps') {
    // Os cartões do Moki (md-blocks.mjs, pelo pacote); sem nada válido, fica o código, como no Moki.
    return renderBlock(lang, source, inline) ?? `<pre><code>${escape(source)}</code></pre>`;
  }
  if (lang === 'lab') return labHtml(source, t);
  return figure(lang, `<p class="moki-block__pending">${t.pending(lang)}</p>`);
};

// Laboratório: um modelo, ou o mesmo cenário em variantes (uma por metodologia), vai inteiro para a página e
// MokiLab.astro monta o laboratório do Moki. Um modelo inválido falha aqui, no build, com o motivo.
// ```lab com só `@id` usa o laboratório guardado em src/data/labs/<id>.json (o mesmo em vários capítulos).
const labHtml = (source: string, t: Texts) => {
  let input: unknown;
  const ref = source.trim().match(/^@([\w-]+)$/)?.[1];
  try {
    input = JSON.parse(ref ? readFileSync(`src/data/labs/${ref}.json`, 'utf8') : source);
  } catch (e) {
    return figure('lab', `<p class="moki-block__error">${t.labError} ${escape((e as Error).message)}</p>`);
  }
  const { title, start, variants, issues } = validateLabBlock(input);
  const [first] = errorsOf(issues);
  if (first) return figure('lab', `<p class="moki-block__error">${t.labError} ${escape(`${first.path}: ${first.message}`)}</p>`);
  const json = JSON.stringify({ start, variants }).replace(/</g, '\\u003c');
  return (
    `<figure class="moki-block moki-lab" data-moki="lab" aria-label="${escape(title)}">` +
    `<script type="application/json">${json}</script>` +
    `<noscript><p class="moki-block__pending">${t.lab.noscript}</p></noscript></figure>`
  );
};

// Fórmula com erro: o KaTeX mostra o texto original em vermelho, sem quebrar o build.
const tex = (source: string, displayMode: boolean) =>
  katex.renderToString(source, { displayMode, throwOnError: false, errorColor: 'var(--formula-error)', output: 'htmlAndMathml' });

// Vídeos: um link do YouTube ou do Vimeo sozinho numa linha vira o player; ![texto](video.mp4) vira
// <video>. No Moki os dois continuam sendo um link e uma imagem, então o .md serve aos dois.
const embedUrl = (url: string) => {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^(www|m)\./, '');
  const yt =
    host === 'youtu.be'
      ? u.pathname.slice(1)
      : host === 'youtube.com' || host === 'youtube-nocookie.com'
        ? (u.searchParams.get('v') ?? u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1])
        : null;
  if (yt && /^[\w-]{6,20}$/.test(yt)) return `https://www.youtube-nocookie.com/embed/${yt}`;
  const vimeo = host === 'vimeo.com' ? u.pathname.match(/^\/(\d+)/)?.[1] : null;
  if (vimeo) return `https://player.vimeo.com/video/${vimeo}?dnt=1`;
  return null;
};

const VIDEO_FILE = /\.(mp4|webm|mov|m4v)(\?.*)?$/i;

type Inline = { type: string; url?: string; alt?: string | null; value?: string; children?: Inline[] };
const textOf = (n: Inline): string => n.value ?? n.children?.map(textOf).join('') ?? '';

export const mokiBlocks = defineMdastPlugin({
  name: 'moki-blocks',
  paragraph(node, ctx) {
    const kids = (node.children as Inline[]).filter((c) => !(c.type === 'text' && !c.value?.trim()));
    if (kids.length !== 1) return;
    const only = kids[0];
    if (only.type === 'link' && only.url) {
      const src = embedUrl(only.url);
      if (!src) return;
      const title = escape(textOf(only) || textsOf(ctx).video);
      ctx.replaceNode(node, {
        type: 'html',
        value:
          `<figure class="moki-embed"><iframe src="${escape(src)}" title="${title}" loading="lazy" ` +
          `allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen ` +
          `referrerpolicy="strict-origin-when-cross-origin"></iframe></figure>`,
      });
    } else if (only.type === 'image' && only.url && VIDEO_FILE.test(only.url)) {
      const label = only.alt ? ` aria-label="${escape(only.alt)}"` : '';
      ctx.replaceNode(node, {
        type: 'html',
        value: `<figure class="moki-embed"><video src="${escape(only.url)}" controls preload="metadata" playsinline${label}></video></figure>`,
      });
    }
  },
  code(node, ctx) {
    if (isMokiBlock(node.lang)) ctx.replaceNode(node, { type: 'html', value: block(node.lang, node.value, textsOf(ctx)) });
  },
  inlineMath(node, ctx) {
    ctx.replaceNode(node, { type: 'html', value: tex(node.value, false) });
  },
  math(node, ctx) {
    ctx.replaceNode(node, { type: 'html', value: tex(node.value, true) });
  },
});
