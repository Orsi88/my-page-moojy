# Guia de escrita e produção dos capítulos

**Coleção:** Desvendando o controle de acesso (Volume I, Fundamentos; Volume II, Validação)
**Para quem:** qualquer pessoa ou agente de IA que pesquise, escreva, revise ou publique um capítulo
**Fonte do escopo:** especificação da coleção (o sumário está em `src/data/colecao.ts`)
**Versão:** 1 (rascunho para aprovação), 13/12/2026

Este guia diz **como** um capítulo é pensado, escrito, ilustrado, fundamentado e verificado. O **quê** de cada capítulo (título e ementa) está na especificação. Quando os dois parecerem discordar, a especificação define o escopo e este guia define a forma.

> **Regra de ouro:** um capítulo é uma linha de raciocínio, não um acúmulo de informação. Cada seção responde a uma pergunta que a seção anterior deixou no ar. Se uma seção pode trocar de lugar com outra sem que nada se perca, o capítulo ainda não tem estrutura.

---

## 1. Como usar este guia

### 1.1 Ordem de leitura para quem vai produzir um capítulo

```steps
Ler a ementa do capítulo na especificação e as ementas do capítulo anterior e do seguinte
Ler as seções 2 a 5 deste guia (propósito, arquitetura, anatomia e linha de raciocínio)
Ler as seções 6 a 12 conforme o recurso que o capítulo vai usar
Produzir seguindo o processo da seção 14
Conferir com a lista de verificação da seção 15 antes de entregar
```

### 1.2 Prioridade quando as regras conflitam

1. Veracidade: nada inventado, nada sem fonte, simulação nunca apresentada como observação.
2. Clareza da linha de raciocínio.
3. Profundidade pedida pela ementa.
4. Recursos visuais e interatividade.
5. Brevidade.

Um capítulo mais longo e claro vale mais do que um curto e obscuro. Um capítulo curto e verdadeiro vale mais do que um longo com uma afirmação não verificada.

### 1.3 Quando faltar informação

Não preencha a lacuna com suposição. Registre como pendência no cabeçalho do capítulo (`pendencias`) e no texto do rascunho com o marcador `<!-- PENDENTE: ... -->`. Uma hipótese só aparece no texto quando rotulada como hipótese.

---

## 2. Propósito e leitor

### 2.1 O que a coleção é

A coleção **sistematiza** o conhecimento científico e técnico sobre controle de acesso. A contribuição autoral está em quatro coisas:

| Contribuição | O que significa na prática |
|---|---|
| Organização | A ordem em que os conceitos aparecem e como se ligam entre capítulos e volumes |
| Explicação | Tornar compreensível o que a literatura escreve para especialistas |
| Exemplos e demonstrações | Mostrar o conceito funcionando, falhando e no limite, no mesmo caso recorrente |
| Métodos de validação | No Volume II, transformar o conceito em condições verificáveis |

A coleção **não** inventa teoria. Quando o texto propõe uma síntese própria (uma classificação, uma comparação, um critério), ela é marcada como síntese autoral (seção 7.4).

> **Abertura obrigatória:** toda enciclopédia da biblioteca começa com o aviso de que é um conteúdo gratuito e aberto, que reúne e explica o conhecimento publicado, com todas as fontes e referências mencionadas, e que também traz métodos e critérios da prática e dos estudos de quem escreve, sempre sinalizados; que existe para auxiliar e orientar quem estuda, trabalha ou tem algum contato com os temas; e que não substitui as normas, a documentação oficial nem a análise de cada caso. Nunca dizer que o conteúdo "não é especializado": isso tira o mérito do trabalho. No site, é o componente `AvisoEnciclopedia`, na página inicial da enciclopédia.

> **A série:** cada enciclopédia tem um título com imagem, na forma que combina com o assunto, e um subtítulo que descreve o que a pessoa vai aprender. Não repetir a mesma palavra no começo de todos os títulos.

| Enciclopédia | Subtítulo |
|---|---|
| Desvendando o controle de acesso | Autenticação, autorização, permissões e auditoria, e como testar quem pode fazer o quê |
| Por dentro dos requisitos | Como revisar histórias, especificações, regras de negócio e critérios de aceite antes de o código existir |
| Destravando processos | Como encontrar gargalos e retrabalho, priorizar o que melhorar e medir se melhorou |
| O ofício dos agentes | Como escrever skills, definir o papel de cada agente e organizar operações com etapas, revisões e tratamento de falhas |
| Validando de ponta a ponta | Como validar fluxos de ponta a ponta no financeiro, no comércio eletrônico e em setores regulados, com uma trilha de VSC |
| A arte de derivar testes | Como escolher e combinar cenários com valor-limite, tabela de decisão, transição de estados e outras técnicas |
| Anatomia dos componentes | Quando usar cada componente, do campo simples ao fluxo completo: estados, interações, mensagens e acessibilidade |

