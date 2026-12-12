// Textos da página do Moki (src/pages/[...lang]/projects/moki.astro), baseados no README dele.
// Traduções PT-BR e ES: PROPOSTA, pendentes de revisão. Nomes de ferramentas ficam iguais.
import type { Lang } from '../index';

const en = {
  openSource: 'Open source',
  heading: 'Organize the chaos.',
  headingAccent: 'The cat will judge you anyway.',
  lead: 'Moki turns a folder into a living project for AI-assisted work, with context, notes and agents in one place.',
  downloadWindows: 'Download for Windows',
  heroAlt: 'A pixel-art cat glaring at a laptop, with a cup of coffee',
  promisesLabel: 'What Moki doesn’t do',
  promises: [
    { big: 'No account.', text: 'Nothing to sign up for.' },
    { big: 'No server.', text: 'Everything stays on your machine.' },
    { big: 'No lock-in.', text: 'Plain files, any AI.' },
  ],
  sections: {
    features: 'What it does',
    works: 'Works with',
    how: 'How it works',
    download: 'Download',
    people: 'Contributors',
    outro: 'Get it',
  },
  featuresHeading: 'A whole desk,',
  featuresAccent: 'minus the mess.',
  features: [
    {
      cat: 'folder',
      title: 'Projects & context',
      text: 'Workspaces with confirmed context, inbox, notes and deliveries in one place. Link an existing folder without copying it.',
    },
    {
      cat: 'pencil',
      title: 'Notes & quick assistants',
      text: 'Markdown notes with / commands and @ mentions. One-click assistants improve, summarize or review, and nothing changes until you approve.',
    },
    {
      cat: 'robot',
      title: 'Activities, skills & agents',
      text: 'Reusable requests, procedures and roles. Operations chain agents together, and runs record what happened and what was delivered.',
    },
    {
      cat: 'chat',
      title: 'Project chat',
      text: 'Claude Code or Codex in tabs, with the project’s files, skills and MCP tools at hand. Ctrl+L and you’re in.',
    },
    {
      cat: 'document',
      title: 'Documents, PDFs & diagrams',
      text: 'Edit Markdown, read and comment PDFs, present slides, and open Mermaid, PlantUML and Excalidraw without leaving the project.',
    },
    {
      cat: 'plug',
      title: 'Routines & integrations',
      text: 'Scheduled read-only checks, MCP connections, and the same context inside your IDE through the VS Code extension.',
    },
  ],
  worksHeading: 'Works with the AI',
  worksAccent: 'you already use.',
  worksNote:
    'You pick the tool. Moki prepares the request, keeps the project tidy and lets you continue later, even in another tool.',
  plainChat: 'a plain web chat',
  howHeading: 'Five steps.',
  howAccent: 'The cat counted.',
  steps: [
    'Choose or create a workspace.',
    'Create a project, or open an existing folder as one.',
    'Add files, notes and confirmed context.',
    'Call an activity, agent, skill or operation, and pick your AI.',
    'Review, approve the important steps, and pick it up again whenever you want.',
  ],
  thinkingAlt: 'A pixel-art cat thinking in front of a laptop, books and coffee',
  getMoki: 'Get Moki',
  updateNote: 'A newer installer updates the app without touching your workspaces.',
  peopleHeading: 'The humans behind the cat',
  boxAlt: 'A curious pixel-art cat peeking out of a box',
  outroHeading: 'Still here?',
  outroAccent: 'The cat noticed.',
  downloadMoki: 'Download Moki',
};

type MokiText = typeof en;

const ptBR: MokiText = {
  openSource: 'Open source',
  heading: 'Organize o caos.',
  headingAccent: 'O gato vai te julgar mesmo assim.',
  lead: 'O Moki transforma uma pasta num projeto vivo para trabalhar com IA, com contexto, notas e agentes num lugar só.',
  downloadWindows: 'Baixar para Windows',
  heroAlt: 'Um gato em pixel art encarando um notebook, com uma xícara de café',
  promisesLabel: 'O que o Moki não faz',
  promises: [
    { big: 'Sem conta.', text: 'Nada para cadastrar.' },
    { big: 'Sem servidor.', text: 'Tudo fica na sua máquina.' },
    { big: 'Sem amarras.', text: 'Arquivos comuns, qualquer IA.' },
  ],
  sections: {
    features: 'O que faz',
    works: 'Funciona com',
    how: 'Como funciona',
    download: 'Download',
    people: 'Contribuidores',
    outro: 'Baixar',
  },
  featuresHeading: 'Uma mesa inteira,',
  featuresAccent: 'sem a bagunça.',
  features: [
    {
      cat: 'folder',
      title: 'Projetos e contexto',
      text: 'Espaços de trabalho com contexto confirmado, caixa de entrada, notas e entregas num lugar só. Vincule uma pasta existente sem copiá-la.',
    },
    {
      cat: 'pencil',
      title: 'Notas e assistentes rápidos',
      text: 'Notas em Markdown com comandos / e menções @. Assistentes de um clique melhoram, resumem ou revisam, e nada muda até você aprovar.',
    },
    {
      cat: 'robot',
      title: 'Atividades, skills e agentes',
      text: 'Pedidos, procedimentos e papéis reutilizáveis. Operações encadeiam agentes, e as execuções registram o que aconteceu e o que foi entregue.',
    },
    {
      cat: 'chat',
      title: 'Chat do projeto',
      text: 'Claude Code ou Codex em abas, com os arquivos, skills e ferramentas MCP do projeto à mão. Ctrl+L e você já está lá.',
    },
    {
      cat: 'document',
      title: 'Documentos, PDFs e diagramas',
      text: 'Edite Markdown, leia e comente PDFs, apresente slides e abra Mermaid, PlantUML e Excalidraw sem sair do projeto.',
    },
    {
      cat: 'plug',
      title: 'Rotinas e integrações',
      text: 'Verificações agendadas só de leitura, conexões MCP e o mesmo contexto dentro da sua IDE pela extensão do VS Code.',
    },
  ],
  worksHeading: 'Funciona com a IA',
  worksAccent: 'que você já usa.',
  worksNote:
    'Você escolhe a ferramenta. O Moki prepara o pedido, mantém o projeto organizado e deixa você continuar depois, até em outra ferramenta.',
  plainChat: 'um chat web comum',
  howHeading: 'Cinco passos.',
  howAccent: 'O gato contou.',
  steps: [
    'Escolha ou crie um espaço de trabalho.',
    'Crie um projeto, ou abra uma pasta existente como projeto.',
    'Adicione arquivos, notas e contexto confirmado.',
    'Chame uma atividade, agente, skill ou operação, e escolha a sua IA.',
    'Revise, aprove os passos importantes e retome quando quiser.',
  ],
  thinkingAlt: 'Um gato em pixel art pensando na frente de um notebook, livros e café',
  getMoki: 'Baixe o Moki',
  updateNote: 'Um instalador mais novo atualiza o app sem mexer nos seus espaços de trabalho.',
  peopleHeading: 'Os humanos por trás do gato',
  boxAlt: 'Um gato curioso em pixel art espiando de dentro de uma caixa',
  outroHeading: 'Ainda aqui?',
  outroAccent: 'O gato percebeu.',
  downloadMoki: 'Baixar o Moki',
};

