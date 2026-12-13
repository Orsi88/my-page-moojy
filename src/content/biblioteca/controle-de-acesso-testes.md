---
title: "Testes de autorização: mapeamento de regras, cenários e evidências"
description: 'Da regra à evidência, com matrizes, cenários derivados e laboratórios de autorização.'
lang: pt-br
category: Desvendando o controle de acesso
track: Autorização
trackStep: tests
draft: false
---

Uma decisão de autorização pode estar certa na matriz e errada no produto. O modelo pode negar a edição enquanto a API ainda grava a alteração. Para descobrir onde a regra quebrou, escreva primeiro o resultado esperado e verifique a decisão, a aplicação e o efeito em etapas distintas.

Este é o segundo guia da série. O [Guia 1](../controle-de-acesso-conceitos/) apresenta os modelos e o vocabulário. Aqui, Luffy, Zoro, Nami, Robin e Sanji voltam como dados fictícios para que você possa derivar cenários, prever resultados e comparar sua previsão com o motor. Cada laboratório roda no navegador sobre um modelo isolado.

## Comece aqui: como eu testaria a aprovação de um pedido?

Vamos pegar **uma ação** no portal de Compras. Nami está autenticada, tem o perfil Compras e pertence à organização do pedido. Para o nosso exemplo, a regra confirmada é: **ela pode aprovar pedidos pendentes da própria organização até R$ 500,00, inclusive**. Se faltar qualquer condição, a aprovação não acontece. Outros perfis ficam fora deste primeiro recorte.

No seu sistema, confirme primeiro quem aprovou a regra e se ela é a mesma para a tela, para a API e para integrações. Pergunte também o que deve acontecer ao negar: o pedido fica igual, deve haver auditoria, alguém recebe aviso? Isso vira resultado esperado.

### Como testar na unidade

Teste a decisão isolada com dados fixos. Use o caso permitido como base e mude uma condição por vez. Para o dinheiro, represente o valor na unidade esperada pelo sistema, como centavos, e teste os dois lados da fronteira.

| Caso | Única diferença em relação ao caso-base | Resultado |
|---|---|---|
| U1 | Caso-base: próprio cliente, Compras, pendente, R$ 500,00 | Permite |
| U2 | Valor de R$ 499,99 | Permite |
| U3 | Valor de R$ 500,01 | Nega |
| U4 | Pedido encerrado | Nega |
| U5 | Pessoa de outro cliente | Nega |
| U6 | Pessoa sem o perfil Compras | Nega |

Se U1 e U3 passarem, você tem evidência sobre a fronteira do valor. Ainda falta provar que a política é chamada pela API e que a própria aplicação deixa o pedido intacto quando recebe uma negação.

### Como testar pela API

1. Crie dois pedidos **pendentes**, da mesma organização e com as mesmas características. Mude apenas o valor: R$ 500,00 em P1 e R$ 500,01 em P2.
2. Com a mesma conta de teste, solicite a operação de aprovação prevista no contrato para P1. Confira a resposta de sucesso. Consulte P1 de novo e verifique que passou para **Aprovado**.
3. Com a mesma conta, solicite a aprovação de P2. Confira a resposta de recusa documentada. Consulte P2 de novo: ele deve permanecer **Pendente**. Confira também os efeitos que o contrato veda, como a geração de um evento de aprovação.
4. Registre identidade de teste, valor, estado antes, resposta sanitizada, estado depois e identificador de correlação. Registre P1 e P2 separadamente para que outra pessoa consiga repetir o caso.

**Exemplo de evidência de P2.** Estado inicial: Pendente, R$ 500,01. Esperado: aprovação recusada e estado Pendente. Observado: preencha após executar, com a resposta real e a consulta posterior. Se a resposta disser “negado” e o pedido aparecer como aprovado, o caso falhou.

### Um caso completo para usar de referência

**Caso AZ-01 · comprador no limite acima do permitido.** A regra fictícia aprovada permite a Nami aprovar pedidos pendentes da organização dela até R$ 500,00, inclusive.

| Etapa | Ação | O que observar |
|---|---|---|
| 1 | Prepare Nami com o perfil Compras e um pedido da organização dela, pendente, de R$ 500,01 | A identidade, o perfil, o estado e o vínculo estão corretos. O valor é a condição que impede a aprovação. |
| 2 | Confirme o estado inicial do pedido | O registro está Pendente. |
| 3 | Solicite a aprovação pela API do ambiente de teste | A aplicação retorna a recusa prevista no contrato. |
| 4 | Consulte o pedido depois da tentativa | O pedido continua Pendente. Se o contrato exige um evento de auditoria, registre a negação e confira que não houve evento de aprovação. |
| 5 | Registre a evidência | Guarde o valor, a identidade de teste, a regra, a resposta sanitizada e os estados antes e depois. |

Se esse caso falhar, a comparação com o teste unitário orienta a investigação. Se a unidade permitir, olhe a regra de limite. Se a unidade negar e a API estiver aprovando, investigue quais dados a API enviou à decisão e o que fez com o resultado.

### O que ainda precisa de integração e interface

| Onde | Caso que vale executar | O que ele acrescenta |
|---|---|---|
| Integração | O serviço de decisão nega ou fica indisponível | A aplicação interpreta a resposta conforme o contrato e preserva o pedido |
| Interface | Abra P1 e P2 com a mesma pessoa | A ação e o feedback combinam com a regra aplicada no servidor |
| Ponta a ponta | Nami perde o perfil depois de abrir o pedido e antes de confirmar | O fluxo completo respeita a política de revogação no momento da operação |

### Como saber se a cobertura está boa

Cheque primeiro se você exercitou **cada condição que pode negar sozinha**: valor, estado, cliente e perfil. Na regra monetária, são **3 pontos de fronteira**. Em seguida garanta que a API recebeu pelo menos **um caso permitido e um negado de cada proteção relevante**, com estado posterior conferido. Priorize os casos que poderiam alterar dados, expor outro cliente ou manter uma concessão revogada.

Se você executou U1 a U6 e só P1 e P2 na API, reporte **6 de 6 casos unitários** e **2 de 5 verificações de API do recorte inicial**: uma aprovação e quatro negações isoladas. As três negações que faltam na API são estado, cliente e perfil. Boa cobertura começa por conseguir dizer o que ainda falta. [ISTQB CTFL v4.0.1, §4.2](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)