### 2.2 Quem lê

O leitor é descrito pelas **responsabilidades que exerce**, nunca por cargo:

- quem projeta como um sistema decide acessos;
- quem implementa essa decisão no código;
- quem verifica se o sistema decide certo;
- quem administra, audita ou governa acessos.

Não escreva "o QA", "o desenvolvedor", "o arquiteto". Escreva "quem testa", "quem implementa a regra", "quem administra os papéis".

**Conhecimento prévio assumido:** saber usar sistemas web e ter noção do que é uma requisição HTTP e um banco de dados. Tudo além disso é explicado no capítulo ou indicado como pré-requisito com link.

### 2.3 Os dois volumes

| | Volume I, Fundamentos | Volume II, Validação |
|---|---|---|
| Pergunta central | O que é, como funciona, por que é assim | Como saber se um sistema faz certo |
| Saída do leitor | Entende, explica e modela | Deriva, executa e avalia testes |
| Relação | Cada conceito aponta onde é validado no Vol. II | Cada técnica aponta o conceito que valida no Vol. I |

Os volumes são independentes: o Volume II relembra o conceito no ponto em que precisa dele (bloco "Relembrando", seção 9.3), com link para o capítulo do Volume I, e não exige a leitura prévia inteira.

---

## 3. Arquitetura da coleção

### 3.1 Hierarquia e identificadores

```mermaid
flowchart LR
  C[Coleção] --> V[Volume]
  V --> P[Parte]
  P --> K[Capítulo]
  K --> S[Seção]
  S --> SS[Subseção]
  K --> E[Figuras, tabelas, exemplos, exercícios]
```

*Cada nível tem identificador permanente; o título pode mudar, o identificador não.*

| Elemento | Identificador | Exemplo | Endereço |
|---|---|---|---|
| Enciclopédia | slug | `controle-de-acesso` | `/pt-br/colecao/controle-de-acesso/` |
| Volume | `v1`, `v2`, `v3` | `v1` | `/pt-br/colecao/controle-de-acesso/v1/` |
| Capítulo | número no volume + slug; aparece como volume em romano e número com dois dígitos | `I.33` | `/pt-br/colecao/controle-de-acesso/v1/33-rbac/` |
| Seção | capítulo.seção | `I.33.4` | `.../33-rbac/#33.4` |
| Subseção | capítulo.seção.subseção | `I.33.4.2` | `.../33-rbac/#33.4.2` |
| Figura, tabela | tipo + capítulo.ordem | Figura 33.2 | `.../33-rbac/#figura-33.2` |
| Exemplo, exercício | tipo + capítulo.ordem | Exercício 33.4 | `.../33-rbac/#exercicio-33.4` |
| Referência | autor + ano (+ letra) | `sandhu1996` | `/pt-br/colecao/bibliografia/#sandhu1996` |
| Termo | slug do termo | `permissao-efetiva` | `/pt-br/colecao/glossario/#permissao-efetiva` |
| Laboratório | slug | `rbac-hierarquia-sunny` | `/pt-br/colecao/laboratorios/#rbac-hierarquia-sunny` |

**Regras:**
- o slug do capítulo é definido na primeira publicação e nunca muda; renomear o título não renomeia o arquivo;
- todas as enciclopédias usam a mesma numeração (`I.07`, `II.37`); o site gera o rótulo a partir do volume e do número;
- pré-requisitos e remissões citam o capítulo pelo id: `v1/25-direitos-permissoes-privilegios` na mesma enciclopédia, ou `controle-de-acesso/v1/25-…` em outra;
- seções numeradas no título (`## 33.4 Hierarquias de papéis`), para que o número seja visível e citável;
- a numeração de figuras, tabelas, exemplos e exercícios é gerada pelo site na ordem em que aparecem; não numere à mão.

### 3.2 Arquivos

| O quê | Onde |
|---|---|
| Lista das enciclopédias | `src/utils/colecao.ts` (`colecoes`) |
| Sumário completo (volumes, partes, capítulos, ementas) | `src/data/colecao.ts` (controle de acesso), `src/data/colecao-componentes.ts` (componentes), `src/data/colecao-requisitos.ts` (requisitos); uma enciclopédia nova ganha o seu arquivo |
| Capítulo | `src/content/colecao/<enciclopédia>/v1/33-rbac.md` |
| Bibliografia | `src/content/referencias.yaml` |
| Glossário | `src/data/glossary.ts` |
| Laboratório | `src/data/labs/<id>.json` |
| Estudo de caso recorrente | `src/content/colecao/estudo-de-caso.md` |

### 3.3 Cabeçalho do capítulo

