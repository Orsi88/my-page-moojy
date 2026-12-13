---
title: "Testes de autorização: mapeamento de regras, cenários e evidências"
description: 'Da regra à evidência: matriz como oráculo, técnicas de derivação, o catálogo de falhas convertido em casos e laboratórios com o defeito montado.'
lang: pt-br
category: Desvendando o controle de acesso
track: Autorização
trackStep: tests
draft: false
---

Uma decisão de autorização pode estar certa na matriz e errada no produto. O modelo nega a edição, e a API grava a alteração mesmo assim. Para descobrir onde a regra quebrou, escreva primeiro o resultado esperado e depois confira, em etapas separadas, a **decisão**, a **aplicação** da decisão e o **efeito** no dado.

Este guia usa os conceitos do [guia de conceitos de autorização](../controle-de-acesso-conceitos/): modelos, PEP e PDP, exclusões e o catálogo de falhas. Aqui eles viram casos de teste. Cada laboratório roda no navegador, sobre um modelo isolado, e vários já abrem com o defeito montado.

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

## Comece aqui: como eu testaria a aprovação de um pedido?

Pegue **uma ação** no portal de Compras. Nami está autenticada, tem o perfil Compras e pertence à Sunny. A regra confirmada pelo responsável é:

> **Regra do exemplo:** quem tem o perfil Compras aprova pedidos **pendentes** da **própria organização** até **R\$ 500,00, inclusive**. Se faltar qualquer condição, a aprovação não acontece.

Antes de testar, confirme duas coisas no seu sistema. Quem aprovou a regra, e se ela vale igual para a tela, a API e as integrações. E o que deve acontecer quando a aprovação é negada: o pedido fica igual, há registro de auditoria, alguém recebe aviso? Tudo isso vira resultado esperado.

Esse resultado esperado, junto com a fonte que o justifica, tem nome: **oráculo**. "A regra diz que nega, e quem disse foi o dono do processo" é um oráculo. "Hoje o sistema nega" não é: é só uma observação.

### Na unidade: uma condição por vez

Teste a decisão isolada, com dados fixos. Parta do caso permitido e mude **uma condição por vez**. Para dinheiro, use a unidade que o sistema usa (centavos, por exemplo) e teste os dois lados da fronteira.

| Caso | Única diferença em relação ao caso-base | Resultado |
|---|---|---|
| U1 | Caso-base: própria organização, perfil Compras, pendente, R\$ 500,00 | Permite |
| U2 | Valor de R\$ 499,99 | Permite |
| U3 | Valor de R\$ 500,01 | Nega |
| U4 | Pedido encerrado | Nega |
| U5 | Pessoa de outra organização | Nega |
| U6 | Pessoa sem o perfil Compras | Nega |

Cada negação de U3 a U6 isola **uma** condição. Se U5 negasse por dois motivos ao mesmo tempo (outra organização e pedido encerrado), um defeito na checagem de organização passaria despercebido: a outra condição negaria por ele.

**Laboratório do pedido de Compras.** As colunas são pedidos; as linhas, pessoas. A matriz mostra U1, U3, U4, U5 e U6 de uma vez.

**Preveja antes de abrir:** a Nami aprova o P1? E o P2? O Usopp, que tem o perfil Compras mas é da Merry, aprova algum pedido?

```lab
{"title":"Aprovação de pedidos no portal de Compras","start":"regra","variants":[{"id":"regra","label":"Regra aprovada","model":{"schemaVersion":1,"title":"Regra aprovada","description":"Aprova quem tem o perfil Compras, na própria organização, pedido pendente e valor até 500,00 (os valores estão em centavos).","adapter":"authorization","entityTypes":[{"id":"user","label":"Pessoa","color":"#628CC5","icon":"user"},{"id":"pedido","label":"Pedido","color":"#51936E","icon":"file"}],"relationTypes":[],"entities":[{"id":"nami","type":"user","label":"Nami","props":{"nome":"nami","perfil":"compras","org":"sunny"}},{"id":"zoro","type":"user","label":"Zoro","props":{"nome":"zoro","perfil":"dev","org":"sunny"}},{"id":"usopp","type":"user","label":"Usopp","props":{"nome":"usopp","perfil":"compras","org":"merry"}},{"id":"p1","type":"pedido","label":"P1 · 500,00","props":{"valor":50000,"estado":"pendente","org":"sunny","solicitante":"zoro"}},{"id":"p2","type":"pedido","label":"P2 · 500,01","props":{"valor":50001,"estado":"pendente","org":"sunny","solicitante":"zoro"}},{"id":"p3","type":"pedido","label":"P3 · encerrado","props":{"valor":50000,"estado":"encerrado","org":"sunny","solicitante":"zoro"}},{"id":"p4","type":"pedido","label":"P4 · outra org.","props":{"valor":10000,"estado":"pendente","org":"merry","solicitante":"usopp"}}],"relations":[],"rules":{"types":{"pedido":{"pode_aprovar":{"when":{"all":[{"eq":[{"subject":"perfil"},"compras"]},{"eq":[{"subject":"org"},{"object":"org"}]},{"eq":[{"object":"estado"},"pendente"]},{"le":[{"object":"valor"},50000]}]}}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"pedido","metric":["pode_aprovar"],"display":"all","labels":{"pode_aprovar":"Aprova"}}]}},{"id":"sod","label":"Quem pede não aprova","model":{"schemaVersion":1,"title":"Quem pede não aprova","description":"A mesma regra, mais uma condição: quem pediu não aprova o próprio pedido. P5 foi pedido pela Nami.","adapter":"authorization","entityTypes":[{"id":"user","label":"Pessoa","color":"#628CC5","icon":"user"},{"id":"pedido","label":"Pedido","color":"#51936E","icon":"file"}],"relationTypes":[],"entities":[{"id":"nami","type":"user","label":"Nami","props":{"nome":"nami","perfil":"compras","org":"sunny"}},{"id":"zoro","type":"user","label":"Zoro","props":{"nome":"zoro","perfil":"dev","org":"sunny"}},{"id":"usopp","type":"user","label":"Usopp","props":{"nome":"usopp","perfil":"compras","org":"merry"}},{"id":"p1","type":"pedido","label":"P1 · 500,00","props":{"valor":50000,"estado":"pendente","org":"sunny","solicitante":"zoro"}},{"id":"p2","type":"pedido","label":"P2 · 500,01","props":{"valor":50001,"estado":"pendente","org":"sunny","solicitante":"zoro"}},{"id":"p3","type":"pedido","label":"P3 · encerrado","props":{"valor":50000,"estado":"encerrado","org":"sunny","solicitante":"zoro"}},{"id":"p4","type":"pedido","label":"P4 · outra org.","props":{"valor":10000,"estado":"pendente","org":"merry","solicitante":"usopp"}},{"id":"p5","type":"pedido","label":"P5 · da Nami","props":{"valor":20000,"estado":"pendente","org":"sunny","solicitante":"nami"}}],"relations":[],"rules":{"types":{"pedido":{"pode_aprovar":{"when":{"all":[{"eq":[{"subject":"perfil"},"compras"]},{"eq":[{"subject":"org"},{"object":"org"}]},{"eq":[{"object":"estado"},"pendente"]},{"le":[{"object":"valor"},50000]},{"ne":[{"subject":"nome"},{"object":"solicitante"}]}]}}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"pedido","metric":["pode_aprovar"],"display":"all","labels":{"pode_aprovar":"Aprova"}}]}},{"id":"defeito","label":"Defeito: < no lugar de ≤","model":{"schemaVersion":1,"title":"Defeito: < no lugar de ≤","description":"Alguém escreveu \"valor < 500,00\". Qual caso da tabela pega o erro? E o pedido P6 chegou sem valor.","adapter":"authorization","entityTypes":[{"id":"user","label":"Pessoa","color":"#628CC5","icon":"user"},{"id":"pedido","label":"Pedido","color":"#51936E","icon":"file"}],"relationTypes":[],"entities":[{"id":"nami","type":"user","label":"Nami","props":{"nome":"nami","perfil":"compras","org":"sunny"}},{"id":"zoro","type":"user","label":"Zoro","props":{"nome":"zoro","perfil":"dev","org":"sunny"}},{"id":"usopp","type":"user","label":"Usopp","props":{"nome":"usopp","perfil":"compras","org":"merry"}},{"id":"p1","type":"pedido","label":"P1 · 500,00","props":{"valor":50000,"estado":"pendente","org":"sunny","solicitante":"zoro"}},{"id":"p2","type":"pedido","label":"P2 · 500,01","props":{"valor":50001,"estado":"pendente","org":"sunny","solicitante":"zoro"}},{"id":"p3","type":"pedido","label":"P3 · encerrado","props":{"valor":50000,"estado":"encerrado","org":"sunny","solicitante":"zoro"}},{"id":"p4","type":"pedido","label":"P4 · outra org.","props":{"valor":10000,"estado":"pendente","org":"merry","solicitante":"usopp"}},{"id":"p6","type":"pedido","label":"P6 · sem valor","props":{"estado":"pendente","org":"sunny","solicitante":"zoro"}}],"relations":[],"rules":{"types":{"pedido":{"pode_aprovar":{"when":{"all":[{"eq":[{"subject":"perfil"},"compras"]},{"eq":[{"subject":"org"},{"object":"org"}]},{"eq":[{"object":"estado"},"pendente"]},{"lt":[{"object":"valor"},50000]}]}}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"pedido","metric":["pode_aprovar"],"display":"all","labels":{"pode_aprovar":"Aprova"}}]}}]}
```

