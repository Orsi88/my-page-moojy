import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Arquivos que começam com "_" (como _modelo.md) são ignorados: servem de modelo.
// Traduções: meu-texto.md é o original (no idioma do campo `lang`, inglês se faltar);
// meu-texto.pt-br.md e meu-texto.es.md são as traduções. O id guarda o nome do arquivo sem
// o .md (com o ponto do idioma), e src/i18n/content.ts escolhe a versão de cada idioma.
const fileId = ({ entry }: { entry: string }) => entry.replace(/\.md$/, '');
const lang = z.enum(['en', 'pt-br', 'es']).default('en'); // idioma em que o original foi escrito

// Artigos: um .md por publicação em src/content/artigos/.
// O nome do arquivo vira o endereço: meu-texto.md → /articles/meu-texto
const artigos = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/artigos', generateId: fileId }),
  schema: z.object({
    lang,
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    draft: z.boolean().default(false), // true = não aparece no site
  }),
});

// Biblioteca: um .md por material em src/content/biblioteca/.
// O material abre um link externo (`url`) ou um arquivo guardado em public/library/ (`file`).
const biblioteca = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/biblioteca', generateId: fileId }),
  schema: z.object({
    lang,
    title: z.string(),
    description: z.string(),
    category: z.string(),
    url: z.url().optional(),
    file: z.string().startsWith('/library/').optional(),
    date: z.coerce.date().optional(),
    draft: z.boolean().default(false),
  }),
});

// Enciclopédias da coleção (só pt-BR). Um .md por capítulo publicado ou em andamento, em
// src/content/colecao/<enciclopédia>/v1/33-rbac.md; os sumários completos estão em src/data/colecao*.ts.
// Como escrever: docs/colecao/guia-de-escrita.md.
const capitulos = defineCollection({
  loader: glob({ pattern: '*/v[123]/[^_]*.md', base: './src/content/colecao', generateId: fileId }),
  schema: z.object({
    lang: z.literal('pt-br').default('pt-br'),
    volume: z.enum(['v1', 'v2', 'v3']),
    numero: z.number().int().positive(),
    title: z.string(),
    subtitle: z.string(),
    status: z.enum(['desenvolvimento', 'revisao', 'publicado']),
    objetivos: z.array(z.string()).min(1),
    prerequisitos: z.array(z.string()).default([]), // ids de capítulos: controle-de-acesso/v1/25-direitos-permissoes-privilegios
    referencias: z.array(z.string()).default([]), // ids de src/content/referencias.yaml
    termos: z.array(z.string()).default([]), // ids de src/data/glossary.ts
    labs: z.array(z.string()).default([]), // ids de src/data/labs/<id>.json
    validadoEm: z.array(z.string()).default([]), // capítulos de outro volume, no mesmo formato de id
    pendencias: z.array(z.string()).default([]),
    historico: z.array(z.object({ data: z.coerce.date(), nota: z.string() })).default([]),
  }),
});

// Bibliografia: cada obra uma vez, citada nos capítulos como [@id].
const referencias = defineCollection({
  loader: file('./src/content/referencias.yaml'),
  schema: z.object({
    titulo: z.string(),
    autores: z.array(z.string()).min(1),
    ano: z.number().int(),
    tipo: z.enum(['livro', 'artigo', 'norma', 'especificacao', 'documentacao', 'tese', 'relatorio']),
    classificacao: z.array(z.enum(['fundamental', 'complementar', 'especializada', 'contemporanea', 'norma', 'especificacao', 'documentacao-tecnica'])).min(1),
    publicacao: z.string().optional(),
    edicao: z.string().optional(),
    doi: z.string().optional(),
    isbn: z.string().optional(),
    url: z.url().optional(),
    acessoAberto: z.boolean().default(false),
    descricao: z.string(),
    relevancia: z.string(),
    temas: z.array(z.string()).default([]),
    prerequisitos: z.string().optional(),
    trechos: z.array(z.object({ local: z.string(), sobre: z.string(), verificado: z.boolean() })).default([]),
    verificacao: z.enum(['verificada', 'parcial', 'nao-verificada']),
    verificadaEm: z.coerce.date().optional(),
    notaVerificacao: z.string().optional(),
  }),
});

export const collections = { artigos, biblioteca, capitulos, referencias };