```yaml
---
volume: v1
numero: 33
title: RBAC
subtitle: Papéis, atribuições, permissões, sessões, hierarquias e restrições
status: desenvolvimento        # desenvolvimento | revisao | publicado
objetivos:                     # 3 a 6, verbos observáveis
  - Explicar por que o RBAC separa pessoas de permissões
  - Calcular as permissões efetivas de uma pessoa numa hierarquia de papéis
prerequisitos:                 # capítulos, pelo identificador
  - v1/25-direitos-permissoes-privilegios
referencias: [ferraiolo1992, sandhu1996, ferraiolo2001, ansi-incits-359]
termos: [papel, atribuicao-de-papel, hierarquia-de-papeis, separacao-de-funcoes]
labs: [rbac-hierarquia-sunny, rbac-sod-sunny]
validadoEm: [v2/36-validacao-de-rbac]   # onde o tema é validado no outro volume
pendencias: []
historico:
  - { data: 2026-12-20, nota: Primeira publicação }
---
```

`objetivos` usa verbos que o leitor pode demonstrar: explicar, distinguir, calcular, modelar, derivar, identificar, comparar. Nunca "conhecer", "entender" ou "ter noção".

---

## 4. Anatomia do capítulo

A ordem abaixo é **fixa**. Uma seção só pode faltar quando o tipo do capítulo a dispensa (coluna "Pode faltar?").

| # | Seção | Propósito | Pode faltar? |
|---|---|---|---|
| 1 | Abertura (sem título) | O problema que o capítulo resolve, em 1 a 3 parágrafos, preso a uma situação concreta da Sunny | Não |
| 2 | O que você vai aprender | Os `objetivos` do cabeçalho; o site gera a lista | Não |
| 3 | Seções numeradas | O desenvolvimento, na linha de raciocínio da seção 5 | Não |
| 4 | Premissas e limitações | O que o modelo ou a técnica assume e onde deixa de valer | Só em capítulos de terminologia |
| 5 | Em resumo | 4 a 8 frases-chave que o leitor deve conseguir repetir; nada novo | Não |
| 6 | Exercícios | 3 a 8, graduados (seção 11) | Não |
| 7 | Aprofundamento | Para onde ir além do escopo, com obra e trecho verificados | Não |
| 8 | Bibliografia comentada | Gerada a partir de `referencias`, com o "por que ler" de cada obra | Não |
| 9 | Veja também | Capítulos relacionados nos dois volumes | Não |

O site gera o sumário interno, a navegação anterior/próximo, o histórico e o link do PDF. Não os escreva no texto.

### 4.1 Tamanho

Não há limite de palavras; há limite de **ideias por seção**. Uma seção trata de uma pergunta. Se ela precisa de mais de três subseções, provavelmente são duas seções. Como referência, os capítulos de modelo (Parte VI) ficam entre 4.000 e 8.000 palavras; os de terminologia, entre 2.500 e 4.500.

---

## 5. A linha de raciocínio

Este é o critério mais importante do guia. O leitor deve sentir que cada parágrafo era **necessário naquele ponto**.

### 5.1 O arco do capítulo

```mermaid
flowchart LR
  A[Problema concreto] --> B[Intuição]
  B --> C[Definição precisa]
  C --> D[Mecanismo]
  D --> E[Exemplo aplicado]
  E --> F[Contraexemplo ou limite]
  F --> G[Consequências]
  G --> H[Ponte para o próximo]
```

*O arco de um capítulo de conceito ou modelo; cada etapa responde à pergunta que a anterior deixou.*

| Etapa | Pergunta que responde | Exemplo no capítulo de RBAC |
|---|---|---|
| Problema concreto | Por que eu deveria me importar? | A Sunny tem 40 pessoas e 300 permissões; dar uma a uma não escala e ninguém consegue revisar |
| Intuição | Qual é a ideia, em uma frase? | Agrupar permissões por função de trabalho e atribuir a função à pessoa |
| Definição precisa | O que exatamente é isso? | Os conjuntos U, R, P e as relações UA e PA do modelo de referência [@sandhu1996] |
| Mecanismo | Como funciona, passo a passo? | Como se calcula a permissão efetiva a partir de UA e PA |
| Exemplo aplicado | Como fica no caso real? | Laboratório guiado: Nami, papel Compras, pedidos P1 a P5 |
| Contraexemplo ou limite | Onde isso falha ou não basta? | "Aprovar até R$ 500,00, menos o próprio pedido" não cabe só em papéis |
| Consequências | O que muda para quem projeta, implementa ou testa? | Explosão de papéis; necessidade de restrições; o que validar |
| Ponte | O que vem agora, e por quê? | Hierarquias resolvem a repetição; atributos resolvem a condição: capítulo 34 |

O arco se aplica a cada seção em escala menor: uma seção também abre com a pergunta, desenvolve e fecha passando a palavra para a próxima.

### 5.2 Regras da linha de raciocínio

