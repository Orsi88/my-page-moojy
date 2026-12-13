---
title: "Motores de política na prática: OpenFGA, SpiceDB, OPA e Cedar"
description: 'Como quatro motores de autorização pensam, a mesma regra escrita em cada um, as armadilhas que só aparecem quando você roda, e como testar o seu modelo.'
lang: pt-br
category: Desvendando o controle de acesso
track: Para ir além
trackStep: deep
draft: false
---

A Nami herda edição da pasta Financeiro e está bloqueada no Documento D. Em código de aplicação, essa regra vira um `if` espalhado por várias rotas. Num **motor de política**, ela vira uma linha num arquivo próprio, que o sistema consulta e que você testa sozinho, antes de qualquer tela.

Este guia mostra quatro desses motores resolvendo o mesmo cenário da trilha. Primeiro, como cada um pensa. Depois, a mesma regra escrita nos quatro, as armadilhas que só aparecem rodando, e como testar. Os arquivos completos, que passaram nos 60 casos do gabarito em cada ferramenta, ficam no apêndice.

> **Elenco e cenário:** os quatro guias da trilha usam a mesma empresa fictícia, a **Sunny**, e as mesmas pessoas. Quando um exemplo fala de pedidos de Compras ou dos Documentos A a D, é sempre esta organização.

| Pessoa | Onde está | O que importa nos exemplos |
|---|---|---|
| Luffy | Admins (Diretoria) | Administra as duas pastas |
| Zoro | Devs e Auditores | Edita Projetos; como auditor, também lê o Documento C |
| Nami | Finanças, com o perfil Compras | Edita o Financeiro, aprova pedidos de Compras até R\$ 500,00 e está **bloqueada no Documento D** |
| Robin | Auditores | Lê Projetos e o Documento C |
| Sanji | Sem grupo | Lê o Documento B por uma concessão direta |

```mermaid
flowchart LR
  L[Luffy] --> AD[Admins]
  Z[Zoro] --> DV[Devs]
  Z --> AU[Auditores]
  N[Nami] --> FI[Finanças]
  R[Robin] --> AU
  AD -->|admin| PR[Pasta Projetos]
  AD -->|admin| FN[Pasta Financeiro]
  DV -->|editor| PR
  FI -->|editor| FN
  AU -->|leitor| PR
  AU -->|leitor| C[Doc C]
  S[Sanji] -->|leitor| B[Doc B]
  N -.->|bloqueada| D[Doc D]
```

*A pasta Projetos contém os Documentos A e B; a pasta Financeiro, os Documentos C e D. Personagens de passagem (Usopp, Chopper, Caio) só aparecem nos casos cabeludos, para criar a situação que quebra a regra. O Usopp também representa a **Merry**, outra organização cliente do mesmo portal.*

## 1. Onde a regra mora

O [guia de conceitos](../controle-de-acesso-conceitos/) separa duas peças: o **PEP**, que fica no caminho da requisição e aplica a decisão, e o **PDP**, que decide. Um motor de política é um PDP pronto. A aplicação pergunta; o motor responde com base num modelo e em dados.

```mermaid
flowchart LR
  U["Nami pede o Documento D"] --> PEP["PEP: a rota da API"]
  PEP -->|"Nami pode ler o D?"| PDP["Motor de política"]
  M["Modelo ou política"] --> PDP
  D["Dados: grupos, pastas, bloqueios"] --> PDP
  PDP -->|"Não"| PEP
  PEP --> R["403"]
```

*O PEP não sabe por que a Nami não pode. Ele só pergunta e obedece. Toda a lógica está no modelo e nos dados.*

**O que se ganha:** a regra fica num lugar só, com versão; dá para testá-la como código; e a mesma decisão vale para a tela, a API e a exportação. **O que se perde:** uma chamada a mais em cada requisição, e um sistema a mais para manter consistente com os dados de origem.

---

## 2. Duas famílias de motor

Os quatro motores respondem a mesma pergunta, mas guardam coisas diferentes.

| | OpenFGA e SpiceDB | OPA e Cedar |
|---|---|---|
| O que o motor guarda | **Relações** (tuplas): "Nami é membro de Finanças", "D está na pasta Financeiro" | **Políticas**: regras que avaliam os dados de cada pergunta |
| De onde vêm os dados | Do próprio motor: a aplicação grava as tuplas nele | Da requisição: a aplicação manda os dados junto, ou o motor os recebe carregados |
| O modelo descreve | Tipos e como uma relação deriva de outra | Condições sobre quem pede, o quê e o recurso |
| Pergunta natural | "Quem pode ver o D?" e "o que a Nami pode ver?" | "Esta requisição pode passar?" |
| Inspiração | Zanzibar, do Google | OPA: linguagem geral de políticas. Cedar: linguagem de autorização com schema |

```mermaid
flowchart TB
  subgraph R["Guardam relações"]
    T["Tuplas gravadas no motor"] --> G["Grafo de relações"]
    G --> C1["Check: percorre o grafo"]
  end
  subgraph P["Avaliam políticas"]
    I["Dados enviados na pergunta"] --> E["Regras"]
    E --> C2["Decisão sobre aqueles dados"]
  end
```

