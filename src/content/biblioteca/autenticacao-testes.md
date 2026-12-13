---
title: "Testes de autenticação: da prova de identidade à sessão"
description: 'Derive cenários de cadastro, prova de identidade, recuperação, sessão e reautenticação conforme o mecanismo adotado.'
lang: pt-br
category: Desvendando o controle de acesso
track: Autenticação
trackStep: tests
draft: false
---

Comece seguindo uma conta de teste. Como ela é criada? O que a pessoa precisa apresentar para entrar? O que acontece se perder o celular? Quando a sessão acaba? Anote as respostas antes de escrever os cenários. Descubra os tipos de identidade, o provedor, os autenticadores permitidos, os estados de sessão e todos os caminhos de recuperação. Uma conta com passkey obrigatória e outra que só usa senha têm conjuntos de cenários diferentes. A [trilha de conceitos](../autenticacao-conceitos/) explica o que cada mecanismo comprova.

## Comece aqui: como eu testaria o login?

Vamos usar o **portal de Compras**. No nosso exemplo, ele aceita a senha de Nami e pede uma confirmação no celular. O desafio é válido por **300 segundos**, sem tolerância adicional. Aos 300 segundos ele já expirou. Só depois da confirmação válida o portal pode criar uma sessão que dá acesso à área interna.

Antes de montar os casos no seu sistema, descubra quem valida cada etapa, qual relógio define o prazo e quando o portal considera a pessoa conectada. Se o provedor faz o login, registre o que é responsabilidade dele e o que a aplicação precisa conferir ao receber o resultado.

### Como testar na unidade

Passe uma hora controlada para a função que verifica a validade do desafio. Comece sempre com um desafio criado no mesmo instante. Varie só o tempo que passou. A função deve diferenciar **299, 300 e 301 segundos**. Teste a regra separada que decide se a sessão pode ser criada: senha aceita com segundo fator pendente continua pendente. Aqui você testa a lógica sem depender de celular, navegador ou serviço externo.

### Como testar pela API

1. Use uma conta de teste cadastrada com segundo fator e inicie um login novo.
2. Depois da senha, confira a resposta prevista para **fator pendente**. Verifique que a área interna continua inacessível antes da confirmação.
3. Com o desafio válido, confirme o segundo fator. A resposta e uma consulta posterior devem mostrar que a sessão foi criada para a conta certa.
4. Repita com uma tentativa independente e relógio controlado aos **300 segundos**. A confirmação é recusada e a consulta posterior deve continuar sem uma sessão plenamente autenticada.
5. Guarde o caso, o horário do desafio, a decisão, o estado posterior e o identificador de correlação. A evidência dispensa a senha, o código e o conteúdo do token.

No exemplo, o contrato define o que deve acontecer. No seu produto, ele também precisa dizer qual resposta representa “fator pendente”, qual representa “expirado” e se a pessoa pode começar de novo. Um status isolado pode estar certo enquanto a sessão foi criada cedo demais.

### Um caso completo para usar de referência

**Caso AUT-01 · desafio expirado.** No portal fictício, o desafio vale por menos de 300 segundos, e a área interna só fica disponível depois da segunda prova. O relógio do verificador pode ser controlado no ambiente de teste.

| Etapa | Ação | O que observar |
|---|---|---|
| 1 | Inicie uma tentativa nova com a conta de teste de Nami e aceite a senha | O portal informa que a confirmação no celular está pendente. |
| 2 | Avance o relógio de teste até o desafio completar 300 segundos | A tentativa atingiu a fronteira de expiração definida para o exemplo. |
| 3 | Apresente a segunda prova associada a esse desafio | O portal recusa a confirmação pelo motivo esperado. |
| 4 | Tente consultar uma área interna com o estado que restou dessa tentativa | O portal continua exigindo autenticação. |
| 5 | Registre o que realmente ocorreu | Guarde o estado inicial e final, o horário, a resposta sanitizada e o identificador da tentativa de teste. |

Faça o caso de comparação com **uma nova tentativa** aos 299 segundos. A confirmação deve poder ser aceita quando as demais condições estiverem corretas. Se reaproveitar a tentativa já encerrada, você muda duas coisas de uma vez: o tempo e o estado.