1. **Problema antes da solução.** Nenhum conceito aparece antes de o leitor sentir falta dele.
2. **Por que antes de como.** Explique a razão de um mecanismo existir antes de detalhar o funcionamento.
3. **Defina antes de usar.** Todo termo técnico é definido na primeira ocorrência do capítulo, mesmo que já tenha sido definido em outro (uma frase basta, com link para o glossário).
4. **Do concreto ao abstrato, e de volta.** Exemplo, depois generalização, depois o exemplo de novo à luz da generalização.
5. **Uma ideia por parágrafo**, de 2 a 5 frases. A primeira frase diz a ideia; as outras a sustentam.
6. **Transições explícitas.** A última frase de uma seção cria a necessidade da próxima ("Isso resolve a repetição, mas não diz o que acontece quando dois papéis discordam.").
7. **Nenhum salto.** Se um passo do raciocínio parece óbvio para quem escreve, escreva-o mesmo assim, em uma frase.
8. **Condição ao lado da afirmação.** "No SpiceDB, `+` tem precedência sobre `-`" e não "`+` tem precedência sobre `-`" seguido, dois parágrafos depois, de "isso no SpiceDB".
9. **Nenhuma lista no lugar de um argumento.** Lista serve para itens paralelos. Se os itens dependem uns dos outros, é texto corrido ou um `steps`.
10. **Retome a pergunta da abertura no fim.** A seção "Em resumo" deve permitir responder ao problema concreto do início.

### 5.3 Teste da linha de raciocínio

Antes de entregar, leia só os títulos das seções e a primeira e a última frase de cada uma. Eles devem contar a história do capítulo sozinhos. Se não contarem, reorganize antes de polir o texto.

---

## 6. Nível de aprofundamento

### 6.1 Três camadas

| Camada | Para quem | Onde fica | Critério |
|---|---|---|---|
| Essencial | Todo leitor | Corpo do capítulo | Necessário para cumprir os objetivos |
| Detalhe técnico | Quem implementa ou testa | Subseção marcada ou bloco recolhível | Útil, mas o raciocínio principal fecha sem ele |
| Aprofundamento | Quem vai além do escopo | Seção "Aprofundamento" | Exige literatura especializada ou outro campo |

Nada essencial vai para o aprofundamento; nada especializado interrompe o corpo.

### 6.2 Quando o capítulo está profundo o bastante

O capítulo cumpre a profundidade quando o leitor, ao final, consegue:

- [ ] **explicar** o conceito com as próprias palavras e dizer por que ele existe;
- [ ] **aplicar** ao caso da Sunny e chegar ao resultado certo sem o laboratório;
- [ ] **reconhecer** um contraexemplo e dizer onde o conceito deixa de valer;
- [ ] **distinguir** o conceito dos vizinhos com que costuma ser confundido;
- [ ] **ligar** o conceito à implementação real (como as ferramentas fazem) e ao teste (o que pode dar errado);
- [ ] **saber onde aprofundar**, com obra e trecho indicados.

Cada item deve ter pelo menos uma seção, exemplo ou exercício que o sustente. É assim que um revisor avalia a profundidade.

### 6.3 Profundidade por tipo de capítulo

| Tipo | Partes típicas | Deve conter |
|---|---|---|
| Fundamento e terminologia | Vol. I, I, II, V | Definições com origem, distinções entre termos, divergências entre autores |
| Modelo de controle de acesso | Vol. I, VI | Definição formal na notação da literatura, mecanismo, laboratório guiado, limites, variantes, como as ferramentas implementam |
| Modelo formal | Vol. I, VII | Estados, regras e propriedades; uma derivação ou demonstração passo a passo; premissas explícitas |
| Estrutura e representação | Vol. I, VIII, IX | Algoritmo de cálculo (alcance, efetiva), complexidade quando relevante, correspondência entre representações |
| Arquitetura e tecnologia | Vol. I, X | Componentes e fluxo, comparação entre ferramentas com versão, experimentos reproduzíveis |
| Falha e risco | Vol. I, XII | Causa, mecanismo, impacto, exemplo de falha e correção, referência a CWE/OWASP |
| Validação | Vol. II | Do conceito às condições de teste, oráculo independente, casos especificados, cobertura e limites |

### 6.4 Matemática e formalismo

Use notação formal quando ela for a forma mais precisa de dizer algo (conjuntos e relações em RBAC, reticulados em MAC). Regras:

- sempre a frase em português antes da fórmula, e a fórmula como confirmação;
- cada símbolo definido na primeira aparição;
- uma derivação passo a passo, nunca "é fácil ver que";
- fórmulas em LaTeX: `$UA \subseteq U \times R$` dentro da linha, ou entre `$$` em linhas próprias.

---

## 7. Fundamentação e citações

### 7.1 O que precisa de citação