*Nos motores que guardam relações, esquecer de gravar uma tupla muda a decisão. Nos que avaliam políticas, esquecer de mandar um atributo muda a decisão. São defeitos diferentes, e por isso os testes também.* [Zanzibar](https://www.usenix.org/conference/atc19/presentation/pang) · [OPA — Policy Language](https://www.openpolicyagent.org/docs/policy-language) · [Cedar — How authorization works](https://docs.cedarpolicy.com/auth/authorization.html)

---

## 3. Uma regra, quatro jeitos

A regra: **a Nami herda leitura do Financeiro, mas está bloqueada no Documento D**. Estes são os trechos que a implementam em cada motor, tirados dos arquivos que passaram nos testes.

**OpenFGA.** A permissão de decisão repete a herança e tira o bloqueio com `but not`. O bloqueio é uma tupla.

```text
define viewer: [user, group#member] or editor or viewer from parent
define can_view: viewer but not blocked

tupla: user:nami  blocked  document:d
```

**SpiceDB.** A mesma ideia, com outra sintaxe: `+` é união, `-` é exclusão, `->` segue uma relação.

```text
permission is_viewer = viewer + is_editor + parent->is_viewer
permission can_view  = is_viewer - blocked

relação: document:d#blocked@user:nami
```

**OPA (Rego).** A política calcula o nível que chega à pessoa e nega se ela estiver na lista de bloqueios. Os bloqueios vêm nos dados.

```text
bloqueado if sprintf("user:%s", [input.user]) in data.bloqueios[doc]

allow if {
	not bloqueado
	nivel_efetivo >= nivel_acao[input.action]
}
```

**Cedar.** Um `permit` libera Finanças na pasta, e um `forbid` separado tira o bloqueado. No Cedar, um `forbid` que se aplica vence qualquer `permit`.

```text
permit (
  principal in Group::"financas",
  action in [Action::"edit", Action::"view"],
  resource in Folder::"financeiro"
);

forbid (principal, action, resource is Document)
when { resource.blocked.contains(principal) };
```

| | Onde mora a exceção | Alcance |
|---|---|---|
| OpenFGA | Em cada relação de decisão (`can_*`) | Só na relação em que foi escrita |
| SpiceDB | Em cada permissão (`can_*`) | Só na permissão em que foi escrita |
| OPA | Na regra `allow` | Onde a regra a consultar |
| Cedar | Num `forbid` à parte | Em toda ação e recurso que ele alcança |

*A última coluna é a origem de metade das armadilhas da seção 5: a exceção do OpenFGA e do SpiceDB é **local**; a do Cedar é **global**.*

---

## 4. Como cada um decide "Nami pode ler o D?"

**OpenFGA e SpiceDB** percorrem o grafo de relações até achar um caminho, e depois aplicam a exclusão.

```mermaid
sequenceDiagram
    participant A as Aplicação
    participant M as OpenFGA ou SpiceDB
    A->>M: Check: nami, can_view, document:d
    M->>M: viewer? D está em Financeiro
    M->>M: Financeiro dá editor aos membros de Finanças
    M->>M: Nami é membro de Finanças: viewer = sim
    M->>M: blocked? há a tupla nami blocked d
    M-->>A: can_view = não
```

**OPA** recebe a pergunta e os dados, e calcula.

```mermaid
sequenceDiagram
    participant A as Aplicação
    participant O as OPA
    A->>O: input: nami, d, can_view
    O->>O: sujeitos = nami e os grupos dela
    O->>O: concessões em D ou em Financeiro: editor (nível 2)
    O->>O: bloqueado: nami está em bloqueios de D
    O-->>A: allow = false
```

**Cedar** avalia todas as políticas para a requisição e combina.

```mermaid
sequenceDiagram
    participant A as Aplicação
    participant C as Cedar
    A->>C: principal nami, ação view, recurso D, entidades
    C->>C: permit de Finanças se aplica
    C->>C: forbid do bloqueio se aplica
    C-->>A: Deny (forbid vence permit)
```

*Os três respondem "não". O caminho até o "não" é que muda, e cada caminho tem o seu ponto frágil.*

---

## 5. As armadilhas: preveja, depois veja

Cada armadilha abaixo foi provocada nas ferramentas reais. O laboratório reproduz o efeito no cenário; o texto diz o que a ferramenta respondeu.

### 5.1 OpenFGA e SpiceDB: a exceção é local

A Nami continua `viewer` do D: o bloqueio só existe em `can_view`. Se o PEP perguntar a relação intermediária, ela passa.

**Preveja:** na variante com defeito, o PEP pergunta `viewer`. A Nami lê o D?

```lab
{"title":"Exclusão local: qual relação o PEP pergunta","start":"certo","variants":[{"id":"certo","label":"Regra certa","model":{"schemaVersion":1,"title":"Regra certa","description":"O PEP pergunta can_view, a relação que tem \"but not blocked\".","adapter":"authorization","entityTypes":[{"id":"user","label":"Pessoa","color":"#628CC5","icon":"user"},{"id":"group","label":"Grupo","color":"#9876BD","icon":"users"},{"id":"folder","label":"Pasta","color":"#C8A259","icon":"folder"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","group"],"target":["group"],"label":"membro","sourceRelation":["member"]},{"id":"editor","source":["user","group"],"target":["folder","document"],"label":"editor","sourceRelation":["member"]},{"id":"viewer","source":["user","group"],"target":["folder","document"],"label":"leitor","sourceRelation":["member"]},{"id":"parent","source":["folder"],"target":["document"],"label":"contém"},{"id":"blocked","source":["user"],"target":["document"],"label":"bloqueado","style":"dashed"}],"entities":[{"id":"nami","type":"user","label":"Nami"},{"id":"financas","type":"group","label":"Finanças"},{"id":"financeiro","type":"folder","label":"Financeiro"},{"id":"doc_c","type":"document","label":"Documento C"},{"id":"doc_d","type":"document","label":"Documento D"}],"relations":[{"id":"nami-member-financas","type":"member","source":"nami","target":"financas"},{"id":"financas.member-editor-financeiro","type":"editor","source":"financas","target":"financeiro","sourceRelation":"member"},{"id":"financeiro-parent-doc_c","type":"parent","source":"financeiro","target":"doc_c"},{"id":"financeiro-parent-doc_d","type":"parent","source":"financeiro","target":"doc_d"},{"id":"nami-blocked-doc_d","type":"blocked","source":"nami","target":"doc_d"}],"rules":{"types":{"folder":{"editor":"direct","viewer":{"union":["direct",{"computed":"editor"}]}},"document":{"editor":{"union":["direct",{"from":"parent","relation":"editor"}]},"viewer":{"union":["direct",{"computed":"editor"},{"from":"parent","relation":"viewer"}]},"can_view":{"exclusion":[{"computed":"viewer"},{"computed":"blocked"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","group","folder","document"]},{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_view"],"display":"all","labels":{"can_view":"Lê (can_view)"}}]}},{"id":"defeito","label":"Defeito montado","model":{"schemaVersion":1,"title":"Defeito montado","description":"O PEP pergunta viewer, a relação intermediária. O bloqueio não está nela.","adapter":"authorization","entityTypes":[{"id":"user","label":"Pessoa","color":"#628CC5","icon":"user"},{"id":"group","label":"Grupo","color":"#9876BD","icon":"users"},{"id":"folder","label":"Pasta","color":"#C8A259","icon":"folder"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","group"],"target":["group"],"label":"membro","sourceRelation":["member"]},{"id":"editor","source":["user","group"],"target":["folder","document"],"label":"editor","sourceRelation":["member"]},{"id":"viewer","source":["user","group"],"target":["folder","document"],"label":"leitor","sourceRelation":["member"]},{"id":"parent","source":["folder"],"target":["document"],"label":"contém"},{"id":"blocked","source":["user"],"target":["document"],"label":"bloqueado","style":"dashed"}],"entities":[{"id":"nami","type":"user","label":"Nami"},{"id":"financas","type":"group","label":"Finanças"},{"id":"financeiro","type":"folder","label":"Financeiro"},{"id":"doc_c","type":"document","label":"Documento C"},{"id":"doc_d","type":"document","label":"Documento D"}],"relations":[{"id":"nami-member-financas","type":"member","source":"nami","target":"financas"},{"id":"financas.member-editor-financeiro","type":"editor","source":"financas","target":"financeiro","sourceRelation":"member"},{"id":"financeiro-parent-doc_c","type":"parent","source":"financeiro","target":"doc_c"},{"id":"financeiro-parent-doc_d","type":"parent","source":"financeiro","target":"doc_d"},{"id":"nami-blocked-doc_d","type":"blocked","source":"nami","target":"doc_d"}],"rules":{"types":{"folder":{"editor":"direct","viewer":{"union":["direct",{"computed":"editor"}]}},"document":{"editor":{"union":["direct",{"from":"parent","relation":"editor"}]},"viewer":{"union":["direct",{"computed":"editor"},{"from":"parent","relation":"viewer"}]},"can_view":{"exclusion":[{"computed":"viewer"},{"computed":"blocked"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","group","folder","document"]},{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["viewer"],"display":"all","labels":{"viewer":"Lê (viewer)"}}]}}]}
```

Nas ferramentas, o teste com as relações intermediárias da Nami no D passou com `editor: true`, `viewer: true`, `can_edit: false` e `can_view: false`, no OpenFGA e no SpiceDB.

**Para testar:** inclua na suíte uma asserção que prove que a relação intermediária é verdadeira e a de decisão é falsa. Ela documenta qual relação o PEP deve perguntar.

### 5.2 SpiceDB: a precedência dos operadores

No SpiceDB, `+` (união) é calculado antes de `&` e `-`. [SpiceDB — Schema](https://authzed.com/docs/spicedb/concepts/schema) Quem escreve `admin - blocked + editor` querendo "admins não bloqueados, mais os editores" recebe `admin - (blocked + editor)`.

**Preveja:** sem parênteses, quem perde o acesso: o admin bloqueado ou o editor?

```lab
{"title":"SpiceDB: admin - blocked + editor","start":"certo","variants":[{"id":"certo","label":"Regra certa","model":{"schemaVersion":1,"title":"Regra certa","description":"O que se queria dizer: (admin - blocked) + editor.","adapter":"authorization","entityTypes":[{"id":"user","label":"Pessoa","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"admin","source":["user"],"target":["document"],"label":"admin"},{"id":"editor","source":["user"],"target":["document"],"label":"editor"},{"id":"blocked","source":["user"],"target":["document"],"label":"bloqueado","style":"dashed"}],"entities":[{"id":"adm","type":"user","label":"Admin"},{"id":"adm_bloq","type":"user","label":"Admin bloqueado"},{"id":"probe","type":"user","label":"Só editor (probe)"},{"id":"doc_c","type":"document","label":"Documento C"}],"relations":[{"id":"adm-admin-doc_c","type":"admin","source":"adm","target":"doc_c"},{"id":"adm_bloq-admin-doc_c","type":"admin","source":"adm_bloq","target":"doc_c"},{"id":"adm_bloq-blocked-doc_c","type":"blocked","source":"adm_bloq","target":"doc_c"},{"id":"probe-editor-doc_c","type":"editor","source":"probe","target":"doc_c"}],"rules":{"types":{"document":{"admin":"direct","editor":"direct","prec_test":{"union":[{"exclusion":[{"computed":"admin"},{"computed":"blocked"}]},{"computed":"editor"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]},{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["prec_test"],"display":"all","labels":{"prec_test":"prec_test"}}]}},{"id":"defeito","label":"Defeito montado","model":{"schemaVersion":1,"title":"Defeito montado","description":"O que o SpiceDB calcula sem parênteses: admin - (blocked + editor). Conferido com zed validate.","adapter":"authorization","entityTypes":[{"id":"user","label":"Pessoa","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"admin","source":["user"],"target":["document"],"label":"admin"},{"id":"editor","source":["user"],"target":["document"],"label":"editor"},{"id":"blocked","source":["user"],"target":["document"],"label":"bloqueado","style":"dashed"}],"entities":[{"id":"adm","type":"user","label":"Admin"},{"id":"adm_bloq","type":"user","label":"Admin bloqueado"},{"id":"probe","type":"user","label":"Só editor (probe)"},{"id":"doc_c","type":"document","label":"Documento C"}],"relations":[{"id":"adm-admin-doc_c","type":"admin","source":"adm","target":"doc_c"},{"id":"adm_bloq-admin-doc_c","type":"admin","source":"adm_bloq","target":"doc_c"},{"id":"adm_bloq-blocked-doc_c","type":"blocked","source":"adm_bloq","target":"doc_c"},{"id":"probe-editor-doc_c","type":"editor","source":"probe","target":"doc_c"}],"rules":{"types":{"document":{"admin":"direct","editor":"direct","prec_test":{"exclusion":[{"computed":"admin"},{"union":[{"computed":"blocked"},{"computed":"editor"}]}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]},{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["prec_test"],"display":"all","labels":{"prec_test":"prec_test"}}]}}]}
```

O editor perde. No `zed validate`, a asserção `document:c#prec_test@user:probe` passa como `assertFalse` e falha como `assertTrue`. **Para evitar:** parênteses sempre que misturar operadores, ou permissões intermediárias, como `can_view = is_viewer - blocked`.

### 5.3 OPA: os grupos que o grafo não conhece

O `graph.reachable` monta "a pessoa e todos os grupos dela". Mas ele só percorre nós que existem como chave no grafo de filiações. Sem as linhas dos grupos, com listas vazias, as filiações somem.

**Preveja:** no defeito, quem ainda lê alguma coisa?

```lab
{"title":"Rego: os grupos que o grafo não conhece","start":"certo","variants":[{"id":"certo","label":"Regra certa","model":{"schemaVersion":1,"title":"Regra certa","description":"Os grupos existem como chave no grafo de filiações, e o graph.reachable chega até eles.","adapter":"authorization","entityTypes":[{"id":"user","label":"Pessoa","color":"#628CC5","icon":"user"},{"id":"group","label":"Grupo","color":"#9876BD","icon":"users"},{"id":"folder","label":"Pasta","color":"#C8A259","icon":"folder"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","group"],"target":["group"],"label":"membro","sourceRelation":["member"]},{"id":"editor","source":["user","group"],"target":["folder","document"],"label":"editor","sourceRelation":["member"]},{"id":"viewer","source":["user","group"],"target":["folder","document"],"label":"leitor","sourceRelation":["member"]},{"id":"parent","source":["folder"],"target":["document"],"label":"contém"}],"entities":[{"id":"zoro","type":"user","label":"Zoro"},{"id":"robin","type":"user","label":"Robin"},{"id":"sanji","type":"user","label":"Sanji"},{"id":"devs","type":"group","label":"Devs"},{"id":"auditores","type":"group","label":"Auditores"},{"id":"projetos","type":"folder","label":"Projetos"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"}],"relations":[{"id":"zoro-member-devs","type":"member","source":"zoro","target":"devs"},{"id":"robin-member-auditores","type":"member","source":"robin","target":"auditores"},{"id":"devs.member-editor-projetos","type":"editor","source":"devs","target":"projetos","sourceRelation":"member"},{"id":"auditores.member-viewer-projetos","type":"viewer","source":"auditores","target":"projetos","sourceRelation":"member"},{"id":"sanji-viewer-doc_b","type":"viewer","source":"sanji","target":"doc_b"},{"id":"projetos-parent-doc_a","type":"parent","source":"projetos","target":"doc_a"},{"id":"projetos-parent-doc_b","type":"parent","source":"projetos","target":"doc_b"}],"rules":{"types":{"folder":{"editor":"direct","viewer":{"union":["direct",{"computed":"editor"}]}},"document":{"editor":{"union":["direct",{"from":"parent","relation":"editor"}]},"viewer":{"union":["direct",{"computed":"editor"},{"from":"parent","relation":"viewer"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","group","folder","document"]},{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["editor","viewer"],"display":"all","labels":{"editor":"Edita","viewer":"Lê"}}]}},{"id":"defeito","label":"Defeito montado","model":{"schemaVersion":1,"title":"Defeito montado","description":"Os grupos não aparecem como chave no grafo. O graph.reachable não os percorre: é como se as filiações não existissem.","adapter":"authorization","entityTypes":[{"id":"user","label":"Pessoa","color":"#628CC5","icon":"user"},{"id":"group","label":"Grupo","color":"#9876BD","icon":"users"},{"id":"folder","label":"Pasta","color":"#C8A259","icon":"folder"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","group"],"target":["group"],"label":"membro","sourceRelation":["member"]},{"id":"editor","source":["user","group"],"target":["folder","document"],"label":"editor","sourceRelation":["member"]},{"id":"viewer","source":["user","group"],"target":["folder","document"],"label":"leitor","sourceRelation":["member"]},{"id":"parent","source":["folder"],"target":["document"],"label":"contém"}],"entities":[{"id":"zoro","type":"user","label":"Zoro"},{"id":"robin","type":"user","label":"Robin"},{"id":"sanji","type":"user","label":"Sanji"},{"id":"devs","type":"group","label":"Devs"},{"id":"auditores","type":"group","label":"Auditores"},{"id":"projetos","type":"folder","label":"Projetos"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"}],"relations":[{"id":"devs.member-editor-projetos","type":"editor","source":"devs","target":"projetos","sourceRelation":"member"},{"id":"auditores.member-viewer-projetos","type":"viewer","source":"auditores","target":"projetos","sourceRelation":"member"},{"id":"sanji-viewer-doc_b","type":"viewer","source":"sanji","target":"doc_b"},{"id":"projetos-parent-doc_a","type":"parent","source":"projetos","target":"doc_a"},{"id":"projetos-parent-doc_b","type":"parent","source":"projetos","target":"doc_b"}],"rules":{"types":{"folder":{"editor":"direct","viewer":{"union":["direct",{"computed":"editor"}]}},"document":{"editor":{"union":["direct",{"from":"parent","relation":"editor"}]},"viewer":{"union":["direct",{"computed":"editor"},{"from":"parent","relation":"viewer"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","group","folder","document"]},{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["editor","viewer"],"display":"all","labels":{"editor":"Edita","viewer":"Lê"}}]}}]}
```

Só o Sanji, que tem concessão direta. Na primeira execução do teste, os casos permitidos que vinham por grupo falharam todos, e as negações passaram. Uma suíte só com casos negativos teria aprovado a política.

### 5.4 Dado ausente: OPA e Cedar falham para lados opostos

Regra: **devs editam, a menos que suspensos; documentos de sigilo 3 ou mais ficam fora.** O Usopp chega sem o campo `suspenso`, e o Documento E chega sem `sigilo`. O laboratório responde "?" onde falta o dado.

```lab
{"title":"Dado ausente: o \"?\" que cada motor resolve de um jeito","variants":[{"id":"regra","label":"Devs, a menos que…","model":{"schemaVersion":1,"title":"Devs editam, a menos que suspensos ou sigilo ≥ 3","description":"Quando falta o dado, o laboratório responde \"?\". A tabela abaixo mostra o que cada motor real respondeu.","adapter":"authorization","entityTypes":[{"id":"user","label":"Pessoa","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[],"entities":[{"id":"zoro","type":"user","label":"Zoro","props":{"dev":true,"suspenso":false}},{"id":"sanji","type":"user","label":"Sanji","props":{"dev":true,"suspenso":true}},{"id":"usopp","type":"user","label":"Usopp (sem \"suspenso\")","props":{"dev":true}},{"id":"doc_a","type":"document","label":"Documento A (sigilo 1)","props":{"sigilo":1}},{"id":"doc_b","type":"document","label":"Documento B (sigilo 5)","props":{"sigilo":5}},{"id":"doc_e","type":"document","label":"Documento E (sem \"sigilo\")","props":{}}],"relations":[],"rules":{"types":{"document":{"can_edit":{"exclusion":[{"when":{"eq":[{"subject":"dev"},true]}},{"union":[{"when":{"eq":[{"subject":"suspenso"},true]}},{"when":{"ge":[{"object":"sigilo"},3]}}]}]}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_edit"],"display":"all","labels":{"can_edit":"Edita"}}]}}]}
```

O "?" é onde cada motor real escolhe um lado:

| Como a regra foi escrita | Pessoa sem `suspenso` | Documento sem `sigilo` |
|---|---|---|
| Rego com `not input.user.suspenso` | **Libera**: `not` de algo *undefined* é verdadeiro | — |
| Rego com `input.user.suspenso == false` | Nega | — |
| Cedar com `permit … unless { principal.suspenso }` | Nega: a condição dá erro e o `permit` é ignorado | — |
| Cedar com `forbid … when { resource.sigilo >= 3 }` | — | **Libera**: o `forbid` com erro é ignorado e o `permit` vale |

*Executado no OPA 1.23.2 e na CLI do Cedar 4.15.0. No Cedar, o `validate` com schema recusa a política que lê `sigilo` sem `has`; sem o schema, ela roda e libera.* [OPA — Policy Language](https://www.openpolicyagent.org/docs/policy-language) · [Cedar — Policy validation](https://docs.cedarpolicy.com/policies/validation.html)

| Armadilha | OpenFGA | SpiceDB | OPA | Cedar |
|---|---|---|---|---|
| Exceção só onde foi escrita | Sim | Sim | Depende da regra | Não: `forbid` é global |
| Precedência de operadores | — | `+` antes de `&` e `-` | — | — |
| Dado ausente | A tupla que falta some com a exceção | Idem; condicional quando falta contexto de *caveat* | `not` libera | `permit` com erro nega; `forbid` com erro libera |
| Resposta que não é "sim" nem "não" | — | Permissão condicional | *Undefined* sem `default` | Erro nos diagnósticos ao lado da decisão |

*Cada linha é um caso para a suíte do modelo. A última coluna da última linha é o motivo de o PEP tratar qualquer erro como negação.*

---

## 6. Como testar o seu modelo

Os quatro motores têm um jeito nativo de testar o modelo sem subir a aplicação. O roteiro é o mesmo nos quatro:

```steps
Escreva o gabarito: pessoa, recurso, ação e resultado, inclusive as negações
Carregue o modelo e os dados de teste no formato da ferramenta
Escreva uma asserção por célula do gabarito, com verdadeiro ou falso explícito
Acrescente os casos das armadilhas: relação intermediária, precedência, dado ausente
Rode no CI a cada mudança do modelo; falhou, o merge não entra
```

| Ferramenta | Comando | O que ele pega |
|---|---|---|
| OpenFGA | `fga model test --tests store.fga.yaml` | Modelo, tuplas e asserções num arquivo; pega herança e exclusão erradas |
| SpiceDB | `zed validate cenario.yaml` | Schema, relações e `assertTrue`/`assertFalse`; pega precedência e exclusão |
| OPA | `opa test . -v` e `opa test --coverage` | Um teste por caso; a cobertura mostra as linhas da política que nenhum teste exercitou |
| Cedar | `cedar validate` e `cedar authorize` | A validação com schema recusa atributo opcional lido sem `has`; o `authorize` responde `ALLOW` ou `DENY` por caso |

> **Atenção:** compare sempre com `true` ou `false` explícito. No Rego, um teste que só exige `allow` deixa passar um resultado *undefined*; e uma suíte só com casos positivos aprova um modelo que libera demais.

Depois de gravar dados, um teste que confere o efeito precisa pedir leitura fresca: `HIGHER_CONSISTENCY` no OpenFGA, `fully_consistent` ou o ZedToken da escrita no SpiceDB. [OpenFGA — Query Consistency](https://openfga.dev/docs/interacting/consistency) · [SpiceDB — Consistency](https://authzed.com/docs/spicedb/concepts/consistency)

---

## 7. Como escolher

```mermaid
flowchart TD
  Q1{"A regra depende de quem está ligado a quê: pastas, grupos, compartilhamento?"}
  Q1 -->|"Sim"| Q2{"Precisa responder também 'o que esta pessoa pode ver?'"}
  Q2 -->|"Sim"| RB["OpenFGA ou SpiceDB"]
  Q2 -->|"Não"| Q3
  Q1 -->|"Não: depende de atributos"| Q3{"A mesma política vale fora da aplicação, em serviços e infraestrutura?"}
  Q3 -->|"Sim"| OPA["OPA"]
  Q3 -->|"Não"| Q4{"Quer validar a política contra um schema antes de publicar?"}
  Q4 -->|"Sim"| CE["Cedar"]
  Q4 -->|"Não"| OPA
```

*É um ponto de partida, não um veredito. Nada impede combinar: relações num motor, atributos em outro.*

> **Nota:** não há fonte independente comparando o desempenho dos quatro; os números publicados são dos próprios projetos. Escolha pela forma do problema e pela facilidade de testar o modelo, e meça no seu caso.

Para transformar o modelo em casos de teste do produto, siga para o [guia de testes de autorização](../controle-de-acesso-testes/). Para ver cada falha com o defeito montado, o [laboratório de defeitos](../laboratorio-de-defeitos/).

---

## Apêndice: os arquivos completos

Estes arquivos passaram no teste nativo de cada ferramenta contra o gabarito de 60 casos (5 pessoas × 4 documentos × 3 ações). **A** = administra, **E** = edita, **L** = lê.

| Pessoa | Documento A | Documento B | Documento C | Documento D |
|---|---|---|---|---|
| Luffy | A · E · L | A · E · L | A · E · L | A · E · L |
| Zoro | E · L | E · L | L | — |
| Nami | — | — | E · L | — |
| Robin | L | L | L | — |
| Sanji | — | L | — | — |

*23 dos 60 casos são permitidos. As 37 negações também entram nos testes: é nelas que um modelo que libera demais aparece.*

| Ferramenta | Versão testada | Resultado |
|---|---|---|
| OpenFGA | CLI `openfga/cli` | 60 de 60 checagens |
| SpiceDB | `zed` v1.2.1 | 60 asserções, sem erro |
| OPA | 1.23.2 | 60 de 60 testes |
| Cedar | CLI 4.15.0 | Políticas válidas contra o schema; 60 de 60 decisões |

### OpenFGA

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

O arquivo de teste, com as tuplas completas e o começo das asserções; as outras células seguem o mesmo formato. [OpenFGA — Testing Models](https://openfga.dev/docs/modeling/testing)

```yaml
name: cenario-da-trilha
model_file: model.fga
tuples:
  - { user: user:luffy, relation: member, object: group:admins }
  - { user: user:zoro, relation: member, object: group:devs }
  - { user: user:zoro, relation: member, object: group:auditores }
  - { user: user:nami, relation: member, object: group:financas }
  - { user: user:robin, relation: member, object: group:auditores }
  - { user: group:admins#member, relation: admin, object: folder:projetos }
  - { user: group:admins#member, relation: admin, object: folder:financeiro }
  - { user: group:devs#member, relation: editor, object: folder:projetos }
  - { user: group:financas#member, relation: editor, object: folder:financeiro }
  - { user: group:auditores#member, relation: viewer, object: folder:projetos }
  - { user: group:auditores#member, relation: viewer, object: document:c }
  - { user: user:sanji, relation: viewer, object: document:b }
  - { user: folder:projetos, relation: parent, object: document:a }
  - { user: folder:projetos, relation: parent, object: document:b }
  - { user: folder:financeiro, relation: parent, object: document:c }
  - { user: folder:financeiro, relation: parent, object: document:d }
  - { user: user:nami, relation: blocked, object: document:d }
tests:
  - name: matriz-60
    check:
      - user: user:luffy
        object: document:a
        assertions: { can_admin: true, can_edit: true, can_view: true }
      - user: user:nami
        object: document:d
        assertions: { editor: true, viewer: true, can_admin: false, can_edit: false, can_view: false }
      - user: user:zoro
        object: document:c
        assertions: { can_admin: false, can_edit: false, can_view: true }
```

### SpiceDB

```yaml
schema: |-
  definition user {}
  definition group {
    relation member: user | group#member
  }
  definition folder {
    relation admin: user | group#member
    relation editor: user | group#member
    relation viewer: user | group#member
    permission is_admin = admin
    permission is_editor = editor + is_admin
    permission is_viewer = viewer + is_editor
  }
  definition document {
    relation parent: folder
    relation blocked: user
    relation admin: user | group#member
    relation editor: user | group#member
    relation viewer: user | group#member
    permission is_admin = admin + parent->is_admin
    permission is_editor = editor + is_admin + parent->is_editor
    permission is_viewer = viewer + is_editor + parent->is_viewer
    permission can_admin = is_admin - blocked
    permission can_edit  = is_editor - blocked
    permission can_view  = is_viewer - blocked
  }
relationships: |-
  group:admins#member@user:luffy
  group:devs#member@user:zoro
  group:auditores#member@user:zoro
  group:financas#member@user:nami
  group:auditores#member@user:robin
  folder:projetos#admin@group:admins#member
  folder:financeiro#admin@group:admins#member
  folder:projetos#editor@group:devs#member
  folder:financeiro#editor@group:financas#member
  folder:projetos#viewer@group:auditores#member
  document:c#viewer@group:auditores#member
  document:b#viewer@user:sanji
  document:a#parent@folder:projetos
  document:b#parent@folder:projetos
  document:c#parent@folder:financeiro
  document:d#parent@folder:financeiro
  document:d#blocked@user:nami
assertions:
  assertTrue:
    - "document:c#can_edit@user:nami"
    - "document:c#can_view@user:zoro"
    - "document:b#can_view@user:sanji"
    - "document:d#is_editor@user:nami"
    - "document:d#is_viewer@user:nami"
  assertFalse:
    - "document:d#can_view@user:nami"
    - "document:c#can_edit@user:zoro"
    - "document:a#can_view@user:sanji"
```

*Trecho das asserções: o arquivo completo lista as 23 permissões em `assertTrue` e as 37 negações em `assertFalse`.*

### OPA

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

```json
{
  "membro_de": {
    "user:luffy": ["group:admins"],
    "user:zoro": ["group:devs", "group:auditores"],
    "user:nami": ["group:financas"],
    "user:robin": ["group:auditores"],
    "user:sanji": [],
    "group:admins": [], "group:devs": [], "group:auditores": [], "group:financas": []
  },
  "pai": {
    "document:a": "folder:projetos", "document:b": "folder:projetos",
    "document:c": "folder:financeiro", "document:d": "folder:financeiro"
  },
  "concessoes": [
    {"sujeito": "group:admins", "papel": "admin", "objeto": "folder:projetos"},
    {"sujeito": "group:admins", "papel": "admin", "objeto": "folder:financeiro"},
    {"sujeito": "group:devs", "papel": "editor", "objeto": "folder:projetos"},
    {"sujeito": "group:financas", "papel": "editor", "objeto": "folder:financeiro"},
    {"sujeito": "group:auditores", "papel": "viewer", "objeto": "folder:projetos"},
    {"sujeito": "group:auditores", "papel": "viewer", "objeto": "document:c"},
    {"sujeito": "user:sanji", "papel": "viewer", "objeto": "document:b"}
  ],
  "bloqueios": {"document:d": ["user:nami"]}
}
```

Um teste por célula, sempre com o valor explícito. [OPA — Policy Testing](https://www.openpolicyagent.org/docs/policy-testing)

```text
package authz_test

import data.authz.allow

test_nami_d_can_view if {
	allow == false with input as {"user": "nami", "doc": "d", "action": "can_view"}
}

test_zoro_c_can_view if {
	allow == true with input as {"user": "zoro", "doc": "c", "action": "can_view"}
}
```

As duas formas de "a menos que suspensos" da seção 5.4, com os testes que passaram:

```text
package neg

a if { input.user.dev; not input.user.suspenso }
b if { input.user.dev; input.user.suspenso == false }

package neg_test

import data.neg

test_a_libera_sem_campo if { neg.a with input as {"user": {"dev": true}} }
test_b_nega_sem_campo if { not neg.b with input as {"user": {"dev": true}} }
```

### Cedar

```text
entity Group in [Group];
entity User in [Group] { suspenso?: Bool };
entity Folder;
entity Document in [Folder] { blocked: Set<User>, sigilo?: Long };
action view, edit, admin appliesTo { principal: User, resource: Document };
```

```text
permit (principal in Group::"admins", action in [Action::"admin", Action::"edit", Action::"view"], resource in Folder::"projetos");
permit (principal in Group::"admins", action in [Action::"admin", Action::"edit", Action::"view"], resource in Folder::"financeiro");
permit (principal in Group::"devs", action in [Action::"edit", Action::"view"], resource in Folder::"projetos");
permit (principal in Group::"financas", action in [Action::"edit", Action::"view"], resource in Folder::"financeiro");
permit (principal in Group::"auditores", action == Action::"view", resource in Folder::"projetos");
permit (principal in Group::"auditores", action == Action::"view", resource == Document::"c");
permit (principal == User::"sanji", action == Action::"view", resource == Document::"b");

// Bloqueio: forbid vence qualquer permit
forbid (principal, action, resource is Document)
when { resource.blocked.contains(principal) };
```

Trecho das entidades, que ligam pessoas a grupos e documentos a pastas:

```json
[
  {"uid": {"type": "User", "id": "zoro"}, "attrs": {}, "parents": [{"type": "Group", "id": "devs"}, {"type": "Group", "id": "auditores"}]},
  {"uid": {"type": "Document", "id": "d"}, "attrs": {"blocked": [{"__entity": {"type": "User", "id": "nami"}}]}, "parents": [{"type": "Folder", "id": "financeiro"}]}
]
```

```text
cedar validate --schema schema.cedarschema --policies policies.cedar

cedar authorize --schema schema.cedarschema --policies policies.cedar \
  --entities entities.json \
  -l 'User::"nami"' -a 'Action::"view"' -r 'Document::"d"'
```

As duas políticas da seção 5.4:

```text
// forbid com erro: o Documento A não tem sigilo
forbid (principal, action, resource) when { resource.sigilo >= 3 };

// permit com erro: o Zoro não tem suspenso
permit (principal in Group::"devs", action == Action::"edit", resource in Folder::"projetos")
unless { principal.suspenso };
```

## Referências

- OpenFGA. [*Configuration Language*](https://openfga.dev/docs/configuration-language), [*Testing Models*](https://openfga.dev/docs/modeling/testing), [*Query Consistency*](https://openfga.dev/docs/interacting/consistency).
- AuthZed. [SpiceDB *Schema*](https://authzed.com/docs/spicedb/concepts/schema), [*Consistency*](https://authzed.com/docs/spicedb/concepts/consistency), [*Caveats*](https://authzed.com/docs/spicedb/concepts/caveats).
- OPA. [*Policy Language*](https://www.openpolicyagent.org/docs/policy-language), [*Policy Testing*](https://www.openpolicyagent.org/docs/policy-testing).
- Cedar. [*How Cedar authorization works*](https://docs.cedarpolicy.com/auth/authorization.html), [*Policy validation*](https://docs.cedarpolicy.com/policies/validation.html).
- CUTLER, J. et al. [*Cedar: A New Language for Expressive, Fast, Safe, and Analyzable Authorization*](https://arxiv.org/abs/2403.04651). OOPSLA, 2024.
- PANG, R. et al. [*Zanzibar: Google's Consistent, Global Authorization System*](https://www.usenix.org/conference/atc19/presentation/pang). USENIX ATC, 2019.
