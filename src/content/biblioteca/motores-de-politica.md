---
title: "Motores de política na prática: OpenFGA, SpiceDB, OPA e Cedar"
description: 'O mesmo cenário nas quatro ferramentas, com os arquivos completos, os testes nativos que passaram nos 60 casos e as armadilhas de cada linguagem.'
lang: pt-br
category: Desvendando o controle de acesso
track: Para ir além
trackStep: deep
draft: false
---

O [guia de conceitos de autorização](../controle-de-acesso-conceitos/) mostra trechos de quatro linguagens de política. Este guia mostra os arquivos inteiros. O cenário é o mesmo da trilha, e o resultado foi conferido nas ferramentas de verdade: os quatro motores dão exatamente a mesma matriz que os laboratórios.

| Ferramenta | Versão testada | Teste nativo | Resultado |
|---|---|---|---|
| OpenFGA | CLI `openfga/cli` | `fga model test --tests store.fga.yaml` | 60 de 60 checagens |
| SpiceDB | `zed` v1.2.1 | `zed validate cenario.yaml` | 60 asserções, sem erro |
| OPA | 1.23.2 | `opa test . -v` | 60 de 60 testes |
| Cedar | CLI 4.15.0 | `cedar validate` e `cedar authorize` | Políticas válidas contra o schema; 60 de 60 decisões |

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

## 1. O gabarito: 60 casos

São 5 pessoas × 4 documentos × 3 ações (administrar, editar, ler). A matriz abaixo é o oráculo de todos os testes deste guia. **A** = administra, **E** = edita, **L** = lê, **—** = nada.

| Pessoa | Documento A | Documento B | Documento C | Documento D |
|---|---|---|---|---|
| Luffy | A · E · L | A · E · L | A · E · L | A · E · L |
| Zoro | E · L | E · L | L | — |
| Nami | — | — | E · L | — |
| Robin | L | L | L | — |
| Sanji | — | L | — | — |

**23 dos 60 casos são permitidos.** Repare em três células, porque são elas que pegam defeitos:
- **Nami × D:** ela herda edição do Financeiro e está bloqueada. Testa a exceção.
- **Zoro × C:** ele lê como auditor, mas não edita. Testa a separação entre os dois grupos dele.
- **Sanji × B:** concessão direta, sem grupo. Testa o caminho mais curto.

Um teste que confira só as células permitidas não pega um modelo que libera demais. Por isso os quatro arquivos abaixo conferem as 60, inclusive as 37 negações.

## 2. OpenFGA

O modelo, em DSL `schema 1.1`. Cada relação de decisão (`can_*`) repete a exclusão do bloqueio:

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