| Precisa citar | Não precisa |
|---|---|
| Definição de modelo, termo ou propriedade | Explicação autoral de algo já citado no parágrafo |
| Fato histórico, data, autoria | Exemplo construído com a Sunny |
| Comportamento de ferramenta (com versão) | Transição e organização do texto |
| Número, estatística, classificação de risco | Conclusão lógica direta do que foi citado |
| Afirmação de que "a literatura diz" ou "é consenso" | |

### 7.2 Como citar

- A citação fica **junto da afirmação** que sustenta: `O modelo de referência separa usuários, papéis e permissões [@sandhu1996].`
- Trecho específico, só quando verificado na edição: `[@sandhu1996, seção 3]`.
- Mais de uma fonte: `[@ferraiolo1992; @sandhu1996]`.
- Documentação de ferramenta cita a versão: `[@openfga-docs]` com a versão no cadastro, e a versão escrita no texto.

### 7.3 Cadastro da obra

Toda obra citada existe em `src/content/referencias.yaml` antes de aparecer no texto. O cadastro abaixo mostra os campos; os valores de verificação são ilustrativos:

```yaml
- id: sandhu1996
  titulo: Role-Based Access Control Models
  autores: [Ravi S. Sandhu, Edward J. Coyne, Hal L. Feinstein, Charles E. Youman]
  ano: 1996
  tipo: artigo                    # livro | artigo | norma | especificacao | documentacao | tese | relatorio
  classificacao: [fundamental]    # fundamental | complementar | especializada | contemporanea | norma | especificacao | documentacao-tecnica
  publicacao: IEEE Computer 29(2)
  doi: 10.1109/2.485845
  url: https://doi.org/10.1109/2.485845
  acessoAberto: false
  descricao: Define a família RBAC0 a RBAC3, que vira a base do padrão NIST.
  relevancia: Origem da distinção entre RBAC base, hierárquico e com restrições.
  temas: [rbac, hierarquia-de-papeis, restricoes]
  prerequisitos: Teoria básica de conjuntos.
  trechos: []                     # { local, sobre, verificado } só depois de conferir
  verificacao: nao-verificada      # verificada | parcial | nao-verificada
  verificadaEm:                    # data da conferência
  notaVerificacao:                 # o que foi conferido e em qual fonte
```

### 7.4 Estados de verificação

| Estado | Significa | Pode ser usada para |
|---|---|---|
| `verificada` | Alguém abriu a obra e conferiu autoria, título, edição e os trechos citados | Qualquer afirmação, com trecho |
| `parcial` | Metadados conferidos (DOI, editora), conteúdo conferido só em parte ou por fonte secundária | Indicação de leitura; afirmação só no que foi conferido |
| `nao-verificada` | Obra conhecida mas sem acesso | Só "leitura recomendada", sem atribuir conteúdo nem trecho |

> **Atenção:** nunca atribua a uma obra o que não foi lido nela. Nunca indique capítulo ou página sem conferir na edição cadastrada. Livros pagos sem acesso ficam `nao-verificada`.

### 7.5 Consolidado, divergente e autoral

O texto distingue três naturezas de afirmação, e o leitor deve saber em qual está:

- **Consolidado:** citado, sem marcação extra.
- **Divergência entre autores:** dito explicitamente, com as duas posições citadas ("Ferraiolo e Kuhn tratam X como...; já Sandhu et al. ...").
- **Síntese autoral:** marcada com a frase "Nesta coleção, chamamos de..." ou com o bloco `> **Síntese da coleção:** ...`. Classificações, comparações e critérios próprios entram assim.
- **Da prática:** métodos, roteiros e critérios que vêm da experiência de quem escreve, e não de uma obra, entram no bloco `> **Da prática:** ...`. O tom é de quem compartilha como faz, nunca de quem dita a forma certa: nada de "a melhor forma", "o método definitivo" ou promessas de resultado.

---

## 8. Tipos de exemplo e evidência

O rótulo diz ao leitor **quanto confiar** no que vê. Cada bloco abre com o rótulo em negrito; o site aplica o visual e a numeração.

| Rótulo | Quando usar | Regra obrigatória |
|---|---|---|
| `**Exemplo conceitual.**` | Mostrar a ideia em situação mínima | Sem detalhes técnicos que distraiam |
| `**Exemplo aplicado.**` | O conceito no caso da Sunny | Dados consistentes com o estudo de caso |
| `**Analogia.**` | Aproximar de algo conhecido | Dizer onde a analogia deixa de valer |
| `**Contraexemplo.**` | Mostrar onde a regra falha ou um equívoco comum | Dizer qual regra o contraexemplo derruba |
| `**Derivação.**` | Chegar a um resultado por cálculo | Todos os passos, cada um justificado |
| `**Demonstração.**` | Provar uma propriedade | Premissas declaradas no início |
| `**Simulação.**` | Laboratório ou modelo executado no Moki | Dizer que é simulação; o resultado vale para o modelo, não para um sistema real |
| `**Experimento.**` | Algo executado numa ferramenta real | Ferramenta, versão, entrada, comando e saída obtida, copiados da execução |
| `**Evidência empírica.**` | Dado de estudo publicado | Fonte citada, contexto e limite do estudo |
| `**Estudo de caso.**` | Cenário integrado de vários conceitos | Retoma a Sunny ou declara o novo domínio |