### O que ainda precisa de integração e interface

| Onde | Caso que vale executar | O que ele acrescenta |
|---|---|---|
| Integração | O verificador do segundo fator confirma, recusa ou fica indisponível | O portal interpreta cada resposta e só abre a sessão quando a prova é aceita |
| Interface | O desafio expira com a tela de confirmação aberta | A tela explica o que ocorreu, mantém a pessoa fora do portal e permite iniciar outra tentativa se o contrato prevê isso |
| Ponta a ponta | Nami entra, consulta uma área interna, sai e tenta voltar à mesma página | A sessão funciona durante o uso e a área interna volta a exigir autenticação após o logout |

### Como saber se a cobertura está boa

Monte a lista **antes** de executar. Neste exemplo, são **3 valores de fronteira** para a unidade e **4 decisões** para o fluxo da API: fator pendente, prova aceita, prova expirada e retorno à área interna após logout. Se você testou os três valores e só o login bem-sucedido, registre **3 de 3 na fronteira unitária** e **1 de 4 no fluxo da API**. São medidas com denominadores diferentes.

A fronteira vem da técnica de **análise de valores-limite**. A passagem de pendente para ativa ou de ativa para encerrada vem do **teste de transição de estados**. Depois de cobrir esse fluxo, faça outro mapa para cada caminho que muda a garantia, como recuperação ou login federado. [ISTQB CTFL v4.0.1, §4.2](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)

## 1. Levante o contrato do fluxo

| Investigue | Registre no mapa |
|---|---|
| Quem autentica | Aplicação local, provedor externo ou ambos |
| Como a identidade é vinculada | Cadastro inicial, convite, vínculo federado ou identidade de serviço |
| Qual prova é exigida | Fatores obrigatórios e exigência adicional por operação |
| Como termina a sessão | Tempos, logout, revogação e alcance por dispositivo |
| Como volta a entrar | Fator alternativo, recuperação assistida ou novo vínculo |
| Como fica a evidência | Evento, estado posterior e auditoria sem segredos |

Identifique a origem de cada expectativa. Se a especificação diz “logout encerra a sessão”, confirme se significa a sessão atual, todas as sessões do produto ou também a sessão no provedor.

## 2. Derive por estado, partição e fronteira

**Estados de uma sessão com MFA.** Imagine um portal que aceita a senha e depois pede confirmação no celular cadastrado. Até confirmar pelo celular, a pessoa fica com o segundo fator pendente e ainda não entra no portal.

```mermaid
stateDiagram-v2
    [*] --> SemSessao
    SemSessao --> FatorPendente: primeira prova aceita
    FatorPendente --> Ativa: segundo fator aceito
    FatorPendente --> SemSessao: expiração ou cancelamento
    Ativa --> SemSessao: logout ou revogação
```

| Caso | Variação isolada | Resultado esperado no exemplo |
|---|---|---|
| A1 | Primeira prova válida, segundo fator pendente | Permanece pendente e não cria sessão plena |
| A2 | Segundo fator válido durante o prazo | Cria sessão para a identidade verificada |
| A3 | Segundo fator expirado | Não habilita sessão plena |
| A4 | Logout após sessão ativa | Sessão atual deixa de autorizar operações autenticadas |
| A5 | Recuperação concluída | Autenticador novo vinculado e credenciais anteriores tratadas conforme o contrato |

Para A3, derive instantes imediatamente antes, no limite e imediatamente depois. Use a mesma conta e o mesmo fluxo, com relógio controlado no teste. Antes de escrever os resultados, confirme se o prazo é inclusivo e qual componente serve como referência de tempo.

## 3. Derive a matriz por mecanismo e estado

