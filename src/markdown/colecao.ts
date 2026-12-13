// Convenções dos capítulos da coleção (src/content/colecao/), descritas em docs/colecao/guia-de-escrita.md:
// - ## 33.4 Título        → a seção ganha o id "33.4" (endereço .../33-rbac/#33.4);
// - [@sandhu1996, seção 3] → citação ligada à bibliografia; id fora de src/content/referencias.yaml quebra o build;
// - > **Exemplo aplicado.** … → bloco com o visual do tipo e a numeração do capítulo ("Exemplo 33.2");
// - um parágrafo só em itálico logo depois de tabela, diagrama, laboratório ou imagem → legenda numerada.
import { readFileSync } from 'node:fs';
import { defineMdastPlugin } from 'satteri';
import { parse } from 'yaml';
import { withBase } from '../utils/url';

type Ref = { id: string; autores: string[]; ano: number };
let refs: Map<string, Ref> | undefined;
const refOf = (id: string) => {
  refs ??= new Map((parse(readFileSync('src/content/referencias.yaml', 'utf8')) as Ref[]).map((r) => [r.id, r]));
  return refs.get(id);
};

const surname = (name: string) => name.trim().split(/\s+/).pop();
export const shortAuthors = (autores: string[]) =>
  autores.length === 1 ? surname(autores[0]) : autores.length === 2 ? `${surname(autores[0])} e ${surname(autores[1])}` : `${surname(autores[0])} et al.`;

// Rótulos dos blocos: numerados (exemplos e exercícios) ou só com o visual (apoio).
const NUMBERED: Record<string, 'exemplo' | 'exercicio'> = {
  'Exemplo conceitual': 'exemplo', 'Exemplo aplicado': 'exemplo', Analogia: 'exemplo', Contraexemplo: 'exemplo',
  Derivação: 'exemplo', Demonstração: 'exemplo', Simulação: 'exemplo', Experimento: 'exemplo',
  'Evidência empírica': 'exemplo', 'Estudo de caso': 'exemplo', Exercício: 'exercicio',
};
const SUPPORT = ['Relembrando', 'Síntese da coleção', 'Na prática', 'Para testar', 'Erro comum', 'Atenção', 'Nota'];
const slug = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');

type Ctx = { fileURL?: URL; data: Record<string, any> };
const inColecao = (ctx: Ctx) => !!ctx.fileURL?.pathname.includes('/content/colecao/');
const chapter = (ctx: Ctx) => ctx.data.astro?.frontmatter?.numero as number;
const next = (ctx: Ctx, kind: string) => {
  const n = (ctx.data.colecaoCount ??= {} as Record<string, number>);
  n[kind] = (n[kind] ?? 0) + 1;
  return `${chapter(ctx)}.${n[kind]}`;
};

const CITE = /\[(@[^\]]+)\]/g;
const citeHtml = (inner: string) => {
  const parts = inner.split(';').map((p) => {
    const [, id, locator] = p.trim().match(/^@([\w-]+)(?:,\s*(.+))?$/) ?? [];
    const ref = id ? refOf(id) : undefined;
    if (!ref) throw new Error(`Citação [${inner}]: obra "${id ?? p}" não está em src/content/referencias.yaml`);
    const label = `${shortAuthors(ref.autores)}, ${ref.ano}${locator ? `, ${locator}` : ''}`;
    return `<a href="${withBase(`/pt-br/colecao/bibliografia/#${id}`)}">${label}</a>`;
  });
  return `<cite class="citacao">(${parts.join('; ')})</cite>`;
};

export const colecao = defineMdastPlugin({
  name: 'colecao',
  heading(node, ctx) {
    if (!inColecao(ctx)) return;
    const id = ctx.textContent(node).match(/^(\d+(?:\.\d+)+)\s/)?.[1];
    if (id) ctx.setField(node, 'data', { hProperties: { id } });
  },
  text(node, ctx) {
    if (!inColecao(ctx) || !node.value.includes('[@')) return;
    const out: { type: 'text' | 'html'; value: string }[] = [];
    let last = 0;
    for (const m of node.value.matchAll(CITE)) {
      out.push({ type: 'text', value: node.value.slice(last, m.index) }, { type: 'html', value: citeHtml(m[1]) });
      last = m.index! + m[0].length;
    }
    if (!out.length) return;
    out.push({ type: 'text', value: node.value.slice(last) });
    ctx.replaceNode(node, out.filter((n) => n.value));
  },
  blockquote(node, ctx) {
    if (!inColecao(ctx)) return;
    const first = node.children[0];
    const strong = first?.type === 'paragraph' ? first.children[0] : undefined;
    if (strong?.type !== 'strong') return;
    const text = strong.children[0];
    const label = ctx.textContent(strong).replace(/[.:]\s*$/, '');
    const kind = NUMBERED[label];
    if (kind && text?.type === 'text') {
      const n = next(ctx, kind);
      const head = kind === 'exercicio' ? `Exercício ${n}.` : `Exemplo ${n} · ${label}.`;
      ctx.setField(text, 'value', head);
      ctx.setField(node, 'data', { hProperties: { id: `${kind}-${n}`, className: ['bloco', `bloco-${slug(label)}`] } });
    } else if (SUPPORT.includes(label)) {
      ctx.setField(node, 'data', { hProperties: { className: ['bloco', `bloco-${slug(label)}`] } });
    }
  },
  paragraph(node, ctx) {
    if (!inColecao(ctx)) return;
    const kids = node.children.filter((c) => !(c.type === 'text' && !c.value.trim()));
    if (kids.length !== 1 || kids[0].type !== 'emphasis') return;
    const parent = ctx.parent(node);
    const prev = parent?.children[(ctx.indexOf(node) ?? 0) - 1];
    if (!prev) return;
    const isImage = prev.type === 'paragraph' && prev.children.length === 1 && prev.children[0].type === 'image';
    const isFigure = (prev.type === 'html' && prev.value.startsWith('<figure')) || (prev.type === 'code' && !!prev.lang) || isImage;
    const kind = prev.type === 'table' ? 'Tabela' : isFigure ? 'Figura' : null;
    if (!kind) return;
    const n = next(ctx, kind);
    ctx.setField(node, 'data', { hProperties: { id: `${slug(kind)}-${n}`, className: ['legenda'] } });
    ctx.prependChild(node, [{ type: 'strong', children: [{ type: 'text', value: `${kind} ${n}.` }] }, { type: 'text', value: ' ' }]);
  },
});