> **Atenção:** um laboratório é sempre **simulação**. Um teste que passou é **evidência**, não prova universal: escreva "neste cenário o sistema negou", nunca "o sistema é seguro".

**Experimentos** só entram depois de executados. O texto mostra o que de fato saiu, inclusive mensagens de erro. Um experimento planejado e não executado não entra no texto.

---

## 9. Recursos e quando usar cada um

Use um recurso quando ele comunica **melhor que uma frase**. Um recurso substitui a prosa que repetiria; nunca a duplica. Todo recurso é **lido no texto**: o parágrafo antes diz o que observar, o parágrafo depois diz o que se conclui.

### 9.1 Escolha do recurso

| Preciso mostrar | Recurso | Regra |
|---|---|---|
| Comparação de itens por atributos | Tabela | Ao menos 2 colunas; identificadores em `code` |
| Estrutura, componentes, hierarquia | `mermaid` flowchart | Até 15 nós, rótulos curtos |
| Interação entre partes no tempo | `mermaid` sequenceDiagram | Até 6 participantes |
| Entidades e relações de dados | `mermaid` erDiagram | Só as entidades do argumento |
| Ciclo de vida, estados | `mermaid` stateDiagram | Transições nomeadas pelo evento |
| Procedimento em ordem | `steps` | Um passo por linha, verbo no início |
| Comportamento de um modelo de acesso | Laboratório (`lab`) | Sempre guiado (seção 10) |
| Poucos números de leitura rápida | `kpi` | Até 6 indicadores |
| Série ou proporção | `chart` | Dados reais ou rotulados como ilustrativos |
| Geometria, funções, reticulados simples | `math` | Só quando o plano cartesiano ajuda |
| Regra, política, configuração | Bloco de código com linguagem | Curto; o arquivo completo vai num apêndice recolhível |
| Ponto que o leitor não pode perder | `> **Atenção:**` ou `> **Nota:**` | No máximo 2 por seção |

### 9.2 Legendas e numeração

Toda figura e tabela relevante tem legenda em itálico logo abaixo, dizendo **o que ela mostra**, não o que ela é: *"A Nami alcança o pedido P5 por dois caminhos; a exclusão corta só um."* O site numera.

### 9.3 Blocos de apoio

| Bloco | Uso |
|---|---|
| `> **Relembrando:** ...` | Pré-requisito trazido no ponto de uso, com link para o capítulo de origem |
| `> **Síntese da coleção:** ...` | Posição autoral (seção 7.5) |
| `> **Na prática:** ...` | Como as ferramentas reais fazem, com versão |
| `> **Para testar:** ...` | No Vol. I, ponte para o que se valida no Vol. II |
| `> **Erro comum:** ...` | Equívoco recorrente e por que está errado |

### 9.4 Código

- Código ilustra o argumento; nunca é o argumento. Antes do bloco, a frase que diz o que observar; depois, o que se conclui.
- Trechos de até ~20 linhas no corpo. Arquivos completos num apêndice recolhível (`<details>`).
- Todo código que afirma um comportamento foi executado, e o texto diz a ferramenta e a versão.
- Comparação entre ferramentas: a mesma regra nas várias, lado a lado, com a diferença de semântica comentada.

---

## 10. Laboratórios

O laboratório existe para o leitor **ver** o modelo funcionando no cenário que o texto descreve e, a partir disso, **experimentar**. Nunca é entregue cru.

### 10.1 Formato do laboratório guiado

```steps
O cenário: a história em 1 a 2 parágrafos e uma tabela com os dados (pessoas, recursos, valores, estados)
O laboratório, abrindo na vista que o texto vai ler primeiro
Lendo o grafo: o que cada nó e aresta representa e o caminho que importa, nomeando pessoas e recursos
Lendo a matriz: as células que provam o argumento, ligadas ao que a regra diz
O que isso ensina: a conclusão conceitual, de volta ao texto
Agora mexa você: 3 a 6 alterações sugeridas, cada uma com o resultado esperado
```

**Agora mexa você** é uma tabela:

| Altere | O que acontece | Por quê |
|---|---|---|
| Na variante "certo", troque o valor de P2 de 50001 para 50000 | Nami passa a aprovar P2 | A regra usa `<=`: o limite em si é permitido |

### 10.2 Regras do laboratório

