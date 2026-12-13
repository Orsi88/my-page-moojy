// Conteúdo central do site (RF-012). Textos, links e projetos ficam só aqui.
// PROVISÓRIO = pendente de validação (spec §10). Não preencher com conteúdo inventado.
// Textos com { en, 'pt-br', es } têm uma versão por idioma (src/i18n/); um texto simples vale
// para todos (nomes próprios, links). O inglês é o idioma padrão do site, por escolha da autora;
// as versões PT-BR e ES são PROPOSTA de tradução, pendentes de revisão.
import type { Lang, Localized } from '../i18n';
import { ui } from '../i18n/ui';

/** Texto traduzido ou o mesmo em todos os idiomas. */
export type Text = string | Localized;

export const site = {
  name: 'Moojy',
  title: { en: 'Moojy — My Page', 'pt-br': 'Moojy — Minha página', es: 'Moojy — Mi página' } as Text,
  description: {
    en: 'Moojy’s personal page: open source projects, articles and a small library.',
    'pt-br': 'A página pessoal da Moojy: projetos open source, artigos e uma pequena biblioteca.',
    es: 'La página personal de Moojy: proyectos open source, artículos y una pequeña biblioteca.',
  } as Text,
  // Apresentação do hero. Ajuste livremente o texto.
  intro: {
    eyebrow: {
      en: 'Personal page, mildly opinionated',
      'pt-br': 'Página pessoal, levemente opinativa',
      es: 'Página personal, ligeramente opinada',
    } as Text,
    heading: { en: 'On the back of a napkin', 'pt-br': 'No papel de pão', es: 'En una servilleta' } as Text,
    // aparece em itálico, logo depois do título
    headingAccent: {
      en: 'it seemed like a good idea.',
      'pt-br': 'parecia uma boa ideia.',
      es: 'parecía una buena idea.',
    } as Text,
    text: {
      en: 'Open source projects, unsolicited opinions and a few resources that might save you an afternoon. All thoroughly tested in production.',
      'pt-br':
        'Projetos open source, opiniões não solicitadas e alguns recursos que podem te poupar uma tarde. Tudo devidamente testado em produção.',
      es: 'Proyectos open source, opiniones no solicitadas y algunos recursos que podrían ahorrarte una tarde. Todo debidamente probado en producción.',
    } as Text,
    primary: { en: 'See the projects', 'pt-br': 'Ver os projetos', es: 'Ver los proyectos' } as Text,
    secondary: {
      en: 'Read the opinions',
      'pt-br': 'Ler as opiniões',
      es: 'Leer las opiniones',
    } as Text,
  },
};

// Menu do cabeçalho: o texto de cada item vem de src/i18n/ui.ts (nav.<key>).
export type NavItem = { key: 'home' | 'projects' | 'articles' | 'library'; href: string };

export const nav: NavItem[] = [
  { key: 'home', href: '/' },
  { key: 'projects', href: '/#projects' },
  { key: 'articles', href: '/articles/' },
  { key: 'library', href: '/library/' },
];

// Cada projeto tem uma página própria em /projects/<id>/ (src/pages/projects/[slug].astro).
// Preencha só o que existir; o que estiver vazio simplesmente não aparece.
export type Project = {
  id: string; // vira o endereço: /projects/<id>/
  name: string;
  kind: Text | null; // tipo do projeto, mostrado acima do nome (ex.: 'Web app')
  description: Text | null; // null = "Details soon."
  preview: string | null; // imagem em /public (ex.: '/projects/toki.png'); null = sem imagem
  repo: string | null; // repositório no GitHub
  // Onde o projeto roda. null = ainda não está no ar (aparece "Coming soon").
  // Não preencher com instâncias privadas (RNF-004 / CA-08).
  appUrl?: string | null;
  // 'dono/repositório' no GitHub: a página mostra os downloads da versão mais recente.
  release?: string;
  // Projetos para instalar no próprio servidor: comandos e link da documentação.
  selfHost?: { commands: string; docs: string };
  // true = sem página própria: o card abre direto o app (appUrl) ou, enquanto ele
  // não estiver no ar, o repositório.
  direct?: boolean;
  // true = card vazio só para preencher o carrossel (sem prévia, página nem link)
  placeholder?: boolean;
  // true = tem página própria em src/pages/projects/<id>.astro (com a cara do projeto)
  customPage?: boolean;
};

