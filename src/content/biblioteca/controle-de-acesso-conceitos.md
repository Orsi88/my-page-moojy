---
title: "Autorização: modelos de permissão, herança e exceções"
description: Autenticação, autorização, gestão de acesso e permissionamento, de Saltzer e Schroeder ao Zanzibar, com laboratórios para mexer em cada modelo.
lang: pt-br
category: Desvendando o controle de acesso
track: Autorização
trackStep: concepts
draft: false
---

Imagine que Nami abriu o portal e encontrou o Documento D. Ela pode ler? Pode editar? Pode baixar? Cada ação exige uma decisão própria.

Quase todo sistema responde, centenas de vezes por segundo, à mesma pergunta: **esta pessoa pode fazer isto com aquilo?** Controle de acesso é tudo o que existe para essa resposta sair certa: o modelo que descreve quem pode o quê, o componente que decide, o que aplica a decisão, o processo que concede e retira acessos e o registro que permite reconstruir depois o que aconteceu.

Este guia cobre os conceitos. O segundo guia, [Como testar e validar controle de acesso](../controle-de-acesso-testes/), usa tudo isso para montar testes.

> **Como ler:** cada modelo tem um laboratório com quatro níveis: **Básico**, **Intermediário**, **Avançado** e **Cabeludo**. O cabeludo é onde a regra quebra ou surpreende. Todos usam o mesmo elenco: Luffy, Zoro, Nami, Robin e Sanji, com os grupos Admins, Devs, Finanças e Auditores, as pastas Projetos e Financeiro e os documentos A a D. Clique numa célula da matriz para ver o caminho que concedeu ou o que bloqueou; no ⤢, o laboratório abre em tela cheia e você pode criar pessoas, documentos e relações.

Esta é a trilha de autorização. Para entender como o sistema comprova uma identidade e mantém uma sessão, veja a trilha de [Autenticação](../autenticacao-conceitos/).

## Uma aprovação, vista de perto

Nami entrou no portal de Compras e quer aprovar um pedido de R$ 500,00. Antes de escolher um nome para o modelo, escreva a pergunta que o sistema precisa responder: **Nami pode aprovar este pedido, no estado em que ele está, agora?**

No exemplo, o portal diz quem está logado, o pedido informa o valor e o estado, e o perfil de Compras dá acesso inicial à função. A política combina essas informações. Se ela autorizar a aprovação, o serviço ainda precisa efetivá-la e guardar o registro da mudança. Esse caminho também funciona como mapa de investigação quando as regras estão espalhadas.

**Da pergunta ao efeito no pedido.** O mesmo serviço pode executar mais de uma dessas responsabilidades.

```mermaid
flowchart LR
    N["Nami pede aprovação"] --> A["Portal identifica a conta"]
    A --> B["Serviço reúne perfil e dados do pedido"]
    B --> C{"A regra permite?"}
    C -->|Sim| D["Serviço aprova e registra"]
    C -->|Não| E["Pedido continua pendente"]
```

## 1. Quatro perguntas diferentes

Identificar, autenticar, autorizar e auditar são etapas distintas, e confundi-las é a origem de muita falha.

```mermaid
flowchart LR
  ID[Identificação: quem você diz ser] --> AU[Autenticação: prova da identidade]
  AU --> AZ[Autorização: permitir ou negar]
  AZ --> EX[Execução da ação]
  EX --> AC[Auditoria: rastrear a ação até alguém]
  GA[Gestão de acesso: conceder, revisar, revogar] -.alimenta.-> AZ
  GA -.evidência.-> AC
```

*A gestão de acesso mantém os dados que a autorização consulta e produz a evidência que a auditoria usa.*

| Etapa | Pergunta | Definição |
|---|---|---|
| Identificação | Quem você diz ser? | Alegar ou apontar uma identidade. O glossário da NIST tem mais de uma definição, e uma delas se sobrepõe à autenticação |
| Autenticação | Prove | Técnicas "that verify the identity of a person" (Saltzer e Schroeder, 1975) |
| Autorização | Você pode? | "The decision to permit or deny a subject access to system objects" (glossário NIST) |
| Auditoria | Quem fez? | *Accountability*: as ações de uma entidade podem ser rastreadas unicamente até ela (ISO/IEC 7498-2) |

**Autenticar não é autorizar.** Um usuário perfeitamente autenticado pode pedir um recurso que não é dele, e a falha mais comum da web é justamente o sistema não perguntar. A OWASP resume: "Authorization is distinct from authentication". Para a parte de identidade e autenticação, a referência atual da NIST é a SP 800-63-4, de julho de 2025.

## 2. Vocabulário

A SP 800-162 da NIST fixa um vocabulário que quase todas as ferramentas usam, com outros nomes.

| Termo | O que é | Nos exemplos deste guia |
|---|---|---|
| Sujeito | Pessoa ou entidade não pessoa (um serviço, um dispositivo) que pede para agir | Zoro, ou o serviço de relatórios |
| Objeto ou recurso | O que é protegido: arquivo, registro, tabela, endpoint | Documento B |
| Ação ou operação | O que o sujeito quer fazer | ler, editar, administrar |
| Atributo | Característica em par nome–valor, do sujeito, do objeto ou do ambiente | `departamento = financeiro` |
| Condição de ambiente | Contexto da situação | hora, rede, nível de ameaça |
| Política | Regras ou relações que decidem se o pedido é permitido | "Devs editam Projetos" |
| Permissão | Autorização para uma ação; no RBAC, um par (operação, objeto) | (editar, Documento A) |
| Privilégio | Um direito concedido a uma entidade | Ser admin do Financeiro |

Os padrões recentes convergem para o mesmo formato de pedido: no Cedar é *PARC* (principal, ação, recurso, contexto); no OpenID AuthZEN, sujeito, ação e recurso obrigatórios e contexto opcional.

## 3. Princípios

Os princípios são de 1975, de Saltzer e Schroeder, e continuam valendo.

| Princípio | Em uma frase | O que evita |
|---|---|---|
| Negar por padrão (*fail-safe defaults*) | "Base access decisions on permission rather than exclusion" | Esquecer uma regra vira acesso negado, não acesso liberado |
| Mediação completa | "Every access to every object must be checked for authority" | Checar no login e confiar depois; checar só na tela |
| Menor privilégio | Cada programa e pessoa opera com o mínimo necessário | Estrago grande quando uma conta é comprometida |
| Separação de privilégio | Duas chaves são mais robustas que uma | Uma pessoa sozinha fazendo o ciclo inteiro |
| Separação de funções (SoD) | Quem aprova não executa | Fraude e erro sem revisão |
| Necessidade de saber | Acesso só ao que o trabalho exige | Acesso amplo "porque é do time" |
| Defesa em profundidade | "Do not depend on any single framework, library, technology, or control" | Uma única falha abrir tudo |

Na prática, a OWASP traduz os dois primeiros assim: negar por padrão, exceto para recursos públicos; e validar a permissão **em toda requisição**, numa camada confiável do servidor, nunca só no JavaScript do cliente. Negar por padrão vale também para os erros: "access controls fail securely including when an exception occurs".

## 4. Quem decide, quem aplica

No exemplo de Compras, alguém escreve a regra, o cadastro informa o perfil de Nami, a política decide e o serviço aplica. O diagrama dá o nome técnico de cada responsabilidade na arquitetura de referência do XACML 3.0 e da NIST SP 800-162.

```mermaid
flowchart LR
  U[Sujeito] -->|pedido| PEP[PEP: aplica]
  PEP -->|sujeito, ação, recurso, contexto| PDP[PDP: decide]
  PIP[PIP: atributos e relações] --> PDP
  PAP[PAP: administra políticas] --> PDP
  PDP -->|decisão| PEP
  PEP -->|aplica| R[Recurso]
  PEP -.registra.-> L[Auditoria]
```

*Decidir e aplicar são responsabilidades diferentes. Seu sistema pode reuni-las no mesmo serviço ou distribuí-las entre componentes.*

| Componente | Faz | Exemplo |
|---|---|---|
| PEP (*enforcement*) | Intercepta o pedido, pergunta ao PDP e aplica a resposta | Middleware da API, filtro do gateway |
| PDP (*decision*) | Avalia as políticas e devolve a decisão | OPA, Cedar, OpenFGA, SpiceDB |
| PAP (*administration*) | Cria e mantém as políticas | Repositório de políticas, console de administração |
| PIP (*information*) | Fornece atributos e relações | Diretório de usuários, banco de tuplas |

**Centralizado, distribuído ou embutido.** A OWASP separa *onde a política é mantida* de *onde ela roda*. O PDP pode ser uma biblioteca dentro do serviço, um *sidecar* ao lado dele ou um serviço remoto, e "central policy ownership does not require a single central runtime". O custo de rodar perto é o dado velho: "a local PDP with stale revocation data can still permit access incorrectly". Em qualquer formato, erro ou timeout do PDP tem de negar.

Desde 11 de janeiro de 2026 existe uma API padrão entre PEP e PDP, o **OpenID AuthZEN 1.0**, com endpoints de avaliação e de busca.

### 4.1 A decisão nem sempre é sim ou não

Esta é a parte que mais derruba sistemas. Muitos PDPs têm resultados além de permitir e negar, e é o PEP que decide o que fazer com eles.

| PDP | Resultados possíveis | O que o PEP deve fazer |
|---|---|---|
| XACML | `Permit`, `Deny`, `NotApplicable`, `Indeterminate` | Ser um *Deny-biased PEP*: tudo que não é `Permit` nega. Com *obligations*, só permitir se conseguir cumpri-las |
| SpiceDB | Tem, não tem ou **condicional** (falta contexto para um *caveat*) | Tratar o condicional como negação, ou consultar de novo com o contexto que falta |
| OPA/Rego | Um valor, *undefined* (regra sem `default` que não casou) ou erro | Declarar `default allow := false` e tratar erro como negação |
| Cedar | `Allow` ou `Deny`, mais diagnósticos com as políticas que deram erro | Ler os diagnósticos: um `forbid` com erro é ignorado (seção 9) |
| AuthZEN, em lote | Uma decisão booleana por avaliação; o lote pode parar na primeira negação ou na primeira permissão | Escolher a semântica do lote certa: `permit_on_first_permit` numa operação que exige todas as permissões erra o sentido |

A norma XACML descreve até um *Permit-biased PEP*, em que tudo que não for `Deny` libera, e avisa que tratar `NotApplicable` como permitir só é seguro em ambiente fechado. "Falhar aberto" tem até categoria própria no OWASP Top 10:2025, a A10 (*Mishandling of Exceptional Conditions*, com o CWE-636).

## 5. Os modelos clássicos

Em 1971, Lampson formalizou a **matriz de acesso**: linhas são sujeitos, colunas são objetos e cada célula guarda os direitos. Todos os modelos deste guia são formas de guardar e calcular essa matriz, que é o que os laboratórios mostram na aba Matriz.

| Modelo | Ideia | Onde mora a permissão |
|---|---|---|
| ACL | Cada objeto guarda a lista de quem pode o quê ("list-oriented") | No objeto |
| Capacidade (*capability*) | O sujeito carrega um ticket infalsificável ("ticket-oriented") | Com o sujeito |
| DAC | O dono decide quem acessa e pode repassar | No objeto, a critério do dono |
| MAC | Política central; o usuário não altera rótulos nem direitos | Na política do sistema |

**MAC multinível tem dois modelos com regras opostas**, e é fácil trocá-los:

| Modelo | Protege | Leitura | Escrita |
|---|---|---|---|
| Bell-LaPadula | Confidencialidade: a informação não desce de nível | Não lê acima do próprio nível (*no read up*) | Não escreve abaixo (*no write down*) |
| Biba estrito | Integridade: dado de baixa integridade não contamina o de alta | Não lê abaixo (*no read down*) | Não escreve acima (*no write up*) |

O **NGAC** (*Next Generation Access Control*), padrão ANSI/INCITS que a NIST compara ao XACML na SP 800-178, é um ABAC expresso por relações em vez de regras: atribuições, associações, proibições e obrigações.

**O *confused deputy*** (Hardy, 1988) é o argumento clássico a favor das capacidades: um compilador com permissão para escrever no próprio diretório sobrescreveu o arquivo de faturamento porque o usuário passou esse nome como arquivo de saída. O compilador agia com duas autoridades, a dele e a de quem chamou, e não tinha como separá-las. É o mesmo problema de um serviço que usa a própria credencial para buscar dados em nome de um usuário.