const es: MokiText = {
  openSource: 'Open source',
  heading: 'Organiza el caos.',
  headingAccent: 'El gato te juzgará de todos modos.',
  lead: 'Moki convierte una carpeta en un proyecto vivo para trabajar con IA, con contexto, notas y agentes en un solo lugar.',
  downloadWindows: 'Descargar para Windows',
  heroAlt: 'Un gato en pixel art mirando fijamente un portátil, con una taza de café',
  promisesLabel: 'Lo que Moki no hace',
  promises: [
    { big: 'Sin cuenta.', text: 'Nada en lo que registrarse.' },
    { big: 'Sin servidor.', text: 'Todo se queda en tu máquina.' },
    { big: 'Sin ataduras.', text: 'Archivos comunes, cualquier IA.' },
  ],
  sections: {
    features: 'Qué hace',
    works: 'Funciona con',
    how: 'Cómo funciona',
    download: 'Descarga',
    people: 'Colaboradores',
    outro: 'Descargar',
  },
  featuresHeading: 'Un escritorio entero,',
  featuresAccent: 'sin el desorden.',
  features: [
    {
      cat: 'folder',
      title: 'Proyectos y contexto',
      text: 'Espacios de trabajo con contexto confirmado, bandeja de entrada, notas y entregas en un solo lugar. Vincula una carpeta existente sin copiarla.',
    },
    {
      cat: 'pencil',
      title: 'Notas y asistentes rápidos',
      text: 'Notas en Markdown con comandos / y menciones @. Asistentes de un clic mejoran, resumen o revisan, y nada cambia hasta que lo apruebes.',
    },
    {
      cat: 'robot',
      title: 'Actividades, skills y agentes',
      text: 'Pedidos, procedimientos y roles reutilizables. Las operaciones encadenan agentes, y las ejecuciones registran qué pasó y qué se entregó.',
    },
    {
      cat: 'chat',
      title: 'Chat del proyecto',
      text: 'Claude Code o Codex en pestañas, con los archivos, skills y herramientas MCP del proyecto a mano. Ctrl+L y ya estás dentro.',
    },
    {
      cat: 'document',
      title: 'Documentos, PDFs y diagramas',
      text: 'Edita Markdown, lee y comenta PDFs, presenta diapositivas y abre Mermaid, PlantUML y Excalidraw sin salir del proyecto.',
    },
    {
      cat: 'plug',
      title: 'Rutinas e integraciones',
      text: 'Verificaciones programadas de solo lectura, conexiones MCP y el mismo contexto dentro de tu IDE con la extensión de VS Code.',
    },
  ],
  worksHeading: 'Funciona con la IA',
  worksAccent: 'que ya usas.',
  worksNote:
    'Tú eliges la herramienta. Moki prepara el pedido, mantiene el proyecto ordenado y te deja seguir después, incluso en otra herramienta.',
  plainChat: 'un chat web cualquiera',
  howHeading: 'Cinco pasos.',
  howAccent: 'El gato los contó.',
  steps: [
    'Elige o crea un espacio de trabajo.',
    'Crea un proyecto, o abre una carpeta existente como proyecto.',
    'Añade archivos, notas y contexto confirmado.',
    'Llama a una actividad, agente, skill u operación, y elige tu IA.',
    'Revisa, aprueba los pasos importantes y retómalo cuando quieras.',
  ],
  thinkingAlt: 'Un gato en pixel art pensando frente a un portátil, libros y café',
  getMoki: 'Consigue Moki',
  updateNote: 'Un instalador más nuevo actualiza la app sin tocar tus espacios de trabajo.',
  peopleHeading: 'Los humanos detrás del gato',
  boxAlt: 'Un gato curioso en pixel art asomándose de una caja',
  outroHeading: '¿Sigues aquí?',
  outroAccent: 'El gato se dio cuenta.',
  downloadMoki: 'Descargar Moki',
};

export const mokiText = (lang: Lang): MokiText => ({ en, 'pt-br': ptBR, es })[lang];