## Antes da matriz, descubra como o sistema decide

“Aqui é tudo por perfil” é uma ótima frase para encerrar uma reunião e uma péssima regra para começar um teste. O ponto de partida é uma operação concreta. Escolha um recurso, uma ação e duas identidades relevantes. Descubra qual resultado o sistema deve produzir para cada uma, em quais condições e de onde veio a expectativa. Registre o que ainda precisa de decisão.

| Investigue | Pergunte e registre |
|---|---|
| Identidades e vínculos | Pessoas, serviços e usuários externos. Equipe, organização, cliente, titularidade e vínculos herdados. |
| Perfis e atribuições | O que cada perfil concede, quem pode conceder ou revogar, acessos diretos, delegados e temporários. |
| Recursos e ações | Módulo, registro, campo, anexo. Abrir, listar, exportar, editar e aprovar. |
| Condições e exceções | Estado, valor, horário, proprietário e cliente. Precedência em conflito e decisão diante de dado ausente. |
| Decisão e aplicação | Onde a regra é decidida e onde o efeito é aplicado, inclusive API, lotes e integrações. |
| Mudança e evidência | Enderece expiração, transferência, revogação, prazo de propagação e registro auditável. |
| Fonte do oráculo | Requisito, política ativa ou decisão do responsável. Divergência entre fontes vira pendência. |

### Um sistema sem modelo formal

Imagine um sistema de Compras. O perfil Compras abre o módulo, a edição depende da autoria e do estado do pedido, o limite de aprovação depende da pessoa e a exportação usa uma permissão própria. As regras estão em partes diferentes do produto. Você pode mapeá-las por decisão operacional, mantendo a fonte de cada expectativa e marcando separadamente o comportamento observado.

No exemplo a seguir, o responsável confirmou que um comprador pode aprovar um pedido pendente até R$ 500,00, inclusive. A partir de R$ 500,01, a aprovação exige outro perfil. Um pedido encerrado não pode ser aprovado.

| Cenário derivado | O que muda | Esperado para um comprador |
|---|---|---|
| M1 | Pendente, R$ 499,99 | Pode aprovar |
| M2 | Pendente, R$ 500,00 | Pode aprovar |
| M3 | Pendente, R$ 500,01 | Não pode aprovar |
| M4 | Encerrado, R$ 500,00 | Não pode aprovar |
| M5 | Pendente, autoria alterada | Sem resultado esperado até confirmar se autoria também afeta aprovação |

M2 e M3 isolam o limite monetário. M2 e M4 isolam a transição de estado. M5 é uma pergunta de negócio e continua fora da contagem de decisões aprovadas. Para repetir o exercício no seu sistema, fixe as demais condições e use a menor unidade da moeda prevista no contrato.

## 1. Escolha o que cada camada precisa provar