```lab
{"title":"ACL nos quatro níveis","start":"acl-basico","variants":[{"id":"acl-basico","label":"ACL","level":"Básico","model":{"schemaVersion":1,"title":"ACL: a lista no documento","description":"Cada documento guarda a lista de quem pode o quê. Quem não está na lista não acessa.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"owner","source":["user"],"target":["document"],"label":"dono"},{"id":"reader","source":["user"],"target":["document"],"label":"leitor"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"}],"relations":[{"id":"luffy-owner-doc_a","type":"owner","source":"luffy","target":"doc_a"},{"id":"zoro-reader-doc_a","type":"reader","source":"zoro","target":"doc_a"},{"id":"nami-owner-doc_b","type":"owner","source":"nami","target":"doc_b"}],"rules":{"types":{"document":{"owner":"direct","reader":"direct","can_edit":{"computed":"owner"},"can_view":{"union":[{"computed":"reader"},{"computed":"owner"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]},{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_edit","can_view"],"display":"first","labels":{"can_edit":"Dono","can_view":"Leitor"}}]}},{"id":"acl-inter","label":"ACL","level":"Intermediário","model":{"schemaVersion":1,"title":"ACL com grupos, uma lista por documento","description":"Sem herança: cada documento tem a própria lista, com grupos. Uma mudança na equipe exige mexer em todas as listas.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"group","label":"Grupo","color":"#9876BD","icon":"users"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","group"],"target":["group"],"label":"membro","sourceRelation":["member"]},{"id":"admin","source":["user","group"],"target":["document"],"label":"admin","sourceRelation":["member"]},{"id":"editor","source":["user","group"],"target":["document"],"label":"editor","sourceRelation":["member"]},{"id":"viewer","source":["user","group"],"target":["document"],"label":"leitor","sourceRelation":["member"]}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"robin","type":"user","label":"Robin"},{"id":"sanji","type":"user","label":"Sanji"},{"id":"admins","type":"group","label":"Admins"},{"id":"devs","type":"group","label":"Devs"},{"id":"financas","type":"group","label":"Finanças"},{"id":"auditores","type":"group","label":"Auditores"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"},{"id":"doc_c","type":"document","label":"Documento C"},{"id":"doc_d","type":"document","label":"Documento D"}],"relations":[{"id":"luffy-member-admins","type":"member","source":"luffy","target":"admins"},{"id":"zoro-member-devs","type":"member","source":"zoro","target":"devs"},{"id":"zoro-member-auditores","type":"member","source":"zoro","target":"auditores"},{"id":"nami-member-financas","type":"member","source":"nami","target":"financas"},{"id":"robin-member-auditores","type":"member","source":"robin","target":"auditores"},{"id":"admins.member-admin-doc_a","type":"admin","source":"admins","target":"doc_a","sourceRelation":"member"},{"id":"admins.member-admin-doc_b","type":"admin","source":"admins","target":"doc_b","sourceRelation":"member"},{"id":"admins.member-admin-doc_c","type":"admin","source":"admins","target":"doc_c","sourceRelation":"member"},{"id":"admins.member-admin-doc_d","type":"admin","source":"admins","target":"doc_d","sourceRelation":"member"},{"id":"devs.member-editor-doc_a","type":"editor","source":"devs","target":"doc_a","sourceRelation":"member"},{"id":"auditores.member-viewer-doc_a","type":"viewer","source":"auditores","target":"doc_a","sourceRelation":"member"},{"id":"devs.member-editor-doc_b","type":"editor","source":"devs","target":"doc_b","sourceRelation":"member"},{"id":"auditores.member-viewer-doc_b","type":"viewer","source":"auditores","target":"doc_b","sourceRelation":"member"},{"id":"financas.member-editor-doc_c","type":"editor","source":"financas","target":"doc_c","sourceRelation":"member"},{"id":"financas.member-editor-doc_d","type":"editor","source":"financas","target":"doc_d","sourceRelation":"member"},{"id":"auditores.member-viewer-doc_c","type":"viewer","source":"auditores","target":"doc_c","sourceRelation":"member"},{"id":"sanji-viewer-doc_b","type":"viewer","source":"sanji","target":"doc_b"}],"rules":{"types":{"document":{"admin":"direct","editor":{"union":["direct",{"computed":"admin"}]},"viewer":{"union":["direct",{"computed":"editor"}]},"can_admin":{"computed":"admin"},"can_edit":{"computed":"editor"},"can_view":{"computed":"viewer"}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","group","document"]},{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_admin","can_edit","can_view"],"display":"first","labels":{"can_admin":"Admin","can_edit":"Editor","can_view":"Leitor"}}]}},{"id":"acl-avanc","label":"ACL","level":"Avançado","model":{"schemaVersion":1,"title":"ACL herdada da pasta, com exceção","description":"O documento herda a lista da pasta, e uma entrada \"negar\" faz a exceção para uma pessoa. Quem vence quando as entradas se contradizem é decisão da implementação.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"group","label":"Grupo","color":"#9876BD","icon":"users"},{"id":"folder","label":"Pasta","color":"#C8A259","icon":"folder"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","group"],"target":["group"],"label":"membro","sourceRelation":["member"]},{"id":"admin","source":["user","group"],"target":["folder","document"],"label":"admin","sourceRelation":["member"]},{"id":"editor","source":["user","group"],"target":["folder","document"],"label":"editor","sourceRelation":["member"]},{"id":"viewer","source":["user","group"],"target":["folder","document"],"label":"leitor","sourceRelation":["member"]},{"id":"parent","source":["folder"],"target":["document"],"label":"contém"},{"id":"blocked","source":["user"],"target":["document"],"label":"negar","style":"dashed"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"robin","type":"user","label":"Robin"},{"id":"sanji","type":"user","label":"Sanji"},{"id":"admins","type":"group","label":"Admins"},{"id":"devs","type":"group","label":"Devs"},{"id":"financas","type":"group","label":"Finanças"},{"id":"auditores","type":"group","label":"Auditores"},{"id":"projetos","type":"folder","label":"Projetos"},{"id":"financeiro","type":"folder","label":"Financeiro"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"},{"id":"doc_c","type":"document","label":"Documento C"},{"id":"doc_d","type":"document","label":"Documento D"}],"relations":[{"id":"luffy-member-admins","type":"member","source":"luffy","target":"admins"},{"id":"zoro-member-devs","type":"member","source":"zoro","target":"devs"},{"id":"zoro-member-auditores","type":"member","source":"zoro","target":"auditores"},{"id":"nami-member-financas","type":"member","source":"nami","target":"financas"},{"id":"robin-member-auditores","type":"member","source":"robin","target":"auditores"},{"id":"admins.member-admin-projetos","type":"admin","source":"admins","target":"projetos","sourceRelation":"member"},{"id":"admins.member-admin-financeiro","type":"admin","source":"admins","target":"financeiro","sourceRelation":"member"},{"id":"devs.member-editor-projetos","type":"editor","source":"devs","target":"projetos","sourceRelation":"member"},{"id":"financas.member-editor-financeiro","type":"editor","source":"financas","target":"financeiro","sourceRelation":"member"},{"id":"auditores.member-viewer-projetos","type":"viewer","source":"auditores","target":"projetos","sourceRelation":"member"},{"id":"auditores.member-viewer-doc_c","type":"viewer","source":"auditores","target":"doc_c","sourceRelation":"member"},{"id":"sanji-viewer-doc_b","type":"viewer","source":"sanji","target":"doc_b"},{"id":"projetos-parent-doc_a","type":"parent","source":"projetos","target":"doc_a"},{"id":"projetos-parent-doc_b","type":"parent","source":"projetos","target":"doc_b"},{"id":"financeiro-parent-doc_c","type":"parent","source":"financeiro","target":"doc_c"},{"id":"financeiro-parent-doc_d","type":"parent","source":"financeiro","target":"doc_d"},{"id":"nami-blocked-doc_d","type":"blocked","source":"nami","target":"doc_d"}],"rules":{"types":{"folder":{"admin":"direct","editor":{"union":["direct",{"computed":"admin"}]},"viewer":{"union":["direct",{"computed":"editor"}]}},"document":{"admin":{"union":["direct",{"from":"parent","relation":"admin"}]},"editor":{"union":["direct",{"computed":"admin"},{"from":"parent","relation":"editor"}]},"viewer":{"union":["direct",{"computed":"editor"},{"from":"parent","relation":"viewer"}]},"can_admin":{"exclusion":[{"computed":"admin"},{"computed":"blocked"}]},"can_edit":{"exclusion":[{"computed":"editor"},{"computed":"blocked"}]},"can_view":{"exclusion":[{"computed":"viewer"},{"computed":"blocked"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","group","folder","document"]},{"id":"access","kind":"matrix","rows":"user","columns":"document","metric":["can_admin","can_edit","can_view"],"label":"Matriz de acesso","display":"first","labels":{"can_admin":"Admin","can_edit":"Editor","can_view":"Leitor"}}]}},{"id":"acl-cab","label":"ACL","level":"Cabeludo","model":{"schemaVersion":1,"title":"ACL: o que fica para trás","description":"O Documento E saiu do Financeiro para Projetos com uma entrada copiada. E o Usopp novo (Marketing) ganhou a entrada que era do Usopp antigo, que saiu da empresa.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"group","label":"Grupo","color":"#9876BD","icon":"users"},{"id":"folder","label":"Pasta","color":"#C8A259","icon":"folder"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","group"],"target":["group"],"label":"membro","sourceRelation":["member"]},{"id":"admin","source":["user","group"],"target":["folder","document"],"label":"admin","sourceRelation":["member"]},{"id":"editor","source":["user","group"],"target":["folder","document"],"label":"editor","sourceRelation":["member"]},{"id":"viewer","source":["user","group"],"target":["folder","document"],"label":"leitor","sourceRelation":["member"]},{"id":"parent","source":["folder"],"target":["document"],"label":"contém"},{"id":"blocked","source":["user"],"target":["document"],"label":"negar","style":"dashed"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"robin","type":"user","label":"Robin"},{"id":"sanji","type":"user","label":"Sanji"},{"id":"admins","type":"group","label":"Admins"},{"id":"devs","type":"group","label":"Devs"},{"id":"financas","type":"group","label":"Finanças"},{"id":"auditores","type":"group","label":"Auditores"},{"id":"projetos","type":"folder","label":"Projetos"},{"id":"financeiro","type":"folder","label":"Financeiro"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"},{"id":"doc_c","type":"document","label":"Documento C"},{"id":"doc_d","type":"document","label":"Documento D"},{"id":"usopp","type":"user","label":"Usopp","props":{"setor":"Marketing","admissao":"hoje"}},{"id":"doc_e","type":"document","label":"Documento E"}],"relations":[{"id":"luffy-member-admins","type":"member","source":"luffy","target":"admins"},{"id":"zoro-member-devs","type":"member","source":"zoro","target":"devs"},{"id":"zoro-member-auditores","type":"member","source":"zoro","target":"auditores"},{"id":"nami-member-financas","type":"member","source":"nami","target":"financas"},{"id":"robin-member-auditores","type":"member","source":"robin","target":"auditores"},{"id":"admins.member-admin-projetos","type":"admin","source":"admins","target":"projetos","sourceRelation":"member"},{"id":"admins.member-admin-financeiro","type":"admin","source":"admins","target":"financeiro","sourceRelation":"member"},{"id":"devs.member-editor-projetos","type":"editor","source":"devs","target":"projetos","sourceRelation":"member"},{"id":"financas.member-editor-financeiro","type":"editor","source":"financas","target":"financeiro","sourceRelation":"member"},{"id":"auditores.member-viewer-projetos","type":"viewer","source":"auditores","target":"projetos","sourceRelation":"member"},{"id":"auditores.member-viewer-doc_c","type":"viewer","source":"auditores","target":"doc_c","sourceRelation":"member"},{"id":"sanji-viewer-doc_b","type":"viewer","source":"sanji","target":"doc_b"},{"id":"projetos-parent-doc_a","type":"parent","source":"projetos","target":"doc_a"},{"id":"projetos-parent-doc_b","type":"parent","source":"projetos","target":"doc_b"},{"id":"financeiro-parent-doc_c","type":"parent","source":"financeiro","target":"doc_c"},{"id":"financeiro-parent-doc_d","type":"parent","source":"financeiro","target":"doc_d"},{"id":"nami-blocked-doc_d","type":"blocked","source":"nami","target":"doc_d"},{"id":"projetos-parent-doc_e","type":"parent","source":"projetos","target":"doc_e"},{"id":"financas.member-editor-doc_e","type":"editor","source":"financas","target":"doc_e","sourceRelation":"member"},{"id":"usopp-editor-financeiro","type":"editor","source":"usopp","target":"financeiro"}],"rules":{"types":{"folder":{"admin":"direct","editor":{"union":["direct",{"computed":"admin"}]},"viewer":{"union":["direct",{"computed":"editor"}]}},"document":{"admin":{"union":["direct",{"from":"parent","relation":"admin"}]},"editor":{"union":["direct",{"computed":"admin"},{"from":"parent","relation":"editor"}]},"viewer":{"union":["direct",{"computed":"editor"},{"from":"parent","relation":"viewer"}]},"can_admin":{"exclusion":[{"computed":"admin"},{"computed":"blocked"}]},"can_edit":{"exclusion":[{"computed":"editor"},{"computed":"blocked"}]},"can_view":{"exclusion":[{"computed":"viewer"},{"computed":"blocked"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","group","folder","document"]},{"id":"access","kind":"matrix","rows":"user","columns":"document","metric":["can_admin","can_edit","can_view"],"label":"Matriz de acesso","display":"first","labels":{"can_admin":"Admin","can_edit":"Editor","can_view":"Leitor"}}]}}]}
```

**Experimente:**
- **Básico:** dê ao Zoro a relação "dono" do Documento B.
- **Intermediário:** tire o Zoro de Devs. Ele continua lendo A e B como auditor, mas não edita mais. Em ACL sem herança, as entradas de Devs estão copiadas em cada documento: mudar o grupo é fácil, mudar a regra é mexer em todas as listas.
- **Avançado:** apague a entrada "negar" da Nami no Documento D.
- **Cabeludo:** o Documento E foi movido para Projetos, mas levou a entrada copiada de Finanças, e a Nami continua editando. E o Usopp, contratado hoje no Marketing, edita o Financeiro inteiro por uma entrada que era do Usopp que saiu. Listas que se copiam envelhecem, e identificadores que se reaproveitam herdam o passado.

## 6. RBAC: papéis

No RBAC, a permissão fica no **papel**, e a pessoa recebe papéis. Ferraiolo e Kuhn (1992) definiram o modelo pela função na organização, com uma diferença fundamental em relação ao DAC: "the users cannot pass access permissions on to other users at their discretion".

O padrão é o ANSI/INCITS 359-2004, revisado como **INCITS 359-2012**. A forma da proposta NIST de 2001:

$$UA \subseteq USERS \times ROLES \qquad PRMS = 2^{OPS \times OBS} \qquad PA \subseteq PRMS \times ROLES$$

```mermaid
erDiagram
  USUARIO }o--o{ PAPEL : "UA"
  PAPEL }o--o{ PERMISSAO : "PA"
  PERMISSAO }o--|| OPERACAO : "op"
  PERMISSAO }o--|| OBJETO : "obj"
  PAPEL }o--o{ PAPEL : "hierarquia"
  USUARIO ||--o{ SESSAO : "abre"
  SESSAO }o--o{ PAPEL : "ativa"
```

*Usuário recebe papéis (UA), papéis recebem permissões (PA), e a sessão ativa só parte dos papéis.*

| Componente | O que acrescenta |
|---|---|
| Core RBAC | Usuários, papéis, permissões e sessões |
| Hierárquico | Papéis sêniores herdam as permissões dos júniores. Hierarquia geral (herança múltipla) ou limitada (árvore) |
| SoD estática (SSD) | Nenhum usuário é **atribuído** a *n* ou mais papéis de um conjunto. Com hierarquia, papéis herdados contam |
| SoD dinâmica (DSD) | Nenhuma **sessão** ativa *n* ou mais papéis de um conjunto ao mesmo tempo |

**Explosão de papéis.** Quando a decisão depende do objeto ou de vários fatores, o RBAC precisa de "numerous roles that are ad hoc and limited in membership", e o nome disso é *role explosion* (NIST SP 800-162). O RBAC também não impede um administrador de configurá-lo violando menor privilégio e SoD: o modelo dá as ferramentas, não a garantia.

> **Atenção:** "RBAC" num produto não é o RBAC do padrão. O padrão NIST não tem negação. O RBAC do Kubernetes também não ("purely additive"). Já o AWS IAM, que muita gente chama de RBAC, tem negação explícita que vence qualquer permissão. Leia a semântica do produto antes de supor.