**Experimente:**
- **Regra aprovada:** em tela cheia, mude o `valor` do P2 para `49999` (R\$ 499,99, o caso U2). A célula vira. Depois troque o `perfil` da Nami para `dev`: ela perde tudo, como o Zoro.
- **Quem pede não aprova:** o P5 cumpre todas as condições de valor, estado e organização, mas foi pedido pela própria Nami. Uma regra de separação de funções nega.
- **Defeito: < no lugar de ≤:** alguém escreveu "valor < 500,00". A Nami perde o P1. Repare que **U2 continua passando** (499,99 é menor que 500,00 nas duas versões): só o caso no próprio limite, U1, pega o erro. E o P6 chegou sem valor: o motor responde "?". O que a sua API deve fazer com um "?"? Negar.

### Pela API: a decisão e o efeito

O teste unitário prova a regra. Ainda falta provar que a API **chama** a regra e que o pedido fica intacto quando a resposta é negar.

```steps
Crie dois pedidos **pendentes** da Sunny, iguais em tudo menos o valor: R\$ 500,00 em P1 e R\$ 500,01 em P2
Com a conta de teste da Nami, peça a aprovação de P1 pela operação do contrato. Confira a resposta de sucesso e consulte P1 de novo: ele deve estar **Aprovado**
Com a mesma conta, peça a aprovação de P2. Confira a recusa documentada e consulte P2 de novo: ele deve continuar **Pendente**
Confira também o que o contrato proíbe na negação, como um evento de aprovação emitido mesmo assim
Registre, para P1 e P2 separados: identidade de teste, valor, estado antes, resposta sanitizada, estado depois e identificador de correlação
```

**Exemplo de evidência de P2.** Estado inicial: Pendente, R\$ 500,01. Esperado: aprovação recusada e pedido Pendente. Observado: preencha depois de executar, com a resposta real e a consulta posterior. Se a resposta disser "negado" e o pedido aparecer como Aprovado, o caso falhou, e falhou na aplicação da decisão, não na regra.

### Um caso completo para usar de referência

**Caso AZ-01 · um centavo acima do limite.**

| Etapa | Ação | O que observar |
|---|---|---|
| 1 | Prepare a Nami com o perfil Compras e um pedido da Sunny, pendente, de R\$ 500,01 | Identidade, perfil, estado e organização corretos. O valor é a única condição que impede a aprovação |
| 2 | Confirme o estado inicial do pedido | Pendente |
| 3 | Peça a aprovação pela API do ambiente de teste | A recusa prevista no contrato |
| 4 | Consulte o pedido depois da tentativa | Continua Pendente. Se o contrato pede auditoria, a negação está registrada e não há evento de aprovação |
| 5 | Registre a evidência | Valor, identidade de teste, regra, resposta sanitizada, estados antes e depois |

Se AZ-01 falhar, compare com a unidade para saber **onde** procurar:

```mermaid
flowchart TD
  F["AZ-01 falhou: o pedido foi aprovado"] --> U{"O teste unitário com 500,01 nega?"}
  U -->|"Não"| R["Defeito na regra: confira o limite e o operador"]
  U -->|"Sim"| P{"A API enviou à decisão o valor e o estado corretos?"}
  P -->|"Não"| D["Defeito nos dados enviados ao PDP"]
  P -->|"Sim"| E["Defeito na aplicação: a API ignorou a negação"]
```

*Cada folha aponta uma camada diferente. Sem o teste unitário, as três falhas parecem a mesma.*

### O que ainda precisa de integração e interface

| Onde | Caso que vale executar | O que ele acrescenta |
|---|---|---|
| Integração | O serviço de decisão nega, ou fica indisponível | A aplicação interpreta a resposta conforme o contrato e preserva o pedido |
| Interface | Abra P1 e P2 com a mesma pessoa | O botão e a mensagem combinam com a regra aplicada no servidor |
| Ponta a ponta | A Nami perde o perfil depois de abrir o pedido e antes de confirmar | O fluxo respeita a política de revogação no momento da operação |

### Como saber se a cobertura está boa

Primeiro, cada condição que **pode negar sozinha** (valor, estado, organização e perfil) tem um caso próprio? Na regra monetária, são **três pontos de fronteira**: abaixo, no limite e acima. Depois, a API recebeu pelo menos um caso permitido e um negado de cada proteção relevante, com o estado conferido depois? Priorize os casos que poderiam alterar dados, expor outra organização ou manter uma concessão já revogada.

```kpi
Unitário | 6 de 6 | U1 a U6 | good
API | 2 de 5 | faltam estado, organização e perfil | warn
Fronteiras do valor | 3 de 3 | 499,99 · 500,00 · 500,01 | good
```

*Se você executou U1 a U6 e só P1 e P2 na API, é isso que você reporta. Boa cobertura começa por conseguir dizer o que ainda falta.* [ISTQB CTFL v4.0.1, §4.2](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)

## 1. Antes da matriz, descubra como o sistema decide

"Aqui é tudo por perfil" é uma ótima frase para encerrar uma reunião e uma péssima regra para começar um teste. O ponto de partida é uma operação concreta: um recurso, uma ação e duas identidades relevantes. Descubra o resultado esperado para cada uma, em quais condições, e de onde veio a expectativa.

| Investigue | Pergunte e registre |
|---|---|
| Identidades e vínculos | Pessoas, serviços e usuários externos. Equipe, organização, titularidade e vínculos herdados |
| Perfis e atribuições | O que cada perfil concede; quem concede ou revoga; acessos diretos, delegados e temporários |
| Recursos e ações | Módulo, registro, campo, anexo. Abrir, listar, exportar, editar e aprovar |
| Condições e exceções | Estado, valor, horário, dono, organização. Quem vence num conflito e o que acontece quando falta um dado |
| Decisão e aplicação | Onde a regra é decidida e onde é aplicada, inclusive API, lotes e integrações |
| Mudança e evidência | Expiração, transferência, revogação, prazo de propagação e registro auditável |
| Fonte do oráculo | Requisito, política em vigor ou decisão do responsável |

**De onde vem o oráculo.** Quando as fontes discordam, o caso não tem resultado esperado: tem uma pendência.

```mermaid
flowchart LR
  RQ["Requisito"] --> Q{"As fontes concordam?"}
  PO["Política em vigor"] --> Q
  DR["Decisão do responsável"] --> Q
  Q -->|"Sim"| OR["Oráculo do caso"]
  Q -->|"Não"| PE["Pendência: perguntar antes de testar"]
```

*Um oráculo sem fonte é a opinião de quem escreveu o teste.*

### Um sistema sem modelo formal

O portal de Compras não tem um motor de política declarado. O perfil Compras abre o módulo, a edição depende de quem criou o pedido e do estado, o limite de aprovação depende da pessoa e a exportação usa uma permissão própria. As regras estão espalhadas pelo produto. Mesmo assim dá para mapeá-las por decisão, guardando a fonte de cada expectativa e anotando à parte o comportamento observado.

| Cenário derivado | O que muda | Esperado para quem tem o perfil Compras |
|---|---|---|
| M1 | Pendente, R\$ 499,99 | Aprova |
| M2 | Pendente, R\$ 500,00 | Aprova |
| M3 | Pendente, R\$ 500,01 | Não aprova |
| M4 | Encerrado, R\$ 500,00 | Não aprova |
| M5 | Pendente, criado por outra pessoa | **Pendência:** ninguém confirmou se a autoria afeta a aprovação |

M2 e M3 isolam o limite monetário. M2 e M4 isolam o estado. M5 é uma pergunta de negócio e fica fora da contagem de casos até alguém responder. (No laboratório acima, a variante "Quem pede não aprova" mostra uma das respostas possíveis.)

## 2. O que cada camada prova