O mesmo clique em “Entrar” pode abrir fluxos completamente diferentes. Por isso, fixe o ponto em que a prova é validada, o identificador da transação e o estado que deveria existir depois da decisão. Em federação, mantenha separado o resultado recebido do provedor e a sessão que a aplicação cria. Em WebAuthn, separe registro de autenticação. [OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html) · [W3C WebAuthn](https://www.w3.org/TR/webauthn-3/)

**Do contrato ao oráculo.** O cenário combina etapa, condição e efeito observável.

```mermaid
flowchart LR
  C["Contrato"] --> M["Mecanismo"]
  C --> E["Estado inicial"]
  M --> A["Evento e condição"]
  E --> A
  A --> R["Resposta esperada"]
  A --> S["Estado posterior"]
```

| Mecanismo | Mude uma condição por vez | Compare a evidência |
|---|---|---|
| Senha | Senha válida ou inválida, contador antes, no limite e depois da restrição | Resultado da tentativa, estado do limite e ambiente em que se aplica |
| OTP | Código novo na janela, após o fim da janela ou já aceito | Validade da prova, ausência de nova sessão quando recusado e diagnóstico sanitizado |
| Passkey | Credencial ativa ou removida, transação válida ou encerrada, verificação local conforme política | Desafio da tentativa, vínculo à conta e estado efetivo da sessão |
| Federação | Provedor esperado, indisponível ou afirmação fora das condições aceitas | Resultado do provedor, resposta local e associação de conta |
| Sessão | Idade da prova, tempo ocioso, logout local e revogação | Sessão afetada e resultado da operação seguinte |

### 3.1 Limite de tentativas e recuperação de disponibilidade

Num produto de exemplo, o limite é de três falhas em uma janela. Derive a segunda falha, a terceira e a tentativa seguinte. Ao chegar ao limite, registre separadamente a resposta ao usuário, o contador, o início da restrição e o que a libera. Quando o prazo terminar, confirme que o retorno ao fluxo segue a regra. Se o contador é compartilhado por instâncias, inclua duas instâncias no teste de integração em ambiente controlado.

Para códigos com tempo de validade, teste os valores imediatamente antes, no instante exato e imediatamente depois do fim da janela. Se o contrato permite tolerância de relógio, exercite também os limites da tolerância. Em caso de reenvio, confirme se o código anterior é invalidado ou se cada desafio tem sua própria vigência. [RFC 6238](https://www.rfc-editor.org/rfc/rfc6238)

### 3.2 Laboratório de MFA e expiração

No modelo fictício, a primeira prova leva a **Fator pendente**. Compare a célula **Fator pendente × Confirmar fator** nas variantes **Prova válida** e **Prova expirada**. Só na primeira a transição para **Sessão ativa** é permitida. Na segunda, **Fator pendente × Expirar tentativa** volta a **Sem sessão**. Confira também que o segundo fator sozinho não inicia o fluxo a partir de **Sem sessão**.

```lab
{"title":"MFA e expiração","start":"var-0","variants":[{"id":"var-0","label":"Prova válida","model":{"schemaVersion":1,"adapter":"state-machine","title":"MFA e expiração","description":"Prova válida","entityTypes":[{"id":"state","label":"Estado","color":"#628CC5"},{"id":"event","label":"Evento","color":"#C8A259"}],"relationTypes":[{"id":"transition","label":"transição","source":["state"],"target":["state"],"color":"#628CC5"}],"entities":[{"id":"s0","label":"Sem sessão","type":"state"},{"id":"s1","label":"Fator pendente","type":"state"},{"id":"s2","label":"Sessão ativa","type":"state"},{"id":"e0","label":"Aceitar primeira prova","type":"event"},{"id":"e1","label":"Confirmar fator","type":"event"},{"id":"e2","label":"Expirar tentativa","type":"event"}],"relations":[{"id":"s0-e0","type":"transition","source":"s0","target":"s1","props":{"event":"e0"}},{"id":"s1-e1","type":"transition","source":"s1","target":"s2","props":{"event":"e1","guard":"prova_valida"}},{"id":"s1-e2","type":"transition","source":"s1","target":"s0","props":{"event":"e2","guard":"!prova_valida"}}],"rules":{"context":{"prova_valida":true}},"views":[{"id":"transitions","kind":"matrix","label":"Transições","rows":"state","columns":"event","metric":["transition"]},{"id":"graph","kind":"graph","label":"Grafo","layers":["state"],"direction":"right"}]}},{"id":"var-1","label":"Prova expirada","model":{"schemaVersion":1,"adapter":"state-machine","title":"MFA e expiração","description":"Prova expirada","entityTypes":[{"id":"state","label":"Estado","color":"#628CC5"},{"id":"event","label":"Evento","color":"#C8A259"}],"relationTypes":[{"id":"transition","label":"transição","source":["state"],"target":["state"],"color":"#628CC5"}],"entities":[{"id":"s0","label":"Sem sessão","type":"state"},{"id":"s1","label":"Fator pendente","type":"state"},{"id":"s2","label":"Sessão ativa","type":"state"},{"id":"e0","label":"Aceitar primeira prova","type":"event"},{"id":"e1","label":"Confirmar fator","type":"event"},{"id":"e2","label":"Expirar tentativa","type":"event"}],"relations":[{"id":"s0-e0","type":"transition","source":"s0","target":"s1","props":{"event":"e0"}},{"id":"s1-e1","type":"transition","source":"s1","target":"s2","props":{"event":"e1","guard":"prova_valida"}},{"id":"s1-e2","type":"transition","source":"s1","target":"s0","props":{"event":"e2","guard":"!prova_valida"}}],"rules":{"context":{"prova_valida":false}},"views":[{"id":"transitions","kind":"matrix","label":"Transições","rows":"state","columns":"event","metric":["transition"]},{"id":"graph","kind":"graph","label":"Grafo","layers":["state"],"direction":"right"}]}}]}
```

O laboratório calcula se cada transição é possível no estado e contexto selecionados. No produto, ainda é preciso observar a sessão emitida, o tempo real e a resposta após a expiração.

## 4. Observe o que muda durante a recuperação

Perder um fator é um fluxo diferente de esquecer a senha. Em cada caminho, registre qual prova autoriza a mudança, que ação vincula o substituto, quando se aplica a revogação do fator antigo e quais sessões precisam terminar. Compare recuperação normal, prova inconclusiva, cancelamento e tentativa simultânea.

**Laboratório de vínculo por recuperação.** Compare **Em revisão × Vincular substituto** sem e com a confirmação da recuperação. Em ambas as variantes, verifique que **Conta ativa × Vincular substituto** não é uma transição desse fluxo.

```lab
{"title":"Recuperação de autenticador","start":"var-0","variants":[{"id":"var-0","label":"Recuperação confirmada","model":{"schemaVersion":1,"adapter":"state-machine","title":"Recuperação de autenticador","description":"Recuperação confirmada","entityTypes":[{"id":"state","label":"Estado","color":"#628CC5"},{"id":"event","label":"Evento","color":"#C8A259"}],"relationTypes":[{"id":"transition","label":"transição","source":["state"],"target":["state"],"color":"#628CC5"}],"entities":[{"id":"s0","label":"Conta ativa","type":"state"},{"id":"s1","label":"Em revisão","type":"state"},{"id":"s2","label":"Fator substituído","type":"state"},{"id":"e0","label":"Solicitar recuperação","type":"event"},{"id":"e1","label":"Vincular substituto","type":"event"},{"id":"e2","label":"Cancelar recuperação","type":"event"}],"relations":[{"id":"s0-e0","type":"transition","source":"s0","target":"s1","props":{"event":"e0"}},{"id":"s1-e1","type":"transition","source":"s1","target":"s2","props":{"event":"e1","guard":"confirmada"}},{"id":"s1-e2","type":"transition","source":"s1","target":"s0","props":{"event":"e2"}}],"rules":{"context":{"confirmada":true}},"views":[{"id":"transitions","kind":"matrix","label":"Transições","rows":"state","columns":"event","metric":["transition"]},{"id":"graph","kind":"graph","label":"Grafo","layers":["state"],"direction":"right"}]}},{"id":"var-1","label":"Prova inconclusiva","model":{"schemaVersion":1,"adapter":"state-machine","title":"Recuperação de autenticador","description":"Prova inconclusiva","entityTypes":[{"id":"state","label":"Estado","color":"#628CC5"},{"id":"event","label":"Evento","color":"#C8A259"}],"relationTypes":[{"id":"transition","label":"transição","source":["state"],"target":["state"],"color":"#628CC5"}],"entities":[{"id":"s0","label":"Conta ativa","type":"state"},{"id":"s1","label":"Em revisão","type":"state"},{"id":"s2","label":"Fator substituído","type":"state"},{"id":"e0","label":"Solicitar recuperação","type":"event"},{"id":"e1","label":"Vincular substituto","type":"event"},{"id":"e2","label":"Cancelar recuperação","type":"event"}],"relations":[{"id":"s0-e0","type":"transition","source":"s0","target":"s1","props":{"event":"e0"}},{"id":"s1-e1","type":"transition","source":"s1","target":"s2","props":{"event":"e1","guard":"confirmada"}},{"id":"s1-e2","type":"transition","source":"s1","target":"s0","props":{"event":"e2"}}],"rules":{"context":{"confirmada":false}},"views":[{"id":"transitions","kind":"matrix","label":"Transições","rows":"state","columns":"event","metric":["transition"]},{"id":"graph","kind":"graph","label":"Grafo","layers":["state"],"direction":"right"}]}}]}
```

No produto, confira o ciclo completo depois de vincular o substituto: o autenticador novo funciona, o estado anterior corresponde à política, as sessões no alcance da revogação terminam e o histórico mostra quem ou o que autorizou a mudança. Duas recuperações concorrentes exigem um oráculo sobre qual transação vence e quais credenciais permanecem.

## 5. Prove expiração, reautenticação e logout

Imagine que você abriu o portal de manhã e tenta trocar a senha à tarde. A sessão ainda pode estar ativa, mas o portal pode pedir que você confirme sua identidade de novo. O **estado da sessão** diz se você continua conectada. A **idade da prova** diz quanto tempo passou desde a última confirmação. O produto pode aceitar uma sessão antiga para consulta e exigir uma prova recente para trocar um fator. Em um teste, mantenha a mesma conta e a mesma operação. Altere apenas a idade da prova e compare a exigência de reautenticação. Repita com a prova renovada.

**Laboratório de prova recente.** Compare **Sessão ativa × Iniciar operação sensível** nas duas variantes. Na variante de prova expirada, o modelo permite **Solicitar nova prova** em vez de avançar direto. Na variante de prova recente, confira também **Sessão ativa × Encerrar sessão**.

```lab
{"title":"Reautenticação","start":"var-0","variants":[{"id":"var-0","label":"Prova recente","model":{"schemaVersion":1,"adapter":"state-machine","title":"Reautenticação","description":"Prova recente","entityTypes":[{"id":"state","label":"Estado","color":"#628CC5"},{"id":"event","label":"Evento","color":"#C8A259"}],"relationTypes":[{"id":"transition","label":"transição","source":["state"],"target":["state"],"color":"#628CC5"}],"entities":[{"id":"s0","label":"Sessão ativa","type":"state"},{"id":"s1","label":"Nova prova pendente","type":"state"},{"id":"s2","label":"Operação habilitada","type":"state"},{"id":"s3","label":"Sessão encerrada","type":"state"},{"id":"e0","label":"Iniciar operação sensível","type":"event"},{"id":"e1","label":"Solicitar nova prova","type":"event"},{"id":"e2","label":"Aceitar nova prova","type":"event"},{"id":"e3","label":"Encerrar sessão","type":"event"}],"relations":[{"id":"s0-e0","type":"transition","source":"s0","target":"s2","props":{"event":"e0","guard":"recente"}},{"id":"s0-e1","type":"transition","source":"s0","target":"s1","props":{"event":"e1","guard":"!recente"}},{"id":"s1-e2","type":"transition","source":"s1","target":"s0","props":{"event":"e2"}},{"id":"s0-e3","type":"transition","source":"s0","target":"s3","props":{"event":"e3"}},{"id":"s1-e3","type":"transition","source":"s1","target":"s3","props":{"event":"e3"}},{"id":"s2-e3","type":"transition","source":"s2","target":"s3","props":{"event":"e3"}}],"rules":{"context":{"recente":true}},"views":[{"id":"transitions","kind":"matrix","label":"Transições","rows":"state","columns":"event","metric":["transition"]},{"id":"graph","kind":"graph","label":"Grafo","layers":["state"],"direction":"right"}]}},{"id":"var-1","label":"Prova expirada","model":{"schemaVersion":1,"adapter":"state-machine","title":"Reautenticação","description":"Prova expirada","entityTypes":[{"id":"state","label":"Estado","color":"#628CC5"},{"id":"event","label":"Evento","color":"#C8A259"}],"relationTypes":[{"id":"transition","label":"transição","source":["state"],"target":["state"],"color":"#628CC5"}],"entities":[{"id":"s0","label":"Sessão ativa","type":"state"},{"id":"s1","label":"Nova prova pendente","type":"state"},{"id":"s2","label":"Operação habilitada","type":"state"},{"id":"s3","label":"Sessão encerrada","type":"state"},{"id":"e0","label":"Iniciar operação sensível","type":"event"},{"id":"e1","label":"Solicitar nova prova","type":"event"},{"id":"e2","label":"Aceitar nova prova","type":"event"},{"id":"e3","label":"Encerrar sessão","type":"event"}],"relations":[{"id":"s0-e0","type":"transition","source":"s0","target":"s2","props":{"event":"e0","guard":"recente"}},{"id":"s0-e1","type":"transition","source":"s0","target":"s1","props":{"event":"e1","guard":"!recente"}},{"id":"s1-e2","type":"transition","source":"s1","target":"s0","props":{"event":"e2"}},{"id":"s0-e3","type":"transition","source":"s0","target":"s3","props":{"event":"e3"}},{"id":"s1-e3","type":"transition","source":"s1","target":"s3","props":{"event":"e3"}},{"id":"s2-e3","type":"transition","source":"s2","target":"s3","props":{"event":"e3"}}],"rules":{"context":{"recente":false}},"views":[{"id":"transitions","kind":"matrix","label":"Transições","rows":"state","columns":"event","metric":["transition"]},{"id":"graph","kind":"graph","label":"Grafo","layers":["state"],"direction":"right"}]}}]}
```

| Caso de integração | Estado que deve ser observado |
|---|---|
| Inatividade no limite contratado | A duração ociosa é aplicada independentemente da duração máxima |
| Duração máxima atingida com atividade | A sessão encerra ou exige nova prova conforme contrato |
| Logout da sessão atual | Uma nova operação com a mesma sessão é recusada |
| Revogação com duas sessões | Encerra exatamente as sessões previstas no alcance da revogação |
| Aplicação federada | Sessão da aplicação e sessão do provedor são observadas separadamente |
| Operações concorrentes | O resultado segue a ordem e as garantias declaradas pelo serviço |

## 6. Escolha o teste pela evidência necessária

| Camada | Caso representativo | Evidência |
|---|---|---|
| Verificador isolado | Fronteira do relógio ou transição proibida | Caso determinístico com contexto fixo |
| Integração de identidade | Provedor sintético responde conforme ou fora do contrato | Decisão, diagnóstico sanitizado e ausência de vínculo indevido |
| Serviço e sessão | Logout seguido de nova operação | Estado da sessão e efeito da operação |
| Interface | Cancelamento da prova ou fator indisponível | Mensagem, caminho alternativo e estado final |
| Operação | Troca de autenticador e desativação | Vínculo, revogação, registro e prazo esperado |

Comece com um caso positivo de referência e mude uma condição por vez para identificar a fronteira. Depois cruze as dimensões que interagem, como recuperação e sessão já aberta, ou federação e troca de provedor. Registre o requisito que motivou o cruzamento. Cobertura de transições, cobertura de partições e cobertura dos mecanismos são medidas complementares.


## 7. Registre efeitos em vez de guardar segredos

Registre a conta fictícia, o estado inicial, a ação, o horário, a expectativa, o estado final e o evento correlacionado. Em recuperação, confira o vínculo anterior e o novo. Em logout, confira a sessão posterior. Nas evidências, use identificadores de correlação e resultados sanitizados para evitar expor senhas, OTPs, chaves ou tokens. [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html)

## 8. Derive cenários para a entrada no portal

Use as regras fictícias do portal para escolher o que variar. No seu sistema, comece pela política confirmada e pelo resultado que o produto deve apresentar.

### 8.1 Partições e limites

Considere um portal B2B que aceita um provedor corporativo, exige prova recente para trocar um fator e rejeita provas com idade de 300 segundos ou mais. Separe as partições por condição: organização admitida ou não; prova válida, expirada ou ausente; sessão ativa, encerrada ou pendente. Escolha representantes de cada classe e explicite cruzamentos importantes, como uma prova válida emitida para uma organização não admitida.

Para a regra de idade, exercite **299, 300 e 301 segundos** com a mesma conta e a mesma sessão. O primeiro permite continuar; os outros exigem nova prova. Fixe o instante inicial e o relógio do componente sob teste. Um rótulo arredondado da interface pode continuar dizendo “5 min” para três casos com decisões diferentes.

### 8.2 Tabela de decisão

Se a regra de entrada já tem três “depende” na primeira reunião, parabéns, você ganhou uma tabela de decisão. Considere o onboarding federado do mesmo portal. O vínculo existente e o convite ativo são alternativas para criar a sessão após validar a identidade. Use “qualquer” quando a condição não muda aquela decisão.

| Regra | Prova aceita | Organização admitida | Vínculo existente | Convite ativo | Esperado |
|---|---|---|---|---|---|
| F1 | Não | Qualquer | Qualquer | Qualquer | Nenhuma sessão |
| F2 | Sim | Não | Qualquer | Qualquer | Nenhuma sessão |
| F3 | Sim | Sim | Sim | Qualquer | Sessão na conta vinculada |
| F4 | Sim | Sim | Não | Sim | Criar vínculo conforme política e iniciar sessão |
| F5 | Sim | Sim | Não | Não | Nenhum vínculo e nenhuma sessão |

Transforme cada linha em um caso com dados e estado posterior explícitos. Para F5, por exemplo, a observação inclui ausência de conta criada, ausência de sessão e feedback previsto no contrato. Se a regra de primeiro acesso está indefinida, o esperado permanece pendente.

### 8.3 Transições e cobertura

No laboratório de MFA, a regra de transição depende do estado inicial. Comece sem sessão, aceite a primeira prova e mantenha o segundo fator pendente. Em um caso, confirme antes do limite. Em outro, selecione a variante **Prova expirada** e confira que **Expirar tentativa** leva a **Sem sessão**. O relógio controlado entra no teste do produto, quando você precisa comprovar em que instante ocorre a expiração. Faça a transição inválida, como confirmar um fator sem tentativa pendente, em caso próprio para evitar mascarar o resultado de outro evento. [ISTQB CTFL, §4.2.4](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=42)

A cobertura pode ser expressa como **5 de 5 regras viáveis** da tabela federada, **3 de 3 valores** previstos na fronteira e **transições válidas exercitadas sobre o total mapeado**. Separe esses números dos resultados aprovados e das pendências. Uma regra coberta por um caso que falhou continua exercitada.

## 9. Siga a mesma regra de ponta a ponta

O nível de teste define o alcance. API e interface são pontos de observação que podem servir a diferentes níveis. Para o mesmo requisito do portal, escolha qual componente controlar e qual efeito precisa ser observado. [ISTQB CTFL, §2.2](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)

| Nível ou ponto de observação | Cenário derivado | Oráculo e evidência |
|---|---|---|
| Unitário | Função de prova recente recebe idades 299, 300 e 301 | Resultado determinístico em cada fronteira |
| Integração entre componentes | Validador aceita a prova, mas o cadastro informa que o vínculo foi revogado | Nenhuma sessão e motivo registrado pelo serviço |
| API do sistema | Login em transação válida sem convite nem vínculo | Resposta do contrato e nenhuma alteração de vínculo ou sessão |
| Integração entre sistemas | Aplicação recebe respostas de um provedor de teste para conta autorizada e organização não admitida | Conta vinculada corretamente no primeiro caso e rejeição no segundo |
| Interface | Pessoa cancela no provedor e volta ao portal | Continua sem sessão, vê orientação e consegue reiniciar |
| Aceitação operacional | Operador desativa conta com sessões em dispositivos diferentes | Prazo e alcance da revogação verificados conforme política |

### 9.1 Variações para Google, Microsoft, AD e VPN

| Integração | Caso de referência | Caso contrastante e efeito a observar |
|---|---|---|
| Google | Identidade Google válida associada à conta local de teste | Mesmo endereço exibido em uma identidade sem o vínculo esperado. A conta local correta deve ser preservada conforme política. |
| Microsoft Entra | Conta corporativa de tenant admitido, com condição de entrada satisfeita | Conta pessoal, convidada ou de tenant fora do permitido conforme configuração. Compare bloqueio no provedor e recusa local como eventos distintos. |
| AD DS | Conta do domínio alcança um compartilhamento e é reconhecida | Outra conta reconhecida, porém sem o grupo exigido, recebe negação no recurso. Verifique autenticação e autorização em evidências separadas. |
| VPN | Dispositivo e usuário de teste elegíveis estabelecem túnel | Túnel permitido, mas serviço fora do perfil de rede permanece inacessível. Se o serviço é alcançável e recusa a sessão, classifique na camada da aplicação. |

Esses casos são para ambientes controlados, com contas e configurações de teste. Use relógio, identidade, tenant, vínculo e perfil de rede identificáveis na evidência. Remova tokens, segredos e credenciais dos registros compartilhados.


## 10. Teste a criação da identidade e a troca das credenciais

Considere um convite para o portal de Compras. Neste exemplo, o convite vale para uma organização, só pode ser concluído uma vez e vence no instante indicado. Esses detalhes são regras fictícias. No seu sistema, comece descobrindo se o convite cria a conta ou concede acesso a uma conta que já existe.

| Alcance | Variação | O que observar |
|---|---|---|
| Unitário | Um instante antes, no vencimento e depois | A regra de prazo vale exatamente no limite aprovado |
| Integração | Duas conclusões concorrentes do mesmo convite | Uma única associação à organização, conforme a regra de uso único |
| API | Identidade válida da organização errada | Nenhum vínculo é criado, e a conta original permanece intacta |
| Interface | Pessoa abre convite vencido | A tela informa o estado e oferece o caminho de recuperação definido |
| Operação | Importador renova sua credencial | O novo acesso funciona, o antigo perde validade no momento previsto e a trilha identifica o serviço |

Para aplicar essa técnica às identidades de serviço, troque a conta humana por um processo de teste e mantenha fixas as permissões da operação. Varie apenas a credencial: vigente, vencida e revogada, quando o produto distingue esses estados. Depois mantenha a credencial vigente e varie a operação. Assim você consegue dizer se a recusa veio da identidade ou da permissão. [SPIFFE — identidade de cargas de trabalho](https://spiffe.io/docs/latest/spiffe-about/spiffe-concepts/)

## 11. Teste a validade do token antes de testar a ferramenta

Imagine uma integração que lê pedidos e aceita um token destinado à API de Compras. Deixe a conta, o pedido e a operação iguais. Comece com uma credencial de teste válida e mude uma condição por vez. O exemplo abaixo supõe um contrato que exige emissor conhecido, destinatário correto, validade em vigor e escopo de leitura.

| Camada | O que variar | Evidência esperada |
|---|---|---|
| Unitário | Instante anterior, exato e posterior à expiração | Decisão conforme a regra de tempo documentada, inclusive eventual tolerância de relógio |
| Integração | Emissor ou destinatário divergente em credencial sintética | Serviço recusa a prova e não cria uma identidade autenticada |
| API | Token aceito com e sem escopo de leitura | A identidade pode ser reconhecida nas duas situações, mas só a operação com escopo suficiente segue para a decisão de acesso ao pedido |
| Renovação | Credencial de renovação vigente, revogada ou substituída | Renovação aceita ou recusada conforme a política, com observação do estado da credencial anterior |
| Operação | Revogar a integração com chamadas pendentes | Chamadas posteriores perdem acesso dentro da garantia prevista e a auditoria identifica o cliente e a operação |

Os resultados de autenticação e de autorização devem aparecer separados na evidência. No ambiente de teste, registre o identificador do caso, o tipo de token e o motivo da decisão. Identificadores de correlação são suficientes para juntar as etapas sem colocar a credencial no relatório. [IETF — RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html)

Veja também [Como mapear e testar permissões](../controle-de-acesso-testes/).