// Projetos da home, em duas seções. Para incluir um projeto, acrescente um item na lista certa.
export const projectGroups: {
  id: string;
  title: Text;
  empty: Text;
  items: Project[];
}[] = [
  {
    id: 'open-source',
    title: 'Open source',
    empty: { en: 'Nothing here yet.', 'pt-br': 'Nada aqui ainda.', es: 'Nada por aquí todavía.' },
    items: [
      {
        id: 'toki',
        name: 'Toki',
        kind: { en: 'Web app', 'pt-br': 'App web', es: 'App web' },
        description: {
          en: 'Generates and validates test data, files and documents. Everything runs in your browser, so nothing leaves your machine.',
          'pt-br':
            'Gera e valida dados de teste, arquivos e documentos. Tudo roda no seu navegador, então nada sai da sua máquina.',
          es: 'Genera y valida datos de prueba, archivos y documentos. Todo se ejecuta en tu navegador, así que nada sale de tu máquina.',
        },
        preview: '/projects/toki/preview.webp',
        repo: 'https://github.com/Orsi88/Toki',
        appUrl: 'https://toki.moojy.com.br',
        direct: true, // o Toki é a própria página dele
      },
      {
        id: 'moki',
        name: 'Moki',
        kind: {
          en: 'Desktop app · VS Code extension',
          'pt-br': 'App para desktop · extensão do VS Code',
          es: 'App de escritorio · extensión de VS Code',
        },
        description: {
          en: 'A local workspace for AI-assisted work. It turns a folder into a project with context, notes, activities and agents, and works with the AI you already use. No account, no server, no lock-in.',
          'pt-br':
            'Um espaço de trabalho local para trabalhar com IA. Transforma uma pasta num projeto com contexto, notas, atividades e agentes, e funciona com a IA que você já usa. Sem conta, sem servidor, sem amarras.',
          es: 'Un espacio de trabajo local para trabajar con IA. Convierte una carpeta en un proyecto con contexto, notas, actividades y agentes, y funciona con la IA que ya usas. Sin cuenta, sin servidor, sin ataduras.',
        },
        preview: '/projects/moki/preview.webp',
        repo: 'https://github.com/Orsi88/Moki',
        release: 'Orsi88/Moki',
        customPage: true,
      },
      {
        id: 'nexo',
        name: 'Nexo',
        kind: { en: 'Self-hosted', 'pt-br': 'Auto-hospedado', es: 'Autoalojado' },
        description: {
          en: 'An open source panel to discover, configure, run, monitor and share test automation pipelines on Azure DevOps and GitHub Actions. There is no hosted version: you run your own instance.',
          'pt-br':
            'Um painel open source para descobrir, configurar, executar, monitorar e compartilhar pipelines de automação de testes no Azure DevOps e no GitHub Actions. Não existe versão hospedada: você roda a sua própria instância.',
          es: 'Un panel open source para descubrir, configurar, ejecutar, monitorear y compartir pipelines de automatización de pruebas en Azure DevOps y GitHub Actions. No hay versión alojada: ejecutas tu propia instancia.',
        },
        preview: '/projects/nexo/preview.webp',
        repo: 'https://github.com/Orsi88/nexo',
        selfHost: {
          commands:
            'git clone https://github.com/Orsi88/nexo.git\ncd nexo/deploy/compose\ncp .env.example .env    # change every value\ndocker compose up -d --build',
          docs: 'https://github.com/Orsi88/nexo#instalação-self-hosted',
        },
        customPage: true,
      },
    ],
  },
  {
    id: 'random',
    title: { en: 'Random projects', 'pt-br': 'Projetos aleatórios', es: 'Proyectos aleatorios' },
    empty: {
      en: 'Nothing here yet. Give it a weekend or two.',
      'pt-br': 'Nada aqui ainda. Dê um ou dois fins de semana.',
      es: 'Nada por aquí todavía. Dale un fin de semana o dos.',
    },
    items: [
      // Página própria em src/pages/[...lang]/projects/<id>.astro; textos baseados nos repositórios.
      // Sem licença declarada nos repositórios: não chamar de open source.
      {
        id: 'libelula',
        name: 'Libélula',
        kind: {
          en: 'University project · Research',
          'pt-br': 'Projeto da faculdade · IC',
          es: 'Proyecto universitario · Investigación',
        },
        description: {
          en: 'Visual monitoring of structures with computer vision. Inspection images are analyzed and possible anomalies, such as concrete cracks, go to human review. The system never issues a structural diagnosis on its own.',
          'pt-br':
            'Monitoramento visual de estruturas com visão computacional. As imagens das inspeções são analisadas e as possíveis anomalias, como trincas no concreto, vão para revisão humana. O sistema nunca emite um diagnóstico estrutural sozinho.',
          es: 'Monitoreo visual de estructuras con visión por computadora. Las imágenes de las inspecciones se analizan y las posibles anomalías, como grietas en el hormigón, pasan a revisión humana. El sistema nunca emite un diagnóstico estructural por su cuenta.',
        },
        preview: '/projects/libelula/preview.webp',
        repo: 'https://github.com/Orsi88/libelula',
        customPage: true,
      },
      {
        id: 'convia',
        name: 'Convia',
        kind: {
          en: 'University project · Extension',
          'pt-br': 'Projeto da faculdade · Extensão',
          es: 'Proyecto universitario · Extensión',
        },
        description: {
          en: 'Compares candidate corridors for railway expansion studies, starting from Goiás, with public data and Python. The API and the web panel with map and ranking run locally.',
          'pt-br':
            'Compara corredores candidatos a estudos de expansão ferroviária, a partir de Goiás, com dados públicos e Python. A API e o painel web com mapa e ranking rodam localmente.',
          es: 'Compara corredores candidatos para estudios de expansión ferroviaria, a partir de Goiás, con datos públicos y Python. La API y el panel web con mapa y ranking se ejecutan localmente.',
        },
        preview: '/projects/convia/preview.webp',
        repo: 'https://github.com/Orsi88/convia',
        customPage: true,
      },
      {
        id: 'in-progress',
        name: 'In progress',
        kind: null,
        description: null,
        preview: null,
        repo: null,
        placeholder: true,
      },
    ],
  },
];

export const allProjects = projectGroups.flatMap((g) => g.items);

// Contribuidores vêm do GitHub automaticamente. Aqui dá para completar ou corrigir
// nome e LinkedIn de alguém, pelo usuário do GitHub (vale para todos os projetos).
export const people: Record<string, { name?: string; linkedin?: string }> = {
  Orsi88: { name: 'Júlia Orsi', linkedin: 'https://www.linkedin.com/in/j%C3%BAlia-orsi/' },
};

// Texto do botão principal da prévia, conforme o tipo de projeto.
// Projeto com página própria: o botão leva a ela, então convida a conhecer (o download fica lá dentro).
export const accessLabel = (p: Project, lang: Lang) => {
  const t = ui(lang).projects;
  return p.direct && p.appUrl
    ? t.open(p.name)
    : p.customPage
      ? t.explore
      : p.release
        ? t.download
        : p.selfHost
          ? t.runYourOwn
          : t.viewProject;
};

// Links públicos do rodapé. `href: null` = pendente (o link não aparece até ser preenchido).
export type PublicLink = { label: string; href: string | null; icon?: 'linkedin' };

export const publicLinks: PublicLink[] = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/j%C3%BAlia-orsi/', icon: 'linkedin' },
];
