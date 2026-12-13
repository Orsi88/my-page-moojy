// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { mokiBlocks } from './src/markdown/moki-blocks.ts';
import { colecao } from './src/markdown/colecao.ts';

// Endereço principal: https://moojy.com.br (raiz do domínio).
// O deploy do GitHub Pages publica uma cópia em https://orsi88.github.io/my-page-moojy/
// definindo SITE_URL e BASE_PATH no workflow (.github/workflows/deploy.yml).
// Links internos usam withBase() de src/utils/url.ts, então funcionam nos dois lugares.

/** @type {Record<string, string | undefined>} */
const env = /** @type {any} */ (globalThis).process?.env ?? {};

// Os guias antigos de controle de acesso viraram a coleção em /pt-br/colecao/ (só em português).
const oldGuides = ['autenticacao-conceitos', 'autenticacao-testes', 'controle-de-acesso-conceitos', 'controle-de-acesso-testes', 'laboratorio-de-defeitos', 'motores-de-politica', 'desvendando-controle-de-acesso'];
const redirects = Object.fromEntries(
  ['', '/pt-br', '/es'].flatMap((p) => [
    ...oldGuides.map((g) => [`${p}/library/${g}`, '/pt-br/colecao/']),
    [`${p}/library/dicionario`, '/pt-br/colecao/glossario/'],
  ]),
);
// O controle de acesso morava direto em /pt-br/colecao/ antes de a coleção ter várias enciclopédias.
for (const v of ['v1', 'v2']) redirects[`/pt-br/colecao/${v}`] = `/pt-br/colecao/controle-de-acesso/${v}/`;
// https://astro.build/config
export default defineConfig({
  site: env.SITE_URL ?? 'https://moojy.com.br',
  base: env.BASE_PATH ?? '/',
  devToolbar: { enabled: false },
  redirects,
  // Idiomas: inglês sem prefixo (/), português e espanhol com o seu (/pt-br/, /es/).
  // As páginas ficam em src/pages/[...lang]/ e geram uma versão por idioma (src/i18n/).
  i18n: { locales: ['en', 'pt-br', 'es'], defaultLocale: 'en', routing: { prefixDefaultLocale: false } },
  markdown: { processor: satteri({ mdastPlugins: [mokiBlocks, colecao], features: { math: true } }) },
});
