// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { mokiBlocks } from './src/markdown/moki-blocks.ts';

// Endereço principal: https://moojy.com.br (raiz do domínio).
// O deploy do GitHub Pages publica uma cópia em https://orsi88.github.io/my-page-moojy/
// definindo SITE_URL e BASE_PATH no workflow (.github/workflows/deploy.yml).
// Links internos usam withBase() de src/utils/url.ts, então funcionam nos dois lugares.

/** @type {Record<string, string | undefined>} */
const env = /** @type {any} */ (globalThis).process?.env ?? {};

// https://astro.build/config
export default defineConfig({
  site: env.SITE_URL ?? 'https://moojy.com.br',
  base: env.BASE_PATH ?? '/',
  devToolbar: { enabled: false },
  // Idiomas: inglês sem prefixo (/), português e espanhol com o seu (/pt-br/, /es/).
  // As páginas ficam em src/pages/[...lang]/ e geram uma versão por idioma (src/i18n/).
  i18n: { locales: ['en', 'pt-br', 'es'], defaultLocale: 'en', routing: { prefixDefaultLocale: false } },
  markdown: { processor: satteri({ mdastPlugins: [mokiBlocks], features: { math: true } }) },
});
