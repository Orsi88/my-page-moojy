import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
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
    track: z.string().optional(),
    trackStep: z.enum(["concepts", "tests", "deep"]).optional(),
    url: z.url().optional(),
    file: z.string().startsWith('/library/').optional(),
    date: z.coerce.date().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { artigos, biblioteca };