- **Dados do estudo de caso.** Pessoas, organizações e recursos vêm da Sunny; nada novo sem registrar no estudo de caso.
- **Cenário rico.** Pelo menos um caso que concede, um que nega, um no limite e um que surpreende (o contraexemplo).
- **Variantes com propósito.** Cada variante isola uma diferença: certo contra defeito, `<=` contra `<`, com e sem exclusão.
- **Vista inicial.** O modelo começa pela vista que o texto lê primeiro. Laboratório só de atributos, sem relações, abre na matriz.
- **Rótulos curtos.** Nomes e identificadores, sem frases nos nós.
- **Verificado.** Toda afirmação do texto sobre o laboratório, inclusive cada linha de "Agora mexa você", foi conferida no motor do laboratório antes de publicar.
- **Rotulado como simulação** (seção 8).
- **Reutilizável.** Um laboratório é um arquivo em `src/data/labs/`, chamado pelo id; o texto em volta é que muda de capítulo para capítulo.

> **Ferramenta de apoio:** quando um exercício ou laboratório pede uma massa de dados (documentos, valores, datas, arquivos, casos de borda), o texto pode indicar o [Toki](https://toki.observer/) para gerá-la. O Toki é só uma ferramenta de apoio: ele não define o que o capítulo cobre, e a citação fica numa linha, sem virar propaganda.

---

## 11. Exercícios

### 11.1 Graduação

| Nível | O leitor precisa | Quantidade |
|---|---|---|
| Compreensão | Explicar ou distinguir | 1 a 2 |
| Aplicação | Calcular ou modelar no caso da Sunny | 2 a 3 |
| Análise | Encontrar o erro, comparar alternativas, prever o efeito de uma mudança | 1 a 2 |
| Desafio (opcional) | Resolver um problema aberto ou ligar dois capítulos | 0 a 1 |

### 11.2 Forma

```markdown
> **Exercício.** A Robin passa para o departamento de Desenvolvimento.
> Quais pedidos ficam sem ninguém que possa aprová-los?
>
> <details><summary>Resposta</summary>
>
> P5. ... (raciocínio passo a passo, não só o resultado)
>
> </details>
```

A resposta mostra o raciocínio. Exercício com laboratório diz qual alteração fazer e o que observar.

---

## 12. Estudo de caso recorrente: a Sunny

A Sunny é a organização fictícia de toda a coleção. Ela é descrita em `src/content/colecao/estudo-de-caso.md`, que é a **fonte única** de pessoas, departamentos, grupos, papéis, documentos, projetos, aprovações e integrações.

**Regras:**
1. Um dado da Sunny usado num capítulo existe no estudo de caso. Se o capítulo precisa de algo novo, primeiro entra no estudo de caso, com o capítulo em que aparece.
2. A Sunny **cresce** ao longo do Volume I: cada parte acrescenta o que o tema exige (Parte VI os papéis e atributos, Parte VIII as hierarquias, Parte X os serviços e integrações). Nada é contradito depois.
3. O Volume II **reusa** a Sunny para analisar, modelar e validar. Outros domínios (hospitalar, financeiro, multi-tenant) entram quando o tema pede, declarados no início do capítulo.
4. As pessoas mantêm o mesmo perfil e as mesmas relações em toda a coleção.

> **Pendência:** o estudo de caso ainda precisa ser escrito. Ele parte do elenco dos guias anteriores (Luffy, Zoro, Nami, Robin, Sanji; organizações Sunny e Merry) e é a primeira entrega da Parte VI.

---

## 13. Linguagem

### 13.1 Registro

- Português do Brasil, registro técnico e acessível, como um bom livro-texto: preciso sem ser seco.
- Segunda pessoa só em instruções e exercícios ("altere", "observe"); no resto, impessoal ou primeira do plural ("vemos que").
- Voz ativa e sujeito explícito: "o PDP nega a requisição", não "a requisição é negada".
- Frases de até ~30 palavras. Uma frase longa vira duas.

### 13.2 Termos técnicos

- Termo em português quando houver tradução estabelecida; na primeira ocorrência do capítulo, o original em itálico e a sigla: "controle de acesso baseado em papéis (*role-based access control*, RBAC)".
- Termo sem tradução consolidada fica no original em itálico (*token*, *workload*), sempre o mesmo em toda a coleção (o glossário decide).
- Identificadores, nomes de relação, operadores e código em `code`.
- Um termo, um sentido. Não alterne "permissão" e "privilégio" como sinônimos: o glossário define a diferença.

### 13.3 Evite

| Evite | Por quê | Em vez disso |
|---|---|---|
| "Simplesmente", "obviamente", "é fácil ver" | Desqualifica quem não viu | Mostre o passo |
| "Muito importante", "crucial", "poderoso" | Ênfase vazia | Diga a consequência |
| "Como vimos" sem dizer onde | Obriga a procurar | Link para a seção |
| Cargos ("o QA", "o dev") | Exclui e envelhece | A responsabilidade ("quem testa") |
| Marcas e ferramentas sem versão | Comportamento muda | Nome e versão |
| Perguntas retóricas em série | Atrasa a resposta | Uma pergunta, respondida logo |
| Humor e gírias | Envelhecem e não traduzem | Clareza |
| Negrito em frases inteiras | Perde a função | Só a palavra-chave da ideia |

---

## 14. Processo de produção

### 14.1 Por parte, não por capítulo solto

```steps
Pesquisa da parte: obras cadastradas na bibliografia com estado de verificação e os trechos conferidos
Revisão adversarial da pesquisa: cada afirmação central confrontada com a fonte
Estudo de caso: o que a parte acrescenta à Sunny, registrado antes dos capítulos
Laboratórios da parte: montados e verificados no motor, com as variantes e o "mexa você" conferidos
Escrita de cada capítulo no molde, com a linha de raciocínio da seção 5
Revisão editorial: linha de raciocínio, clareza, recursos e formatação
Revisão de fidelidade: citações, versões, afirmações sobre laboratórios e experimentos
Aprovação da pessoa responsável e publicação
```

### 14.2 Papéis

| Etapa | Quem faz | Entrega |
|---|---|---|
| Pesquisa | Investigação (Sherlock) | Dossiê com fontes abertas e conferidas |
| Revisão adversarial | Crítica (Moriarty) | Lista de problemas classificada |
| Escrita | Agente redator | Capítulo no molde |
| Revisão editorial | Documentação (Watson) | Correções de estrutura e apresentação |
| Aprovação | A pessoa responsável pela coleção | Aprovado ou devolvido com pedidos |

Nenhum agente publica sem aprovação da pessoa responsável.

---

## 15. Lista de verificação antes de entregar

**Estrutura e raciocínio**
- [ ] A abertura apresenta um problema concreto da Sunny
- [ ] Títulos e primeiras e últimas frases contam a história sozinhos (5.3)
- [ ] Nenhum conceito aparece antes de ser necessário; todo termo é definido na primeira ocorrência
- [ ] "Em resumo" responde ao problema da abertura

**Profundidade**
- [ ] Os seis critérios da seção 6.2 têm, cada um, seção, exemplo ou exercício que os sustente
- [ ] Premissas e limitações estão explícitas
- [ ] Aprofundamento indica obra e trecho verificados

**Fundamentação**
- [ ] Toda afirmação que pede citação tem citação junto (7.1)
- [ ] Toda obra citada está cadastrada, com estado de verificação; nenhum trecho sem conferência
- [ ] Divergências e sínteses autorais estão marcadas

**Exemplos e laboratórios**
- [ ] Cada exemplo tem o rótulo certo; simulação não aparece como observação
- [ ] Experimentos foram executados e trazem ferramenta, versão, entrada e saída
- [ ] Laboratórios seguem o formato guiado e cada afirmação foi conferida no motor
- [ ] Dados da Sunny batem com o estudo de caso

**Forma**
- [ ] Recursos lidos no texto, com legenda; nenhum duplica a prosa
- [ ] Linguagem conforme a seção 13; nada de cargos
- [ ] Cabeçalho completo; identificadores e links funcionando; `npm run build` sem erros

---

## 16. Erros já cometidos e que não podem se repetir

| Erro | O que aconteceu | Regra que o evita |
|---|---|---|
| Despejo de código | Um guia virou sequência de arquivos de política sem explicação | 9.4: código ilustra o argumento |
| Laboratório cru | O laboratório aparecia sem cenário, leitura nem variações | 10.1: formato guiado |
| Exemplos fracos | Casos isolados, sem contraste nem surpresa | 10.2: concede, nega, limite e contraexemplo |
| Afirmação técnica não verificada | A precedência de operadores do SpiceDB foi descrita ao contrário a partir de um arquivo antigo | 9.4 e 15: todo comportamento executado, com versão |
| Legenda contradizendo a figura | Legenda dizia esquerda/direita com o diagrama invertido | 9.2: a legenda diz o que se vê, nomeando os elementos |

---

## 17. Esqueleto de capítulo

```markdown
---
(cabeçalho da seção 3.3)
---

Na Sunny, ... (o problema concreto em 1 a 3 parágrafos, terminando na pergunta do capítulo)

## 33.1 (A ideia central)

(intuição → definição com citação → transição)

## 33.2 (O mecanismo)

(passo a passo; derivação ou exemplo conceitual)

> **Exemplo aplicado.** (a Sunny)

## 33.3 (O modelo no laboratório)

(cenário, laboratório guiado, "Agora mexa você")

## 33.4 (Onde o modelo não basta)

> **Contraexemplo.** ...

## 33.5 (Na prática: como as ferramentas implementam)

## 33.6 Premissas e limitações

## Em resumo

## Exercícios

## Aprofundamento

## Veja também
```