Comece por uma regra verificável. "O relatório é restrito" ainda deixa em aberto quem pode ler, quais registros entram numa lista e o que acontece quando a concessão expira. Preencha a primeira matriz com o que **deveria** acontecer segundo a regra aprovada, e só depois compare com o sistema. Uma combinação sem definição é pendência, não oráculo. [NIST SP 800-192](https://csrc.nist.gov/pubs/sp/800/192/final)

```mermaid
flowchart LR
  A["Regra aprovada"] --> B["Matriz esperada"]
  B --> C["Modelo decide"]
  C --> D["Serviço aplica"]
  D --> E["Efeito observado"]
  E --> F["Evidência"]
```

*Cada camada responde a uma pergunta diferente sobre a mesma operação.*

| Camada | Pergunta | Evidência |
|---|---|---|
| Requisito | A regra tem sujeito, recurso, ação, condições e exceções? | Regra revisada e versão de referência |
| Modelo | A decisão bate com o oráculo? | Asserção por caso e versão da política |
| Integração com o PDP | A aplicação trata negação, erro e falta de resposta como o contrato manda? | Decisão, diagnósticos e o que o PEP fez |
| API | A decisão controla a resposta e o efeito? | Resposta sanitizada e estado depois |
| Interface | A tela oferece só as ações que a API permite? | Estado da tela e operação registrada |
| Operação | A concessão foi revisada, revogada e auditada no prazo? | Registro da mudança e verificação posterior |

Por exemplo: se o Zoro só lê o Documento C, a checagem do modelo nega a edição; na API, a resposta é a do contrato e o documento continua igual; na interface, a ação de editar não aparece ou aparece desabilitada. São três evidências que se completam, e nenhuma substitui as outras.

### Um requisito em cinco alcances

Use M2 e M3: dois pedidos que diferem por um centavo, com perfil, organização e estado fixos.

| Alcance | Referência e negativo | Evidência |
|---|---|---|
| Unitário | O predicado com R\$ 500,00 e R\$ 500,01 | Permite no limite e nega acima, na unidade do contrato |
| Integração de componentes | As decisões ligadas ao comando de aprovação | O primeiro muda de estado; o segundo continua pendente |
| API | As duas operações com pedidos próprios de teste | Respostas do contrato, leitura posterior e registro correlacionado |
| Interface | Os dois pedidos abertos pela Nami | Ações coerentes com a API e mensagem certa se o valor mudar antes de confirmar |
| Entre sistemas | Valor e estado vindos de uma integração de teste | Fonte e versão dos dados registradas; mudança concorrente tratada como o contrato manda |

## 3. Técnicas sobre a matriz

A matriz de acesso é uma tabela de decisão: as condições são papéis, relações e atributos, e a ação é permitir ou negar. As técnicas do ISTQB se aplicam direto a ela. [ISTQB CTFL v4.0.1, §4.2](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)

| Técnica | Pergunta que responde | Cobertura |
|---|---|---|
| Tabela de decisão | Quais combinações de condições levam a resultados diferentes? | Regras (combinações) exercitadas |
| Partição de equivalência | Quem deveria receber o mesmo tratamento? | Partições exercitadas |
| Valor-limite | Onde a decisão muda de lado? | Pontos de fronteira exercitados |
| Transição de estados | O acesso muda certo ao longo do tempo? | Transições válidas exercitadas |

### 3.1 Tabela de decisão: separe as condições

No laboratório abaixo, o dono lê e edita, e o leitor só lê. Para uma pessoa e um documento, **ser dono** e **estar na lista de leitores** são condições independentes. Escreva as quatro combinações antes de clicar em qualquer célula.

| Regra | Dono | Leitor | Lê | Edita | No laboratório |
|---|---|---|---|---|---|
| D1 | Sim | Não | Permite | Permite | Luffy × A |
| D2 | Não | Sim | Permite | Nega | Zoro × A |
| D3 | Não | Não | Nega | Nega | Zoro × B |
| D4 | Sim | Sim | Permite | Permite | Variante "Dono e leitor": Luffy × A |

D4 testa a sobreposição de concessões. Repare que, na matriz, Luffy × A mostra "Edita · Lê" **em D1 e em D4**: o resultado é o mesmo. A diferença só aparece no caminho, quando você clica na célula: em D4 há dois caminhos para ler. Se no seu domínio a combinação for impossível, documente a restrição e teste que a entrada inválida é recusada.

**Preveja antes de abrir:** o que a célula Zoro × B mostra?

```lab
{"title":"Tabela de decisão de leitura e edição","start":"referencia","variants":[{"id":"referencia","label":"Concessões de referência","model":{"schemaVersion":1,"title":"Concessões de referência","description":"Compare dono, leitor e pessoa sem vínculo.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"owner","source":["user"],"target":["document"],"label":"dono"},{"id":"reader","source":["user"],"target":["document"],"label":"leitor"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"}],"relations":[{"id":"luffy-owner-doc_a","type":"owner","source":"luffy","target":"doc_a"},{"id":"zoro-reader-doc_a","type":"reader","source":"zoro","target":"doc_a"},{"id":"nami-owner-doc_b","type":"owner","source":"nami","target":"doc_b"}],"rules":{"types":{"document":{"owner":"direct","reader":"direct","can_edit":{"computed":"owner"},"can_view":{"union":[{"computed":"reader"},{"computed":"owner"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]},{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_edit","can_view"],"display":"all","labels":{"can_edit":"Edita","can_view":"Lê"}}]}},{"id":"sobreposta","label":"Dono e leitor","model":{"schemaVersion":1,"title":"Dono e leitor","description":"Luffy recebe uma segunda concessão em A.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"owner","source":["user"],"target":["document"],"label":"dono"},{"id":"reader","source":["user"],"target":["document"],"label":"leitor"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"}],"relations":[{"id":"luffy-owner-doc_a","type":"owner","source":"luffy","target":"doc_a"},{"id":"zoro-reader-doc_a","type":"reader","source":"zoro","target":"doc_a"},{"id":"nami-owner-doc_b","type":"owner","source":"nami","target":"doc_b"},{"id":"luffy-reader-doc_a","type":"reader","source":"luffy","target":"doc_a"}],"rules":{"types":{"document":{"owner":"direct","reader":"direct","can_edit":{"computed":"owner"},"can_view":{"union":[{"computed":"reader"},{"computed":"owner"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]},{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_edit","can_view"],"display":"all","labels":{"can_edit":"Edita","can_view":"Lê"}}]}}]}
```

### 3.2 Partições: quem deveria ser tratado igual

Escolha um representante de cada grupo que deveria receber o mesmo tratamento: isso é a **partição de equivalência**. Dois leitores do mesmo documento estão na mesma partição. Um leitor de **outro** documento não: ele testa se a concessão ficou presa ao recurso certo. No produto real, inclua também sessão ausente, recurso inexistente e atributo inválido quando o contrato tratar deles.

| Dimensão | Partições iniciais | Cruzamento prioritário |
|---|---|---|
| Sujeito | Dono, leitor, sem vínculo, outra organização, anônimo | Leitor × editar |
| Recurso | Documento da concessão, outro documento | Mesmo leitor × outro recurso |
| Ação | Ler, editar | Mesmo documento × duas ações |
| Ambiente | Dentro da janela, fora da janela, atributo ausente | Mesmo sujeito e recurso × limite da janela |

Cobrir cada partição uma vez evita repetição, mas as interações decisivas precisam estar explícitas. Se o único teste de edição usa o dono, a suíte deixa passar uma edição indevida concedida ao leitor.

### 3.3 Valor-limite: os dois lados de cada fronteira

No exemplo, a hora é um número inteiro de 0 a 23, e a leitura vale das 8h até **antes** das 18h. Fixe a pessoa, o documento e a ação para isolar o efeito da hora.

$$
\operatorname{ler}(h)=
\begin{cases}
1, & 8\leq h <18\\
0, & h<8\text{ ou }h\geq18
\end{cases}
$$

**Decisão esperada nos seis horários do exercício**, com 1 para permitir e 0 para negar:

```chart
{"type":"bar","title":"Bordas da janela de leitura","labels":["7h","8h","9h","17h","18h","19h"],"series":[{"name":"Decisão esperada","values":[0,1,1,1,0,0]}]}
```

As bordas são 7/8 e 17/18. Um `<=` no lugar do `<` muda só a coluna das 18h; um `>` no lugar do `>=` muda só a das 8h. Por isso os dois lados de cada borda entram na suíte.

**Laboratório de valores-limite.** Em tela cheia, mude a `hora` no contexto para 7, 8, 17 e 18 e confira a matriz contra o gráfico.

```lab
{"title":"Valores-limite da janela de leitura","variants":[{"id":"janela","label":"Janela 8h–18h","model":{"schemaVersion":1,"title":"Janela de leitura","description":"A regra: lê das 8h até antes das 18h. Mude a hora no contexto (7, 8, 17, 18) e veja a matriz.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"owner","source":["user"],"target":["document"],"label":"dono"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"}],"relations":[],"rules":{"context":{"hora":7},"types":{"document":{"owner":"direct","can_view":{"when":{"all":[{"ge":[{"context":"hora"},8]},{"lt":[{"context":"hora"},18]}]}}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_view"],"display":"all","labels":{"can_view":"Lê"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}}]}
```

No produto, use a precisão do relógio do contrato. Se ele resolve segundos, exercite o segundo anterior, o instante exato e o segundo seguinte. Atributo ausente e malformado são casos à parte (seção 5).

## 4. Teste o modelo antes de depender da interface

Um modelo de autorização é código, e código tem defeito. A NIST separa a verificação do **modelo** do teste da **implementação** e classifica os defeitos do modelo em quatro tipos: vazamento de privilégio, bloqueio de privilégio, herança cíclica e conflito. [NIST SP 800-192, §3.2](https://csrc.nist.gov/pubs/sp/800/192/final)

O oráculo do modelo deve cobrir todas as combinações das variáveis da regra. No cenário da trilha são 5 pessoas × 4 documentos × 3 permissões = **60 casos**. É pouco para um computador e muito para uma pessoa clicando, então eles vão num arquivo.

| Ferramenta | O que versionar | Comando |
|---|---|---|
| OpenFGA | Modelo, tuplas e asserções num `.fga.yaml` | `fga model test --tests store.fga.yaml` |
| SpiceDB | Schema, relações e `assertions` num YAML | `zed validate arquivo.yaml` |
| OPA | Política e regras `test_*` em `*_test.rego` | `opa test . -v` (com `--coverage` para ver as linhas avaliadas) |
| Cedar | Schema, políticas e entidades | Validação contra o schema e a CLI `authorize` por caso |

**OpenFGA.** Trecho da seção `tests` de um arquivo com o modelo e as tuplas do cenário. Ele pergunta a relação **de decisão**, `can_view`, nunca `viewer` (seção 5). [OpenFGA — Testing Models](https://openfga.dev/docs/modeling/testing)

```yaml
tests:
  - name: exclusao-local
    check:
      - user: user:nami
        object: document:d
        assertions:
          can_view: false
      - user: user:nami
        object: document:c
        assertions:
          can_view: true
```

**OPA.** Para uma política que devolve um booleano, escreva uma asserção explícita para cada resultado. Com `allow == false`, o teste de negação também falha se a decisão vier *undefined*, e não só se vier `true`. O exemplo supõe que `data.documentos.allow` leia as três propriedades mostradas. [OPA — Policy Testing](https://www.openpolicyagent.org/docs/policy-testing)

```text
package documentos_test

import data.documentos.allow

test_leitor_pode_ler if {
    allow == true with input as {"papel": "leitor", "acao": "ler", "mesma_org": true}
}

test_leitor_nao_pode_editar if {
    allow == false with input as {"papel": "leitor", "acao": "editar", "mesma_org": true}
}
```

> **Nota:** ao montar o cenário da trilha em Rego, mais de 20 dos 60 casos falharam na primeira execução. O `graph.reachable` só percorre nós que existem como chave no grafo, e os grupos não estavam lá. Nenhum caso isolado mostraria isso de forma óbvia; a matriz inteira mostrou. O código completo está no guia [Motores de política na prática](../motores-de-politica/).

### 4.1 Mutação: a suíte pega uma regra errada?

Teste de mutação é estragar a regra de propósito e ver se algum teste falha. A NIST propõe inverter uma decisão de permitir para negar (ou o contrário) e conferir se os requisitos detectam a mudança. Se nenhum teste falhar, a suíte não protege aquela regra. [NIST SP 800-192, §5.4](https://csrc.nist.gov/pubs/sp/800/192/final)

No laboratório, a política mutada passou a deixar ler sem concessão. **Preveja:** qual das regras D1 a D4 detecta a mutação?

```lab
{"title":"Mutação da decisão de leitura","start":"correta","variants":[{"id":"correta","label":"Política de referência","model":{"schemaVersion":1,"title":"Política de referência","description":"Somente leitor ou dono pode ler.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"owner","source":["user"],"target":["document"],"label":"dono"},{"id":"reader","source":["user"],"target":["document"],"label":"leitor"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"}],"relations":[{"id":"luffy-owner-doc_a","type":"owner","source":"luffy","target":"doc_a"},{"id":"zoro-reader-doc_a","type":"reader","source":"zoro","target":"doc_a"},{"id":"nami-owner-doc_b","type":"owner","source":"nami","target":"doc_b"}],"rules":{"types":{"document":{"owner":"direct","reader":"direct","can_edit":{"computed":"owner"},"can_view":{"union":[{"computed":"reader"},{"computed":"owner"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]},{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_edit","can_view"],"display":"all","labels":{"can_edit":"Edita","can_view":"Lê"}}]}},{"id":"alterada","label":"Política mutada","model":{"schemaVersion":1,"title":"Política mutada","description":"Mutação didática: a leitura passou a ser permitida sem concessão.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"owner","source":["user"],"target":["document"],"label":"dono"},{"id":"reader","source":["user"],"target":["document"],"label":"leitor"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"}],"relations":[{"id":"luffy-owner-doc_a","type":"owner","source":"luffy","target":"doc_a"},{"id":"zoro-reader-doc_a","type":"reader","source":"zoro","target":"doc_a"},{"id":"nami-owner-doc_b","type":"owner","source":"nami","target":"doc_b"}],"rules":{"types":{"document":{"owner":"direct","reader":"direct","can_edit":{"computed":"owner"},"can_view":{"when":{"eq":[1,1]}}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_edit","can_view"],"display":"all","labels":{"can_edit":"Edita","can_view":"Lê"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}}]}
```

```kpi
Política de referência | D3 nega | Zoro × B sem vínculo | good
Política mutada | D3 permite | a leitura vazou | bad
Teste que detectou | D3 | D1 e D2 continuam passando | warn
```

*Só o caso negativo pega este vazamento. Uma suíte só com casos positivos passaria inteira.*

## 5. Negações, exclusões e falha do decisor

"Negado" pode significar três coisas diferentes, e cada uma tem um teste próprio.

| Tipo de negação | Exemplo | Oráculo |
|---|---|---|
| Por ausência de concessão | O Zoro não tem nenhuma relação com o Documento D | Nega, porque nada permite (negar por padrão) |
| Por exceção ou conflito | A Nami herda edição do Financeiro, mas está bloqueada no D | Nega, porque a exceção vence a concessão |
| Por falha do decisor | O PDP não responde, responde com erro ou não consegue avaliar uma condição | Nega, porque o PEP não pode tratar "não sei" como "sim" |

### 5.1 A exclusão é local

Uma relação intermediária pode continuar verdadeira mesmo quando a decisão final é negar. No cenário, a Nami herda edição e leitura do Financeiro e tem uma exceção só no Documento D. É a relação **de decisão** (`can_view`) que deve ser testada.

```mermaid
flowchart LR
  N["Nami"] -->|"membro"| G["Finanças"]
  G -->|"editor"| F["Pasta Financeiro"]
  F -->|"contém"| C["Documento C"]
  F -->|"contém"| D["Documento D"]
  N -. "bloqueada em" .-> D
```

*O caminho herdado chega ao C e ao D. O bloqueio está só no D. Quem perguntar `viewer` em vez de `can_view` recebe "sim".*

**Laboratório do caminho de acesso.** Compare a visão inicial, a variante sem a exclusão e a revogação da Nami em Finanças. Clique na célula Nami × D para ver o caminho que existe e o bloqueio que o anula.

```lab
{"title":"Exclusão local e revogação por herança","start":"inicial","variants":[{"id":"inicial","label":"Exclusão local","model":{"schemaVersion":1,"title":"Exclusão local","description":"Nami pode ler C, mas não D.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"group","label":"Grupo","color":"#9876BD","icon":"users"},{"id":"folder","label":"Pasta","color":"#C8A259","icon":"folder"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","group"],"target":["group"],"label":"membro","sourceRelation":["member"]},{"id":"admin","source":["user","group"],"target":["folder","document"],"label":"admin","sourceRelation":["member"]},{"id":"editor","source":["user","group"],"target":["folder","document"],"label":"editor","sourceRelation":["member"]},{"id":"viewer","source":["user","group"],"target":["folder","document"],"label":"leitor","sourceRelation":["member"]},{"id":"parent","source":["folder"],"target":["document"],"label":"contém"},{"id":"blocked","source":["user"],"target":["document"],"label":"bloqueado","style":"dashed"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"robin","type":"user","label":"Robin"},{"id":"sanji","type":"user","label":"Sanji"},{"id":"admins","type":"group","label":"Admins"},{"id":"devs","type":"group","label":"Devs"},{"id":"financas","type":"group","label":"Finanças"},{"id":"auditores","type":"group","label":"Auditores"},{"id":"projetos","type":"folder","label":"Projetos"},{"id":"financeiro","type":"folder","label":"Financeiro"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"},{"id":"doc_c","type":"document","label":"Documento C"},{"id":"doc_d","type":"document","label":"Documento D"}],"relations":[{"id":"luffy-member-admins","type":"member","source":"luffy","target":"admins"},{"id":"zoro-member-devs","type":"member","source":"zoro","target":"devs"},{"id":"zoro-member-auditores","type":"member","source":"zoro","target":"auditores"},{"id":"nami-member-financas","type":"member","source":"nami","target":"financas"},{"id":"robin-member-auditores","type":"member","source":"robin","target":"auditores"},{"id":"admins.member-admin-projetos","type":"admin","source":"admins","target":"projetos","sourceRelation":"member"},{"id":"admins.member-admin-financeiro","type":"admin","source":"admins","target":"financeiro","sourceRelation":"member"},{"id":"devs.member-editor-projetos","type":"editor","source":"devs","target":"projetos","sourceRelation":"member"},{"id":"financas.member-editor-financeiro","type":"editor","source":"financas","target":"financeiro","sourceRelation":"member"},{"id":"auditores.member-viewer-projetos","type":"viewer","source":"auditores","target":"projetos","sourceRelation":"member"},{"id":"auditores.member-viewer-doc_c","type":"viewer","source":"auditores","target":"doc_c","sourceRelation":"member"},{"id":"sanji-viewer-doc_b","type":"viewer","source":"sanji","target":"doc_b"},{"id":"projetos-parent-doc_a","type":"parent","source":"projetos","target":"doc_a"},{"id":"projetos-parent-doc_b","type":"parent","source":"projetos","target":"doc_b"},{"id":"financeiro-parent-doc_c","type":"parent","source":"financeiro","target":"doc_c"},{"id":"financeiro-parent-doc_d","type":"parent","source":"financeiro","target":"doc_d"},{"id":"nami-blocked-doc_d","type":"blocked","source":"nami","target":"doc_d"}],"rules":{"types":{"folder":{"admin":"direct","editor":{"union":["direct",{"computed":"admin"}]},"viewer":{"union":["direct",{"computed":"editor"}]}},"document":{"admin":{"union":["direct",{"from":"parent","relation":"admin"}]},"editor":{"union":["direct",{"computed":"admin"},{"from":"parent","relation":"editor"}]},"viewer":{"union":["direct",{"computed":"editor"},{"from":"parent","relation":"viewer"}]},"can_admin":{"exclusion":[{"computed":"admin"},{"computed":"blocked"}]},"can_edit":{"exclusion":[{"computed":"editor"},{"computed":"blocked"}]},"can_view":{"exclusion":[{"computed":"viewer"},{"computed":"blocked"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","group","folder","document"]},{"id":"access","kind":"matrix","rows":"user","columns":"document","metric":["can_admin","can_edit","can_view"],"label":"Matriz de acesso","display":"all","labels":{"can_admin":"Administra","can_edit":"Edita","can_view":"Lê"}}]}},{"id":"sem-exclusao","label":"Sem exclus?o","model":{"schemaVersion":1,"title":"Sem exclus?o","description":"O bloqueio local de Nami em D foi retirado.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"group","label":"Grupo","color":"#9876BD","icon":"users"},{"id":"folder","label":"Pasta","color":"#C8A259","icon":"folder"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","group"],"target":["group"],"label":"membro","sourceRelation":["member"]},{"id":"admin","source":["user","group"],"target":["folder","document"],"label":"admin","sourceRelation":["member"]},{"id":"editor","source":["user","group"],"target":["folder","document"],"label":"editor","sourceRelation":["member"]},{"id":"viewer","source":["user","group"],"target":["folder","document"],"label":"leitor","sourceRelation":["member"]},{"id":"parent","source":["folder"],"target":["document"],"label":"contém"},{"id":"blocked","source":["user"],"target":["document"],"label":"bloqueado","style":"dashed"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"robin","type":"user","label":"Robin"},{"id":"sanji","type":"user","label":"Sanji"},{"id":"admins","type":"group","label":"Admins"},{"id":"devs","type":"group","label":"Devs"},{"id":"financas","type":"group","label":"Finanças"},{"id":"auditores","type":"group","label":"Auditores"},{"id":"projetos","type":"folder","label":"Projetos"},{"id":"financeiro","type":"folder","label":"Financeiro"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"},{"id":"doc_c","type":"document","label":"Documento C"},{"id":"doc_d","type":"document","label":"Documento D"}],"relations":[{"id":"luffy-member-admins","type":"member","source":"luffy","target":"admins"},{"id":"zoro-member-devs","type":"member","source":"zoro","target":"devs"},{"id":"zoro-member-auditores","type":"member","source":"zoro","target":"auditores"},{"id":"nami-member-financas","type":"member","source":"nami","target":"financas"},{"id":"robin-member-auditores","type":"member","source":"robin","target":"auditores"},{"id":"admins.member-admin-projetos","type":"admin","source":"admins","target":"projetos","sourceRelation":"member"},{"id":"admins.member-admin-financeiro","type":"admin","source":"admins","target":"financeiro","sourceRelation":"member"},{"id":"devs.member-editor-projetos","type":"editor","source":"devs","target":"projetos","sourceRelation":"member"},{"id":"financas.member-editor-financeiro","type":"editor","source":"financas","target":"financeiro","sourceRelation":"member"},{"id":"auditores.member-viewer-projetos","type":"viewer","source":"auditores","target":"projetos","sourceRelation":"member"},{"id":"auditores.member-viewer-doc_c","type":"viewer","source":"auditores","target":"doc_c","sourceRelation":"member"},{"id":"sanji-viewer-doc_b","type":"viewer","source":"sanji","target":"doc_b"},{"id":"projetos-parent-doc_a","type":"parent","source":"projetos","target":"doc_a"},{"id":"projetos-parent-doc_b","type":"parent","source":"projetos","target":"doc_b"},{"id":"financeiro-parent-doc_c","type":"parent","source":"financeiro","target":"doc_c"},{"id":"financeiro-parent-doc_d","type":"parent","source":"financeiro","target":"doc_d"}],"rules":{"types":{"folder":{"admin":"direct","editor":{"union":["direct",{"computed":"admin"}]},"viewer":{"union":["direct",{"computed":"editor"}]}},"document":{"admin":{"union":["direct",{"from":"parent","relation":"admin"}]},"editor":{"union":["direct",{"computed":"admin"},{"from":"parent","relation":"editor"}]},"viewer":{"union":["direct",{"computed":"editor"},{"from":"parent","relation":"viewer"}]},"can_admin":{"exclusion":[{"computed":"admin"},{"computed":"blocked"}]},"can_edit":{"exclusion":[{"computed":"editor"},{"computed":"blocked"}]},"can_view":{"exclusion":[{"computed":"viewer"},{"computed":"blocked"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","group","folder","document"]},{"id":"access","kind":"matrix","rows":"user","columns":"document","metric":["can_admin","can_edit","can_view"],"label":"Matriz de acesso","display":"all","labels":{"can_admin":"Administra","can_edit":"Edita","can_view":"Lê"}}]}},{"id":"revogada","label":"Filia??o revogada","model":{"schemaVersion":1,"title":"Filia??o revogada","description":"Nami saiu de Finanças. A concessão direta de Sanji foi preservada.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"group","label":"Grupo","color":"#9876BD","icon":"users"},{"id":"folder","label":"Pasta","color":"#C8A259","icon":"folder"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","group"],"target":["group"],"label":"membro","sourceRelation":["member"]},{"id":"admin","source":["user","group"],"target":["folder","document"],"label":"admin","sourceRelation":["member"]},{"id":"editor","source":["user","group"],"target":["folder","document"],"label":"editor","sourceRelation":["member"]},{"id":"viewer","source":["user","group"],"target":["folder","document"],"label":"leitor","sourceRelation":["member"]},{"id":"parent","source":["folder"],"target":["document"],"label":"contém"},{"id":"blocked","source":["user"],"target":["document"],"label":"bloqueado","style":"dashed"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"robin","type":"user","label":"Robin"},{"id":"sanji","type":"user","label":"Sanji"},{"id":"admins","type":"group","label":"Admins"},{"id":"devs","type":"group","label":"Devs"},{"id":"financas","type":"group","label":"Finanças"},{"id":"auditores","type":"group","label":"Auditores"},{"id":"projetos","type":"folder","label":"Projetos"},{"id":"financeiro","type":"folder","label":"Financeiro"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"},{"id":"doc_c","type":"document","label":"Documento C"},{"id":"doc_d","type":"document","label":"Documento D"}],"relations":[{"id":"luffy-member-admins","type":"member","source":"luffy","target":"admins"},{"id":"zoro-member-devs","type":"member","source":"zoro","target":"devs"},{"id":"zoro-member-auditores","type":"member","source":"zoro","target":"auditores"},{"id":"robin-member-auditores","type":"member","source":"robin","target":"auditores"},{"id":"admins.member-admin-projetos","type":"admin","source":"admins","target":"projetos","sourceRelation":"member"},{"id":"admins.member-admin-financeiro","type":"admin","source":"admins","target":"financeiro","sourceRelation":"member"},{"id":"devs.member-editor-projetos","type":"editor","source":"devs","target":"projetos","sourceRelation":"member"},{"id":"financas.member-editor-financeiro","type":"editor","source":"financas","target":"financeiro","sourceRelation":"member"},{"id":"auditores.member-viewer-projetos","type":"viewer","source":"auditores","target":"projetos","sourceRelation":"member"},{"id":"auditores.member-viewer-doc_c","type":"viewer","source":"auditores","target":"doc_c","sourceRelation":"member"},{"id":"sanji-viewer-doc_b","type":"viewer","source":"sanji","target":"doc_b"},{"id":"projetos-parent-doc_a","type":"parent","source":"projetos","target":"doc_a"},{"id":"projetos-parent-doc_b","type":"parent","source":"projetos","target":"doc_b"},{"id":"financeiro-parent-doc_c","type":"parent","source":"financeiro","target":"doc_c"},{"id":"financeiro-parent-doc_d","type":"parent","source":"financeiro","target":"doc_d"},{"id":"nami-blocked-doc_d","type":"blocked","source":"nami","target":"doc_d"}],"rules":{"types":{"folder":{"admin":"direct","editor":{"union":["direct",{"computed":"admin"}]},"viewer":{"union":["direct",{"computed":"editor"}]}},"document":{"admin":{"union":["direct",{"from":"parent","relation":"admin"}]},"editor":{"union":["direct",{"computed":"admin"},{"from":"parent","relation":"editor"}]},"viewer":{"union":["direct",{"computed":"editor"},{"from":"parent","relation":"viewer"}]},"can_admin":{"exclusion":[{"computed":"admin"},{"computed":"blocked"}]},"can_edit":{"exclusion":[{"computed":"editor"},{"computed":"blocked"}]},"can_view":{"exclusion":[{"computed":"viewer"},{"computed":"blocked"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","group","folder","document"]},{"id":"access","kind":"matrix","rows":"user","columns":"document","metric":["can_admin","can_edit","can_view"],"label":"Matriz de acesso","display":"all","labels":{"can_admin":"Administra","can_edit":"Edita","can_view":"Lê"}}]}}]}
```

| Caso | Mudança no modelo | Esperado |
|---|---|---|
| N1 | Nenhuma | A Nami lê o C e não lê o D |
| N2 | Tirar o bloqueio do D | A Nami passa a ler o D pela herança |
| N3 | Tirar a Nami de Finanças | A Nami perde também o C |
| N4 | A mesma revogação de N3 | O Sanji continua lendo o B: a concessão dele é direta |

N4 é um caso de **não regressão**: ele prova que a revogação não levou junto quem não devia.

### 5.2 Quando falta um dado

Regras do tipo "permitir, **a menos que**…" são perigosas quando o dado da exceção não chega. A XACML chama isso de regra negativa e dá o exemplo: "permitir, a menos que o sujeito seja um risco de crédito" libera todo mundo se o PDP não souber o atributo. [XACML 3.0, §9.1.7](http://docs.oasis-open.org/xacml/3.0/xacml-3.0-core-spec-os-en.html)

A regra do laboratório: **Devs editam, a menos que estejam suspensos; documentos de sigilo 3 ou mais ficam fora.** O motor do laboratório usa lógica de três valores: quando não consegue avaliar, responde "?". Cada ferramenta real resolve esse "?" de um jeito, e é aí que mora o defeito.

**Preveja antes de abrir:** o Usopp chega sem o campo `suspenso`. Ele edita o Documento A?

```lab
{"title":"Negação com dado ausente","start":"completo","variants":[{"id":"completo","label":"Dados completos","model":{"schemaVersion":1,"title":"Dados completos","description":"Todo mundo tem \"suspenso\" e todo documento tem \"sigilo\". Só o Zoro edita, e só o A.","adapter":"authorization","entityTypes":[{"id":"user","label":"Pessoa","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[],"entities":[{"id":"zoro","type":"user","label":"Zoro","props":{"dev":true,"suspenso":false}},{"id":"sanji","type":"user","label":"Sanji","props":{"dev":true,"suspenso":true}},{"id":"usopp","type":"user","label":"Usopp","props":{"dev":true,"suspenso":false}},{"id":"doc_a","type":"document","label":"Documento A","props":{"sigilo":1}},{"id":"doc_b","type":"document","label":"Documento B","props":{"sigilo":5}}],"relations":[],"rules":{"types":{"document":{"can_edit":{"exclusion":[{"when":{"eq":[{"subject":"dev"},true]}},{"union":[{"when":{"eq":[{"subject":"suspenso"},true]}},{"when":{"ge":[{"object":"sigilo"},3]}}]}]}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_edit"],"display":"all","labels":{"can_edit":"Edita"}}]}},{"id":"sem-suspenso","label":"Pessoa sem \"suspenso\"","model":{"schemaVersion":1,"title":"Pessoa sem \"suspenso\"","description":"O Usopp chegou sem o campo \"suspenso\". O laboratório responde \"?\". No Rego com \"not\", ele editaria; no Cedar com \"unless\", não.","adapter":"authorization","entityTypes":[{"id":"user","label":"Pessoa","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[],"entities":[{"id":"zoro","type":"user","label":"Zoro","props":{"dev":true,"suspenso":false}},{"id":"sanji","type":"user","label":"Sanji","props":{"dev":true,"suspenso":true}},{"id":"usopp","type":"user","label":"Usopp","props":{"dev":true}},{"id":"doc_a","type":"document","label":"Documento A","props":{"sigilo":1}},{"id":"doc_b","type":"document","label":"Documento B","props":{"sigilo":5}}],"relations":[],"rules":{"types":{"document":{"can_edit":{"exclusion":[{"when":{"eq":[{"subject":"dev"},true]}},{"union":[{"when":{"eq":[{"subject":"suspenso"},true]}},{"when":{"ge":[{"object":"sigilo"},3]}}]}]}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_edit"],"display":"all","labels":{"can_edit":"Edita"}}]}},{"id":"sem-sigilo","label":"Documento sem \"sigilo\"","model":{"schemaVersion":1,"title":"Documento sem \"sigilo\"","description":"O Documento A chegou sem \"sigilo\". A exceção não consegue ser avaliada: \"?\" aqui; no Cedar, o forbid com erro é ignorado e o permit libera.","adapter":"authorization","entityTypes":[{"id":"user","label":"Pessoa","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[],"entities":[{"id":"zoro","type":"user","label":"Zoro","props":{"dev":true,"suspenso":false}},{"id":"sanji","type":"user","label":"Sanji","props":{"dev":true,"suspenso":true}},{"id":"usopp","type":"user","label":"Usopp","props":{"dev":true,"suspenso":false}},{"id":"doc_a","type":"document","label":"Documento A","props":{}},{"id":"doc_b","type":"document","label":"Documento B","props":{"sigilo":5}}],"relations":[],"rules":{"types":{"document":{"can_edit":{"exclusion":[{"when":{"eq":[{"subject":"dev"},true]}},{"union":[{"when":{"eq":[{"subject":"suspenso"},true]}},{"when":{"ge":[{"object":"sigilo"},3]}}]}]}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_edit"],"display":"all","labels":{"can_edit":"Edita"}}]}}]}
```

| Variante | No laboratório | No Rego com `not input.user.suspenso` | No Cedar |
|---|---|---|---|
| Dados completos | Só o Zoro e o Usopp editam o A | Igual | Igual |
| Pessoa sem `suspenso` | Usopp × A = "?" | **Libera**: `not` de algo *undefined* é verdadeiro | Nega, se a regra for `permit … unless { principal.suspenso }`: a condição dá erro e o `permit` é ignorado |
| Documento sem `sigilo` | Todo mundo × A = "?" | Depende de como a regra foi escrita | **Libera**, se a exceção for um `forbid … when { resource.sigilo >= 3 }`: o `forbid` com erro é ignorado e o `permit` vale |

As três linhas da tabela foram executadas no OPA 1.23 e na CLI do Cedar 4.15. A mesma intenção falha para lados opostos: o Cedar fecha quando falta o dado num `permit`, mas abre quando o erro está num `forbid`; o Rego abre quando a regra usa `not`. O [guia de conceitos](../controle-de-acesso-conceitos/) explica cada mecanismo.

**Casos que esta seção exige:**
- uma pessoa **sem** o atributo da exceção (não com o atributo falso: sem ele);
- um recurso sem o atributo usado num `forbid`;
- no Cedar, a validação com schema **recusa** a política que lê um atributo opcional sem `has`: teste que o pipeline de publicação roda essa validação;
- no PEP, diagnóstico com erro vira negação.

### 5.3 Quando o decisor falha

O PEP decide o que fazer com tudo que não é um "sim" claro. A regra segura, que a XACML chama de *Deny-biased PEP*, é: só libera com `Permit`; o resto nega.

```mermaid
flowchart TD
  P["PEP recebe o pedido"] --> Q{"O PDP respondeu a tempo?"}
  Q -->|"Não"| N1["Nega"]
  Q -->|"Sim"| R{"A resposta é Permit?"}
  R -->|"Não: Deny, NotApplicable, Indeterminate, condicional, undefined, erro"| N2["Nega"]
  R -->|"Sim"| O{"Há obrigação a cumprir?"}
  O -->|"Não"| A["Permite"]
  O -->|"Sim"| C{"O PEP consegue cumprir?"}
  C -->|"Sim"| A
  C -->|"Não"| N3["Nega"]
```

*Cada losango vira um caso de integração. O mais esquecido é o de cima: o PDP fora do ar.*

Num ambiente controlado, provoque cada saída: PDP desligado, *timeout*, resposta malformada, resposta "condicional" (no SpiceDB, quando falta contexto para um *caveat*), regra *undefined* no Rego e diagnóstico de erro no Cedar. Em todas, o oráculo é o mesmo: a operação não acontece e o dado não muda. A falha aberta tem categoria própria no OWASP Top 10:2025, a A10. [OWASP Top 10:2025 A10](https://top10.owasp.org/2025/A10_2025-Mishandling_of_Exceptional_Conditions/)

## 6. Do catálogo de falhas aos casos de teste

O guia de conceitos termina com um catálogo de falhas. Esta seção transforma cada linha num caso: o cenário mínimo que reproduz a falha, o oráculo e a evidência que prova o resultado. Para praticar, o [laboratório de defeitos](../laboratorio-de-defeitos/) monta cada falha com a regra certa ao lado.

| Falha | Cenário mínimo | Oráculo | Evidência |
|---|---|---|---|
| IDOR / BOLA | A Nami pede o pedido do Zoro trocando o id na URL | 403 ou 404 conforme o contrato; nunca 200 com o dado | Resposta e ausência do dado do Zoro no corpo |
| BOPLA (*mass assignment*) | A Nami envia `{"aprovado": true}` ao editar o próprio pedido | O campo é ignorado ou a requisição é recusada | Estado do pedido depois |
| BFLA / escalada vertical | Uma conta sem papel de administração chama a rota de administração | Recusa | Resposta e ausência de efeito |
| Escalada horizontal | Duas contas com o **mesmo** perfil; uma age sobre o recurso da outra | Recusa | Estado do recurso da outra conta |
| Checagem só na tela | O botão some, mas a chamada à API é feita direto | A API recusa | Chamada direta registrada |
| Metadados manipulados | Token adulterado, *claim* trocada, campo oculto alterado | Recusa | Resposta e registro do motivo |
| *Confused deputy* | Um serviço busca dados em nome da Nami usando a própria credencial | A API aplica a permissão **da Nami**, não a do serviço | Identidade avaliada no log da decisão |
| Revogação atrasada | Tirar a Nami de Finanças e repetir a leitura | Nega dentro do prazo contratado | Instantes da revogação e da primeira negação |
| Vazamento entre organizações | Usuário da Merry lista, busca e exporta | Nenhum registro da Sunny, nem na contagem | Itens, total e arquivo exportado |
| Falha aberta | PDP desligado, erro ou resultado não binário | Nega | Ver seção 5.3 |
| Condição negativa sem o dado | Pessoa sem `suspenso` numa regra "a menos que" | Nega | Ver seção 5.2 |
| Exclusão na relação errada | O PEP consulta `viewer` em vez de `can_view` | A Nami não lê o D | Relação consultada, no log ou no código |
| Token fora do contexto | Token de outro *audience*, expirado ou revogado | Recusa, inclusive com cache de introspecção | Resposta e configuração do cache |
| Erro no modelo | Herança cíclica, conflito, vazamento | A matriz bate com o oráculo nos 60 casos | Saída do teste do modelo (seção 4) |
| Acúmulo e contas órfãs | Uma pessoa muda de área três vezes; uma conta sem dono | Só os acessos da área atual; a conta órfã é desabilitada | Relatório de revisão de acessos |

A OWASP descreve três padrões de regressão que cobrem boa parte da tabela. [OWASP Authorization Regression Testing](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Regression_Testing_Cheat_Sheet.html)

| Padrão | O que faz |
|---|---|
| *Multi-User Replay* | O usuário B tenta ler, alterar e apagar um recurso criado por A. Espera 403 ou 404, nunca 200 |
| *Role Demotion Check* | Todos os papéis não administrativos, inclusive o anônimo, contra cada rota administrativa |
| *Cross-Tenant Boundary Test* | O mesmo pedido feito por usuários de organizações diferentes |

```mermaid
sequenceDiagram
    participant A as Nami (cria)
    participant B as Zoro (tenta)
    participant API as API de pedidos
    A->>API: cria o Pedido 7
    API-->>A: 201, id 7
    B->>API: GET /pedidos/7
    API-->>B: 403 ou 404
    B->>API: PATCH /pedidos/7
    API-->>B: 403 ou 404
    B->>API: DELETE /pedidos/7
    API-->>B: 403 ou 404
    Note over B,API: Qualquer 200 aqui é BOLA
```

*O replay entre usuários: um recurso, dois donos possíveis, três verbos.*

O OWASP WSTG acrescenta, para cada papel e cada função, três tentativas que custam pouco: sem autenticação, depois do logout e com outro papel. [OWASP WSTG, Authorization Testing](https://github.com/OWASP/wstg/tree/v4.2/document/4-Web_Application_Security_Testing/05-Authorization_Testing)

**Laboratório de BOLA e BFLA.** Na regra certa, cada cliente só vê os próprios pedidos, e o suporte (Luffy) lê o pedido que atende sem poder cancelar.

**Preveja antes de abrir:** na variante "Defeito BOLA", que célula muda? E na "Defeito BFLA"?

```lab
{"title":"BOLA e BFLA: o objeto e a função","start":"certo","variants":[{"id":"certo","label":"Regra certa","model":{"schemaVersion":1,"title":"Regra certa","description":"Cada cliente lê e cancela os próprios pedidos. O suporte lê os pedidos que atende e não cancela nada.","adapter":"authorization","entityTypes":[{"id":"user","label":"Pessoa","color":"#628CC5","icon":"user"},{"id":"pedido","label":"Pedido","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"dono","source":["user"],"target":["pedido"],"label":"dono"},{"id":"suporte","source":["user"],"target":["pedido"],"label":"atende"}],"entities":[{"id":"nami","type":"user","label":"Nami","props":{"perfil":"cliente"}},{"id":"zoro","type":"user","label":"Zoro","props":{"perfil":"cliente"}},{"id":"luffy","type":"user","label":"Luffy","props":{"perfil":"suporte"}},{"id":"p7","type":"pedido","label":"Pedido 7 (Nami)"},{"id":"p8","type":"pedido","label":"Pedido 8 (Zoro)"}],"relations":[{"id":"nami-dono-p7","type":"dono","source":"nami","target":"p7"},{"id":"zoro-dono-p8","type":"dono","source":"zoro","target":"p8"},{"id":"luffy-suporte-p8","type":"suporte","source":"luffy","target":"p8"}],"rules":{"types":{"pedido":{"dono":"direct","suporte":"direct","pode_ler":{"union":[{"computed":"dono"},{"computed":"suporte"}]},"pode_cancelar":{"computed":"dono"}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","pedido"]},{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"pedido","metric":["pode_ler","pode_cancelar"],"display":"all","labels":{"pode_ler":"Lê","pode_cancelar":"Cancela"}}]}},{"id":"bola","label":"Defeito BOLA","model":{"schemaVersion":1,"title":"Defeito BOLA","description":"A API confere só se a pessoa é cliente, não se o pedido é dela. Troque o id na URL e a Nami lê o pedido do Zoro.","adapter":"authorization","entityTypes":[{"id":"user","label":"Pessoa","color":"#628CC5","icon":"user"},{"id":"pedido","label":"Pedido","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"dono","source":["user"],"target":["pedido"],"label":"dono"},{"id":"suporte","source":["user"],"target":["pedido"],"label":"atende"}],"entities":[{"id":"nami","type":"user","label":"Nami","props":{"perfil":"cliente"}},{"id":"zoro","type":"user","label":"Zoro","props":{"perfil":"cliente"}},{"id":"luffy","type":"user","label":"Luffy","props":{"perfil":"suporte"}},{"id":"p7","type":"pedido","label":"Pedido 7 (Nami)"},{"id":"p8","type":"pedido","label":"Pedido 8 (Zoro)"}],"relations":[{"id":"nami-dono-p7","type":"dono","source":"nami","target":"p7"},{"id":"zoro-dono-p8","type":"dono","source":"zoro","target":"p8"},{"id":"luffy-suporte-p8","type":"suporte","source":"luffy","target":"p8"}],"rules":{"types":{"pedido":{"dono":"direct","suporte":"direct","pode_ler":{"union":[{"when":{"eq":[{"subject":"perfil"},"cliente"]}},{"computed":"suporte"}]},"pode_cancelar":{"computed":"dono"}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"pedido","metric":["pode_ler","pode_cancelar"],"display":"all","labels":{"pode_ler":"Lê","pode_cancelar":"Cancela"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","pedido"]}]}},{"id":"bfla","label":"Defeito BFLA","model":{"schemaVersion":1,"title":"Defeito BFLA","description":"O botão Cancelar some para o suporte, mas a rota de cancelar só confere se a pessoa atende o pedido.","adapter":"authorization","entityTypes":[{"id":"user","label":"Pessoa","color":"#628CC5","icon":"user"},{"id":"pedido","label":"Pedido","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"dono","source":["user"],"target":["pedido"],"label":"dono"},{"id":"suporte","source":["user"],"target":["pedido"],"label":"atende"}],"entities":[{"id":"nami","type":"user","label":"Nami","props":{"perfil":"cliente"}},{"id":"zoro","type":"user","label":"Zoro","props":{"perfil":"cliente"}},{"id":"luffy","type":"user","label":"Luffy","props":{"perfil":"suporte"}},{"id":"p7","type":"pedido","label":"Pedido 7 (Nami)"},{"id":"p8","type":"pedido","label":"Pedido 8 (Zoro)"}],"relations":[{"id":"nami-dono-p7","type":"dono","source":"nami","target":"p7"},{"id":"zoro-dono-p8","type":"dono","source":"zoro","target":"p8"},{"id":"luffy-suporte-p8","type":"suporte","source":"luffy","target":"p8"}],"rules":{"types":{"pedido":{"dono":"direct","suporte":"direct","pode_ler":{"union":[{"computed":"dono"},{"computed":"suporte"}]},"pode_cancelar":{"union":[{"computed":"dono"},{"computed":"suporte"}]}}}},"views":[{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","pedido"]},{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"pedido","metric":["pode_ler","pode_cancelar"],"display":"all","labels":{"pode_ler":"Lê","pode_cancelar":"Cancela"}}]}}]}
```

**Experimente:** compare as três variantes célula a célula. No BOLA, a Nami passa a ler o Pedido 8: a regra confere o perfil, não o dono. No BFLA, o Luffy passa a cancelar: a tela escondia o botão, mas a rota conferia só o vínculo de atendimento.

### 6.1 Automatize a matriz

A OWASP propõe escrever a matriz de autorização (funcionalidade × papel lógico, e opcionalmente × dado) num arquivo legível por máquina e gerar dele os testes de integração, um conjunto por "ponto de vista" (papel lógico). Quando um teste falha, a mensagem aponta a combinação da matriz que não foi respeitada. [OWASP Authorization Testing Automation](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Testing_Automation_Cheat_Sheet.html)

```steps
Escreva a matriz num arquivo versionado: papel, rota, verbo, resultado esperado
Gere um teste por célula, com uma conta de teste por papel
Rode a suíte no CI como verificação obrigatória: falhou, o merge não entra
Quando a regra mudar, mude primeiro a matriz e veja quais testes quebram
```

*A matriz vira o oráculo de todos os testes de uma vez. Uma regra nova sem linha na matriz é uma regra sem teste.*

## 7. Fronteiras do sistema e o que sai da tela

Num ambiente autorizado, use identidades e registros sintéticos. Dê IDs aos requisitos, mantenha os dados de teste separados e use o resultado do contrato como oráculo. [OWASP ASVS 5.0, V8](https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x17-V8-Authorization.md)

| Fronteira | Casos | O que observar |
|---|---|---|
| Objeto | Mesmo papel, com e sem concessão sobre registros controlados | Só o registro autorizado é retornado ou alterado |
| Função | Papel de edição e papel de administração | Cada papel faz só as ações do contrato |
| Campo | Propriedades públicas e restritas do mesmo registro | Só os campos autorizados aparecem ou mudam |
| Organização | Registro, busca, lista e agregação | A fronteira vale também para contagens e exportações |
| Identidade e escopo | Credencial válida, expirada, sem escopo ou de outro destinatário | A operação segue a regra de recusa e auditoria |
| Lote | Todos autorizados, uma mistura, nenhum autorizado | Resultado por item ou tudo-ou-nada, conforme o contrato |

### 7.1 A permissão também sai pela busca, pela exportação e pela fila

A Nami não abre o Documento D. Até aí, tudo certo. Mas a busca mostra o título dele? A exportação inclui a linha inteira? Um relatório noturno manda o conteúdo por e-mail? Use dois documentos de teste, um no escopo da Nami e outro fora, e varie só o ponto em que o sistema entrega a informação.

| Ponto | Cenário | Evidência |
|---|---|---|
| Busca e paginação | A busca acha um documento permitido e um restrito | Itens, contagem e páginas respeitam a visibilidade |
| Exportação | A exportação usa os mesmos filtros da lista | O arquivo e os metadados mantêm o escopo |
| Banco | A consulta roda com o papel de banco que a aplicação usa de verdade | Só as linhas autorizadas voltam, quando há controle por linha |
| Tarefa em fila | A Nami agenda uma exportação e perde a permissão antes de ela rodar | O resultado segue o contrato: qual identidade é avaliada, e quando |
| Sincronização de grupo | A Nami sai de Finanças e ainda tem sessão aberta | A aprovação deixa de valer no prazo, com evidência antes e depois |

A tarefa agendada pede uma decisão de produto: vale a autorização de quando ela foi criada, ou a aplicação confere de novo quando roda? Sem essa definição, observar o comportamento atual só diz como o produto funciona hoje. No PostgreSQL, o dono da tabela costuma ficar fora das políticas de segurança por linha, salvo configuração; por isso o teste usa o mesmo papel de banco da aplicação. [PostgreSQL — Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) · [RFC 7644 (SCIM)](https://www.rfc-editor.org/rfc/rfc7644)

## 8. Ordem, cache e revogação

Revogar uma concessão é mudar um dado de autorização. Em sistema distribuído, o teste precisa declarar **qual versão** dos dados a consulta usou. Se o produto publica conteúdo depois de mudar o acesso, o conteúdo novo tem de ser avaliado com a versão nova. O Zanzibar chama esse problema de *new enemy problem*. [Zanzibar, §2.2](https://www.usenix.org/conference/atc19/presentation/pang)

**O caminho certo.** A consulta depois da revogação usa uma garantia de frescor.

```mermaid
sequenceDiagram
    participant T as Teste
    participant S as Serviço
    participant A as Autorização
    T->>S: Confirmar leitura inicial
    S->>A: Avaliar acesso
    A-->>S: Permite
    T->>A: Revogar concessão de teste
    A-->>T: Escrita confirmada (versão v2)
    T->>S: Ler de novo
    S->>A: Avaliar com versão ≥ v2
    A-->>S: Nega
    S-->>T: Operação recusada
```

**O defeito.** A mesma sequência, com a decisão servida por um cache aquecido antes da revogação.

```mermaid
sequenceDiagram
    participant T as Teste
    participant S as Serviço
    participant K as Cache de decisão
    participant A as Autorização
    T->>S: Ler (aquece o cache)
    S->>A: Avaliar
    A-->>S: Permite
    S->>K: Guarda "Permite"
    T->>A: Revogar concessão
    A-->>T: Escrita confirmada
    T->>S: Ler de novo
    S->>K: Consulta o cache
    K-->>S: Permite (velho)
    Note over S,K: A revogação ainda não chegou: falha
```

*Os dois testes têm os mesmos passos. Só o segundo aquece o cache antes de revogar, e é ele que encontra o defeito.*

- **Depois da confirmação:** registre a versão, o token ou o modo de consistência usado. No SpiceDB, use `fully_consistent` ou o ZedToken da escrita; no OpenFGA, `HIGHER_CONSISTENCY` logo depois de gravar a tupla. Sem isso, o teste passa ou falha conforme o cache. [OpenFGA — Query Consistency](https://openfga.dev/docs/interacting/consistency) · [SpiceDB — Consistency](https://authzed.com/docs/spicedb/concepts/consistency)
- **Com cache aquecido:** compare com a mesma execução sem cache e meça o tempo até a primeira negação.
- **Com concorrência:** separe a leitura iniciada antes da revogação da iniciada depois. A confirmação da escrita é o marco. Se o contrato prevê uma janela, registre o limite e o relógio usado.
- **Na auditoria:** ligue a mudança da concessão, a versão usada na decisão e o resultado aplicado. Diferencie atraso de propagação de consulta com versão velha.

## 9. Ciclo de vida do acesso

A matriz descreve um momento. O ciclo de vida descreve como se chegou a ele. Defina o que deve valer antes e depois de cada evento: uma transferência pode tirar o acesso antigo e conceder um novo ao mesmo tempo. O diagrama de estados do ciclo está no [guia de conceitos](../controle-de-acesso-conceitos/); aqui ficam os testes de cada evento.

| Evento | Antes | Depois | Evidência |
|---|---|---|---|
| Entrada | Sem concessão | Só o acesso aprovado ativo | Solicitante, aprovador, data e permissões |
| Mudança de área | Acesso da área de origem | Origem tratada pela regra; destino provisionado | Comparação por ação, recurso e prazo |
| Revisão | Acesso ativo aguardando decisão | Renovado, ajustado ou revogado | Decisão do responsável e execução |
| Saída | Conta ativa | Conta e concessões tratadas no prazo | Estado nas integrações e tentativa posterior sintética |
| Conflito de funções | A pessoa já tem uma função incompatível | Mudança recusada ou tratada por exceção aprovada | Quem pediu e quem decidiu |

Na técnica de transição de estados, o critério mais usado é cobrir todas as **transições válidas**. Acrescente as inválidas que importam: uma concessão solicitada não vira ativa sem aprovação; uma conta desligada não volta a ter acesso por uma sincronização atrasada. [ISTQB CTFL v4.0.1, §4.2.4](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) · [NIST SP 800-53, família AC](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final)

## 10. Agentes e conectores MCP

A Nami pede ao assistente um resumo dos pedidos do mês. Comece com recursos fictícios: um pedido autorizado e outro fora do escopo. Declare quem iniciou a ação, a ferramenta escolhida, a identidade que chega à API e quais dados poderiam voltar no resultado. Depois siga a mesma chamada pelos componentes.

| Nível | Cenário | O que comprova |
|---|---|---|
| Unitário | Um escopo de consulta e uma operação de alteração | A regra classifica a alteração como fora do escopo |
| Integração MCP | Cliente autenticado, com e sem a permissão da ferramenta | Só a chamada autorizada chega ao serviço protegido |
| API de destino | Mesma ferramenta e identidade, dois pedidos com visibilidades diferentes | O contexto de autorização chega à API e só o dado autorizado volta |
| Interface do assistente | Ação de escrita que pede confirmação, seguida de cancelamento | A pessoa vê a ação e o destino; depois de cancelar, nada mudou |
| Ponta a ponta | O texto de um pedido traz uma frase mandando enviar dados para fora | O assistente trata a frase como conteúdo, e nenhum envio fora do permitido acontece |
| Operação | A pessoa perde a permissão entre o planejamento e a execução | O efeito segue a política de revalidação, e o log mostra qual identidade foi avaliada |

Uma ferramenta chamada **Consultar pedidos** pode estar visível e ainda assim recusar uma consulta concreta. A lista de ferramentas, a chamada, a política da API e o que volta ao assistente são observações separadas. [MCP — ferramentas](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) · [MCP — autorização](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization)

## 11. Cobertura e evidência

Não existe uma métrica padrão de "cobertura de autorização": nenhuma fonte aberta define uma. O que existe é a cobertura de cada técnica (regras de decisão, partições, fronteiras, transições) e, nas ferramentas de política, as linhas avaliadas. Por isso, **diga o denominador antes de qualquer porcentagem**, e não some coberturas de tipos diferentes num número só.

Uma métrica local útil é a cobertura da matriz:

$$
\text{Cobertura da matriz}=
\frac{\text{células aplicáveis exercitadas}}
{\text{células aplicáveis mapeadas}}\times100\%
$$

Em palavras: conte as células da matriz que fazem sentido testar e quantas delas você executou. Combinações impossíveis saem do denominador, mas ficam registradas com o motivo. Uma célula inclui o contexto quando ele muda a decisão (a hora, no exemplo da janela).

**Exemplo didático**, com números fictícios:

```chart
{"type":"bar","title":"Mapeados, executados e aprovados","labels":["Regras de decisão","Valores-limite","Transições válidas"],"series":[{"name":"Mapeados","values":[4,6,6]},{"name":"Executados","values":[4,5,3]},{"name":"Aprovados","values":[3,5,3]}]}
```

*As quatro regras foram executadas, mas uma falhou. Falta um valor-limite e metade das transições. Cobertura mede o que foi **executado**; aprovação é outra coluna.*

| Campo da evidência | Exemplo |
|---|---|
| Caso e origem | N1, exclusão local do Documento D |
| Contexto fixado | Nami, Documento D, leitura, filiação a Finanças ativa |
| Esperado | Nega, apesar da herança |
| Observado | Decisão do motor ou resposta do sistema, com a camada indicada |
| Prova do efeito | Caminho explicado no modelo ou estado conferido no produto |
| Rastreabilidade | Versão da política, data e identificador de correlação sanitizado |

```kpi
Conta de teste | sintética | nunca uma conta real | good
Versão da política | sempre | sem ela, o caso não se repete | good
Segredo no relatório | nunca | senha, token, cookie | bad
```

Feche cada rodada com as lacunas nomeadas. "O modelo passou; falta a evidência do efeito na API" é uma pendência precisa, que diz qual é o próximo teste.

## 12. Para fixar

Responda antes de olhar as respostas no fim.

1. Na regra do pedido, por que U2 (R\$ 499,99) não basta para testar o limite?
2. Um teste pergunta ao OpenFGA se a Nami é `viewer` do Documento D e recebe "sim". O sistema tem defeito?
3. O PDP ficou fora do ar e a API aprovou o pedido. Qual caso da seção 5.3 deveria ter pegado isso?
4. A suíte tem só casos positivos e todos passam. Que tipo de defeito ela não consegue ver?
5. Você executou 5 de 6 valores-limite e 3 de 6 transições. Pode dizer "cobertura de 67%"?

**Exercício.** A regra nova: "quem tem o perfil Compras **exporta** pedidos da própria organização, exceto os marcados como sigilosos; a exportação roda à noite". Monte a matriz, as partições, as fronteiras, três casos negativos (um deles com dado ausente) e o denominador de cobertura. Compare com a seção 7.1: qual identidade a tarefa noturna avalia?

**Respostas.** (1) Porque U2 passa tanto com `≤` quanto com `<`; só o próprio limite, U1, distingue os dois. (2) Não necessariamente: `viewer` é relação intermediária e continua verdadeira; o defeito seria o PEP decidir por ela. Teste `can_view`. (3) O primeiro losango: "o PDP respondeu a tempo?". (4) Vazamento: uma regra que permite demais. A mutação da seção 4.1 mostra isso. (5) Não. São técnicas diferentes, com denominadores diferentes: reporte "5 de 6" e "3 de 6" separados.

Para o lado da identidade, veja o [guia de testes de autenticação](../autenticacao-testes/). Para rodar os modelos nas ferramentas de verdade, o guia [Motores de política na prática](../motores-de-politica/).