O arquivo de teste junta o modelo, as tuplas do cenário e as asserções. Aqui, as tuplas completas e o começo da seção de testes (as outras pessoas seguem o mesmo formato, até cobrir as 60 células): [OpenFGA — Testing Models](https://openfga.dev/docs/modeling/testing)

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
        assertions: { can_admin: false, can_edit: false, can_view: false }
      - user: user:zoro
        object: document:c
        assertions: { can_admin: false, can_edit: false, can_view: true }
```

**A armadilha da exclusão local.** Acrescente ao teste uma checagem das relações intermediárias da Nami no D. Ela passa com `editor: true` e `viewer: true`, porque o `but not` só vale onde foi escrito. É o caso que prova que o PEP precisa perguntar `can_view`, nunca `viewer`.

```yaml
      - user: user:nami
        object: document:d
        assertions: { editor: true, viewer: true, can_edit: false, can_view: false }
```

**Consistência.** Logo depois de gravar uma tupla, um teste que confere o efeito deve pedir `HIGHER_CONSISTENCY`; o padrão, `MINIMIZE_LATENCY`, pode responder do cache. [OpenFGA — Query Consistency](https://openfga.dev/docs/interacting/consistency)

## 3. SpiceDB

No SpiceDB, relações (`relation`) guardam tuplas e permissões (`permission`) calculam. O arquivo de validação junta schema, relações e asserções: [SpiceDB — Schema](https://authzed.com/docs/spicedb/concepts/schema)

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

*Trecho das asserções: o arquivo testado lista as 23 permissões em `assertTrue` e as 37 negações em `assertFalse`. As duas linhas `is_*` da Nami mostram a mesma exclusão local do OpenFGA.*

**A armadilha da precedência.** No SpiceDB, a união (`+`) é calculada antes da interseção (`&`) e da exclusão (`-`). [SpiceDB — Schema](https://authzed.com/docs/spicedb/concepts/schema) Quem escreve `admin - blocked + editor` querendo dizer "admins não bloqueados, mais os editores" recebe outra coisa. O teste usou uma pessoa de sonda, `probe`, que é só `editor` do Documento C:

```text
permission prec_test = admin - blocked + editor
relationship: document:c#editor@user:probe
assertFalse: "document:c#prec_test@user:probe"
```

O `zed validate` passa com `assertFalse` e falha com `assertTrue`. A expressão é lida como `admin - (blocked + editor)`: o editor foi parar dentro da exclusão e perdeu o acesso. A regra prática é usar parênteses sempre que misturar operadores, ou separar em permissões intermediárias, como `can_edit = is_editor - blocked` acima.

**Consistência.** Para conferir um efeito logo depois de uma escrita, use `fully_consistent` ou o ZedToken devolvido pela escrita (`at_least_as_fresh`). As consultas, por padrão, usam `minimize_latency`. [SpiceDB — Consistency](https://authzed.com/docs/spicedb/concepts/consistency)

## 4. OPA e Rego

A política calcula um nível efetivo (ler = 1, editar = 2, administrar = 3) a partir das concessões que alcançam a pessoa, direto ou por grupo, no documento ou na pasta dele:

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

Os dados (`data.json`):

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

E um teste por célula, no formato abaixo. Cada teste compara com `true` ou `false` de forma explícita, para que um resultado *undefined* também reprove. [OPA — Policy Testing](https://www.openpolicyagent.org/docs/policy-testing)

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

**A armadilha do `graph.reachable`.** Repare nas quatro linhas de grupos com listas vazias no `membro_de`. Sem elas, o `graph.reachable` não percorre os grupos, porque só visita nós que existem como chave no grafo. Na primeira execução, sem essas linhas, os 23 testes de casos permitidos falharam: as permissões sumiram, e só as negações passavam. Uma política que "parece certa" e um conjunto de testes só com casos positivos de concessão direta não mostrariam isso.

**A armadilha do `not`.** Duas formas de escrever "devs, a menos que suspensos", testadas com uma pessoa **sem** o campo `suspenso`:

```text
package neg

a if { input.user.dev; not input.user.suspenso }
b if { input.user.dev; input.user.suspenso == false }
```

```text
package neg_test

import data.neg

test_a_libera_sem_campo if { neg.a with input as {"user": {"dev": true}} }
test_b_nega_sem_campo if { not neg.b with input as {"user": {"dev": true}} }
```

Os dois testes passam: a regra `a` **libera** quem não tem o campo, porque `not` de algo *undefined* é verdadeiro; a regra `b` exige o valor explícito e nega.

Para ver quais linhas da política os testes exercitaram, use `opa test --coverage`.

## 5. Cedar

O schema declara os tipos e os atributos. `suspenso?` e `sigilo?` são opcionais, e é isso que torna a validação útil:

```text
entity Group in [Group];
entity User in [Group] { suspenso?: Bool };
entity Folder;
entity Document in [Folder] { blocked: Set<User>, sigilo?: Long };
action view, edit, admin appliesTo { principal: User, resource: Document };
```

As políticas do cenário: sete `permit` e um `forbid`.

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

As entidades ligam pessoas a grupos e documentos a pastas. Trecho:

```json
[
  {"uid": {"type": "User", "id": "zoro"}, "attrs": {}, "parents": [{"type": "Group", "id": "devs"}, {"type": "Group", "id": "auditores"}]},
  {"uid": {"type": "Document", "id": "d"}, "attrs": {"blocked": [{"__entity": {"type": "User", "id": "nami"}}]}, "parents": [{"type": "Folder", "id": "financeiro"}]}
]
```

Os comandos: primeiro a validação, depois uma decisão por caso. [Cedar — Policy validation](https://docs.cedarpolicy.com/policies/validation.html)

```text
cedar validate --schema schema.cedarschema --policies policies.cedar

cedar authorize --schema schema.cedarschema --policies policies.cedar \
  --entities entities.json \
  -l 'User::"nami"' -a 'Action::"view"' -r 'Document::"d"'
```

A saída de `authorize` é `ALLOW` ou `DENY`. O teste lê essa palavra e compara com a linha do gabarito; um laço sobre os 60 casos fecha a matriz.

**A armadilha do `forbid` com erro.** Com esta política e o Documento A **sem** `sigilo`:

```text
permit (principal in Group::"devs", action in [Action::"edit", Action::"view"], resource in Folder::"projetos");

// Intenção: ninguém mexe em documento sigiloso.
forbid (principal, action, resource) when { resource.sigilo >= 3 };
```

| Comando | Resultado |
|---|---|
| `authorize` do Zoro editando o B (`sigilo = 5`) | `DENY` |
| `authorize` do Zoro editando o A (sem `sigilo`) | `ALLOW`, com o erro do `forbid` nos diagnósticos |
| `validate` com o schema | Recusa a política: `sigilo` é opcional e é lido sem checagem; sugere `resource has sigilo && …` |

O `forbid` que dá erro é ignorado, e o `permit` libera. A correção é a validação no pipeline e um PEP que trate erro nos diagnósticos como negação. [Cedar — How authorization works](https://docs.cedarpolicy.com/auth/authorization.html)

**A armadilha do `unless`.** A mesma regra "devs, a menos que suspensos", agora em Cedar, com o Zoro sem o atributo `suspenso`:

```text
permit (principal in Group::"devs", action == Action::"edit", resource in Folder::"projetos")
unless { principal.suspenso };
```

O resultado é `DENY`: a condição dá erro, e um `permit` com erro também é ignorado. É o lado oposto do Rego com `not`. A mesma intenção, escrita nas duas linguagens, falha para lados contrários quando falta o dado.

## 6. As armadilhas, lado a lado

| Armadilha | OpenFGA | SpiceDB | OPA/Rego | Cedar |
|---|---|---|---|---|
| Exceção só onde foi escrita | `but not` local à relação | `-` local à permissão | Depende de como o `deny` entra no `allow` | `forbid` é global |
| Precedência de operadores | — | `+` antes de `&` e `-`: `a - b + c` é `a - (b + c)` | — | — |
| Dado ausente | A tupla que falta some com a exceção | Idem; condicional quando falta contexto de *caveat* | `not` de *undefined* libera | `permit` com erro não vale; `forbid` com erro também não |
| Resultado não binário | — | Permissão condicional | *Undefined* sem `default` | Diagnósticos de erro ao lado de `ALLOW` |
| Proteção nativa | `fga model test` | `zed validate` | `opa test`, `--coverage` | `validate` com schema |

*Cada linha é um caso que vale entrar na suíte do modelo, antes de qualquer teste de interface.*

## 7. Como escolher

| Se o problema é… | Olhe primeiro para | Por quê |
|---|---|---|
| Compartilhamento, pastas, hierarquias, "quem pode ver isto?" em grande volume | OpenFGA ou SpiceDB | O modelo de tuplas do Zanzibar resolve herança e listagem |
| Regras sobre atributos da requisição, em vários serviços e na infraestrutura | OPA | Linguagem geral, dados de entrada livres |
| Políticas de aplicação que precisam ser revisadas, validadas e analisadas | Cedar | Schema, validação e verificação formal das propriedades |

> **Nota:** não há fonte independente comparando o desempenho das quatro ferramentas; os números publicados são dos próprios projetos. Escolha pela forma do problema e pela capacidade de testar o modelo, e meça no seu caso.

Para transformar estes arquivos em casos de teste do produto, volte ao [guia de testes de autorização](../controle-de-acesso-testes/).

## Referências

- OpenFGA. [*Configuration Language*](https://openfga.dev/docs/configuration-language), [*Testing Models*](https://openfga.dev/docs/modeling/testing), [*Query Consistency*](https://openfga.dev/docs/interacting/consistency).
- AuthZed. [SpiceDB *Schema*](https://authzed.com/docs/spicedb/concepts/schema), [*Consistency*](https://authzed.com/docs/spicedb/concepts/consistency), [*Caveats*](https://authzed.com/docs/spicedb/concepts/caveats).
- OPA. [*Policy Language*](https://www.openpolicyagent.org/docs/policy-language), [*Policy Testing*](https://www.openpolicyagent.org/docs/policy-testing).
- Cedar. [*How Cedar authorization works*](https://docs.cedarpolicy.com/auth/authorization.html), [*Policy validation*](https://docs.cedarpolicy.com/policies/validation.html).
- CUTLER, J. et al. [*Cedar: A New Language for Expressive, Fast, Safe, and Analyzable Authorization*](https://arxiv.org/abs/2403.04651). OOPSLA, 2024.
- PANG, R. et al. [*Zanzibar: Google's Consistent, Global Authorization System*](https://www.usenix.org/conference/atc19/presentation/pang). USENIX ATC, 2019.