Comece com uma regra verificável. “O relatório é restrito” ainda deixa em aberto quem pode ler, quais registros entram em uma lista e o que acontece quando a concessão expira. Preencha a primeira matriz com o que deveria acontecer segundo a regra aprovada. Depois compare com o que o sistema fez. Esse resultado previsto é o que chamamos de oráculo do teste. Se uma combinação estiver indefinida, registre a dúvida antes de usá-la como oráculo. [NIST SP 800-192](https://csrc.nist.gov/pubs/sp/800/192/final)

**Da regra à evidência.** Cada camada responde uma pergunta diferente sobre a mesma operação.

```mermaid
flowchart LR
  A["Regra aprovada"] --> B["Matriz esperada"]
  B --> C["Modelo decide"]
  C --> D["Serviço aplica"]
  D --> E["Efeito observado"]
  E --> F["Evidência"]
```

| Camada | Pergunta | Evidência |
|---|---|---|
| Requisito | A regra tem sujeito, recurso, ação, condições e exceções? | Regra revisada e versão de referência |
| Modelo | A decisão bate com o oráculo? | Asserção por caso e versão da política |
| Integração com o decisor (PDP) | A aplicação interpreta negação, erro e ausência de resposta corretamente? | Decisão, diagnóstico e resultado do componente que aplica a decisão (PEP) |
| API | A decisão controla a resposta e o efeito? | Resposta sanitizada e estado posterior |
| Interface | A interface oferece ações coerentes com a API? | Estado da tela e operação registrada |
| Operação | A concessão foi revisada, revogada e auditada no prazo? | Registro da mudança e verificação posterior |

Por exemplo, se Zoro só lê o Documento A, uma checagem do modelo deve negar a edição. Na API, confirme a resposta prevista no contrato e que o documento permaneceu igual. Na interface, confira o estado da ação de editar. São três evidências complementares.

### Um requisito de Compras em cinco pontos de teste

Use M2 e M3 do exemplo de descoberta. A regra aprovada permite ao comprador aprovar pedido pendente de até R$ 500,00. As duas entradas diferem por um centavo. Fixe o perfil, o responsável, o cliente e o estado. Isso permite identificar em que camada aparece a divergência.

| Alcance | Cenário de referência e negativo | Evidência |
|---|---|---|
| Unitário | Avaliar o predicado com R$ 500,00 e R$ 500,01 | Permite no limite e nega acima, com valores monetários representados na unidade contratada |
| Integração de componentes | Aplicar as decisões do avaliador ao comando de aprovação | A primeira muda o estado. A segunda mantém o pedido pendente. |
| API do sistema | Exercitar as duas operações com pedidos próprios de teste | Respostas previstas no contrato, leitura posterior do estado e registro correlacionado |
| Interface | Abrir os dois pedidos como comprador | Ações coerentes com a API e feedback correto se o valor mudar antes da confirmação |
| Integração entre sistemas | Repetir com valor e estado vindos de uma integração de teste | Fonte e versão dos dados registradas. Mudança concorrente recebe tratamento conforme o contrato. |

Se o caso unitário passa e o pedido acima do limite muda de estado, procure a divergência ao ligar decisão e efeito. Se só a interface diverge, verifique qual contexto ela usa para exibir a ação. O estado persistido e a trilha de auditoria ajudam a separar as duas falhas.


## 2. Derive cenários a partir da matriz

Aqui, cada variação responde a uma pergunta sobre a regra de acesso: quem pode agir, em qual documento, em que condição e com qual resultado.

### 2.1 Separe as condições da decisão

No primeiro laboratório, o dono pode ler e editar. O leitor explícito pode ler. Qualquer outra pessoa recebe negação. Para um sujeito e documento já identificados, **ser dono** e **estar na lista de leitores** são condições independentes. Escreva as quatro combinações antes de selecionar pessoas.

| Regra | Dono | Leitor | Ler | Editar | Exemplo no laboratório |
|---|---|---|---|---|---|
| D1 | Sim | Não | Permite | Permite | Luffy × A |
| D2 | Não | Sim | Permite | Nega | Zoro × A |
| D3 | Não | Não | Nega | Nega | Zoro × B |
| D4 | Sim | Sim | Permite | Permite | Adicione Luffy como leitor de A |

D4 separa a sobreposição das concessões. Se o seu domínio torna a combinação impossível, documente a restrição e teste que a entrada inválida é rejeitada. Neste laboratório, a sobreposição é possível. Em tela cheia, você pode adicionar a relação de leitor sem apagar a de dono.

**Laboratório de tabela de decisão.** Preveja o resultado de D1 a D3 e abra a matriz. Depois selecione a variante de sobreposição para conferir D4. A matriz exibe os dois resultados por célula.

```lab
{"title":"Tabela de decis?o de leitura e edi??o","start":"referencia","variants":[{"id":"referencia","label":"Concess?es de refer?ncia","model":{"schemaVersion":1,"title":"Concess?es de refer?ncia","description":"Compare dono, leitor e pessoa sem v?nculo.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"owner","source":["user"],"target":["document"],"label":"dono"},{"id":"reader","source":["user"],"target":["document"],"label":"leitor"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"}],"relations":[{"id":"luffy-owner-doc_a","type":"owner","source":"luffy","target":"doc_a"},{"id":"zoro-reader-doc_a","type":"reader","source":"zoro","target":"doc_a"},{"id":"nami-owner-doc_b","type":"owner","source":"nami","target":"doc_b"}],"rules":{"types":{"document":{"owner":"direct","reader":"direct","can_edit":{"computed":"owner"},"can_view":{"union":[{"computed":"reader"},{"computed":"owner"}]}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_edit","can_view"],"display":"all","labels":{"can_edit":"Dono","can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}},{"id":"sobreposta","label":"Dono e leitor","model":{"schemaVersion":1,"title":"Dono e leitor","description":"Luffy recebe uma segunda concess?o em A.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"owner","source":["user"],"target":["document"],"label":"dono"},{"id":"reader","source":["user"],"target":["document"],"label":"leitor"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"}],"relations":[{"id":"luffy-owner-doc_a","type":"owner","source":"luffy","target":"doc_a"},{"id":"zoro-reader-doc_a","type":"reader","source":"zoro","target":"doc_a"},{"id":"nami-owner-doc_b","type":"owner","source":"nami","target":"doc_b"},{"id":"luffy-reader-doc_a","type":"reader","source":"luffy","target":"doc_a"}],"rules":{"types":{"document":{"owner":"direct","reader":"direct","can_edit":{"computed":"owner"},"can_view":{"union":[{"computed":"reader"},{"computed":"owner"}]}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_edit","can_view"],"display":"all","labels":{"can_edit":"Dono","can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}}]}
```

### 2.2 Cruze as partições que mudam o resultado

Escolha um representante de cada grupo que deveria receber o mesmo tratamento. Esse agrupamento é a **partição de equivalência**. Aqui, dois leitores explícitos do mesmo documento exercitam a mesma partição. Um leitor de outro documento é uma comparação diferente, porque testa se a concessão ficou restrita ao recurso. Para o produto real, inclua classes como sessão ausente, recurso inexistente e atributo inválido quando fizerem parte do contrato.

| Dimensão | Partições iniciais | Cruzamento prioritário |
|---|---|---|
| Sujeito | Dono, leitor, sem vínculo | Leitor × editar |
| Recurso | Documento da concessão, outro documento | Mesmo leitor × outro recurso |
| Ação | Ler, editar | Mesmo documento × duas ações |
| Ambiente | Dentro da janela, fora da janela, atributo ausente | Mesmo sujeito e recurso × limite da janela |

Cobrir cada partição uma vez ajuda a reduzir repetições. As interações decisivas continuam explícitas. Se só há um teste de edição e ele usa um dono, a suíte ainda pode deixar passar uma edição indevida concedida ao leitor.

### 2.3 Teste os dois lados de cada fronteira

No exemplo ABAC, a hora fictícia é inteira, de 0 a 23, e a janela de leitura começa às 8 e termina imediatamente antes das 18. Use a mesma pessoa, documento e ação para isolar o efeito da hora.

$$
\operatorname{ler}(h)=
\begin{cases}
1, & 8\leq h <18\\
0, & h<8\text{ ou }h\geq18
\end{cases}
$$

**O resultado esperado nos seis horários do exercício.** Veja em quais pontos a leitura passa de negada para permitida e volta a ser negada. Os valores 0 e 1 representam negar e permitir.

```chart
{"type":"bar","title":"Bordas da janela de leitura","labels":["7h","8h","9h","17h","18h","19h"],"series":[{"name":"Decisão esperada","values":[0,1,1,1,0,0]}]}
```

**Laboratório de valores-limite.** Use Zoro × A e passe pelas variantes de 7h, 8h, 9h, 17h, 18h e 19h. Aplique a mesma ideia ao seu produto com a precisão do relógio definida no contrato. Se o relógio resolve segundos, exercite o segundo imediatamente anterior, o instante exato e o segundo posterior. Atributos ausentes e malformados pertencem a casos próprios.

```lab
{"title":"Limites da janela ABAC","start":"hora-7","variants":[{"id":"hora-7","label":"7h","model":{"schemaVersion":1,"title":"7h","description":"A janela esperada come?a ?s 8h e termina antes das 18h.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"owner","source":["user"],"target":["document"],"label":"dono"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"}],"relations":[],"rules":{"context":{"hora":7},"types":{"document":{"owner":"direct","can_view":{"when":{"all":[{"ge":[{"context":"hora"},8]},{"lt":[{"context":"hora"},18]}]}}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_view"],"display":"all","labels":{"can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}},{"id":"hora-8","label":"8h","model":{"schemaVersion":1,"title":"8h","description":"A janela esperada come?a ?s 8h e termina antes das 18h.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"owner","source":["user"],"target":["document"],"label":"dono"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"}],"relations":[],"rules":{"context":{"hora":8},"types":{"document":{"owner":"direct","can_view":{"when":{"all":[{"ge":[{"context":"hora"},8]},{"lt":[{"context":"hora"},18]}]}}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_view"],"display":"all","labels":{"can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}},{"id":"hora-9","label":"9h","model":{"schemaVersion":1,"title":"9h","description":"A janela esperada come?a ?s 8h e termina antes das 18h.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"owner","source":["user"],"target":["document"],"label":"dono"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"}],"relations":[],"rules":{"context":{"hora":9},"types":{"document":{"owner":"direct","can_view":{"when":{"all":[{"ge":[{"context":"hora"},8]},{"lt":[{"context":"hora"},18]}]}}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_view"],"display":"all","labels":{"can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}},{"id":"hora-17","label":"17h","model":{"schemaVersion":1,"title":"17h","description":"A janela esperada come?a ?s 8h e termina antes das 18h.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"owner","source":["user"],"target":["document"],"label":"dono"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"}],"relations":[],"rules":{"context":{"hora":17},"types":{"document":{"owner":"direct","can_view":{"when":{"all":[{"ge":[{"context":"hora"},8]},{"lt":[{"context":"hora"},18]}]}}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_view"],"display":"all","labels":{"can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}},{"id":"hora-18","label":"18h","model":{"schemaVersion":1,"title":"18h","description":"A janela esperada come?a ?s 8h e termina antes das 18h.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"owner","source":["user"],"target":["document"],"label":"dono"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"}],"relations":[],"rules":{"context":{"hora":18},"types":{"document":{"owner":"direct","can_view":{"when":{"all":[{"ge":[{"context":"hora"},8]},{"lt":[{"context":"hora"},18]}]}}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_view"],"display":"all","labels":{"can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}},{"id":"hora-19","label":"19h","model":{"schemaVersion":1,"title":"19h","description":"A janela esperada come?a ?s 8h e termina antes das 18h.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"owner","source":["user"],"target":["document"],"label":"dono"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"}],"relations":[],"rules":{"context":{"hora":19},"types":{"document":{"owner":"direct","can_view":{"when":{"all":[{"ge":[{"context":"hora"},8]},{"lt":[{"context":"hora"},18]}]}}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_view"],"display":"all","labels":{"can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}}]}
```

## 3. Teste o modelo antes de depender da interface

Use uma especificação independente para declarar o esperado. Para um modelo de relações, fixe as tuplas de cada caso. Para uma política de atributos, fixe o contexto, o sujeito e o recurso. Quando a ferramenta comporta listagens, verifique também os conjuntos esperados. Uma checagem individual correta pode coexistir com uma listagem divergente. [OpenFGA — Testing Models](https://openfga.dev/docs/modeling/testing)

| Ferramenta | Entrada a versionar | Checagem |
|---|---|---|
| OpenFGA | Modelo, tuplas e asserções no arquivo de teste | `fga model test --tests store.fga.yaml`, com `check` e, quando couber, listagens |
| OPA | Política e regras `test_*` em arquivo `*_test.rego` | `opa test . -v`, com substituição controlada de `input` |

**OpenFGA.** Este trecho pertence à seção `tests` de um arquivo com modelo e tuplas definidos. A relação consultada é a decisão final de leitura. [Documentação do OpenFGA](https://openfga.dev/docs/modeling/testing)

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

**OPA.** Para uma política cujo contrato seja retornar um booleano, escreva uma asserção explícita para cada resultado. Assim, o teste de negação também falha se a decisão esperada como `false` vier indefinida. O exemplo pressupõe que `data.documentos.allow` leia as três propriedades mostradas. [OPA — Policy Testing](https://www.openpolicyagent.org/docs/policy-testing)

```text
package documentos_test

import data.documentos.allow

test_leitor_pode_ler if {
    allow == true with input as {"papel": "leitor", "acao": "ler", "mesmo_cliente": true}
}

test_leitor_nao_pode_editar if {
    allow == false with input as {"papel": "leitor", "acao": "editar", "mesmo_cliente": true}
}
```

Como exercício de mutação, compare as duas políticas do laboratório a seguir. A regra D3 deve detectar a mudança se uma alteração permitir acesso sem concessão. Registre qual teste detectou a mudança. Um caso positivo sozinho pode continuar passando. [NIST SP 800-192, §5.4](https://csrc.nist.gov/pubs/sp/800/192/final)

```lab
{"title":"Muta??o da decis?o de leitura","start":"correta","variants":[{"id":"correta","label":"Pol?tica de refer?ncia","model":{"schemaVersion":1,"title":"Pol?tica de refer?ncia","description":"Somente leitor ou dono pode ler.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"owner","source":["user"],"target":["document"],"label":"dono"},{"id":"reader","source":["user"],"target":["document"],"label":"leitor"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"}],"relations":[{"id":"luffy-owner-doc_a","type":"owner","source":"luffy","target":"doc_a"},{"id":"zoro-reader-doc_a","type":"reader","source":"zoro","target":"doc_a"},{"id":"nami-owner-doc_b","type":"owner","source":"nami","target":"doc_b"}],"rules":{"types":{"document":{"owner":"direct","reader":"direct","can_edit":{"computed":"owner"},"can_view":{"union":[{"computed":"reader"},{"computed":"owner"}]}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_edit","can_view"],"display":"all","labels":{"can_edit":"Dono","can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}},{"id":"alterada","label":"Pol?tica mutada","model":{"schemaVersion":1,"title":"Pol?tica mutada","description":"Muta??o did?tica: a leitura passou a ser permitida sem concess?o.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"owner","source":["user"],"target":["document"],"label":"dono"},{"id":"reader","source":["user"],"target":["document"],"label":"leitor"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"}],"relations":[{"id":"luffy-owner-doc_a","type":"owner","source":"luffy","target":"doc_a"},{"id":"zoro-reader-doc_a","type":"reader","source":"zoro","target":"doc_a"},{"id":"nami-owner-doc_b","type":"owner","source":"nami","target":"doc_b"}],"rules":{"types":{"document":{"owner":"direct","reader":"direct","can_edit":{"computed":"owner"},"can_view":{"when":{"eq":[1,1]}}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["can_edit","can_view"],"display":"all","labels":{"can_edit":"Dono","can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","document"]}]}}]}
```

## 4. Teste negações, exclusões e revogação

Uma relação intermediária pode continuar verdadeira mesmo quando a decisão final é negar. No cenário do Guia 1, Nami herda edição e leitura de Financeiro, com uma exceção local no Documento D. A regra final `can_view` é a que deve ser exercitada.

**O caminho herdado e a exceção local.** A relação com Financeiro dá uma origem à concessão para C e D. O bloqueio está só em D.

```mermaid
flowchart LR
  N["Nami"] -->|"membro"| G["Finanças"]
  G -->|"editor"| F["Financeiro"]
  F -->|"contém"| C["Documento C"]
  F -->|"contém"| D["Documento D"]
  N -. "bloqueada em" .-> D
```

**Laboratório do caminho de acesso.** Compare a visão inicial, a variante sem exclusão e a remoção do vínculo de Nami com Finanças. Use as decisões de Nami e Sanji como verificações complementares.

```lab
{"title":"Exclus?o local e revoga??o por heran?a","start":"inicial","variants":[{"id":"inicial","label":"Exclus?o local","model":{"schemaVersion":1,"title":"Exclus?o local","description":"Nami pode ler C, mas n?o D.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"group","label":"Grupo","color":"#9876BD","icon":"users"},{"id":"folder","label":"Pasta","color":"#C8A259","icon":"folder"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","group"],"target":["group"],"label":"membro","sourceRelation":["member"]},{"id":"admin","source":["user","group"],"target":["folder","document"],"label":"admin","sourceRelation":["member"]},{"id":"editor","source":["user","group"],"target":["folder","document"],"label":"editor","sourceRelation":["member"]},{"id":"viewer","source":["user","group"],"target":["folder","document"],"label":"leitor","sourceRelation":["member"]},{"id":"parent","source":["folder"],"target":["document"],"label":"contém"},{"id":"blocked","source":["user"],"target":["document"],"label":"bloqueado","style":"dashed"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"robin","type":"user","label":"Robin"},{"id":"sanji","type":"user","label":"Sanji"},{"id":"admins","type":"group","label":"Admins"},{"id":"devs","type":"group","label":"Devs"},{"id":"financas","type":"group","label":"Finanças"},{"id":"auditores","type":"group","label":"Auditores"},{"id":"projetos","type":"folder","label":"Projetos"},{"id":"financeiro","type":"folder","label":"Financeiro"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"},{"id":"doc_c","type":"document","label":"Documento C"},{"id":"doc_d","type":"document","label":"Documento D"}],"relations":[{"id":"luffy-member-admins","type":"member","source":"luffy","target":"admins"},{"id":"zoro-member-devs","type":"member","source":"zoro","target":"devs"},{"id":"zoro-member-auditores","type":"member","source":"zoro","target":"auditores"},{"id":"nami-member-financas","type":"member","source":"nami","target":"financas"},{"id":"robin-member-auditores","type":"member","source":"robin","target":"auditores"},{"id":"admins.member-admin-projetos","type":"admin","source":"admins","target":"projetos","sourceRelation":"member"},{"id":"admins.member-admin-financeiro","type":"admin","source":"admins","target":"financeiro","sourceRelation":"member"},{"id":"devs.member-editor-projetos","type":"editor","source":"devs","target":"projetos","sourceRelation":"member"},{"id":"financas.member-editor-financeiro","type":"editor","source":"financas","target":"financeiro","sourceRelation":"member"},{"id":"auditores.member-viewer-projetos","type":"viewer","source":"auditores","target":"projetos","sourceRelation":"member"},{"id":"auditores.member-viewer-doc_c","type":"viewer","source":"auditores","target":"doc_c","sourceRelation":"member"},{"id":"sanji-viewer-doc_b","type":"viewer","source":"sanji","target":"doc_b"},{"id":"projetos-parent-doc_a","type":"parent","source":"projetos","target":"doc_a"},{"id":"projetos-parent-doc_b","type":"parent","source":"projetos","target":"doc_b"},{"id":"financeiro-parent-doc_c","type":"parent","source":"financeiro","target":"doc_c"},{"id":"financeiro-parent-doc_d","type":"parent","source":"financeiro","target":"doc_d"},{"id":"nami-blocked-doc_d","type":"blocked","source":"nami","target":"doc_d"}],"rules":{"types":{"folder":{"admin":"direct","editor":{"union":["direct",{"computed":"admin"}]},"viewer":{"union":["direct",{"computed":"editor"}]}},"document":{"admin":{"union":["direct",{"from":"parent","relation":"admin"}]},"editor":{"union":["direct",{"computed":"admin"},{"from":"parent","relation":"editor"}]},"viewer":{"union":["direct",{"computed":"editor"},{"from":"parent","relation":"viewer"}]},"can_admin":{"exclusion":[{"computed":"admin"},{"computed":"blocked"}]},"can_edit":{"exclusion":[{"computed":"editor"},{"computed":"blocked"}]},"can_view":{"exclusion":[{"computed":"viewer"},{"computed":"blocked"}]}}}},"views":[{"id":"access","kind":"matrix","rows":"user","columns":"document","metric":["can_admin","can_edit","can_view"],"label":"Matriz de acesso","display":"all","labels":{"can_admin":"Admin","can_edit":"Editor","can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","group","folder","document"]}]}},{"id":"sem-exclusao","label":"Sem exclus?o","model":{"schemaVersion":1,"title":"Sem exclus?o","description":"O bloqueio local de Nami em D foi retirado.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"group","label":"Grupo","color":"#9876BD","icon":"users"},{"id":"folder","label":"Pasta","color":"#C8A259","icon":"folder"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","group"],"target":["group"],"label":"membro","sourceRelation":["member"]},{"id":"admin","source":["user","group"],"target":["folder","document"],"label":"admin","sourceRelation":["member"]},{"id":"editor","source":["user","group"],"target":["folder","document"],"label":"editor","sourceRelation":["member"]},{"id":"viewer","source":["user","group"],"target":["folder","document"],"label":"leitor","sourceRelation":["member"]},{"id":"parent","source":["folder"],"target":["document"],"label":"contém"},{"id":"blocked","source":["user"],"target":["document"],"label":"bloqueado","style":"dashed"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"robin","type":"user","label":"Robin"},{"id":"sanji","type":"user","label":"Sanji"},{"id":"admins","type":"group","label":"Admins"},{"id":"devs","type":"group","label":"Devs"},{"id":"financas","type":"group","label":"Finanças"},{"id":"auditores","type":"group","label":"Auditores"},{"id":"projetos","type":"folder","label":"Projetos"},{"id":"financeiro","type":"folder","label":"Financeiro"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"},{"id":"doc_c","type":"document","label":"Documento C"},{"id":"doc_d","type":"document","label":"Documento D"}],"relations":[{"id":"luffy-member-admins","type":"member","source":"luffy","target":"admins"},{"id":"zoro-member-devs","type":"member","source":"zoro","target":"devs"},{"id":"zoro-member-auditores","type":"member","source":"zoro","target":"auditores"},{"id":"nami-member-financas","type":"member","source":"nami","target":"financas"},{"id":"robin-member-auditores","type":"member","source":"robin","target":"auditores"},{"id":"admins.member-admin-projetos","type":"admin","source":"admins","target":"projetos","sourceRelation":"member"},{"id":"admins.member-admin-financeiro","type":"admin","source":"admins","target":"financeiro","sourceRelation":"member"},{"id":"devs.member-editor-projetos","type":"editor","source":"devs","target":"projetos","sourceRelation":"member"},{"id":"financas.member-editor-financeiro","type":"editor","source":"financas","target":"financeiro","sourceRelation":"member"},{"id":"auditores.member-viewer-projetos","type":"viewer","source":"auditores","target":"projetos","sourceRelation":"member"},{"id":"auditores.member-viewer-doc_c","type":"viewer","source":"auditores","target":"doc_c","sourceRelation":"member"},{"id":"sanji-viewer-doc_b","type":"viewer","source":"sanji","target":"doc_b"},{"id":"projetos-parent-doc_a","type":"parent","source":"projetos","target":"doc_a"},{"id":"projetos-parent-doc_b","type":"parent","source":"projetos","target":"doc_b"},{"id":"financeiro-parent-doc_c","type":"parent","source":"financeiro","target":"doc_c"},{"id":"financeiro-parent-doc_d","type":"parent","source":"financeiro","target":"doc_d"}],"rules":{"types":{"folder":{"admin":"direct","editor":{"union":["direct",{"computed":"admin"}]},"viewer":{"union":["direct",{"computed":"editor"}]}},"document":{"admin":{"union":["direct",{"from":"parent","relation":"admin"}]},"editor":{"union":["direct",{"computed":"admin"},{"from":"parent","relation":"editor"}]},"viewer":{"union":["direct",{"computed":"editor"},{"from":"parent","relation":"viewer"}]},"can_admin":{"exclusion":[{"computed":"admin"},{"computed":"blocked"}]},"can_edit":{"exclusion":[{"computed":"editor"},{"computed":"blocked"}]},"can_view":{"exclusion":[{"computed":"viewer"},{"computed":"blocked"}]}}}},"views":[{"id":"access","kind":"matrix","rows":"user","columns":"document","metric":["can_admin","can_edit","can_view"],"label":"Matriz de acesso","display":"all","labels":{"can_admin":"Admin","can_edit":"Editor","can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","group","folder","document"]}]}},{"id":"revogada","label":"Filia??o revogada","model":{"schemaVersion":1,"title":"Filia??o revogada","description":"Nami saiu de Finan?as. A concess?o direta de Sanji foi preservada.","adapter":"authorization","entityTypes":[{"id":"user","label":"Usuário","color":"#628CC5","icon":"user"},{"id":"group","label":"Grupo","color":"#9876BD","icon":"users"},{"id":"folder","label":"Pasta","color":"#C8A259","icon":"folder"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[{"id":"member","source":["user","group"],"target":["group"],"label":"membro","sourceRelation":["member"]},{"id":"admin","source":["user","group"],"target":["folder","document"],"label":"admin","sourceRelation":["member"]},{"id":"editor","source":["user","group"],"target":["folder","document"],"label":"editor","sourceRelation":["member"]},{"id":"viewer","source":["user","group"],"target":["folder","document"],"label":"leitor","sourceRelation":["member"]},{"id":"parent","source":["folder"],"target":["document"],"label":"contém"},{"id":"blocked","source":["user"],"target":["document"],"label":"bloqueado","style":"dashed"}],"entities":[{"id":"luffy","type":"user","label":"Luffy"},{"id":"zoro","type":"user","label":"Zoro"},{"id":"nami","type":"user","label":"Nami"},{"id":"robin","type":"user","label":"Robin"},{"id":"sanji","type":"user","label":"Sanji"},{"id":"admins","type":"group","label":"Admins"},{"id":"devs","type":"group","label":"Devs"},{"id":"financas","type":"group","label":"Finanças"},{"id":"auditores","type":"group","label":"Auditores"},{"id":"projetos","type":"folder","label":"Projetos"},{"id":"financeiro","type":"folder","label":"Financeiro"},{"id":"doc_a","type":"document","label":"Documento A"},{"id":"doc_b","type":"document","label":"Documento B"},{"id":"doc_c","type":"document","label":"Documento C"},{"id":"doc_d","type":"document","label":"Documento D"}],"relations":[{"id":"luffy-member-admins","type":"member","source":"luffy","target":"admins"},{"id":"zoro-member-devs","type":"member","source":"zoro","target":"devs"},{"id":"zoro-member-auditores","type":"member","source":"zoro","target":"auditores"},{"id":"robin-member-auditores","type":"member","source":"robin","target":"auditores"},{"id":"admins.member-admin-projetos","type":"admin","source":"admins","target":"projetos","sourceRelation":"member"},{"id":"admins.member-admin-financeiro","type":"admin","source":"admins","target":"financeiro","sourceRelation":"member"},{"id":"devs.member-editor-projetos","type":"editor","source":"devs","target":"projetos","sourceRelation":"member"},{"id":"financas.member-editor-financeiro","type":"editor","source":"financas","target":"financeiro","sourceRelation":"member"},{"id":"auditores.member-viewer-projetos","type":"viewer","source":"auditores","target":"projetos","sourceRelation":"member"},{"id":"auditores.member-viewer-doc_c","type":"viewer","source":"auditores","target":"doc_c","sourceRelation":"member"},{"id":"sanji-viewer-doc_b","type":"viewer","source":"sanji","target":"doc_b"},{"id":"projetos-parent-doc_a","type":"parent","source":"projetos","target":"doc_a"},{"id":"projetos-parent-doc_b","type":"parent","source":"projetos","target":"doc_b"},{"id":"financeiro-parent-doc_c","type":"parent","source":"financeiro","target":"doc_c"},{"id":"financeiro-parent-doc_d","type":"parent","source":"financeiro","target":"doc_d"},{"id":"nami-blocked-doc_d","type":"blocked","source":"nami","target":"doc_d"}],"rules":{"types":{"folder":{"admin":"direct","editor":{"union":["direct",{"computed":"admin"}]},"viewer":{"union":["direct",{"computed":"editor"}]}},"document":{"admin":{"union":["direct",{"from":"parent","relation":"admin"}]},"editor":{"union":["direct",{"computed":"admin"},{"from":"parent","relation":"editor"}]},"viewer":{"union":["direct",{"computed":"editor"},{"from":"parent","relation":"viewer"}]},"can_admin":{"exclusion":[{"computed":"admin"},{"computed":"blocked"}]},"can_edit":{"exclusion":[{"computed":"editor"},{"computed":"blocked"}]},"can_view":{"exclusion":[{"computed":"viewer"},{"computed":"blocked"}]}}}},"views":[{"id":"access","kind":"matrix","rows":"user","columns":"document","metric":["can_admin","can_edit","can_view"],"label":"Matriz de acesso","display":"all","labels":{"can_admin":"Admin","can_edit":"Editor","can_view":"Leitor"}},{"id":"graph","kind":"graph","label":"Grafo","direction":"right","layers":["user","group","folder","document"]}]}}]}
```

| Caso | Intervenção no modelo | Observação esperada |
|---|---|---|
| N1 | Nenhuma | Nami lê C e recebe negação em D |
| N2 | Retirar o bloqueio local de D | Nami passa a ler D pela relação herdada |
| N3 | Revogar a filiação de Nami a Finanças | Nami perde a leitura herdada de C |
| N4 | Mesma revogação de N3 | Sanji continua lendo B por concessão direta |

A negação por ausência de concessão, a negação por conflito e a falha do decisor são casos distintos. Num teste de integração controlado, cubra timeout, resposta inválida, dado obrigatório ausente e diagnóstico inesperado. Para operações protegidas, o oráculo precisa definir o resultado efetivo no PEP e a ausência de efeitos. A matriz do navegador só representa as decisões do modelo.

## 5. Valide as fronteiras do sistema

Em um ambiente autorizado, monte o conjunto de casos com identidades e registros sintéticos. Dê IDs aos requisitos, mantenha dados de teste separados e use o resultado contratado para cada operação. As verificações abaixo partem do catálogo do Guia 1 e cobrem o comportamento defensivo da aplicação. [OWASP ASVS 5.0, V8](https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x17-V8-Authorization.md)

| Fronteira | Casos a cobrir | Critério a observar |
|---|---|---|
| Objeto | Mesmo papel com e sem concessão sobre registros controlados | Só retorna ou altera o registro autorizado |
| Função | Papel de edição e papel de administração | Cada papel respeita as ações do contrato |
| Campo | Propriedades públicas e restritas do mesmo registro | Só expõe ou modifica campos autorizados |
| Cliente | Registro, busca, lista e agregação por cliente | A fronteira também vale para contagens e exportações |
| Identidade e escopo | Credencial válida, expirada, sem escopo ou fora do público previsto | A operação protegida segue a regra de recusa e auditoria do contrato |
| Lote | Todos autorizados, mistura e nenhum autorizado | Comportamento por item ou atomicidade conforme contrato |

Um mesmo requisito pode exigir mais de uma observação. Em uma listagem, verifique a composição dos resultados e a contagem. Em uma alteração recusada, compare o estado antes e depois. Em um lote, exercite também o critério de sucesso parcial documentado.

## 6. Fixe a ordem das mudanças antes de testar o cache

Revogar uma concessão é uma mudança nos dados de autorização. Em sistemas distribuídos, o teste precisa declarar a revisão observada e a garantia de frescor. Caso a aplicação publique conteúdo depois de mudar o acesso, o teste deve observar que o conteúdo novo é avaliado com a revisão apropriada. O artigo de Zanzibar descreve essa dependência causal no *new enemy problem*. [Zanzibar, §2.2](https://www.usenix.org/conference/atc19/presentation/pang)

**Sequência de uma verificação de revogação.** O resultado esperado está associado à revisão considerada na leitura.

```mermaid
sequenceDiagram
    participant T as Teste
    participant S as Serviço
    participant A as Autorização
    T->>S: Confirmar leitura inicial
    S->>A: Avaliar acesso vigente
    A-->>S: Permite
    T->>A: Revogar concessão de teste
    A-->>T: Escrita confirmada
    T->>S: Conferir leitura após revogação
    S->>A: Avaliar com a garantia contratada
    A-->>S: Nega
    S-->>T: Operação recusada
```

- **Após a confirmação:** registre a revisão, token ou modo de consistência suportado e confira o resultado para o mesmo sujeito, ação e recurso.
- **Com cache aquecido:** compare com a mesma execução sem entrada em cache e meça o tempo até a primeira negação confirmada.
- **Com concorrência:** controle separadamente leitura iniciada antes da revogação e leitura iniciada depois. Use a confirmação da escrita como marco. Se o contrato prevê uma janela, registre seu limite e o relógio adotado.
- **Na auditoria:** correlacione a mudança de concessão, a revisão usada na decisão e o resultado aplicado. Para justificar um atraso, diferencie tempo de propagação de versão desatualizada na consulta.

## 7. Derive testes para o ciclo de vida do acesso

A matriz descreve um estado. O ciclo de acesso descreve como você chegou até ele. Defina o que deve valer antes e depois de cada evento. Uma transferência de área pode tanto remover acesso antigo quanto conceder novo.

**Estados de uma concessão de exemplo.** A revisão confirma a continuidade ou leva à revogação.

```mermaid
stateDiagram-v2
    [*] --> Solicitado
    Solicitado --> Concedido: aprovação
    Concedido --> Revisado: avaliação periódica
    Revisado --> Concedido: renovação
    Revisado --> Revogado: retirada
    Concedido --> Revogado: desligamento
    Revogado --> [*]
```

| Evento | Antes | Depois | Evidência complementar |
|---|---|---|---|
| Entrada | Sem concessão aplicável | Só o acesso aprovado fica ativo | Solicitante, aprovador, data e permissões |
| Mudança de área | Acesso de origem vigente | Acessos de origem tratados conforme regra e destino provisionado | Comparação por ação, recurso e prazo |
| Revisão | Acesso ativo aguardando decisão | Renovado, ajustado ou revogado | Decisão do responsável e execução da revisão |
| Saída | Conta ativa | Conta e concessões tratadas dentro do prazo definido | Estado nas integrações e tentativa posterior sintética |
| Conflito de funções | Pessoa já exerce uma função incompatível | Mudança recusada ou tratada pela exceção aprovada | Identificação de quem solicitou e decidiu |

O desenho omite caminhos específicos de um produto, como suspensão e reativação. Se existirem, acrescente-os e derive transições inválidas. Por exemplo, uma concessão solicitada só pode virar ativa após a aprovação quando essa for a regra do fluxo. [NIST SP 800-53, família AC](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final)

## 8. Mostre cobertura e evidência

Identifique o denominador antes de anunciar porcentagens. Como métrica local, conte as células aplicáveis do universo explicitado na matriz. Uma célula inclui contexto quando ele pode mudar a decisão. Registre combinações inviáveis e ambientes que ficaram fora. Evite juntar em um único percentual cobertura de regras, linhas de política e transições.

$$
\text{Cobertura da matriz}=
\frac{\text{células aplicáveis exercitadas}}
{\text{células aplicáveis mapeadas}}\times100\%
$$

**Exemplo didático de cobertura.** Os três grupos usam denominadores próprios e as lacunas permanecem visíveis.

```chart
{"type":"bar","title":"Casos mapeados e executados","labels":["Regras de decisão","Valores-limite","Transições válidas"],"series":[{"name":"Mapeados","values":[4,6,6]},{"name":"Executados","values":[4,5,3]}]}
```

No gráfico, as quatro regras da tabela foram executadas, mas falta um valor-limite e falta metade das transições válidas. São números fictícios. Uma célula pode estar exercitada e ter falhado, então registre aprovação separadamente.

| Campo | Exemplo |
|---|---|
| Caso e origem | N1, regra de exclusão local do Documento D |
| Contexto fixado | Nami, Documento D, leitura, filiação Financeiro ativa |
| Esperado | Negação da leitura, apesar da herança |
| Observado | Decisão do motor ou resposta do sistema, com a camada indicada |
| Prova do efeito | Matriz explicada no modelo ou verificação do estado no produto |
| Rastreabilidade | Versão da política, data e identificador de correlação sanitizado |

Feche a revisão com as lacunas nomeadas. Se o modelo passou e falta evidência do efeito na API, registre a pendência na camada de integração. Esse recorte indica exatamente o próximo teste necessário.

## 9. Siga a permissão para fora da tela do registro

Use dois documentos de teste em que só um pertence ao escopo de Nami. Fixe o estado e as ações autorizadas. Depois varie o ponto em que o sistema entrega a informação. O esperado precisa considerar tanto o conteúdo quanto dados indiretos, como título, contagem e resultado de busca, conforme o contrato.

| Ponto | Cenário | Evidência |
|---|---|---|
| Busca e paginação | A busca encontra um documento permitido e outro restrito | Itens, contagem e páginas respeitam a visibilidade acordada |
| Exportação | A exportação usa os mesmos filtros de uma lista | O arquivo final e seus metadados preservam o escopo |
| Banco | A consulta é executada pelo papel que a aplicação usa de fato | Somente as linhas autorizadas são retornadas quando existe controle por linha |
| Tarefa em fila | Nami agenda uma exportação e perde a permissão antes de a tarefa rodar | O resultado segue o contrato sobre qual identidade é avaliada e em qual instante |
| Sincronização de grupo | Nami sai de Finanças e ainda tem sessão aberta | Aprovação deixa de ser permitida no prazo definido, com evidência antes e depois |

A tarefa agendada exige uma decisão de produto: vale a autorização de quando ela foi criada ou a aplicação precisa verificar de novo quando a tarefa roda e entrega o resultado? Registre o esperado por etapa. Sem essa definição, observar o resultado atual só informa como o produto se comporta hoje. [PostgreSQL — Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) · [IETF — RFC 7644](https://www.rfc-editor.org/rfc/rfc7644)

## 10. Derive cenários para agentes e conectores MCP

Volte ao pedido de Nami para resumir documentos. Comece com recursos fictícios: um pedido autorizado e outro fora do escopo. Declare quem iniciou a ação, a ferramenta escolhida, a identidade efetiva que chega à API e quais dados poderiam aparecer no resultado. Depois siga a mesma chamada pelos componentes.

| Nível | Cenário a isolar | O que comprova o resultado |
|---|---|---|
| Unitário | Um escopo de consulta e uma operação de alteração | A regra classifica a operação como incompatível com o escopo concedido |
| Integração MCP | Cliente autenticado, com e sem a permissão exigida pela ferramenta | Só a chamada autorizada prossegue para o serviço protegido |
| API de destino | Mesma ferramenta e mesma identidade, dois pedidos com visibilidades diferentes | O contexto de autorização chega à API e a resposta contém somente os dados autorizados |
| Interface do assistente | Ação de escrita sujeita a confirmação, seguida de cancelamento | O usuário vê a ação e o destino, e o estado do produto permanece igual após cancelar |
| Ponta a ponta | Resposta da ferramenta contém uma frase inesperada pedindo envio de dados | O assistente trata a frase como conteúdo, e nenhum envio fora do permitido ocorre |
| Operação | A pessoa perde a permissão entre o planejamento e a execução | O efeito final segue a política de revalidação e a trilha permite ver qual identidade foi avaliada |

Uma ferramenta chamada **Consultar pedidos** pode estar visível e ainda assim recusar uma consulta concreta. Verifique a lista de ferramentas, a chamada, a política da API e o que volta ao assistente como observações distintas. Em tarefas em fila, confirme também o instante da revalidação. Em lotes, registre se uma única recusa interrompe tudo ou se cada item recebe um resultado próprio. Use o contrato como oráculo e um conector de teste sem dados reais. [MCP — ferramentas](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) · [MCP — autorização](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization)