```lab
{"title":"RBAC nos quatro níveis","start":"rbac-basico","variants":[{"id":"rbac-basico","label":"RBAC","level":"Básico","model":{"schemaVersion":1,"title":"RBAC: dois papéis","description":"A permissão fica no papel, não na pessoa. Quem recebe o papel recebe o que ele permite.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"role","label":"Papel","color":"#B5739D","icon":"users"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","role"],"target":["role"],"label":"tem o papel","sourceRelation":["member"]},{"id":"pode_administrar","source":["role"],"target":["document"],"label":"administra","sourceRelation":["member"]},{"id":"pode_editar","source":["role"],"target":["document"],"label":"edita","sourceRelation":["member"]},{"id":"pode_ler","source":["role"],"target":["document"],"label":"lê","sourceRelation":["member"]}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"editor","type":"role","label":"Editor"},{"id":"leitor","type":"role","label":"Leitor"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"}],"relations":[{"id":"luffy-member-editor","type":"member","source":"luffy","target":"editor"},{"id":"zoro-member-leitor","type":"member","source":"zoro","target":"leitor"},{"id":"editor.member-pode_editar-doc_a","type":"pode_editar","source":"editor","target":"doc_a","sourceRelation":"member"},{"id":"editor.member-pode_editar-doc_b","type":"pode_editar","source":"editor","target":"doc_b","sourceRelation":"member"},{"id":"leitor.member-pode_ler-doc_a","type":"pode_ler","source":"leitor","target":"doc_a","sourceRelation":"member"},{"id":"leitor.member-pode_ler-doc_b","type":"pode_ler","source":"leitor","target":"doc_b","sourceRelation":"member"}],"rules":{"types":{"role":{"member":"direct"},"document":{"pode_administrar":"direct","pode_editar":"direct","pode_ler":"direct","can_admin":{"computed":"pode_administrar"},"can_edit":{"union":[{"computed":"pode_editar"},{"computed":"can_admin"}]},"can_view":{"union":[{"computed":"pode_ler"},{"computed":"can_edit"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","role","document"]},{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_edit","can_view"],"display":"first","labels":{"can_edit":"Editor","can_view":"Leitor"}}]}},{"id":"rbac-inter","label":"RBAC","level":"Intermediário","model":{"schemaVersion":1,"title":"RBAC com hierarquia","description":"Admin herda tudo de Editor, que herda tudo de Leitor. No grafo, o papel sênior é \"membro\" do júnior.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"role","label":"Papel","color":"#B5739D","icon":"users"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","role"],"target":["role"],"label":"tem o papel","sourceRelation":["member"]},{"id":"pode_administrar","source":["role"],"target":["document"],"label":"administra","sourceRelation":["member"]},{"id":"pode_editar","source":["role"],"target":["document"],"label":"edita","sourceRelation":["member"]},{"id":"pode_ler","source":["role"],"target":["document"],"label":"lê","sourceRelation":["member"]}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"robin","type":"user","label":"Robin"},{"id":"nami","type":"user","label":"Nami"},{"id":"admin","type":"role","label":"Admin"},{"id":"editor","type":"role","label":"Editor"},{"id":"leitor","type":"role","label":"Leitor"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"},{"id":"doc_c","type":"document","label":"Documento C"},{"id":"doc_d","type":"document","label":"Documento D"}],"relations":[{"id":"luffy-member-admin","type":"member","source":"luffy","target":"admin"},{"id":"zoro-member-editor","type":"member","source":"zoro","target":"editor"},{"id":"robin-member-leitor","type":"member","source":"robin","target":"leitor"},{"id":"admin.member-member-editor","type":"member","source":"admin","target":"editor","sourceRelation":"member"},{"id":"editor.member-member-leitor","type":"member","source":"editor","target":"leitor","sourceRelation":"member"},{"id":"admin.member-pode_administrar-doc_a","type":"pode_administrar","source":"admin","target":"doc_a","sourceRelation":"member"},{"id":"admin.member-pode_administrar-doc_b","type":"pode_administrar","source":"admin","target":"doc_b","sourceRelation":"member"},{"id":"admin.member-pode_administrar-doc_c","type":"pode_administrar","source":"admin","target":"doc_c","sourceRelation":"member"},{"id":"admin.member-pode_administrar-doc_d","type":"pode_administrar","source":"admin","target":"doc_d","sourceRelation":"member"},{"id":"editor.member-pode_editar-doc_a","type":"pode_editar","source":"editor","target":"doc_a","sourceRelation":"member"},{"id":"editor.member-pode_editar-doc_b","type":"pode_editar","source":"editor","target":"doc_b","sourceRelation":"member"},{"id":"editor.member-pode_editar-doc_c","type":"pode_editar","source":"editor","target":"doc_c","sourceRelation":"member"},{"id":"editor.member-pode_editar-doc_d","type":"pode_editar","source":"editor","target":"doc_d","sourceRelation":"member"},{"id":"leitor.member-pode_ler-doc_a","type":"pode_ler","source":"leitor","target":"doc_a","sourceRelation":"member"},{"id":"leitor.member-pode_ler-doc_b","type":"pode_ler","source":"leitor","target":"doc_b","sourceRelation":"member"},{"id":"leitor.member-pode_ler-doc_c","type":"pode_ler","source":"leitor","target":"doc_c","sourceRelation":"member"},{"id":"leitor.member-pode_ler-doc_d","type":"pode_ler","source":"leitor","target":"doc_d","sourceRelation":"member"}],"rules":{"types":{"role":{"member":"direct"},"document":{"pode_administrar":"direct","pode_editar":"direct","pode_ler":"direct","can_admin":{"computed":"pode_administrar"},"can_edit":{"computed":"pode_editar"},"can_view":{"computed":"pode_ler"}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","role","document"]},{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_admin","can_edit","can_view"],"display":"first","labels":{"can_admin":"Admin","can_edit":"Editor","can_view":"Leitor"}}]}},{"id":"rbac-avanc","label":"RBAC","level":"Avançado","model":{"schemaVersion":1,"title":"RBAC com separação de funções","description":"Quem aprova um pagamento não pode pagá-lo. O Zoro recebeu os dois papéis: a regra deixa ele aprovar e impede que pague.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"role","label":"Papel","color":"#B5739D","icon":"users"},{"id":"payment","label":"Pagamento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user"],"target":["role"],"label":"tem o papel"},{"id":"pode_aprovar","source":["role"],"target":["payment"],"label":"aprova","sourceRelation":["member"]},{"id":"pode_pagar","source":["role"],"target":["payment"],"label":"paga","sourceRelation":["member"]}],"entities":[{"id":"nami","type":"user","label":"Nami"},{"id":"robin","type":"user","label":"Robin"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"aprovador","type":"role","label":"Aprovador"},{"id":"pagador","type":"role","label":"Pagador"},{"id":"pagamento_42","type":"payment","label":"Pagamento #42"},{"id":"pagamento_43","type":"payment","label":"Pagamento #43"}],"relations":[{"id":"nami-member-aprovador","type":"member","source":"nami","target":"aprovador"},{"id":"robin-member-pagador","type":"member","source":"robin","target":"pagador"},{"id":"zoro-member-aprovador","type":"member","source":"zoro","target":"aprovador"},{"id":"zoro-member-pagador","type":"member","source":"zoro","target":"pagador"},{"id":"aprovador.member-pode_aprovar-pagamento_42","type":"pode_aprovar","source":"aprovador","target":"pagamento_42","sourceRelation":"member"},{"id":"pagador.member-pode_pagar-pagamento_42","type":"pode_pagar","source":"pagador","target":"pagamento_42","sourceRelation":"member"},{"id":"aprovador.member-pode_aprovar-pagamento_43","type":"pode_aprovar","source":"aprovador","target":"pagamento_43","sourceRelation":"member"},{"id":"pagador.member-pode_pagar-pagamento_43","type":"pode_pagar","source":"pagador","target":"pagamento_43","sourceRelation":"member"}],"rules":{"types":{"payment":{"pode_aprovar":"direct","pode_pagar":"direct","aprovar":{"computed":"pode_aprovar"},"pagar":{"exclusion":[{"computed":"pode_pagar"},{"computed":"pode_aprovar"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","role","payment"]},{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"payment","metric":["aprovar","pagar"],"display":"first","labels":{"aprovar":"Aprova","pagar":"Paga"}}]}},{"id":"rbac-cab","label":"RBAC","level":"Cabeludo","model":{"schemaVersion":1,"title":"RBAC: a explosão de papéis","description":"O mesmo cenário dos outros laboratórios, em RBAC puro: sem pastas e sem negação. Para tirar o Documento D da Nami, foi preciso inventar o papel \"Editor-Financeiro-sem-D\".","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"role","label":"Papel","color":"#B5739D","icon":"users"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","role"],"target":["role"],"label":"tem o papel","sourceRelation":["member"]},{"id":"pode_administrar","source":["role"],"target":["document"],"label":"administra","sourceRelation":["member"]},{"id":"pode_editar","source":["role"],"target":["document"],"label":"edita","sourceRelation":["member"]},{"id":"pode_ler","source":["role"],"target":["document"],"label":"lê","sourceRelation":["member"]}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"robin","type":"user","label":"Robin"},{"id":"sanji","type":"user","label":"Sanji"},{"id":"admin_projetos","type":"role","label":"Admin-Projetos"},{"id":"admin_financeiro","type":"role","label":"Admin-Financeiro"},{"id":"editor_projetos","type":"role","label":"Editor-Projetos"},{"id":"editor_financeiro","type":"role","label":"Editor-Financeiro"},{"id":"editor_financeiro_sem_d","type":"role","label":"Editor-Financeiro-sem-D"},{"id":"leitor_projetos","type":"role","label":"Leitor-Projetos"},{"id":"leitor_c","type":"role","label":"Leitor-Documento-C"},{"id":"leitor_b","type":"role","label":"Leitor-Documento-B"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"},{"id":"doc_c","type":"document","label":"Documento C"},{"id":"doc_d","type":"document","label":"Documento D"}],"relations":[{"id":"luffy-member-admin_projetos","type":"member","source":"luffy","target":"admin_projetos"},{"id":"admin_projetos.member-pode_administrar-doc_a","type":"pode_administrar","source":"admin_projetos","target":"doc_a","sourceRelation":"member"},{"id":"admin_projetos.member-pode_administrar-doc_b","type":"pode_administrar","source":"admin_projetos","target":"doc_b","sourceRelation":"member"},{"id":"luffy-member-admin_financeiro","type":"member","source":"luffy","target":"admin_financeiro"},{"id":"admin_financeiro.member-pode_administrar-doc_c","type":"pode_administrar","source":"admin_financeiro","target":"doc_c","sourceRelation":"member"},{"id":"admin_financeiro.member-pode_administrar-doc_d","type":"pode_administrar","source":"admin_financeiro","target":"doc_d","sourceRelation":"member"},{"id":"zoro-member-editor_projetos","type":"member","source":"zoro","target":"editor_projetos"},{"id":"editor_projetos.member-pode_editar-doc_a","type":"pode_editar","source":"editor_projetos","target":"doc_a","sourceRelation":"member"},{"id":"editor_projetos.member-pode_editar-doc_b","type":"pode_editar","source":"editor_projetos","target":"doc_b","sourceRelation":"member"},{"id":"editor_financeiro.member-pode_editar-doc_c","type":"pode_editar","source":"editor_financeiro","target":"doc_c","sourceRelation":"member"},{"id":"editor_financeiro.member-pode_editar-doc_d","type":"pode_editar","source":"editor_financeiro","target":"doc_d","sourceRelation":"member"},{"id":"nami-member-editor_financeiro_sem_d","type":"member","source":"nami","target":"editor_financeiro_sem_d"},{"id":"editor_financeiro_sem_d.member-pode_editar-doc_c","type":"pode_editar","source":"editor_financeiro_sem_d","target":"doc_c","sourceRelation":"member"},{"id":"zoro-member-leitor_projetos","type":"member","source":"zoro","target":"leitor_projetos"},{"id":"robin-member-leitor_projetos","type":"member","source":"robin","target":"leitor_projetos"},{"id":"leitor_projetos.member-pode_ler-doc_a","type":"pode_ler","source":"leitor_projetos","target":"doc_a","sourceRelation":"member"},{"id":"leitor_projetos.member-pode_ler-doc_b","type":"pode_ler","source":"leitor_projetos","target":"doc_b","sourceRelation":"member"},{"id":"zoro-member-leitor_c","type":"member","source":"zoro","target":"leitor_c"},{"id":"robin-member-leitor_c","type":"member","source":"robin","target":"leitor_c"},{"id":"leitor_c.member-pode_ler-doc_c","type":"pode_ler","source":"leitor_c","target":"doc_c","sourceRelation":"member"},{"id":"sanji-member-leitor_b","type":"member","source":"sanji","target":"leitor_b"},{"id":"leitor_b.member-pode_ler-doc_b","type":"pode_ler","source":"leitor_b","target":"doc_b","sourceRelation":"member"}],"rules":{"types":{"role":{"member":"direct"},"document":{"pode_administrar":"direct","pode_editar":"direct","pode_ler":"direct","can_admin":{"computed":"pode_administrar"},"can_edit":{"union":[{"computed":"pode_editar"},{"computed":"can_admin"}]},"can_view":{"union":[{"computed":"pode_ler"},{"computed":"can_edit"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","role","document"]},{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_admin","can_edit","can_view"],"display":"first","labels":{"can_admin":"Admin","can_edit":"Editor","can_view":"Leitor"}}]}}]}
```

**Experimente:**
- **Básico:** dê o papel Leitor para a Nami.
- **Intermediário:** apague a ligação "Admin membro de Editor". O Luffy continua administrando, mas perde editar e ler, porque a permissão de editar vinha pela hierarquia.
- **Avançado:** o Zoro tem Aprovador e Pagador. A regra impede que ele pague, mas o certo seria não deixar a atribuição existir (SoD estática). Apague um dos papéis dele.
- **Cabeludo:** é o cenário dos outros laboratórios em RBAC puro: 8 papéis para 5 pessoas e 4 documentos. Para tirar o Documento D da Nami, foi preciso um papel com o nome dela no meio ("Editor-Financeiro-sem-D"). Imagine 500 pessoas.

## 7. ABAC: atributos

No ABAC, a decisão sai de **atributos** do sujeito, do objeto e do ambiente, combinados por políticas (NIST SP 800-162). Para a NIST, ACL e RBAC são casos particulares: "ACLs work on the attribute of 'identity'. RBAC works on the attribute of 'role'."

A granularidade cresce com os atributos. O exemplo da própria NIST: "coarse: employees can read file X, fine: employees working on project A can read file X, and finer: … during office hours".

| Atributos de | Exemplos |
|---|---|
| Sujeito | departamento, cargo, nível de habilitação, vínculo |
| Objeto | departamento dono, nível de sigilo, classificação |
| Ação | ler, editar, exportar |
| Ambiente | hora, rede, dispositivo gerenciado, nível de ameaça |

O risco que a NIST aponta é o **frescor**: atributos atualizados com pouca frequência são menos seguros, porque os privilégios podem ter mudado desde a última atualização. O custo é a governança: quem emite cada atributo, quem garante que está certo.

```lab
{"title":"ABAC nos quatro níveis","start":"abac-basico","variants":[{"id":"abac-basico","label":"ABAC","level":"Básico","model":{"schemaVersion":1,"title":"ABAC: horário comercial","description":"Uma regra só, sobre o ambiente: qualquer pessoa lê entre 8h e 18h. Mude a hora no contexto e veja a matriz.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"owner","source":["user"],"target":["document"],"label":"dono"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"}],"relations":[],"rules":{"context":{"hora":10},"types":{"document":{"owner":"direct","can_view":{"when":{"all":[{"ge":[{"context":"hora"},8]},{"lt":[{"context":"hora"},18]}]}}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_view"],"display":"first","labels":{"can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}},{"id":"abac-inter","label":"ABAC","level":"Intermediário","model":{"schemaVersion":1,"title":"ABAC: departamento e sigilo","description":"Lê quem é do mesmo departamento do documento e tem nível maior ou igual ao sigilo dele. Edite os atributos de uma pessoa e a matriz muda.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"owner","source":["user"],"target":["document"],"label":"dono"}],"entities":[{"id":"luffy","type":"user","label":"Luffy","props":{"departamento":"diretoria","nivel":3}},{"id":"zoro","type":"user","label":"Zoro","props":{"departamento":"projetos","nivel":2}},{"id":"nami","type":"user","label":"Nami","props":{"departamento":"financeiro","nivel":2}},{"id":"robin","type":"user","label":"Robin","props":{"departamento":"auditoria","nivel":3}},{"id":"sanji","type":"user","label":"Sanji","props":{"departamento":"projetos","nivel":1}},{"id":"doc_a","type":"document","label":"Documento A","props":{"departamento":"projetos","sigilo":1}},{"id":"doc_b","type":"document","label":"Documento B","props":{"departamento":"projetos","sigilo":2}},{"id":"doc_c","type":"document","label":"Documento C","props":{"departamento":"financeiro","sigilo":2}},{"id":"doc_d","type":"document","label":"Documento D","props":{"departamento":"financeiro","sigilo":3}}],"relations":[],"rules":{"context":{"hora":10},"types":{"document":{"owner":"direct","can_view":{"when":{"all":[{"eq":[{"subject":"departamento"},{"object":"departamento"}]},{"ge":[{"subject":"nivel"},{"object":"sigilo"}]}]}}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_view"],"display":"first","labels":{"can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}},{"id":"abac-avanc","label":"ABAC","level":"Avançado","model":{"schemaVersion":1,"title":"ABAC: pessoa, documento e ambiente","description":"A regra junta atributos da pessoa e do documento com o contexto (hora e rede). O dono do documento lê sempre, por uma relação. Às 22h, fora da rede, só sobra o dono.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"owner","source":["user"],"target":["document"],"label":"dono"}],"entities":[{"id":"luffy","type":"user","label":"Luffy","props":{"departamento":"diretoria","nivel":3}},{"id":"zoro","type":"user","label":"Zoro","props":{"departamento":"projetos","nivel":2}},{"id":"nami","type":"user","label":"Nami","props":{"departamento":"financeiro","nivel":2}},{"id":"robin","type":"user","label":"Robin","props":{"departamento":"auditoria","nivel":3}},{"id":"sanji","type":"user","label":"Sanji","props":{"departamento":"projetos","nivel":1}},{"id":"doc_a","type":"document","label":"Documento A","props":{"departamento":"projetos","sigilo":1}},{"id":"doc_b","type":"document","label":"Documento B","props":{"departamento":"projetos","sigilo":2}},{"id":"doc_c","type":"document","label":"Documento C","props":{"departamento":"financeiro","sigilo":2}},{"id":"doc_d","type":"document","label":"Documento D","props":{"departamento":"financeiro","sigilo":3}}],"relations":[{"id":"sanji-owner-doc_b","type":"owner","source":"sanji","target":"doc_b"}],"rules":{"context":{"hora":10,"rede":"corporativa"},"types":{"document":{"owner":"direct","can_view":{"union":[{"when":{"all":[{"eq":[{"subject":"departamento"},{"object":"departamento"}]},{"ge":[{"subject":"nivel"},{"object":"sigilo"}]},{"all":[{"ge":[{"context":"hora"},8]},{"lt":[{"context":"hora"},18]}]},{"eq":[{"context":"rede"},"corporativa"]}]}},{"computed":"owner"}]}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_view"],"display":"first","labels":{"can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}},{"id":"abac-cab","label":"ABAC","level":"Cabeludo","model":{"schemaVersion":1,"title":"ABAC: atributo ausente, fronteira e atributo velho","description":"O Caio chegou sem o atributo \"nivel\": o resultado é \"?\", nem sim nem não. A hora está em 18: a regra diz \"antes das 18h\", então às 18h00 já nega. E a Nami foi transferida para Projetos ontem, mas o atributo dela ainda diz Financeiro.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"owner","source":["user"],"target":["document"],"label":"dono"}],"entities":[{"id":"luffy","type":"user","label":"Luffy","props":{"departamento":"diretoria","nivel":3}},{"id":"zoro","type":"user","label":"Zoro","props":{"departamento":"projetos","nivel":2}},{"id":"nami","type":"user","label":"Nami","props":{"departamento":"financeiro","nivel":2,"transferida_para":"projetos"}},{"id":"robin","type":"user","label":"Robin","props":{"departamento":"auditoria","nivel":3}},{"id":"sanji","type":"user","label":"Sanji","props":{"departamento":"projetos","nivel":1}},{"id":"doc_a","type":"document","label":"Documento A","props":{"departamento":"projetos","sigilo":1}},{"id":"doc_b","type":"document","label":"Documento B","props":{"departamento":"projetos","sigilo":2}},{"id":"doc_c","type":"document","label":"Documento C","props":{"departamento":"financeiro","sigilo":2}},{"id":"doc_d","type":"document","label":"Documento D","props":{"departamento":"financeiro","sigilo":3}},{"id":"caio","type":"user","label":"Caio","props":{"departamento":"projetos"}}],"relations":[{"id":"sanji-owner-doc_b","type":"owner","source":"sanji","target":"doc_b"}],"rules":{"context":{"hora":18,"rede":"corporativa"},"types":{"document":{"owner":"direct","can_view":{"union":[{"when":{"all":[{"eq":[{"subject":"departamento"},{"object":"departamento"}]},{"ge":[{"subject":"nivel"},{"object":"sigilo"}]},{"all":[{"ge":[{"context":"hora"},8]},{"lt":[{"context":"hora"},18]}]},{"eq":[{"context":"rede"},"corporativa"]}]}},{"computed":"owner"}]}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_view"],"display":"first","labels":{"can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}}]}
```

**Experimente:**
- **Básico:** mude a hora do contexto para 19.
- **Intermediário:** o Sanji é de Projetos com nível 1 e não lê o Documento B, que tem sigilo 2. Suba o nível dele para 2.
- **Avançado:** mude a rede para "casa". Só o Sanji continua lendo o Documento B, porque é dono dele, e a relação não depende do ambiente.
- **Cabeludo:** às 18h, só o Sanji lê, porque é dono do Documento B: a regra diz "antes das 18h", e a fronteira exata é onde o teste de valor-limite pega o erro de um `<` que devia ser `<=`. Mude a hora para 17 e veja o Caio, que chegou sem o atributo "nivel": o motor responde "?", nem sim nem não. A Nami já foi transferida para Projetos, mas o atributo dela ainda diz Financeiro, e é ele que decide.

**Para acompanhar em inglês (cerca de 36 min).** OpenFGA e Node.js, do modelo à chamada da aplicação

