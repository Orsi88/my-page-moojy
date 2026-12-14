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

// As enciclopédias moram em /pt-br/colecao/<enciclopédia>/ (só em português).
export const accessEncyclopedia = {
  title: 'Desvendando o controle de acesso',
  href: withBase('/pt-br/colecao/controle-de-acesso/'),
  copy: {
    en: { section: 'Encyclopedias', action: 'Open the collection', description: 'Authentication, authorization, permissions and auditing, and how to test who can do what. In Brazilian Portuguese.' },
    'pt-br': { section: 'Enciclopédias', action: 'Abrir a coleção', description: 'Autenticação, autorização, permissões e auditoria, e como testar quem pode fazer o quê.' },
    es: { section: 'Enciclopedias', action: 'Abrir la colección', description: 'Autenticación, autorización, permisos y auditoría, y cómo probar quién puede hacer qué. En portugués de Brasil.' },
  },
};

// As outras enciclopédias da série, ainda em breve: [tema do pôster, título, subtítulo].
const upcoming: Record<Lang, [string, string, string][]> = {
  en: [
    ['requirements', 'Inside requirements', 'How to review stories, specifications, business rules and acceptance criteria before the code exists.'],
    ['process', 'Unblocking processes', 'How to find bottlenecks and rework, prioritize what to improve and measure whether it improved.'],
    ['agents', 'The craft of agents', 'How to write skills, define each agent’s role and organize operations with stages, reviews and failure handling.'],
    ['system', 'Validating end to end', 'How to validate end-to-end flows in finance, e-commerce and regulated industries, with a computerized system validation track.'],
    ['tests', 'The art of deriving tests', 'How to choose and combine scenarios with boundary values, decision tables, state transitions and other techniques.'],
    ['components', 'Anatomy of components', 'When to use each component, from a simple field to a full flow: states, interactions, messages and accessibility. In Brazilian Portuguese.'],
  ],
  'pt-br': [
    ['requirements', 'Por dentro dos requisitos', 'Como revisar histórias, especificações, regras de negócio e critérios de aceite antes de o código existir.'],
    ['process', 'Destravando processos', 'Como encontrar gargalos e retrabalho, priorizar o que melhorar e medir se melhorou.'],
    ['agents', 'O ofício dos agentes', 'Como escrever skills, definir o papel de cada agente e organizar operações com etapas, revisões e tratamento de falhas.'],
    ['system', 'Validando de ponta a ponta', 'Como validar fluxos de ponta a ponta no financeiro, no comércio eletrônico e em setores regulados, com uma trilha de VSC.'],
    ['tests', 'A arte de derivar testes', 'Como escolher e combinar cenários com valor-limite, tabela de decisão, transição de estados e outras técnicas.'],
    ['components', 'Anatomia dos componentes', 'Quando usar cada componente, do campo simples ao fluxo completo: estados, interações, mensagens e acessibilidade.'],
  ],
  es: [
    ['requirements', 'Por dentro de los requisitos', 'Cómo revisar historias, especificaciones, reglas de negocio y criterios de aceptación antes de que exista el código.'],
    ['process', 'Destrabando procesos', 'Cómo encontrar cuellos de botella y retrabajo, priorizar qué mejorar y medir si mejoró.'],
    ['agents', 'El oficio de los agentes', 'Cómo escribir skills, definir el rol de cada agente y organizar operaciones con etapas, revisiones y manejo de fallas.'],
    ['system', 'Validando de extremo a extremo', 'Cómo validar flujos de extremo a extremo en finanzas, comercio electrónico y sectores regulados, con una línea de validación de sistemas computarizados.'],
    ['tests', 'El arte de derivar pruebas', 'Cómo elegir y combinar escenarios con valores límite, tablas de decisión, transición de estados y otras técnicas.'],
    ['components', 'Anatomía de los componentes', 'Cuándo usar cada componente, del campo simple al flujo completo: estados, interacciones, mensajes y accesibilidad. En portugués de Brasil.'],
  ],
};

// Enciclopédias da série que já têm sumário publicado, pelo tema do pôster.
const open: Record<string, string> = { requirements: '/pt-br/colecao/por-dentro-dos-requisitos/', components: '/pt-br/colecao/anatomia-dos-componentes/' };

export function encyclopediaPosters(lang: Lang) {
  const copy = accessEncyclopedia.copy[lang];
  const soon = ui(lang).projects.comingSoon;
  return [
    { theme: 'access', title: accessEncyclopedia.title, description: copy.description, href: accessEncyclopedia.href, label: copy.action },
    ...upcoming[lang].map(([theme, title, description]) => {
      const href = open[theme];
      return { theme, title, description, href: href && withBase(href), label: href ? copy.action : soon };
    }),
  ];
}