[Master Role-Based Access Control Authorization with OpenFGA & Node.js — Piyush Garg](https://www.youtube.com/watch?v=L4jTM58pg_U)

A aula passa pela autorização em **01:05**, abre o Playground em **11:15**, monta o modelo em **11:32** e integra com Node.js a partir de **16:25**. Quando aparecer uma checagem, pause e escreva a pergunta em português: **quem quer fazer o quê em qual recurso?** Depois volte ao laboratório do guia. Preveja por qual caminho Zoro pode ler o Documento A e confira se a matriz mostra a mesma decisão. [Abrir a aula completa no YouTube](https://www.youtube.com/watch?v=L4jTM58pg_U)

## 8. ReBAC e FGA: relações

No ReBAC, o acesso decorre de **relações** entre sujeitos e objetos: dono, membro, pasta-pai, compartilhado com. O nome FGA (*fine-grained authorization*) ficou associado a esse estilo depois do **Zanzibar**, o sistema de autorização do Google, publicado em 2019.

O Zanzibar guarda tudo como tuplas:

```text
tupla  ::= objeto '#' relação '@' usuário
objeto ::= namespace ':' id
usuário ::= id_do_usuário | objeto '#' relação     ← um "userset": todos os membros de algo
```

E calcula permissões com três peças, combináveis por união, interseção e exclusão:

| Peça | Faz | Na DSL do OpenFGA |
|---|---|---|
| `_this` | As tuplas gravadas diretamente | `[user, group#member]` |
| `computed_userset` | Outra relação do mesmo objeto | `or editor` |
| `tuple_to_userset` | Segue uma relação até outro objeto e herda de lá | `viewer from parent` |

O artigo relata mais de 2 trilhões de tuplas, mais de 10 milhões de consultas por segundo e p95 abaixo de 10 ms, números do próprio Google.

O cenário dos laboratórios, no OpenFGA, é exatamente este modelo. Ele foi executado com `fga model test` e passou nos 60 casos (5 pessoas × 4 documentos × 3 permissões):

```text
model
  schema 1.1

type user

type group
  relations
    define member: [user, group#member]

type folder
  relations
    define admin: [user, group#member]
    define editor: [user, group#member] or admin
    define viewer: [user, group#member] or editor

type document
  relations
    define parent: [folder]
    define blocked: [user]
    define admin: [user, group#member] or admin from parent
    define editor: [user, group#member] or admin or editor from parent
    define viewer: [user, group#member] or editor or viewer from parent
    define can_admin: admin but not blocked
    define can_edit: editor but not blocked
    define can_view: viewer but not blocked
```

No SpiceDB, a mesma ideia usa `+` (união), `&` (interseção), `-` (exclusão) e `->` (seguir a relação). As permissões do documento, validadas com `zed validate` nos mesmos 60 casos:

```text
permission is_viewer = viewer + is_editor + parent->is_viewer
permission can_view  = is_viewer - blocked
```

> **Atenção:** no SpiceDB, `+` tem precedência sobre `&` e `-`: `a + b & c` vale `(a + b) & c`. Use parênteses ou permissões intermediárias.

### 8.1 A exclusão é local

Esta é a armadilha mais sutil do ReBAC. `but not` (OpenFGA) e `-` (SpiceDB) excluem **só na relação em que são escritos**. Não são um veto global como o `forbid` do Cedar.

No cenário, a Nami está bloqueada no Documento D. Rodando nas duas ferramentas:

| Consulta | OpenFGA | SpiceDB |
|---|---|---|
| Nami é `editor` do D? | sim | sim (`is_editor`) |
| Nami é `viewer` do D? | sim | sim (`is_viewer`) |
| Nami `can_edit` o D? | **não** | **não** |
| Nami `can_view` o D? | **não** | **não** |

Um PEP que pergunte `viewer` em vez de `can_view`, ou uma permissão nova escrita sem `but not blocked`, devolve o acesso bloqueado. A regra prática: o PEP só consulta relações de decisão (`can_*`), e toda relação de decisão nova repete a exclusão.

**Para assistir em inglês (cerca de 21 min).** Zanzibar: o sistema de autorização do Google — USENIX

[Zanzibar: o sistema de autorização do Google — USENIX](https://www.youtube.com/watch?v=mstZT431AeQ)

Preste atenção na ordem de duas ações: primeiro alguém perde acesso, depois o documento recebe conteúdo novo. Se a consulta usar uma permissão antiga, poderá liberar o conteúdo em uma situação que a política já deveria negar. Use essa ordem para acompanhar a discussão de consistência na seção abaixo. [Palestra e slides na USENIX](https://www.usenix.org/conference/atc19/presentation/pang)

### 8.2 Consistência: o *new enemy problem*

Duas mudanças em sequência: tirar o Bob da pasta e depois colocar um documento novo nela. Se o sistema aplicar a lista antiga ao conteúdo novo, o Bob vê o que não devia. O Zanzibar chama isso de *new enemy problem* e resolve com consistência externa e um **zookie**: o cliente guarda, junto da versão do conteúdo, um token opaco que codifica um instante global, e o reenvia nas checagens.

| Sistema | Equivalente ao zookie | Padrão |
|---|---|---|
| Zanzibar | zookie | Leitura de *snapshot* com atraso limitado |
| SpiceDB | ZedToken | `minimize_latency` nas consultas; escritas totalmente consistentes |
| OpenFGA | Em consideração, ainda não existe | `MINIMIZE_LATENCY` (usa cache); `HIGHER_CONSISTENCY` ignora o cache |

```lab
{"title":"ReBAC / FGA nos quatro níveis","start":"rebac-inter","variants":[{"id":"rebac-basico","label":"ReBAC / FGA","level":"Básico","model":{"schemaVersion":1,"title":"ReBAC: dono e grupo","description":"O acesso vem de relações: o Luffy é dono do Documento A; o Zoro lê porque é membro de Devs, e Devs é leitor do documento.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"group","label":"Grupo","color":"#9876BD","icon":"users"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user"],"target":["group"],"label":"membro"},{"id":"owner","source":["user"],"target":["document"],"label":"dono"},{"id":"viewer","source":["user","group"],"target":["document"],"label":"leitor","sourceRelation":["member"]}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"devs","type":"group","label":"Devs"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"}],"relations":[{"id":"luffy-owner-doc_a","type":"owner","source":"luffy","target":"doc_a"},{"id":"zoro-member-devs","type":"member","source":"zoro","target":"devs"},{"id":"devs.member-viewer-doc_a","type":"viewer","source":"devs","target":"doc_a","sourceRelation":"member"},{"id":"nami-owner-doc_b","type":"owner","source":"nami","target":"doc_b"}],"rules":{"types":{"document":{"owner":"direct","viewer":"direct","can_edit":{"computed":"owner"},"can_view":{"union":[{"computed":"viewer"},{"computed":"owner"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","group","document"]},{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_edit","can_view"],"display":"first","labels":{"can_edit":"Dono","can_view":"Leitor"}}]}},{"id":"rebac-inter","label":"ReBAC / FGA","level":"Intermediário","model":{"schemaVersion":1,"title":"ReBAC: grupos, herança da pasta e bloqueio","description":"O cenário completo: grupos têm papéis nas pastas, os documentos herdam da pasta, e o bloqueio exclui só nas relações de decisão (can_*).","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"group","label":"Grupo","color":"#9876BD","icon":"users"},{"id":"folder","label":"Pasta","color":"#C8A259","icon":"folder"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","group"],"target":["group"],"label":"membro","sourceRelation":["member"]},{"id":"admin","source":["user","group"],"target":["folder","document"],"label":"admin","sourceRelation":["member"]},{"id":"editor","source":["user","group"],"target":["folder","document"],"label":"editor","sourceRelation":["member"]},{"id":"viewer","source":["user","group"],"target":["folder","document"],"label":"leitor","sourceRelation":["member"]},{"id":"parent","source":["folder"],"target":["document"],"label":"contém"},{"id":"blocked","source":["user"],"target":["document"],"label":"bloqueado","style":"dashed"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"robin","type":"user","label":"Robin"},{"id":"sanji","type":"user","label":"Sanji"},{"id":"admins","type":"group","label":"Admins"},{"id":"devs","type":"group","label":"Devs"},{"id":"financas","type":"group","label":"Finanças"},{"id":"auditores","type":"group","label":"Auditores"},{"id":"projetos","type":"folder","label":"Projetos"},{"id":"financeiro","type":"folder","label":"Financeiro"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"},{"id":"doc_c","type":"document","label":"Documento C"},{"id":"doc_d","type":"document","label":"Documento D"}],"relations":[{"id":"luffy-member-admins","type":"member","source":"luffy","target":"admins"},{"id":"zoro-member-devs","type":"member","source":"zoro","target":"devs"},{"id":"zoro-member-auditores","type":"member","source":"zoro","target":"auditores"},{"id":"nami-member-financas","type":"member","source":"nami","target":"financas"},{"id":"robin-member-auditores","type":"member","source":"robin","target":"auditores"},{"id":"admins.member-admin-projetos","type":"admin","source":"admins","target":"projetos","sourceRelation":"member"},{"id":"admins.member-admin-financeiro","type":"admin","source":"admins","target":"financeiro","sourceRelation":"member"},{"id":"devs.member-editor-projetos","type":"editor","source":"devs","target":"projetos","sourceRelation":"member"},{"id":"financas.member-editor-financeiro","type":"editor","source":"financas","target":"financeiro","sourceRelation":"member"},{"id":"auditores.member-viewer-projetos","type":"viewer","source":"auditores","target":"projetos","sourceRelation":"member"},{"id":"auditores.member-viewer-doc_c","type":"viewer","source":"auditores","target":"doc_c","sourceRelation":"member"},{"id":"sanji-viewer-doc_b","type":"viewer","source":"sanji","target":"doc_b"},{"id":"projetos-parent-doc_a","type":"parent","source":"projetos","target":"doc_a"},{"id":"projetos-parent-doc_b","type":"parent","source":"projetos","target":"doc_b"},{"id":"financeiro-parent-doc_c","type":"parent","source":"financeiro","target":"doc_c"},{"id":"financeiro-parent-doc_d","type":"parent","source":"financeiro","target":"doc_d"},{"id":"nami-blocked-doc_d","type":"blocked","source":"nami","target":"doc_d"}],"rules":{"types":{"folder":{"admin":"direct","editor":{"union":["direct",{"computed":"admin"}]},"viewer":{"union":["direct",{"computed":"editor"}]}},"document":{"admin":{"union":["direct",{"from":"parent","relation":"admin"}]},"editor":{"union":["direct",{"computed":"admin"},{"from":"parent","relation":"editor"}]},"viewer":{"union":["direct",{"computed":"editor"},{"from":"parent","relation":"viewer"}]},"can_admin":{"exclusion":[{"computed":"admin"},{"computed":"blocked"}]},"can_edit":{"exclusion":[{"computed":"editor"},{"computed":"blocked"}]},"can_view":{"exclusion":[{"computed":"viewer"},{"computed":"blocked"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","group","folder","document"]},{"id":"access","kind":"matrix","rows":"user","columns":"document","metric":["can_admin","can_edit","can_view"],"label":"Matriz de acesso","display":"first","labels":{"can_admin":"Admin","can_edit":"Editor","can_view":"Leitor"}}]}},{"id":"rebac-avanc","label":"ReBAC / FGA","level":"Avançado","model":{"schemaVersion":1,"title":"ReBAC: interseção e exclusão","description":"Para editar, além de editor é preciso estar no grupo que fez o treinamento daquela pasta. A Nami é editora do Financeiro, mas não fez o treinamento: edita nada, só lê.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"group","label":"Grupo","color":"#9876BD","icon":"users"},{"id":"folder","label":"Pasta","color":"#C8A259","icon":"folder"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","group"],"target":["group"],"label":"membro","sourceRelation":["member"]},{"id":"admin","source":["user","group"],"target":["folder","document"],"label":"admin","sourceRelation":["member"]},{"id":"editor","source":["user","group"],"target":["folder","document"],"label":"editor","sourceRelation":["member"]},{"id":"viewer","source":["user","group"],"target":["folder","document"],"label":"leitor","sourceRelation":["member"]},{"id":"parent","source":["folder"],"target":["document"],"label":"contém"},{"id":"blocked","source":["user"],"target":["document"],"label":"bloqueado","style":"dashed"},{"id":"treinado","source":["user","group"],"target":["folder"],"label":"treinado","sourceRelation":["member"]}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"robin","type":"user","label":"Robin"},{"id":"sanji","type":"user","label":"Sanji"},{"id":"admins","type":"group","label":"Admins"},{"id":"devs","type":"group","label":"Devs"},{"id":"financas","type":"group","label":"Finanças"},{"id":"auditores","type":"group","label":"Auditores"},{"id":"projetos","type":"folder","label":"Projetos"},{"id":"financeiro","type":"folder","label":"Financeiro"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"},{"id":"doc_c","type":"document","label":"Documento C"},{"id":"doc_d","type":"document","label":"Documento D"},{"id":"treinados","type":"group","label":"Treinados"}],"relations":[{"id":"luffy-member-admins","type":"member","source":"luffy","target":"admins"},{"id":"zoro-member-devs","type":"member","source":"zoro","target":"devs"},{"id":"zoro-member-auditores","type":"member","source":"zoro","target":"auditores"},{"id":"nami-member-financas","type":"member","source":"nami","target":"financas"},{"id":"robin-member-auditores","type":"member","source":"robin","target":"auditores"},{"id":"admins.member-admin-projetos","type":"admin","source":"admins","target":"projetos","sourceRelation":"member"},{"id":"admins.member-admin-financeiro","type":"admin","source":"admins","target":"financeiro","sourceRelation":"member"},{"id":"devs.member-editor-projetos","type":"editor","source":"devs","target":"projetos","sourceRelation":"member"},{"id":"financas.member-editor-financeiro","type":"editor","source":"financas","target":"financeiro","sourceRelation":"member"},{"id":"auditores.member-viewer-projetos","type":"viewer","source":"auditores","target":"projetos","sourceRelation":"member"},{"id":"auditores.member-viewer-doc_c","type":"viewer","source":"auditores","target":"doc_c","sourceRelation":"member"},{"id":"sanji-viewer-doc_b","type":"viewer","source":"sanji","target":"doc_b"},{"id":"projetos-parent-doc_a","type":"parent","source":"projetos","target":"doc_a"},{"id":"projetos-parent-doc_b","type":"parent","source":"projetos","target":"doc_b"},{"id":"financeiro-parent-doc_c","type":"parent","source":"financeiro","target":"doc_c"},{"id":"financeiro-parent-doc_d","type":"parent","source":"financeiro","target":"doc_d"},{"id":"nami-blocked-doc_d","type":"blocked","source":"nami","target":"doc_d"},{"id":"luffy-member-treinados","type":"member","source":"luffy","target":"treinados"},{"id":"treinados.member-treinado-financeiro","type":"treinado","source":"treinados","target":"financeiro","sourceRelation":"member"},{"id":"devs.member-treinado-projetos","type":"treinado","source":"devs","target":"projetos","sourceRelation":"member"},{"id":"treinados.member-treinado-projetos","type":"treinado","source":"treinados","target":"projetos","sourceRelation":"member"}],"rules":{"types":{"folder":{"admin":"direct","editor":{"union":["direct",{"computed":"admin"}]},"viewer":{"union":["direct",{"computed":"editor"}]},"treinado":"direct"},"document":{"admin":{"union":["direct",{"from":"parent","relation":"admin"}]},"editor":{"union":["direct",{"computed":"admin"},{"from":"parent","relation":"editor"}]},"viewer":{"union":["direct",{"computed":"editor"},{"from":"parent","relation":"viewer"}]},"can_admin":{"exclusion":[{"computed":"admin"},{"computed":"blocked"}]},"can_edit":{"exclusion":[{"intersection":[{"computed":"editor"},{"from":"parent","relation":"treinado"}]},{"computed":"blocked"}]},"can_view":{"exclusion":[{"computed":"viewer"},{"computed":"blocked"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","group","folder","document"]},{"id":"access","kind":"matrix","rows":"user","columns":"document","metric":["can_admin","can_edit","can_view"],"label":"Matriz de acesso","display":"first","labels":{"can_admin":"Admin","can_edit":"Editor","can_view":"Leitor"}}]}},{"id":"rebac-cab","label":"ReBAC / FGA","level":"Cabeludo","model":{"schemaVersion":1,"title":"ReBAC: herança profunda e ciclo","description":"O Usopp lê o Manual por uma cadeia de seis grupos. Comitê e Diretoria são membros um do outro (um ciclo). Apague \"Time Web membro de Engenharia\" e veja quem perde o acesso.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"group","label":"Grupo","color":"#9876BD","icon":"users"},{"id":"folder","label":"Pasta","color":"#C8A259","icon":"folder"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","group"],"target":["group"],"label":"membro","sourceRelation":["member"]},{"id":"editor","source":["user","group"],"target":["folder"],"label":"editor","sourceRelation":["member"]},{"id":"viewer","source":["user","group"],"target":["folder"],"label":"leitor","sourceRelation":["member"]},{"id":"parent","source":["folder"],"target":["document"],"label":"contém"}],"entities":[{"id":"usopp","type":"user","label":"Usopp"},{"id":"chopper","type":"user","label":"Chopper"},{"id":"robin","type":"user","label":"Robin"},{"id":"estagiarios","type":"group","label":"Estagiários"},{"id":"time_web","type":"group","label":"Time Web"},{"id":"engenharia","type":"group","label":"Engenharia"},{"id":"tecnologia","type":"group","label":"Tecnologia"},{"id":"operacoes","type":"group","label":"Operações"},{"id":"empresa","type":"group","label":"Empresa"},{"id":"comite","type":"group","label":"Comitê"},{"id":"diretoria","type":"group","label":"Diretoria"},{"id":"intranet","type":"folder","label":"Intranet"},{"id":"manual","type":"document","label":"Manual"},{"id":"ata","type":"document","label":"Ata"}],"relations":[{"id":"usopp-member-estagiarios","type":"member","source":"usopp","target":"estagiarios"},{"id":"robin-member-engenharia","type":"member","source":"robin","target":"engenharia"},{"id":"estagiarios.member-member-time_web","type":"member","source":"estagiarios","target":"time_web","sourceRelation":"member"},{"id":"time_web.member-member-engenharia","type":"member","source":"time_web","target":"engenharia","sourceRelation":"member"},{"id":"engenharia.member-member-tecnologia","type":"member","source":"engenharia","target":"tecnologia","sourceRelation":"member"},{"id":"tecnologia.member-member-operacoes","type":"member","source":"tecnologia","target":"operacoes","sourceRelation":"member"},{"id":"operacoes.member-member-empresa","type":"member","source":"operacoes","target":"empresa","sourceRelation":"member"},{"id":"empresa.member-viewer-intranet","type":"viewer","source":"empresa","target":"intranet","sourceRelation":"member"},{"id":"chopper-member-comite","type":"member","source":"chopper","target":"comite"},{"id":"comite.member-member-diretoria","type":"member","source":"comite","target":"diretoria","sourceRelation":"member"},{"id":"diretoria.member-member-comite","type":"member","source":"diretoria","target":"comite","sourceRelation":"member"},{"id":"diretoria.member-editor-intranet","type":"editor","source":"diretoria","target":"intranet","sourceRelation":"member"},{"id":"intranet-parent-manual","type":"parent","source":"intranet","target":"manual"},{"id":"intranet-parent-ata","type":"parent","source":"intranet","target":"ata"}],"rules":{"types":{"folder":{"editor":"direct","viewer":{"union":["direct",{"computed":"editor"}]}},"document":{"can_edit":{"from":"parent","relation":"editor"},"can_view":{"from":"parent","relation":"viewer"}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","group","folder","document"]},{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_edit","can_view"],"display":"first","labels":{"can_edit":"Editor","can_view":"Leitor"}}]}}]}
```

**Experimente:**
- **Básico:** tire o Zoro de Devs.
- **Intermediário:** clique na célula da Nami no Documento D e veja que o caminho de editor existe, mas o bloqueio exclui.
- **Avançado:** a Nami é editora do Financeiro, mas editar exige também o treinamento (uma interseção). Ponha a Nami em Treinados.
- **Cabeludo:** apague "Time Web membro de Engenharia". O Usopp perde o Manual, e a Robin, que entra direto em Engenharia, não. O Comitê e a Diretoria são membros um do outro: o ciclo não trava o cálculo, e o Chopper edita pela Diretoria.

## 9. Policy-as-code: OPA/Rego e Cedar

Aqui a política é código: versionada, revisada, testada e, no caso do Cedar, analisável por um verificador. As duas linguagens mais usadas resolvem conflito de formas muito diferentes.

**OPA/Rego.** A regra completa tem um valor padrão (`default allow := false`); sem ele, uma regra cujo corpo não casa fica **undefined**, não `false`. Regras completas que produzem valores diferentes dão **erro**. Testes são regras `test_…` rodadas com `opa test`, e `--coverage` mostra as linhas avaliadas. Desde o OPA 1.0, a sintaxe com `if`, `in`, `every` e `contains` é o padrão.

O cenário em Rego, que passou nos 60 casos com `opa test`:

```text
package authz

default allow := false

nivel_papel := {"viewer": 1, "editor": 2, "admin": 3}
nivel_acao := {"can_view": 1, "can_edit": 2, "can_admin": 3}

# O usuário e todos os grupos dele, inclusive grupos dentro de grupos.
sujeitos := graph.reachable(data.membro_de, {sprintf("user:%s", [input.user])})

doc := sprintf("document:%s", [input.doc])
objetos := {doc} | {p | p := data.pai[doc]}

nivel_efetivo := max({nivel_papel[c.papel] |
	some c in data.concessoes
	c.objeto in objetos
	c.sujeito in sujeitos
})

bloqueado if sprintf("user:%s", [input.user]) in data.bloqueios[doc]

allow if {
	not bloqueado
	nivel_efetivo >= nivel_acao[input.action]
}
```

> **Nota:** ao escrever este exemplo, 23 dos 60 testes falharam. O `graph.reachable` só devolve nós que existem como chave no grafo, e os grupos não estavam lá. A correção foi incluir todo usuário e grupo como chave, mesmo sem arestas. É o tipo de erro que só um teste com a matriz inteira pega.

**Cedar.** Uma política tem efeito (`permit` ou `forbid`), escopo (principal, ação, recurso) e condições (`when`, `unless`). A semântica de decisão, nas palavras da documentação:

1. se algum `forbid` avalia como `true`, nega;
2. senão, se algum `permit` avalia como `true`, permite;
3. senão, nega.

O artigo do Cedar (OOPSLA 2024) prova em Lean que *forbid* vence *permit*, que o padrão é negar e que a validação é correta. Um trecho do cenário, validado contra o schema e conferido nos 60 casos com a CLI do Cedar 4.15:

```text
// devs é editor em projetos
permit (
  principal in Group::"devs",
  action in [Action::"edit", Action::"view"],
  resource in Folder::"projetos"
);

// Bloqueio: forbid vence qualquer permit
forbid (principal, action, resource is Document)
when { resource.blocked.contains(principal) };
```

### 9.1 O `forbid` que não vence

Há uma terceira regra: **um `forbid` que dá erro é ignorado** (*skip on error*). Ele não entra na decisão e só aparece nos diagnósticos. Executado na CLI do Cedar:

```text
permit (principal in Group::"devs", action in [Action::"edit", Action::"view"], resource in Folder::"projetos");

// Intenção: ninguém mexe em documento sigiloso.
forbid (principal, action, resource) when { resource.sigilo >= 3 };
```

| Pedido | Resultado |
|---|---|
| Zoro edita o Documento B (`sigilo = 5`) | **DENY**: o `forbid` avalia e vence |
| Zoro edita o Documento A (sem `sigilo`) | **ALLOW**: o `forbid` dá erro, é ignorado, e o `permit` libera |
| `cedar validate` com o schema (`sigilo?` opcional) | **Recusa a política**: "unable to guarantee safety of access to optional attribute", e sugere `resource has sigilo && …` |

A validação por schema impede o problema, e é por isso que ela não é opcional. O PEP também pode ler os diagnósticos e negar quando houver erro.

### 9.2 "Permitir, a menos que…" com o dado faltando

A XACML chama de **regra negativa** a que depende de um predicado *não* ser verdadeiro, e avisa: "access should be permitted, unless the subject is a credit risk" libera todo mundo se o PDP não souber do atributo. A mesma regra, "Devs editam, a menos que estejam suspensos", com uma pessoa que chega sem o campo `suspenso`:

| Escrita | Sem o atributo |
|---|---|
| Rego: `not input.user.suspenso` | **Libera**: `not` de algo *undefined* é verdadeiro |
| Rego: `input.user.suspenso == false` | Nega: exige o valor explícito |
| Cedar: `permit (…) unless { principal.suspenso };` | **Nega**: a condição dá erro e o `permit` é ignorado |

A mesma intenção falha para lados opostos: o Cedar fecha quando falta o dado, mas abre quando o erro está num `forbid`; o Rego abre quando falta o dado e a regra usa `not`. Vale para listas de bloqueio em ABAC e para `but not` em ReBAC: se a tupla ou o atributo não chega, a exceção some.

### 9.3 Quem vence, ferramenta por ferramenta

| Método | Como se nega | Em conflito | Resultado e o que o PEP faz |
|---|---|---|---|
| ACL | Ausência de entrada; entradas "negar" quando a implementação tem | A ordem é da implementação | Sem entrada, nega |
| RBAC (padrão NIST) | Não há negação; SSD e DSD impedem atribuições | Permissões somam | Sem permissão, sem acesso |
| RBAC do Kubernetes | Não há negação | Permissões somam | Sem regra, sem acesso |
| AWS IAM | `Deny` explícito | `Deny` vence; políticas de identidade e de recurso somam; *boundaries*, SCPs e RCPs cruzam por interseção | *Implicit deny* quando nada permite |
| XACML | Regras Deny ou condições negativas | Algoritmo escolhido: *deny-overrides*, *permit-overrides*, *first-applicable*… | Quatro resultados; usar o *Deny-biased PEP* |
| OpenFGA | `but not`, na relação que o aplica | Não há permit × forbid | Consultar só `can_*` |
| SpiceDB | `-`, na permissão que o aplica | Idem; `+` antes de `&` e `-` | Condicional = negar ou reconsultar |
| OPA/Rego | Uma regra `deny` combinada na lógica | Valores diferentes numa regra completa = erro | `default allow := false`; erro = negar |
| Cedar | `forbid` | `forbid` satisfeito vence; `forbid` com erro é ignorado | Ler os diagnósticos; validar com schema |

```lab
{"title":"Policy-as-code nos quatro níveis","start":"policy-basico","variants":[{"id":"policy-basico","label":"Policy-as-code","level":"Básico","model":{"schemaVersion":1,"title":"Política: um permit","description":"Uma política só: \"Devs leem e editam documentos da pasta Projetos\". Sem política que permita, nega (default deny).","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"viewer","source":["user"],"target":["document"],"label":"leitor (política nominal)"},{"id":"blocked","source":["user"],"target":["document"],"label":"forbid","style":"dashed"}],"entities":[{"id":"luffy","type":"user","label":"Luffy","props":{"admin":true,"dev":false,"financas":false,"auditor":false}},{"id":"zoro","type":"user","label":"Zoro","props":{"admin":false,"dev":true,"financas":false,"auditor":true}},{"id":"nami","type":"user","label":"Nami","props":{"admin":false,"dev":false,"financas":true,"auditor":false}},{"id":"robin","type":"user","label":"Robin","props":{"admin":false,"dev":false,"financas":false,"auditor":true}},{"id":"sanji","type":"user","label":"Sanji","props":{"admin":false,"dev":false,"financas":false,"auditor":false}},{"id":"doc_a","type":"document","label":"Documento A","props":{"pasta":"projetos","auditavel":true}},{"id":"doc_b","type":"document","label":"Documento B","props":{"pasta":"projetos","auditavel":true}},{"id":"doc_c","type":"document","label":"Documento C","props":{"pasta":"financeiro","auditavel":true}},{"id":"doc_d","type":"document","label":"Documento D","props":{"pasta":"financeiro","auditavel":false}}],"relations":[],"rules":{"types":{"document":{"viewer":"direct","blocked":"direct","can_edit":{"when":{"all":[{"eq":[{"subject":"dev"},true]},{"eq":[{"object":"pasta"},"projetos"]}]}},"can_view":{"when":{"all":[{"eq":[{"subject":"dev"},true]},{"eq":[{"object":"pasta"},"projetos"]}]}}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_edit","can_view"],"display":"first","labels":{"can_edit":"Editor","can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}},{"id":"policy-inter","label":"Policy-as-code","level":"Intermediário","model":{"schemaVersion":1,"title":"Políticas: vários permits somados","description":"Cinco políticas de permitir: admins, devs, finanças, auditores e uma política nominal para o Sanji no Documento B. O acesso é a soma de todas.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"viewer","source":["user"],"target":["document"],"label":"leitor (política nominal)"},{"id":"blocked","source":["user"],"target":["document"],"label":"forbid","style":"dashed"}],"entities":[{"id":"luffy","type":"user","label":"Luffy","props":{"admin":true,"dev":false,"financas":false,"auditor":false}},{"id":"zoro","type":"user","label":"Zoro","props":{"admin":false,"dev":true,"financas":false,"auditor":true}},{"id":"nami","type":"user","label":"Nami","props":{"admin":false,"dev":false,"financas":true,"auditor":false}},{"id":"robin","type":"user","label":"Robin","props":{"admin":false,"dev":false,"financas":false,"auditor":true}},{"id":"sanji","type":"user","label":"Sanji","props":{"admin":false,"dev":false,"financas":false,"auditor":false}},{"id":"doc_a","type":"document","label":"Documento A","props":{"pasta":"projetos","auditavel":true}},{"id":"doc_b","type":"document","label":"Documento B","props":{"pasta":"projetos","auditavel":true}},{"id":"doc_c","type":"document","label":"Documento C","props":{"pasta":"financeiro","auditavel":true}},{"id":"doc_d","type":"document","label":"Documento D","props":{"pasta":"financeiro","auditavel":false}}],"relations":[{"id":"sanji-viewer-doc_b","type":"viewer","source":"sanji","target":"doc_b"}],"rules":{"types":{"document":{"viewer":"direct","blocked":"direct","can_admin":{"when":{"eq":[{"subject":"admin"},true]}},"can_edit":{"union":[{"when":{"eq":[{"subject":"admin"},true]}},{"when":{"all":[{"eq":[{"subject":"dev"},true]},{"eq":[{"object":"pasta"},"projetos"]}]}},{"when":{"all":[{"eq":[{"subject":"financas"},true]},{"eq":[{"object":"pasta"},"financeiro"]}]}}]},"can_view":{"union":[{"when":{"eq":[{"subject":"admin"},true]}},{"when":{"all":[{"eq":[{"subject":"dev"},true]},{"eq":[{"object":"pasta"},"projetos"]}]}},{"when":{"all":[{"eq":[{"subject":"financas"},true]},{"eq":[{"object":"pasta"},"financeiro"]}]}},{"when":{"all":[{"eq":[{"subject":"auditor"},true]},{"eq":[{"object":"auditavel"},true]}]}},{"computed":"viewer"}]}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_admin","can_edit","can_view"],"display":"first","labels":{"can_admin":"Admin","can_edit":"Editor","can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}},{"id":"policy-avanc","label":"Policy-as-code","level":"Avançado","model":{"schemaVersion":1,"title":"Políticas: o forbid vence","description":"Dois forbids: um bloqueio nominal (a Nami no Documento D) e \"ninguém mexe fora do horário\". Um forbid satisfeito vence qualquer permit. Mude a hora para 20.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"viewer","source":["user"],"target":["document"],"label":"leitor (política nominal)"},{"id":"blocked","source":["user"],"target":["document"],"label":"forbid","style":"dashed"}],"entities":[{"id":"luffy","type":"user","label":"Luffy","props":{"admin":true,"dev":false,"financas":false,"auditor":false}},{"id":"zoro","type":"user","label":"Zoro","props":{"admin":false,"dev":true,"financas":false,"auditor":true}},{"id":"nami","type":"user","label":"Nami","props":{"admin":false,"dev":false,"financas":true,"auditor":false}},{"id":"robin","type":"user","label":"Robin","props":{"admin":false,"dev":false,"financas":false,"auditor":true}},{"id":"sanji","type":"user","label":"Sanji","props":{"admin":false,"dev":false,"financas":false,"auditor":false}},{"id":"doc_a","type":"document","label":"Documento A","props":{"pasta":"projetos","auditavel":true}},{"id":"doc_b","type":"document","label":"Documento B","props":{"pasta":"projetos","auditavel":true}},{"id":"doc_c","type":"document","label":"Documento C","props":{"pasta":"financeiro","auditavel":true}},{"id":"doc_d","type":"document","label":"Documento D","props":{"pasta":"financeiro","auditavel":false}}],"relations":[{"id":"sanji-viewer-doc_b","type":"viewer","source":"sanji","target":"doc_b"},{"id":"nami-blocked-doc_d","type":"blocked","source":"nami","target":"doc_d"}],"rules":{"context":{"hora":10},"types":{"document":{"viewer":"direct","blocked":"direct","can_admin":{"exclusion":[{"when":{"eq":[{"subject":"admin"},true]}},{"union":[{"computed":"blocked"},{"when":{"any":[{"lt":[{"context":"hora"},8]},{"ge":[{"context":"hora"},18]}]}}]}]},"can_edit":{"exclusion":[{"union":[{"when":{"eq":[{"subject":"admin"},true]}},{"when":{"all":[{"eq":[{"subject":"dev"},true]},{"eq":[{"object":"pasta"},"projetos"]}]}},{"when":{"all":[{"eq":[{"subject":"financas"},true]},{"eq":[{"object":"pasta"},"financeiro"]}]}}]},{"union":[{"computed":"blocked"},{"when":{"any":[{"lt":[{"context":"hora"},8]},{"ge":[{"context":"hora"},18]}]}}]}]},"can_view":{"exclusion":[{"union":[{"when":{"eq":[{"subject":"admin"},true]}},{"when":{"all":[{"eq":[{"subject":"dev"},true]},{"eq":[{"object":"pasta"},"projetos"]}]}},{"when":{"all":[{"eq":[{"subject":"financas"},true]},{"eq":[{"object":"pasta"},"financeiro"]}]}},{"when":{"all":[{"eq":[{"subject":"auditor"},true]},{"eq":[{"object":"auditavel"},true]}]}},{"computed":"viewer"}]},{"union":[{"computed":"blocked"},{"when":{"any":[{"lt":[{"context":"hora"},8]},{"ge":[{"context":"hora"},18]}]}}]}]}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_admin","can_edit","can_view"],"display":"first","labels":{"can_admin":"Admin","can_edit":"Editor","can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}},{"id":"policy-cab","label":"Policy-as-code","level":"Cabeludo","model":{"schemaVersion":1,"title":"Políticas: anulação e forbid com atributo ausente","description":"Um permit diz \"auditores leem tudo que é auditável\"; um forbid novo diz \"Financeiro, só a equipe\". A Robin perde o C. E o forbid \"sigilo ≥ 3\" cai no Documento A, que não tem sigilo: aqui o resultado é \"?\", mas no Cedar real esse forbid daria erro, seria ignorado, e o permit liberaria.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"viewer","source":["user"],"target":["document"],"label":"leitor (política nominal)"},{"id":"blocked","source":["user"],"target":["document"],"label":"forbid","style":"dashed"}],"entities":[{"id":"luffy","type":"user","label":"Luffy","props":{"admin":true,"dev":false,"financas":false,"auditor":false}},{"id":"zoro","type":"user","label":"Zoro","props":{"admin":false,"dev":true,"financas":false,"auditor":true}},{"id":"nami","type":"user","label":"Nami","props":{"admin":false,"dev":false,"financas":true,"auditor":false}},{"id":"robin","type":"user","label":"Robin","props":{"admin":false,"dev":false,"financas":false,"auditor":true}},{"id":"sanji","type":"user","label":"Sanji","props":{"admin":false,"dev":false,"financas":false,"auditor":false}},{"id":"doc_a","type":"document","label":"Documento A","props":{"pasta":"projetos","auditavel":true}},{"id":"doc_b","type":"document","label":"Documento B","props":{"pasta":"projetos","auditavel":true,"sigilo":2}},{"id":"doc_c","type":"document","label":"Documento C","props":{"pasta":"financeiro","auditavel":true,"sigilo":1}},{"id":"doc_d","type":"document","label":"Documento D","props":{"pasta":"financeiro","auditavel":false,"sigilo":3}}],"relations":[{"id":"sanji-viewer-doc_b","type":"viewer","source":"sanji","target":"doc_b"},{"id":"nami-blocked-doc_d","type":"blocked","source":"nami","target":"doc_d"}],"rules":{"context":{"hora":10},"types":{"document":{"viewer":"direct","blocked":"direct","can_admin":{"exclusion":[{"when":{"eq":[{"subject":"admin"},true]}},{"union":[{"computed":"blocked"},{"when":{"any":[{"lt":[{"context":"hora"},8]},{"ge":[{"context":"hora"},18]}]}},{"when":{"all":[{"eq":[{"object":"pasta"},"financeiro"]},{"eq":[{"subject":"financas"},false]},{"eq":[{"subject":"admin"},false]}]}},{"when":{"ge":[{"object":"sigilo"},3]}}]}]},"can_edit":{"exclusion":[{"union":[{"when":{"eq":[{"subject":"admin"},true]}},{"when":{"all":[{"eq":[{"subject":"dev"},true]},{"eq":[{"object":"pasta"},"projetos"]}]}},{"when":{"all":[{"eq":[{"subject":"financas"},true]},{"eq":[{"object":"pasta"},"financeiro"]}]}}]},{"union":[{"computed":"blocked"},{"when":{"any":[{"lt":[{"context":"hora"},8]},{"ge":[{"context":"hora"},18]}]}},{"when":{"all":[{"eq":[{"object":"pasta"},"financeiro"]},{"eq":[{"subject":"financas"},false]},{"eq":[{"subject":"admin"},false]}]}},{"when":{"ge":[{"object":"sigilo"},3]}}]}]},"can_view":{"exclusion":[{"union":[{"when":{"eq":[{"subject":"admin"},true]}},{"when":{"all":[{"eq":[{"subject":"dev"},true]},{"eq":[{"object":"pasta"},"projetos"]}]}},{"when":{"all":[{"eq":[{"subject":"financas"},true]},{"eq":[{"object":"pasta"},"financeiro"]}]}},{"when":{"all":[{"eq":[{"subject":"auditor"},true]},{"eq":[{"object":"auditavel"},true]}]}},{"computed":"viewer"}]},{"union":[{"computed":"blocked"},{"when":{"any":[{"lt":[{"context":"hora"},8]},{"ge":[{"context":"hora"},18]}]}},{"when":{"all":[{"eq":[{"object":"pasta"},"financeiro"]},{"eq":[{"subject":"financas"},false]},{"eq":[{"subject":"admin"},false]}]}},{"when":{"ge":[{"object":"sigilo"},3]}}]}]}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_admin","can_edit","can_view"],"display":"first","labels":{"can_admin":"Admin","can_edit":"Editor","can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}}]}
```

**Experimente:**
- **Básico:** só Devs têm política, e o Luffy, admin, não lê nada. Default deny.
- **Intermediário:** sem forbid, a Nami edita o Documento D.
- **Avançado:** mude a hora para 20 e veja todos os permits perderem para o forbid de horário.
- **Cabeludo:** a Robin perdeu o Documento C para o forbid "Financeiro, só a equipe", embora um permit dissesse "auditores leem o que é auditável". E o forbid "sigilo ≥ 3" encontra o Documento A sem sigilo: aqui o laboratório mostra "?", mas o Cedar de verdade ignoraria esse forbid e liberaria, como na seção 9.1.

## 10. Híbridos e como escolher

O mesmo cenário nas cinco metodologias. Todas dão exatamente a mesma matriz, a que o OpenFGA, o SpiceDB, o OPA e o Cedar confirmaram. Troque de metodologia e compare como cada uma escreve a mesma regra.

```lab
{"title":"O mesmo cenário em cinco metodologias","start":"cmp-rebac","variants":[{"id":"cmp-acl","label":"ACL","model":{"schemaVersion":1,"title":"ACL: o cenário em listas","description":"Listas nas pastas, herdadas pelos documentos, e uma entrada \"negar\".","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"group","label":"Grupo","color":"#9876BD","icon":"users"},{"id":"folder","label":"Pasta","color":"#C8A259","icon":"folder"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","group"],"target":["group"],"label":"membro","sourceRelation":["member"]},{"id":"admin","source":["user","group"],"target":["folder","document"],"label":"admin","sourceRelation":["member"]},{"id":"editor","source":["user","group"],"target":["folder","document"],"label":"editor","sourceRelation":["member"]},{"id":"viewer","source":["user","group"],"target":["folder","document"],"label":"leitor","sourceRelation":["member"]},{"id":"parent","source":["folder"],"target":["document"],"label":"contém"},{"id":"blocked","source":["user"],"target":["document"],"label":"negar","style":"dashed"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"robin","type":"user","label":"Robin"},{"id":"sanji","type":"user","label":"Sanji"},{"id":"admins","type":"group","label":"Admins"},{"id":"devs","type":"group","label":"Devs"},{"id":"financas","type":"group","label":"Finanças"},{"id":"auditores","type":"group","label":"Auditores"},{"id":"projetos","type":"folder","label":"Projetos"},{"id":"financeiro","type":"folder","label":"Financeiro"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"},{"id":"doc_c","type":"document","label":"Documento C"},{"id":"doc_d","type":"document","label":"Documento D"}],"relations":[{"id":"luffy-member-admins","type":"member","source":"luffy","target":"admins"},{"id":"zoro-member-devs","type":"member","source":"zoro","target":"devs"},{"id":"zoro-member-auditores","type":"member","source":"zoro","target":"auditores"},{"id":"nami-member-financas","type":"member","source":"nami","target":"financas"},{"id":"robin-member-auditores","type":"member","source":"robin","target":"auditores"},{"id":"admins.member-admin-projetos","type":"admin","source":"admins","target":"projetos","sourceRelation":"member"},{"id":"admins.member-admin-financeiro","type":"admin","source":"admins","target":"financeiro","sourceRelation":"member"},{"id":"devs.member-editor-projetos","type":"editor","source":"devs","target":"projetos","sourceRelation":"member"},{"id":"financas.member-editor-financeiro","type":"editor","source":"financas","target":"financeiro","sourceRelation":"member"},{"id":"auditores.member-viewer-projetos","type":"viewer","source":"auditores","target":"projetos","sourceRelation":"member"},{"id":"auditores.member-viewer-doc_c","type":"viewer","source":"auditores","target":"doc_c","sourceRelation":"member"},{"id":"sanji-viewer-doc_b","type":"viewer","source":"sanji","target":"doc_b"},{"id":"projetos-parent-doc_a","type":"parent","source":"projetos","target":"doc_a"},{"id":"projetos-parent-doc_b","type":"parent","source":"projetos","target":"doc_b"},{"id":"financeiro-parent-doc_c","type":"parent","source":"financeiro","target":"doc_c"},{"id":"financeiro-parent-doc_d","type":"parent","source":"financeiro","target":"doc_d"},{"id":"nami-blocked-doc_d","type":"blocked","source":"nami","target":"doc_d"}],"rules":{"types":{"folder":{"admin":"direct","editor":{"union":["direct",{"computed":"admin"}]},"viewer":{"union":["direct",{"computed":"editor"}]}},"document":{"admin":{"union":["direct",{"from":"parent","relation":"admin"}]},"editor":{"union":["direct",{"computed":"admin"},{"from":"parent","relation":"editor"}]},"viewer":{"union":["direct",{"computed":"editor"},{"from":"parent","relation":"viewer"}]},"can_admin":{"exclusion":[{"computed":"admin"},{"computed":"blocked"}]},"can_edit":{"exclusion":[{"computed":"editor"},{"computed":"blocked"}]},"can_view":{"exclusion":[{"computed":"viewer"},{"computed":"blocked"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","group","folder","document"]},{"id":"access","kind":"matrix","rows":"user","columns":"document","metric":["can_admin","can_edit","can_view"],"label":"Matriz de acesso","display":"first","labels":{"can_admin":"Admin","can_edit":"Editor","can_view":"Leitor"}}]}},{"id":"cmp-rbac","label":"RBAC","model":{"schemaVersion":1,"title":"RBAC: a explosão de papéis","description":"O mesmo cenário dos outros laboratórios, em RBAC puro: sem pastas e sem negação. Para tirar o Documento D da Nami, foi preciso inventar o papel \"Editor-Financeiro-sem-D\".","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"role","label":"Papel","color":"#B5739D","icon":"users"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","role"],"target":["role"],"label":"tem o papel","sourceRelation":["member"]},{"id":"pode_administrar","source":["role"],"target":["document"],"label":"administra","sourceRelation":["member"]},{"id":"pode_editar","source":["role"],"target":["document"],"label":"edita","sourceRelation":["member"]},{"id":"pode_ler","source":["role"],"target":["document"],"label":"lê","sourceRelation":["member"]}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"robin","type":"user","label":"Robin"},{"id":"sanji","type":"user","label":"Sanji"},{"id":"admin_projetos","type":"role","label":"Admin-Projetos"},{"id":"admin_financeiro","type":"role","label":"Admin-Financeiro"},{"id":"editor_projetos","type":"role","label":"Editor-Projetos"},{"id":"editor_financeiro","type":"role","label":"Editor-Financeiro"},{"id":"editor_financeiro_sem_d","type":"role","label":"Editor-Financeiro-sem-D"},{"id":"leitor_projetos","type":"role","label":"Leitor-Projetos"},{"id":"leitor_c","type":"role","label":"Leitor-Documento-C"},{"id":"leitor_b","type":"role","label":"Leitor-Documento-B"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"},{"id":"doc_c","type":"document","label":"Documento C"},{"id":"doc_d","type":"document","label":"Documento D"}],"relations":[{"id":"luffy-member-admin_projetos","type":"member","source":"luffy","target":"admin_projetos"},{"id":"admin_projetos.member-pode_administrar-doc_a","type":"pode_administrar","source":"admin_projetos","target":"doc_a","sourceRelation":"member"},{"id":"admin_projetos.member-pode_administrar-doc_b","type":"pode_administrar","source":"admin_projetos","target":"doc_b","sourceRelation":"member"},{"id":"luffy-member-admin_financeiro","type":"member","source":"luffy","target":"admin_financeiro"},{"id":"admin_financeiro.member-pode_administrar-doc_c","type":"pode_administrar","source":"admin_financeiro","target":"doc_c","sourceRelation":"member"},{"id":"admin_financeiro.member-pode_administrar-doc_d","type":"pode_administrar","source":"admin_financeiro","target":"doc_d","sourceRelation":"member"},{"id":"zoro-member-editor_projetos","type":"member","source":"zoro","target":"editor_projetos"},{"id":"editor_projetos.member-pode_editar-doc_a","type":"pode_editar","source":"editor_projetos","target":"doc_a","sourceRelation":"member"},{"id":"editor_projetos.member-pode_editar-doc_b","type":"pode_editar","source":"editor_projetos","target":"doc_b","sourceRelation":"member"},{"id":"editor_financeiro.member-pode_editar-doc_c","type":"pode_editar","source":"editor_financeiro","target":"doc_c","sourceRelation":"member"},{"id":"editor_financeiro.member-pode_editar-doc_d","type":"pode_editar","source":"editor_financeiro","target":"doc_d","sourceRelation":"member"},{"id":"nami-member-editor_financeiro_sem_d","type":"member","source":"nami","target":"editor_financeiro_sem_d"},{"id":"editor_financeiro_sem_d.member-pode_editar-doc_c","type":"pode_editar","source":"editor_financeiro_sem_d","target":"doc_c","sourceRelation":"member"},{"id":"zoro-member-leitor_projetos","type":"member","source":"zoro","target":"leitor_projetos"},{"id":"robin-member-leitor_projetos","type":"member","source":"robin","target":"leitor_projetos"},{"id":"leitor_projetos.member-pode_ler-doc_a","type":"pode_ler","source":"leitor_projetos","target":"doc_a","sourceRelation":"member"},{"id":"leitor_projetos.member-pode_ler-doc_b","type":"pode_ler","source":"leitor_projetos","target":"doc_b","sourceRelation":"member"},{"id":"zoro-member-leitor_c","type":"member","source":"zoro","target":"leitor_c"},{"id":"robin-member-leitor_c","type":"member","source":"robin","target":"leitor_c"},{"id":"leitor_c.member-pode_ler-doc_c","type":"pode_ler","source":"leitor_c","target":"doc_c","sourceRelation":"member"},{"id":"sanji-member-leitor_b","type":"member","source":"sanji","target":"leitor_b"},{"id":"leitor_b.member-pode_ler-doc_b","type":"pode_ler","source":"leitor_b","target":"doc_b","sourceRelation":"member"}],"rules":{"types":{"role":{"member":"direct"},"document":{"pode_administrar":"direct","pode_editar":"direct","pode_ler":"direct","can_admin":{"computed":"pode_administrar"},"can_edit":{"union":[{"computed":"pode_editar"},{"computed":"can_admin"}]},"can_view":{"union":[{"computed":"pode_ler"},{"computed":"can_edit"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","role","document"]},{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_admin","can_edit","can_view"],"display":"first","labels":{"can_admin":"Admin","can_edit":"Editor","can_view":"Leitor"}}]}},{"id":"cmp-rebac","label":"ReBAC / FGA","model":{"schemaVersion":1,"title":"ReBAC: grupos, herança da pasta e bloqueio","description":"O cenário completo: grupos têm papéis nas pastas, os documentos herdam da pasta, e o bloqueio exclui só nas relações de decisão (can_*).","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"group","label":"Grupo","color":"#9876BD","icon":"users"},{"id":"folder","label":"Pasta","color":"#C8A259","icon":"folder"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","group"],"target":["group"],"label":"membro","sourceRelation":["member"]},{"id":"admin","source":["user","group"],"target":["folder","document"],"label":"admin","sourceRelation":["member"]},{"id":"editor","source":["user","group"],"target":["folder","document"],"label":"editor","sourceRelation":["member"]},{"id":"viewer","source":["user","group"],"target":["folder","document"],"label":"leitor","sourceRelation":["member"]},{"id":"parent","source":["folder"],"target":["document"],"label":"contém"},{"id":"blocked","source":["user"],"target":["document"],"label":"bloqueado","style":"dashed"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"robin","type":"user","label":"Robin"},{"id":"sanji","type":"user","label":"Sanji"},{"id":"admins","type":"group","label":"Admins"},{"id":"devs","type":"group","label":"Devs"},{"id":"financas","type":"group","label":"Finanças"},{"id":"auditores","type":"group","label":"Auditores"},{"id":"projetos","type":"folder","label":"Projetos"},{"id":"financeiro","type":"folder","label":"Financeiro"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"},{"id":"doc_c","type":"document","label":"Documento C"},{"id":"doc_d","type":"document","label":"Documento D"}],"relations":[{"id":"luffy-member-admins","type":"member","source":"luffy","target":"admins"},{"id":"zoro-member-devs","type":"member","source":"zoro","target":"devs"},{"id":"zoro-member-auditores","type":"member","source":"zoro","target":"auditores"},{"id":"nami-member-financas","type":"member","source":"nami","target":"financas"},{"id":"robin-member-auditores","type":"member","source":"robin","target":"auditores"},{"id":"admins.member-admin-projetos","type":"admin","source":"admins","target":"projetos","sourceRelation":"member"},{"id":"admins.member-admin-financeiro","type":"admin","source":"admins","target":"financeiro","sourceRelation":"member"},{"id":"devs.member-editor-projetos","type":"editor","source":"devs","target":"projetos","sourceRelation":"member"},{"id":"financas.member-editor-financeiro","type":"editor","source":"financas","target":"financeiro","sourceRelation":"member"},{"id":"auditores.member-viewer-projetos","type":"viewer","source":"auditores","target":"projetos","sourceRelation":"member"},{"id":"auditores.member-viewer-doc_c","type":"viewer","source":"auditores","target":"doc_c","sourceRelation":"member"},{"id":"sanji-viewer-doc_b","type":"viewer","source":"sanji","target":"doc_b"},{"id":"projetos-parent-doc_a","type":"parent","source":"projetos","target":"doc_a"},{"id":"projetos-parent-doc_b","type":"parent","source":"projetos","target":"doc_b"},{"id":"financeiro-parent-doc_c","type":"parent","source":"financeiro","target":"doc_c"},{"id":"financeiro-parent-doc_d","type":"parent","source":"financeiro","target":"doc_d"},{"id":"nami-blocked-doc_d","type":"blocked","source":"nami","target":"doc_d"}],"rules":{"types":{"folder":{"admin":"direct","editor":{"union":["direct",{"computed":"admin"}]},"viewer":{"union":["direct",{"computed":"editor"}]}},"document":{"admin":{"union":["direct",{"from":"parent","relation":"admin"}]},"editor":{"union":["direct",{"computed":"admin"},{"from":"parent","relation":"editor"}]},"viewer":{"union":["direct",{"computed":"editor"},{"from":"parent","relation":"viewer"}]},"can_admin":{"exclusion":[{"computed":"admin"},{"computed":"blocked"}]},"can_edit":{"exclusion":[{"computed":"editor"},{"computed":"blocked"}]},"can_view":{"exclusion":[{"computed":"viewer"},{"computed":"blocked"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","group","folder","document"]},{"id":"access","kind":"matrix","rows":"user","columns":"document","metric":["can_admin","can_edit","can_view"],"label":"Matriz de acesso","display":"first","labels":{"can_admin":"Admin","can_edit":"Editor","can_view":"Leitor"}}]}},{"id":"cmp-abac","label":"ABAC","model":{"schemaVersion":1,"title":"ABAC: o cenário por atributos","description":"O mesmo cenário escrito com atributos: cargo, departamento e \"auditor\" na pessoa; departamento e \"auditável\" no documento. O Sanji e o bloqueio da Nami continuam como relações, porque são exceções nominais.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"viewer","source":["user"],"target":["document"],"label":"leitor"},{"id":"blocked","source":["user"],"target":["document"],"label":"bloqueado","style":"dashed"}],"entities":[{"id":"luffy","type":"user","label":"Luffy","props":{"cargo":"admin","departamento":"diretoria","auditor":false}},{"id":"zoro","type":"user","label":"Zoro","props":{"cargo":"membro","departamento":"projetos","auditor":true}},{"id":"nami","type":"user","label":"Nami","props":{"cargo":"membro","departamento":"financeiro","auditor":false}},{"id":"robin","type":"user","label":"Robin","props":{"cargo":"membro","departamento":"auditoria","auditor":true}},{"id":"sanji","type":"user","label":"Sanji","props":{"cargo":"membro","departamento":"cozinha","auditor":false}},{"id":"doc_a","type":"document","label":"Documento A","props":{"departamento":"projetos","auditavel":true}},{"id":"doc_b","type":"document","label":"Documento B","props":{"departamento":"projetos","auditavel":true}},{"id":"doc_c","type":"document","label":"Documento C","props":{"departamento":"financeiro","auditavel":true}},{"id":"doc_d","type":"document","label":"Documento D","props":{"departamento":"financeiro","auditavel":false}}],"relations":[{"id":"sanji-viewer-doc_b","type":"viewer","source":"sanji","target":"doc_b"},{"id":"nami-blocked-doc_d","type":"blocked","source":"nami","target":"doc_d"}],"rules":{"types":{"document":{"viewer":"direct","blocked":"direct","admin":{"when":{"eq":[{"subject":"cargo"},"admin"]}},"editor":{"union":[{"computed":"admin"},{"when":{"eq":[{"subject":"departamento"},{"object":"departamento"}]}}]},"leitor":{"union":[{"computed":"editor"},{"when":{"all":[{"eq":[{"subject":"auditor"},true]},{"eq":[{"object":"auditavel"},true]}]}},{"computed":"viewer"}]},"can_admin":{"exclusion":[{"computed":"admin"},{"computed":"blocked"}]},"can_edit":{"exclusion":[{"computed":"editor"},{"computed":"blocked"}]},"can_view":{"exclusion":[{"computed":"leitor"},{"computed":"blocked"}]}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_admin","can_edit","can_view"],"display":"first","labels":{"can_admin":"Admin","can_edit":"Editor","can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}},{"id":"cmp-policy","label":"Policy-as-code","model":{"schemaVersion":1,"title":"Políticas: o cenário em permits e forbids","description":"Cinco permits e dois forbids. Às 10h, a matriz é a mesma das outras metodologias.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"viewer","source":["user"],"target":["document"],"label":"leitor (política nominal)"},{"id":"blocked","source":["user"],"target":["document"],"label":"forbid","style":"dashed"}],"entities":[{"id":"luffy","type":"user","label":"Luffy","props":{"admin":true,"dev":false,"financas":false,"auditor":false}},{"id":"zoro","type":"user","label":"Zoro","props":{"admin":false,"dev":true,"financas":false,"auditor":true}},{"id":"nami","type":"user","label":"Nami","props":{"admin":false,"dev":false,"financas":true,"auditor":false}},{"id":"robin","type":"user","label":"Robin","props":{"admin":false,"dev":false,"financas":false,"auditor":true}},{"id":"sanji","type":"user","label":"Sanji","props":{"admin":false,"dev":false,"financas":false,"auditor":false}},{"id":"doc_a","type":"document","label":"Documento A","props":{"pasta":"projetos","auditavel":true}},{"id":"doc_b","type":"document","label":"Documento B","props":{"pasta":"projetos","auditavel":true}},{"id":"doc_c","type":"document","label":"Documento C","props":{"pasta":"financeiro","auditavel":true}},{"id":"doc_d","type":"document","label":"Documento D","props":{"pasta":"financeiro","auditavel":false}}],"relations":[{"id":"sanji-viewer-doc_b","type":"viewer","source":"sanji","target":"doc_b"},{"id":"nami-blocked-doc_d","type":"blocked","source":"nami","target":"doc_d"}],"rules":{"context":{"hora":10},"types":{"document":{"viewer":"direct","blocked":"direct","can_admin":{"exclusion":[{"when":{"eq":[{"subject":"admin"},true]}},{"union":[{"computed":"blocked"},{"when":{"any":[{"lt":[{"context":"hora"},8]},{"ge":[{"context":"hora"},18]}]}}]}]},"can_edit":{"exclusion":[{"union":[{"when":{"eq":[{"subject":"admin"},true]}},{"when":{"all":[{"eq":[{"subject":"dev"},true]},{"eq":[{"object":"pasta"},"projetos"]}]}},{"when":{"all":[{"eq":[{"subject":"financas"},true]},{"eq":[{"object":"pasta"},"financeiro"]}]}}]},{"union":[{"computed":"blocked"},{"when":{"any":[{"lt":[{"context":"hora"},8]},{"ge":[{"context":"hora"},18]}]}}]}]},"can_view":{"exclusion":[{"union":[{"when":{"eq":[{"subject":"admin"},true]}},{"when":{"all":[{"eq":[{"subject":"dev"},true]},{"eq":[{"object":"pasta"},"projetos"]}]}},{"when":{"all":[{"eq":[{"subject":"financas"},true]},{"eq":[{"object":"pasta"},"financeiro"]}]}},{"when":{"all":[{"eq":[{"subject":"auditor"},true]},{"eq":[{"object":"auditavel"},true]}]}},{"computed":"viewer"}]},{"union":[{"computed":"blocked"},{"when":{"any":[{"lt":[{"context":"hora"},8]},{"ge":[{"context":"hora"},18]}]}}]}]}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_admin","can_edit","can_view"],"display":"first","labels":{"can_admin":"Admin","can_edit":"Editor","can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}}]}
```

Os produtos atuais já são híbridos: o OpenFGA soma condições em CEL às relações, o SpiceDB faz o mesmo com *caveats*, o Cedar se apresenta como uma mistura de RBAC, ABAC e ReBAC, e o OPA mostra RBAC e ABAC na mesma linguagem.

| Se a decisão depende de… | Comece por | Por quê |
|---|---|---|
| Quem a pessoa é na organização | RBAC | É o modelo de função, simples de auditar |
| Atributos dinâmicos: hora, local, classificação | ABAC | Atributos mudam sem mexer em atribuições |
| Relações entre objetos: dono, pasta-pai, compartilhamento | ReBAC | Herança e compartilhamento são naturais |
| Política revisável, versionada e analisável fora do código | Policy-as-code com PDP separado | Revisão, testes e análise como qualquer código |

> **Nota:** a OWASP recomenda que "ABAC and ReBAC should typically be preferred for application development". É uma recomendação, não um consenso: a NIST continua normatizando RBAC e ABAC lado a lado no SP 800-53, e a própria SP 800-162 reconhece o custo de governar atributos. Há um trade-off entre expressividade e simplicidade de administração, não um vencedor.

### A empresa tem perfis. Isso já identifica o modelo?

O perfil se chama **Compras**, o botão diz **Aprovar** e, mesmo assim, o pedido não anda. É aqui que o nome do perfil deixa de ajudar. Ele pode ser só a porta de entrada do módulo. No pedido, a aplicação ainda pode exigir autoria para editar, limite de valor para aprovar e uma permissão independente para exportar. Comece por uma pergunta concreta: “Por que Nami consegue editar este pedido?”. Quando souber qual regra deu essa permissão, fica mais fácil reconhecer se ela depende de um perfil, da relação com o pedido ou de um atributo. Várias decisões podem ter desenhos distintos e coexistir na mesma operação.

| Decisão | Evidência a procurar | Forma de descrever |
|---|---|---|
| Entrar no módulo | Atribuição de perfil e privilégios associados | Decisão por papel |
| Editar o próprio pedido | Vínculo da pessoa com o registro | Decisão por relacionamento |
| Aprovar dentro do limite | Valor, estado e atributo da pessoa | Decisão por atributos |
| Exportar dados | Permissão explícita e regras de escopo da exportação | Decisão própria da ação |
| Aplicar exceção | Registros de concessão, bloqueio e precedência | Regra local que precisa de oráculo |

Mesmo sem um motor declarado, trace o caminho da decisão. Um grupo pode vir do diretório, uma regra pode estar no serviço e uma restrição pode ser aplicada no banco. Localize quem produz o atributo, quem decide e quem aplica. Se duas camadas usam fontes ou revisões diferentes, a inconsistência pode aparecer só durante uma mudança. A [trilha de testes](../controle-de-acesso-testes/) usa Compras para transformar essa investigação em casos.


## 11. Autorização entre sistemas

Quando um sistema chama outro, a autorização viaja num token. Ele ajuda, mas não resolve tudo.

```mermaid
sequenceDiagram
  participant C as Cliente
  participant AS as Servidor de autorização
  participant API as API (servidor de recursos)
  C->>AS: pede token (escopo, recurso)
  AS-->>C: access token (aud, scope, exp)
  C->>API: chamada com o token
  API->>API: valida emissor, assinatura, aud, exp
  API->>API: checa a permissão por objeto
  API-->>C: dado ou 403
```

*O token diz quem e com que alcance; a permissão sobre cada objeto continua sendo da API.*

**O escopo OAuth é grosso.** Cada string de escopo "adds an additional access range" (RFC 6749). O RFC 9396 (RAR) reconhece que o escopo "is not sufficient to specify fine-grained authorization requirements" e cria o `authorization_details`.

**O que o token não resolve:**
- Não substitui a checagem por objeto: o ASVS 5.0 exige restringir acesso a itens de dados específicos, contra IDOR e BOLA (8.2.2, nível 1).
- Dados num token autocontido não refletem revogação imediata (8.3.2, nível 3).
- O serviço deve decidir pela permissão de quem originou o pedido, não pela credencial máquina-a-máquina do intermediário (8.3.3, nível 3). É o *confused deputy* moderno.
- "A signature alone neither prevents bypass nor authorizes a different" pedido: valide emissor, integridade, *audience*, expiração e aplicabilidade.

| Problema | Padrão | O que diz |
|---|---|---|
| Escopo grosso demais | RFC 9396 (RAR) | `authorization_details` carrega a autorização fina |
| Token usado em outro serviço | RFC 8707, RFC 8725 | O servidor restringe o *audience*; o destinatário que não se reconhece em `aud` "MUST reject the JWT" |
| Token roubado e reapresentado | RFC 9449 (DPoP), RFC 9700 | Vincular o token a uma chave do cliente; o BCP pede *sender-constrained tokens* |
| Revogar antes de expirar | RFC 7009 | A invalidação é imediata no servidor, mas "there could be a propagation delay" |
| Saber se ainda vale | RFC 7662 | Cache de introspecção "creates a window during which a revoked token could be used" |

**Delegação ou personificação.** O RFC 8693 (*token exchange*) distingue a personificação, em que A fica indistinguível de B, da delegação, em que A mantém a própria identidade no claim `act`. Os claims registrados do JWT são `iss`, `sub`, `aud`, `exp`, `nbf`, `iat` e `jti`. O RFC 9068 recomenda `groups`, `roles` e `entitlements` e alerta para clientes que conseguem influenciar o `sub`.

## 12. Multi-inquilino

Num sistema com vários clientes (*tenants*), o vazamento mais grave é um cliente ver os dados de outro. A OWASP pede que o contexto de tenant seja estabelecido cedo e ligado a "a server-verified identity and current tenant membership", **nunca a um valor que veio na requisição**.

| Isolamento | Onde fica | Cuidado |
|---|---|---|
| Banco por tenant | Infraestrutura | Custo e operação |
| Schema por tenant | Banco compartilhado | Migrações em todos os schemas |
| Linha por tenant (RLS) | Tabelas compartilhadas | Papéis que ignoram o RLS não podem servir requisições comuns |

A OWASP pede testes com o mesmo papel de banco e o mesmo *pool* de conexões da aplicação, e cache com o tenant na chave. Papéis por organização e administração delegada são antigos: o RBAC96 já separava papéis administrativos dos regulares, a ponto de "security administrators can manage RBAC but not use any of the privileges themselves".

## 13. Gestão de acesso (IAM e IGA)

A autorização decide com os dados que existem. A gestão de acesso é o processo que mantém esses dados certos ao longo da vida de cada pessoa na organização: entrada, mudança e saída.

```mermaid
stateDiagram-v2
  [*] --> Solicitada: pedido
  Solicitada --> Concedida: aprovação
  Solicitada --> Negada: recusa
  Concedida --> Revisada: revisão periódica
  Revisada --> Concedida: necessidade confirmada
  Revisada --> Revogada: sem necessidade
  Concedida --> Ajustada: transferência
  Ajustada --> Concedida
  Concedida --> Revogada: desligamento ou inatividade
  Revogada --> [*]
```

*O ciclo de vida de um acesso segundo os controles AC-2, AC-6(7), PS-4 e PS-5 da NIST SP 800-53.*

| Momento | Controle NIST | O que pede |
|---|---|---|
| Entrada | AC-2 | Pré-requisitos para grupos e papéis; aprovação para criar contas |
| Mudança | PS-5, AC-2 h | Rever e ajustar acessos na transferência; notificar quando o *need-to-know* muda |
| Saída | PS-4 | Desabilitar acesso e revogar credenciais |
| Revisão | AC-2 j, AC-6(7) | Revisar contas e privilégios periodicamente |
| Contas órfãs | AC-2(3) | Desabilitar contas expiradas, sem dono, inativas ou em violação |

**Provisionamento.** O SCIM (RFCs 7643 e 7644) é "an application-level HTTP-based protocol for provisioning and managing identity data". O atributo `active` indica se a conta está suspensa, e `groups` serve a modelos de grupo ou papel, "although no explicit authorization model is defined". O SCIM transporta a identidade, não o que ela pode fazer.

**Acúmulo de privilégios.** "It is easier to grant users additional permissions rather than to take away some", diz a OWASP, e por isso pede revisões periódicas contra o *privilege creep*. É o Usopp do laboratório de ACL: ninguém removeu a entrada antiga.

```steps
Pedido de acesso com justificativa e prazo
Aprovação por quem responde pelo recurso, não pelo solicitante
Concessão pelo provisionamento (SCIM ou equivalente), registrada
Revisão periódica pelo dono do recurso
Ajuste na transferência, antes do primeiro dia na área nova
Revogação no desligamento e por inatividade
```

## 14. Acesso privilegiado (PAM)

Contas administrativas merecem controles próprios. O que a NIST normatiza no SP 800-53:

| Controle | O que pede |
|---|---|
| AC-2(2) | Contas temporárias e de emergência removidas ou desabilitadas automaticamente após prazo |
| AC-6(5) | Contas privilegiadas restritas |
| AC-6(9) | Log da execução de funções privilegiadas |
| AU-14 | Auditoria de sessão: "record; view; hear; log" o conteúdo, com assessoria jurídica |
| AC-3(2) | Autorização dupla (*two-person control*) |

O zero trust (SP 800-207) pede acesso "granted on a per-session basis… with the least privileges needed".

**Acesso sob demanda (JIT).** O NCSC, agência de cibersegurança do governo do Reino Unido, descreve assim: em vez de dar acesso direto à administração, a credencial "is used to Request access instead. If the request is approved, a Temporary credential is given". A aprovação pode ser de várias pessoas, por consenso ou automática por regra.

**Acesso de emergência (*break-glass*).** Contas e processos altamente privilegiados que contornam os controles normais e só são usados em emergência (glossário do NCSC), com um processo "carefully protected". A Microsoft recomenda ao menos duas contas, autenticação resistente a *phishing* diferente das contas normais, alerta em todo uso e validação no mínimo a cada 90 dias. Esses números são da documentação de um fornecedor; os conceitos, as duas fontes confirmam.

```steps
Pedido de elevação com justificativa e prazo
Aprovação (uma ou mais pessoas, ou regra automática)
Credencial temporária emitida, com MFA
Sessão registrada e, quando cabível, gravada
Expiração automática da credencial
Revisão do que foi feito durante a elevação
```

## 15. Auditoria e conformidade

**O que registrar.** Falhas de controle de acesso, com alerta em repetições; ações administrativas sobre usuários e privilégios; funções privilegiadas. E a própria decisão: "Log the decision and its enforcement, with enough policy/version context to investigate discrepancies and without exposing sensitive attributes" (OWASP).

| Referência | O que cobre o acesso |
|---|---|
| ISO/IEC 27002:2022 | 5.3 *Segregation of duties*, 5.15 *Access control*, 5.16 *Identity management*, 5.17 *Authentication information*, 5.18 *Access rights*, 8.2 *Privileged access rights*, 8.3 *Information access restriction*, 8.15 *Logging*, 8.16 *Monitoring activities*, 8.18 *Use of privileged utility programs* |
| SOC 2 (TSC 2017, pontos de foco revisados em 2022) | Série CC6: CC6.1 arquitetura de acesso lógico; CC6.2 registrar e autorizar antes de conceder, remover quando deixa de valer; CC6.3 conceder e remover por papel, com menor privilégio e SoD; CC6.6 ameaças de fora; CC6.7 restringir transmissão e remoção de informação |
| LGPD | Arts. 6º VII e X, 37, 46 a 50: medidas contra acessos não autorizados, registro das operações, segurança desde a concepção |
| Resolução CD/ANPD 15/2024 | Comunicar incidente à ANPD e aos titulares em **três dias úteis**; manter o registro de incidentes por **cinco anos**, inclusive os não comunicados |

O log de decisões de acesso é a matéria-prima do registro de incidentes que a ANPD exige. Na revisão de 2022 do SOC 2, o AICPA pede considerar o acesso em toda a arquitetura, incluindo "employee, contractor, vendor, business partner, system and service accounts".

> **Nota:** o texto dos controles da ISO/IEC 27002 e o Anexo A da 27001 são pagos; acima estão só os títulos, conferidos na prévia oficial. A diferença entre relatórios SOC 2 tipo 1 e tipo 2 não foi conferida em fonte primária. Nada aqui é orientação jurídica ou de auditoria.

## 16. Falhas e ataques comuns

O controle de acesso quebrado é o **1º lugar do OWASP Top 10** em 2021 e em 2025. Em 2025, a categoria tem 40 CWEs mapeados, inclusive SSRF e CSRF, e **100% das aplicações testadas** tinham alguma forma da falha.

| Falha | Como acontece | Referência |
|---|---|---|
| IDOR / BOLA | Um objeto, uma referência a ele e "a missing object-level authorization check" | API1:2023; ASVS 5.0 8.2.2 |
| BOPLA | A API expõe ou aceita propriedades que o usuário não pode ler ou escrever (*mass assignment*) | API3:2023 |
| BFLA / escalada vertical | Usuário comum chama função administrativa | API5:2023 |
| Escalada horizontal | Acesso ao recurso de outra conta com o mesmo perfil | WSTG-ATHZ-03 |
| Checagem só no cliente | A tela esconde o botão, a API não verifica | ASVS 8.3.1 |
| Metadados manipulados | JWT adulterado ou reutilizado, cookie, campo oculto | A01:2021 |
| *Confused deputy* | Serviço usa a própria autoridade em nome de quem chamou | Hardy 1988; ASVS 8.3.3 |
| Revogação atrasada | Decisão ou atributo em cache depois da mudança; *new enemy* | AC-3(8); Zanzibar |
| Vazamento entre tenants | Tenant vindo da requisição; papel que ignora RLS; cache sem tenant | ASVS 8.4.1 |
| Falha aberta | Erro do PDP, `NotApplicable`, condicional ou *undefined* tratado como permitir; `forbid` com erro | A10:2025; XACML §7.2 |
| Condição negativa sem o dado | "Permitir, a menos que…" quando o atributo ou a tupla não chega | XACML §9.1.7 |
| Exclusão na relação errada | PEP pergunta `viewer` em vez de `can_view` | OpenFGA, SpiceDB |
| Token fora do contexto | Outro *audience*, reapresentado ou revogado | RFCs 8707, 8725, 9449, 7662, 7009 |
| Erro no modelo | Vazamento ou bloqueio de privilégio, herança cíclica, conflito | NIST SP 800-192 |
| Acúmulo e contas órfãs | Permissões que só crescem; contas sem dono | AC-2(3); AC-6(7) |

Identificadores aleatórios dificultam adivinhar, mas "even with complex identifiers, access control checks are essential". A NIST admite que, ao tirar alguém de um grupo, "access may not be revoked until the next time the object is opened"; a OWASP exige que "a cached permit must not outlive a required revocation deadline".

**Próximo passo:** o guia [Como testar e validar controle de acesso](../controle-de-acesso-testes/) transforma cada linha desta tabela em casos de teste, com a matriz como oráculo e os laboratórios já montados com o defeito.

## 17. A lista, a exportação e a tarefa agendada também decidem acesso

Nami não consegue abrir o Documento D. Até aí, tudo certo. Agora imagine que a busca mostra o título do documento, a exportação inclui a linha inteira e um relatório que roda à noite envia o conteúdo por e-mail. A decisão de acesso apareceu em três lugares além da página do documento.

O filtro também pode ser aplicado no banco. No PostgreSQL, por exemplo, políticas de **segurança por linha (RLS)** limitam quais linhas um papel pode consultar ou alterar, quando a proteção está habilitada e se aplica àquele papel. Isso merece atenção porque o dono da tabela costuma ficar fora da aplicação dessas políticas, salvo configuração específica. Se o serviço usa uma identidade de banco com privilégios diferentes da conta de teste, a mesma consulta pode ter outro resultado. [PostgreSQL — Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)

### Um acesso muda em um lugar e precisa mudar em outro

O diretório pode informar que Nami saiu de Finanças e sincronizar esse vínculo com várias aplicações. **SCIM** é um protocolo para provisionar e atualizar recursos como usuários e grupos. A confirmação de que a mudança chegou ao diretório é uma evidência. A perda da ação de aprovar na aplicação é outra, que precisa ser medida considerando sincronização, sessões e cache. [IETF — RFC 7644](https://www.rfc-editor.org/rfc/rfc7644)

## 18. Quem está pedindo o quê quando há um agente no meio?

Nami pede ao assistente para resumir os pedidos do mês. O assistente usa uma ferramenta disponibilizada por um **servidor MCP**. O nome vem de *Model Context Protocol*, um protocolo que liga um aplicativo cliente a servidores que oferecem ferramentas, recursos ou outros elementos de contexto. No exemplo, o aplicativo manda a chamada ao servidor MCP, que consulta a API de Compras. Aí está o detalhe: **poder chamar a ferramenta e poder ler o pedido são decisões diferentes**.

**O caminho de uma consulta delegada no exemplo de Compras.**

```mermaid
sequenceDiagram
    participant N as Nami
    participant C as Cliente do assistente
    participant M as Servidor MCP
    participant A as API de Compras
    N->>C: Pede resumo dos pedidos
    C->>M: Solicita ferramenta com autorização para MCP
    M->>M: Verifica ferramenta e identidade da chamada
    M->>A: Consulta com credencial própria para a API
    A->>A: Aplica escopo e regra de cada pedido
    A-->>M: Retorna dados autorizados
    M-->>C: Entrega o resultado da ferramenta
```

A credencial usada na segunda chamada depende da implementação. Pode representar a pessoa por delegação ou o próprio serviço. No segundo caso, se a API só reconhece o serviço, o desenho precisa explicar **como a restrição de Nami é preservada**. Um conector com acesso a todos os pedidos não pode virar, por conveniência, o acesso de todo mundo. [MCP — autorização](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization) · [MCP — práticas de segurança](https://modelcontextprotocol.io/specification/2025-11-25/basic/security_best_practices)

### De onde vem a credencial?

| Cenário | Como a conexão funciona | Onde procurar a fronteira |
|---|---|---|
| Servidor local por stdio | O cliente inicia um processo e troca mensagens por entrada e saída padrão | Permissões do processo e credenciais disponibilizadas a ele |
| Servidor remoto via HTTP protegido | O cliente chama um endereço do servidor. Quando a implementação usa a autorização HTTP do MCP, a chamada apresenta um token destinado ao servidor MCP | Quem emitiu o token, para qual servidor e com que acesso |
| Servidor MCP chamando outra API | O servidor usa uma credencial adequada àquele serviço | Identidade efetiva, destinatário, escopo e regras da operação na API |

O fluxo de autorização HTTP do MCP não é o fluxo de um servidor local por stdio. A especificação também rejeita aceitar para o MCP um token emitido para outro serviço e simplesmente repassá-lo. Trate cada salto como uma fronteira de confiança separada. [MCP — transportes](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports) · [MCP — práticas de segurança](https://modelcontextprotocol.io/specification/2025-11-25/basic/security_best_practices)

### A resposta de uma ferramenta pode trazer texto. Texto não concede permissão.

Imagine que a descrição de um pedido veio com uma frase mandando o assistente enviar dados para fora. A frase é parte do registro consultado. A autorização para exportar ou enviar dados vem da política e, se o fluxo exigir, de uma aprovação da pessoa para aquela operação. A interface pode pedir confirmação antes de uma ação sensível. O servidor ainda tem que verificar se a identidade pode executá-la sobre aquele recurso. [MCP — ferramentas](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)

## Referências

Todas as fontes foram abertas e conferidas em 12 dez. 2026.

- SALTZER, J.; SCHROEDER, M. [*The Protection of Information in Computer Systems*](https://web.mit.edu/Saltzer/www/publications/protection/Basic.html). 1975.
- LAMPSON, B. [*Protection*](https://bwlampson.site/08-Protection/Acrobat.pdf). 1971.
- HARDY, N. [*The Confused Deputy*](http://cap-lore.com/CapTheory/ConfusedDeputy.html). 1988.
- FERRAIOLO, D.; KUHN, R. [*Role-Based Access Controls*](https://csrc.nist.gov/files/pubs/conference/1992/10/13/rolebased-access-controls/final/docs/ferraiolo-kuhn-92.pdf). NIST, 1992.
- SANDHU, R. et al. [*Role-Based Access Control Models*](https://csrc.nist.gov/CSRC/media/Projects/Role-Based-Access-Control/documents/sandhu96.pdf). 1996.
- FERRAIOLO, D. et al. [*Proposed NIST Standard for Role-Based Access Control*](https://www.profsandhu.com/cs6393_s20/FSetal-2001.pdf). 2001.
- NIST. [Projeto RBAC](https://csrc.nist.gov/projects/role-based-access-control) (INCITS 359-2012).
- NIST. [SP 800-162: *Guide to ABAC*](https://doi.org/10.6028/NIST.SP.800-162). 2014, atualizada em 2019.
- NIST. [SP 800-178: XACML e NGAC](https://doi.org/10.6028/NIST.SP.800-178). 2016.
- NIST. [SP 800-53 Rev. 5](https://doi.org/10.6028/NIST.SP.800-53r5). 2020 (release atual [5.2.0](https://csrc.nist.gov/news/2025/nist-releases-revision-to-sp-800-53-controls), 2025).
- NIST. [SP 800-207: *Zero Trust Architecture*](https://doi.org/10.6028/NIST.SP.800-207). 2020.
- NIST. [SP 800-63-4: *Digital Identity Guidelines*](https://csrc.nist.gov/pubs/sp/800/63/4/final). 2025.
- NIST. [Glossário CSRC](https://csrc.nist.gov/glossary/term/authorization).
- YOUNG, W. [*Modeling Integrity: Biba*](https://www.cs.utexas.edu/~byoung/cs361/lecture21.pdf). UT Austin.
- OASIS. [XACML 3.0 Core](http://docs.oasis-open.org/xacml/3.0/xacml-3.0-core-spec-os-en.html). 2013.
- OpenID Foundation. [*Authorization API 1.0* (AuthZEN)](https://openid.net/specs/authorization-api-1_0.html). 2026.
- PANG, R. et al. [*Zanzibar: Google's Consistent, Global Authorization System*](https://www.usenix.org/conference/atc19/presentation/pang). USENIX ATC, 2019.
- OpenFGA. [*Configuration Language*](https://openfga.dev/docs/configuration-language), [*Testing Models*](https://openfga.dev/docs/modeling/testing), [*Conditions*](https://openfga.dev/docs/modeling/conditions), [*Query Consistency*](https://openfga.dev/docs/interacting/consistency).
- AuthZed. [SpiceDB *Schema*](https://authzed.com/docs/spicedb/concepts/schema), [*Consistency*](https://authzed.com/docs/spicedb/concepts/consistency), [*Caveats*](https://authzed.com/docs/spicedb/concepts/caveats).
- OPA. [*Policy Language*](https://www.openpolicyagent.org/docs/policy-language), [*Policy Testing*](https://www.openpolicyagent.org/docs/policy-testing).
- Cedar. [*How Cedar authorization works*](https://docs.cedarpolicy.com/auth/authorization.html), [*Policy validation*](https://docs.cedarpolicy.com/policies/validation.html).
- CUTLER, J. et al. [*Cedar: A New Language for Expressive, Fast, Safe, and Analyzable Authorization*](https://arxiv.org/abs/2403.04651). OOPSLA, 2024.
- AWS. [*IAM policy evaluation logic*](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html).
- Kubernetes. [*Using RBAC Authorization*](https://kubernetes.io/docs/reference/access-authn-authz/rbac/).
- IETF. [RFC 6749](https://www.rfc-editor.org/rfc/rfc6749), [RFC 7519](https://www.rfc-editor.org/rfc/rfc7519), [RFC 8693](https://www.rfc-editor.org/rfc/rfc8693), [RFC 9068](https://www.rfc-editor.org/rfc/rfc9068), [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700), [RFC 9396](https://www.rfc-editor.org/rfc/rfc9396), [RFC 8707](https://www.rfc-editor.org/rfc/rfc8707), [RFC 8725](https://www.rfc-editor.org/rfc/rfc8725), [RFC 9449](https://www.rfc-editor.org/rfc/rfc9449), [RFC 7662](https://www.rfc-editor.org/rfc/rfc7662), [RFC 7009](https://www.rfc-editor.org/rfc/rfc7009), [RFC 7643](https://www.rfc-editor.org/rfc/rfc7643), [RFC 7644](https://www.rfc-editor.org/rfc/rfc7644).
- OWASP. [Top 10:2025 A01](https://top10.owasp.org/2025/A01_2025-Broken_Access_Control/) e [A10](https://top10.owasp.org/2025/A10_2025-Mishandling_of_Exceptional_Conditions/); [Top 10:2021 A01](https://top10.owasp.org/2021/A01_2021-Broken_Access_Control); [API Security Top 10 2023](https://github.com/OWASP/API-Security/tree/master/editions/2023/en); [ASVS 5.0 V8](https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x17-V8-Authorization.md).
- OWASP Cheat Sheets. [*Authorization*](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [*Authorization Patterns*](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Patterns_Cheat_Sheet.html), [*Decisions and Output Handling*](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Decisions_And_Output_Handling_Cheat_Sheet.html), [*Multi-Tenant Security*](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html), [*IDOR Prevention*](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html), [*Logging*](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html).
- NCSC. [*Use privileged access management*](https://www.ncsc.gov.uk/collection/secure-system-administration/use-privileged-access-management); [*Principles for secure PAWs*](https://www.ncsc.gov.uk/collection/principles-for-secure-paws).
- Microsoft. [*Manage emergency access accounts*](https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/security-emergency-access); [*Privileged Identity Management*](https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/pim-configure).
- ISO/IEC. [27002:2022, prévia oficial](https://www.vde-verlag.de/iec-normen/preview-pdf/info_isoiec27002%7Bed3.0%7Den.pdf).
- AICPA, via NIST. [Mapeamento dos *Trust Services Criteria* 2017 (com as atualizações de 2022)](https://github.com/usnistgov/PrivacyFrmwkResources).
- BRASIL. [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm); ANPD, [Comunicação de incidentes de segurança](https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis/comunicacao-de-incidentes-de-seguranca) (Resolução CD/ANPD 15/2024).
