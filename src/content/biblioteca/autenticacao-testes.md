---
title: "Testes de autenticação: da prova de identidade à sessão"
description: 'Derive cenários de cadastro, prova, MFA, sessão, recuperação e federação, com laboratórios de estados e um catálogo de ataques convertido em casos.'
lang: pt-br
category: Desvendando o controle de acesso
track: Autenticação
trackStep: tests
draft: false
---

Comece seguindo uma conta de teste. Como ela é criada? O que a pessoa apresenta para entrar? O que acontece se perder o celular? Quando a sessão acaba? Anote as respostas **antes** de escrever os cenários. Uma conta com passkey obrigatória e outra que só usa senha têm conjuntos de cenários diferentes.

O [guia de conceitos de autenticação](../autenticacao-conceitos/) explica o que cada mecanismo comprova. Aqui, cada regra vira caso de teste.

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

## Comece aqui: como eu testaria o login?

Use o **portal de Compras**. No exemplo, ele aceita a senha da Nami e pede uma confirmação no celular. A regra de tempo, escrita uma vez só para o guia inteiro:

> **Regra do exemplo:** a confirmação é aceita enquanto o desafio tiver **menos de 300 s**. Com 300 s ou mais, está expirado. Só depois de uma confirmação aceita o portal cria a sessão que dá acesso à área interna.

Antes de montar os casos no seu sistema, descubra quem valida cada etapa, **qual relógio** define o prazo (o do verificador, o da aplicação ou o do provedor) e quando o portal considera a pessoa conectada. Se um provedor faz o login, registre o que é responsabilidade dele e o que a aplicação confere ao receber o resultado.

### Na unidade: a fronteira do relógio

Passe uma hora controlada para a função que verifica a validade do desafio. Crie o desafio num instante fixo e varie só o tempo que passou.

```chart
{"type":"bar","title":"Confirmação aceita, por idade do desafio","labels":["298 s","299 s","300 s","301 s"],"series":[{"name":"Decisão esperada","values":[1,1,0,0]}]}
```

*Com 1 para aceitar e 0 para recusar. A borda está entre 299 e 300: um `<=` no lugar do `<` muda só a coluna dos 300 s.*

Teste também, separada, a regra que decide se a sessão pode ser criada: senha aceita com o segundo fator pendente **continua pendente**. Aqui você testa a lógica sem depender de celular, navegador ou serviço externo.

### Pela API: o estado depois de cada passo

```steps
Com uma conta de teste que tem segundo fator, inicie um login novo
Depois da senha, confira a resposta de **fator pendente** e que a área interna continua inacessível
Com o desafio dentro do prazo, confirme o segundo fator. A resposta e uma consulta posterior mostram a sessão criada para a conta certa
Repita com uma **tentativa nova** e o relógio de teste aos 300 s. A confirmação é recusada, e a consulta posterior continua sem sessão
Guarde o caso, o horário do desafio, a decisão, o estado posterior e o identificador de correlação. Nunca a senha, o código ou o token
```

O contrato do seu produto precisa dizer qual resposta representa "fator pendente", qual representa "expirado" e se a pessoa pode recomeçar. Um status isolado pode estar certo enquanto a sessão foi criada cedo demais: por isso o passo 2 confere a área interna.

### Um caso completo para usar de referência

**Caso AUT-01 · desafio expirado.**

| Etapa | Ação | O que observar |
|---|---|---|
| 1 | Inicie uma tentativa nova com a conta de teste da Nami e aceite a senha | O portal informa que a confirmação no celular está pendente |
| 2 | Avance o relógio de teste até o desafio completar 300 s | A tentativa chegou à fronteira de expiração |
| 3 | Apresente a segunda prova desse desafio | O portal recusa pelo motivo esperado |
| 4 | Tente uma área interna com o estado que restou | O portal continua exigindo autenticação |
| 5 | Registre o que ocorreu | Estados inicial e final, horário, resposta sanitizada e identificador da tentativa |

O caso de comparação usa **uma tentativa nova** aos 299 s, que deve ser aceita. Se você reaproveitar a tentativa já expirada, muda duas coisas de uma vez, o tempo e o estado, e o resultado não diz qual das duas causou a recusa.

### O que ainda precisa de integração e interface

| Onde | Caso | O que acrescenta |
|---|---|---|
| Integração | O verificador do segundo fator confirma, recusa ou fica indisponível | O portal interpreta cada resposta e só abre a sessão com a prova aceita |
| Interface | O desafio expira com a tela de confirmação aberta | A tela explica o que houve, mantém a pessoa fora e permite recomeçar, se o contrato prevê |
| Ponta a ponta | A Nami entra, usa uma área interna, sai e tenta voltar à mesma página | A sessão funciona durante o uso, e a área volta a exigir autenticação depois do logout |

### Como saber se a cobertura está boa

Monte a lista **antes** de executar. Neste exemplo são 3 valores de fronteira na unidade e 4 decisões no fluxo da API: fator pendente, prova aceita, prova expirada e retorno à área interna depois do logout.

```kpi
Fronteira unitária | 3 de 3 | 299 · 300 · 301 s | good
Fluxo da API | 1 de 4 | faltam pendente, expirado e logout | warn
```

*Se você testou os três valores e só o login bem-sucedido, é isso que você reporta: dois números, com denominadores diferentes.*

A fronteira vem da técnica de **análise de valores-limite**; a passagem de pendente para ativa, ou de ativa para encerrada, vem do **teste de transição de estados**. A seção 2 apresenta as duas com calma. [ISTQB CTFL v4.0.1, §4.2](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)

## 1. Levante o contrato do fluxo

O exemplo acima supôs as respostas desta tabela. No seu sistema, levante-as assim:

| Investigue | Registre |
|---|---|
| Quem autentica | Aplicação local, provedor externo ou ambos |
| Como a identidade é vinculada | Cadastro, convite, vínculo federado ou identidade de serviço |
| Qual prova é exigida | Fatores obrigatórios e exigência extra por operação |
| Como a sessão termina | Inatividade, duração máxima, logout, revogação e alcance por dispositivo |
| Como a pessoa volta a entrar | Fator alternativo, recuperação assistida ou novo vínculo |
| Como fica a evidência | Evento, estado posterior e auditoria sem segredos |

Identifique a origem de cada expectativa. Se a especificação diz "logout encerra a sessão", confirme se é a sessão atual, todas as sessões do produto ou também a sessão no provedor. São três requisitos.

## 2. Três técnicas, um portal

### 2.1 Transição de estados: o MFA

Até confirmar pelo celular, a Nami fica com o segundo fator pendente e ainda não entra.

```mermaid
stateDiagram-v2
    [*] --> SemSessao
    SemSessao --> FatorPendente: primeira prova aceita
    FatorPendente --> Ativa: segundo fator aceito dentro do prazo
    FatorPendente --> SemSessao: expiração ou cancelamento
    Ativa --> SemSessao: logout ou revogação
```

| Caso | Variação isolada | Esperado |
|---|---|---|
| A1 | Primeira prova válida, segundo fator pendente | Continua pendente, sem sessão |
| A2 | Segundo fator válido dentro do prazo | Sessão para a identidade verificada |
| A3 | Segundo fator depois do prazo | Sem sessão |
| A4 | Logout com sessão ativa | A sessão deixa de valer para operações autenticadas |
| A5 | Confirmar fator sem tentativa pendente | Transição inexistente: nada acontece |

**Laboratório de MFA e expiração.** As linhas são estados; as colunas, eventos. Uma célula marcada é uma transição possível.

**Preveja antes de abrir:** na variante "Prazo esgotado", o que acontece com **Fator pendente × Confirmar fator**? E **Sem sessão × Confirmar fator**, em qualquer variante?

```lab
{"title":"MFA e expiração","start":"var-0","variants":[{"id":"var-0","label":"Dentro do prazo","model":{"schemaVersion":1,"adapter":"state-machine","title":"Dentro do prazo","description":"A segunda prova chegou antes de o desafio completar 300 s.","entityTypes":[{"id":"state","label":"Estado","color":"#628CC5"},{"id":"event","label":"Evento","color":"#C8A259"}],"relationTypes":[{"id":"transition","label":"transição","source":["state"],"target":["state"],"color":"#628CC5"}],"entities":[{"id":"s0","label":"Sem sessão","type":"state"},{"id":"s1","label":"Fator pendente","type":"state"},{"id":"s2","label":"Sessão ativa","type":"state"},{"id":"e0","label":"Aceitar primeira prova","type":"event"},{"id":"e1","label":"Confirmar fator","type":"event"},{"id":"e2","label":"Expirar tentativa","type":"event"}],"relations":[{"id":"s0-e0","type":"transition","source":"s0","target":"s1","props":{"event":"e0"}},{"id":"s1-e1","type":"transition","source":"s1","target":"s2","props":{"event":"e1","guard":"dentro_do_prazo"}},{"id":"s1-e2","type":"transition","source":"s1","target":"s0","props":{"event":"e2"}}],"rules":{"context":{"dentro_do_prazo":true}},"views":[{"id":"transitions","kind":"matrix","label":"Transições","rows":"state","columns":"event","metric":["transition"]},{"id":"graph","kind":"graph","label":"Grafo","layers":["state"],"direction":"right"}]}},{"id":"var-1","label":"Prazo esgotado","model":{"schemaVersion":1,"adapter":"state-machine","title":"Prazo esgotado","description":"O desafio completou 300 s: confirmar não é mais possível; só expirar.","entityTypes":[{"id":"state","label":"Estado","color":"#628CC5"},{"id":"event","label":"Evento","color":"#C8A259"}],"relationTypes":[{"id":"transition","label":"transição","source":["state"],"target":["state"],"color":"#628CC5"}],"entities":[{"id":"s0","label":"Sem sessão","type":"state"},{"id":"s1","label":"Fator pendente","type":"state"},{"id":"s2","label":"Sessão ativa","type":"state"},{"id":"e0","label":"Aceitar primeira prova","type":"event"},{"id":"e1","label":"Confirmar fator","type":"event"},{"id":"e2","label":"Expirar tentativa","type":"event"}],"relations":[{"id":"s0-e0","type":"transition","source":"s0","target":"s1","props":{"event":"e0"}},{"id":"s1-e1","type":"transition","source":"s1","target":"s2","props":{"event":"e1","guard":"dentro_do_prazo"}},{"id":"s1-e2","type":"transition","source":"s1","target":"s0","props":{"event":"e2"}}],"rules":{"context":{"dentro_do_prazo":false}},"views":[{"id":"transitions","kind":"matrix","label":"Transições","rows":"state","columns":"event","metric":["transition"]},{"id":"graph","kind":"graph","label":"Grafo","layers":["state"],"direction":"right"}]}}]}
```

Compare as duas variantes. **Confirmar fator** só é possível dentro do prazo. **Expirar tentativa** é possível nas duas: o tempo não pede permissão. E **Sem sessão × Confirmar fator** fica vazio: o segundo fator sozinho não inicia o fluxo (A5). Faça essa transição inválida num caso próprio, para que ela não mascare o resultado de outro evento. [ISTQB CTFL, §4.2.4](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=42)

O laboratório mostra quais transições o modelo permite. No produto, ainda é preciso observar a sessão emitida, o tempo real e a resposta depois da expiração.

### 2.2 Partições e fronteiras

Considere um portal B2B que aceita um provedor corporativo e exige prova recente (menos de 300 s, como no início) para trocar um fator. Separe as partições por condição:

| Condição | Partições |
|---|---|
| Organização | Admitida, não admitida |
| Prova | Válida, expirada, ausente |
| Sessão | Ativa, encerrada, pendente |

Escolha um representante de cada classe e explicite os cruzamentos que importam, como uma prova válida emitida para uma organização não admitida. Para a idade da prova, use os mesmos três valores da fronteira do início, 299, 300 e 301 s, com a mesma conta e a mesma sessão. Um rótulo arredondado na interface pode dizer "5 min" para três casos com decisões diferentes.

### 2.3 Tabela de decisão: a entrada federada

Se a regra de entrada já tem três "depende" na primeira reunião, parabéns: você ganhou uma tabela de decisão. No onboarding federado do portal, o vínculo existente e o convite ativo são alternativas para criar a sessão, depois de validada a identidade. "Qualquer" quer dizer que a condição não muda a decisão.

| Regra | Prova aceita | Organização admitida | Vínculo existente | Convite ativo | Esperado |
|---|---|---|---|---|---|
| F1 | Não | Qualquer | Qualquer | Qualquer | Nenhuma sessão |
| F2 | Sim | Não | Qualquer | Qualquer | Nenhuma sessão |
| F3 | Sim | Sim | Sim | Qualquer | Sessão na conta vinculada |
| F4 | Sim | Sim | Não | Sim | Vínculo criado conforme a política, e sessão |
| F5 | Sim | Sim | Não | Não | Nenhum vínculo e nenhuma sessão |

**Laboratório da entrada federada.** Cada linha da matriz é uma regra da tabela, com os atributos da tentativa. Em tela cheia, mude um atributo e veja a decisão trocar.

**Preveja antes de abrir:** na variante "Defeito: esqueceu a organização", qual linha muda?

```lab
{"title":"Entrada federada: tabela de decisão","start":"regra","variants":[{"id":"regra","label":"Regra aprovada","model":{"schemaVersion":1,"title":"Regra aprovada","description":"Entra quem tem prova aceita, de organização admitida, e já está vinculado ou tem convite ativo.","adapter":"authorization","entityTypes":[{"id":"user","label":"Pessoa","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[],"entities":[{"id":"f1","type":"user","label":"F1 · prova recusada","props":{"prova_aceita":false,"org_admitida":true,"vinculo":true,"convite":true}},{"id":"f2","type":"user","label":"F2 · org. não admitida","props":{"prova_aceita":true,"org_admitida":false,"vinculo":true,"convite":true}},{"id":"f3","type":"user","label":"F3 · já vinculada","props":{"prova_aceita":true,"org_admitida":true,"vinculo":true,"convite":false}},{"id":"f4","type":"user","label":"F4 · com convite","props":{"prova_aceita":true,"org_admitida":true,"vinculo":false,"convite":true}},{"id":"f5","type":"user","label":"F5 · sem vínculo nem convite","props":{"prova_aceita":true,"org_admitida":true,"vinculo":false,"convite":false}},{"id":"portal","type":"document","label":"Portal de Compras"}],"relations":[],"rules":{"types":{"document":{"cria_sessao":{"when":{"all":[{"eq":[{"subject":"prova_aceita"},true]},{"eq":[{"subject":"org_admitida"},true]},{"any":[{"eq":[{"subject":"vinculo"},true]},{"eq":[{"subject":"convite"},true]}]}]}}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["cria_sessao"],"display":"all","labels":{"cria_sessao":"Entra"}}]}},{"id":"defeito","label":"Defeito: esqueceu a organização","model":{"schemaVersion":1,"title":"Defeito: esqueceu a organização","description":"A checagem de organização sumiu num refatoramento. Qual linha da tabela pega?","adapter":"authorization","entityTypes":[{"id":"user","label":"Pessoa","color":"#628CC5","icon":"user"},{"id":"document","label":"Documento","color":"#51936E","icon":"file"}],"relationTypes":[],"entities":[{"id":"f1","type":"user","label":"F1 · prova recusada","props":{"prova_aceita":false,"org_admitida":true,"vinculo":true,"convite":true}},{"id":"f2","type":"user","label":"F2 · org. não admitida","props":{"prova_aceita":true,"org_admitida":false,"vinculo":true,"convite":true}},{"id":"f3","type":"user","label":"F3 · já vinculada","props":{"prova_aceita":true,"org_admitida":true,"vinculo":true,"convite":false}},{"id":"f4","type":"user","label":"F4 · com convite","props":{"prova_aceita":true,"org_admitida":true,"vinculo":false,"convite":true}},{"id":"f5","type":"user","label":"F5 · sem vínculo nem convite","props":{"prova_aceita":true,"org_admitida":true,"vinculo":false,"convite":false}},{"id":"portal","type":"document","label":"Portal de Compras"}],"relations":[],"rules":{"types":{"document":{"cria_sessao":{"when":{"all":[{"eq":[{"subject":"prova_aceita"},true]},{"any":[{"eq":[{"subject":"vinculo"},true]},{"eq":[{"subject":"convite"},true]}]}]}}}}},"views":[{"id":"access","kind":"matrix","label":"Matriz de acesso","rows":"user","columns":"document","metric":["cria_sessao"],"display":"all","labels":{"cria_sessao":"Entra"}}]}}]}
```

Só F2 muda. Os outros quatro casos passam com o defeito: uma suíte sem F2 não veria a checagem de organização sumir. Transforme cada linha num caso com dados e estado posterior explícitos. Para F5, a observação inclui nenhuma conta criada, nenhuma sessão e a mensagem prevista no contrato. Se a regra de primeiro acesso não está definida, o esperado fica como pendência.

## 3. Por mecanismo

O mesmo clique em "Entrar" pode abrir fluxos completamente diferentes. Fixe o ponto em que a prova é validada, o identificador da transação e o estado esperado depois da decisão. Na federação, separe o resultado vindo do provedor da sessão que a aplicação cria. No WebAuthn, separe o registro da autenticação. [OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html) · [W3C WebAuthn](https://www.w3.org/TR/webauthn-3/)

| Mecanismo | Mude uma condição por vez | Compare a evidência |
|---|---|---|
| Senha | Válida ou inválida; contador antes, no limite e depois da restrição | Resultado, estado do limite e onde ele se aplica |
| OTP | Código novo na janela, depois da janela, **já aceito** | Recusa do código repetido e ausência de sessão nova |
| Passkey | Credencial ativa ou removida; transação válida ou encerrada; verificação local conforme a política | Desafio da tentativa, vínculo à conta e sessão efetiva |
| Federação | Provedor esperado ou indisponível; afirmação fora das condições; `state`, `nonce`, PKCE e `redirect_uri` alterados | Resultado do provedor, resposta local e vínculo de conta |
| Sessão | Idade da prova, tempo parado, logout local, revogação | Sessão afetada e resultado da operação seguinte |

### 3.1 Senha e limite de tentativas

No produto de exemplo, o limite é de três falhas numa janela.

```mermaid
stateDiagram-v2
  [*] --> Livre
  Livre --> UmaFalha: senha errada
  UmaFalha --> DuasFalhas: senha errada
  DuasFalhas --> Restrita: 3ª senha errada
  UmaFalha --> Livre: senha certa
  DuasFalhas --> Livre: senha certa
  Restrita --> Restrita: senha certa durante a restrição
  Restrita --> Livre: prazo da restrição terminou
```

*O caso mais revelador é a seta que volta para Restrita: a senha certa durante a restrição não pode abrir a conta.*

Derive a segunda falha, a terceira e a tentativa seguinte. Ao chegar ao limite, registre à parte a resposta ao usuário, o contador, o início da restrição e o que a libera. Quando o prazo termina, confirme o retorno ao fluxo. Se o contador é compartilhado entre instâncias, inclua duas instâncias no teste de integração: um contador por instância multiplica o limite real.

### 3.2 Códigos com prazo

Para códigos com validade, teste o instante anterior, o exato e o posterior ao fim da janela. Se o contrato permite tolerância de relógio, exercite também os limites da tolerância. Em caso de reenvio, confirme se o código anterior é invalidado ou se cada desafio tem prazo próprio. [RFC 6238](https://www.rfc-editor.org/rfc/rfc6238)

> **Atenção:** o caso "código já aceito, reapresentado dentro da janela" tem resultado esperado fixo: **recusa**. O uso único é obrigatório no RFC 6238 ("MUST NOT accept the second attempt") e na NIST ("SHALL accept a given OTP only once while it is valid"). Não é uma escolha de configuração. [RFC 6238, §5.2](https://www.rfc-editor.org/rfc/rfc6238) · [NIST SP 800-63B-4, §3.1.4](https://pages.nist.gov/800-63-4/sp800-63b.html)

### 3.3 Passkey: registro e autenticação

```mermaid
sequenceDiagram
  participant S as Serviço
  participant N as Navegador
  participant A as Autenticador
  rect rgba(98,140,197,0.15)
  Note over S,A: Registro
  S->>N: desafio de registro
  N->>A: criar credencial para o serviço
  A-->>N: chave pública
  N->>S: guardar a chave na conta
  end
  rect rgba(81,147,110,0.15)
  Note over S,A: Autenticação
  S->>N: desafio novo
  N->>A: assinar para o serviço
  A-->>N: resposta assinada
  N->>S: conferir assinatura, origem e indicadores
  end
  Note over S: Testar: credencial removida, desafio de transação encerrada, verificação local exigida
```

*Registro e autenticação são cerimônias diferentes, com casos diferentes.*

### 3.4 Federação: as proteções do fluxo

O fluxo por código tem quatro proteções, e cada uma pede um caso contrastante. Os ataques estão descritos no BCP de segurança do OAuth. [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html) · [OpenID Connect Core, §3.1.2.1](https://openid.net/specs/openid-connect-core-1_0.html)

| Proteção | Caso contrastante | Esperado |
|---|---|---|
| `state` | O retorno chega com um `state` diferente do enviado | Recusa e nenhuma sessão |
| `nonce` | Um ID Token válido de um login anterior é reapresentado | Recusa: o `nonce` não corresponde à sessão |
| PKCE | O código é trocado sem o `code_verifier` certo | O provedor recusa a troca |
| `redirect_uri` | O pedido usa uma variação do endereço cadastrado (outro caminho, outro subdomínio) | O provedor recusa: a comparação é por igualdade exata, exceto a porta |
| Validação do ID Token | Outro `aud`, outro `iss`, expirado, assinatura inválida | Recusa e nenhum vínculo criado |

O RFC 9700 diz que o servidor de autorização "MUST utilize exact string matching except for port numbers" e que "Public clients MUST use PKCE". A última linha vale também para o Google, que manda verificar assinatura, `iss`, `aud` e `exp`. [RFC 9700, §2.1](https://www.rfc-editor.org/rfc/rfc9700.html) · [Google — Verificar o ID Token](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token)

## 4. Sessão: expiração, reautenticação e logout

Você abriu o portal de manhã e tenta trocar a senha à tarde. A sessão pode estar ativa, e o portal pode pedir que você confirme a identidade de novo. O **estado da sessão** diz se você continua conectada; a **idade da prova** diz quanto tempo passou desde a última confirmação. O produto pode aceitar uma sessão antiga para consultar e exigir prova recente para trocar um fator. No teste, mantenha a mesma conta e a mesma operação, e mude só a idade da prova.

**Laboratório de prova recente.** Na variante "Prova recente", a operação sensível segue direto. Na "Prova expirada", ela passa antes por uma nova prova.

**Preveja antes de abrir:** na variante "Prova expirada", qual caminho leva de **Sessão ativa** até **Operação habilitada**?

```lab
{"title":"Reautenticação","start":"var-0","variants":[{"id":"var-0","label":"Prova recente","model":{"schemaVersion":1,"adapter":"state-machine","title":"Reautenticação","description":"A prova tem menos de 300 s: a operação sensível segue direto.","entityTypes":[{"id":"state","label":"Estado","color":"#628CC5"},{"id":"event","label":"Evento","color":"#C8A259"}],"relationTypes":[{"id":"transition","label":"transição","source":["state"],"target":["state"],"color":"#628CC5"}],"entities":[{"id":"s0","label":"Sessão ativa","type":"state"},{"id":"s1","label":"Nova prova pendente","type":"state"},{"id":"s2","label":"Operação habilitada","type":"state"},{"id":"s3","label":"Sessão encerrada","type":"state"},{"id":"e0","label":"Iniciar operação sensível","type":"event"},{"id":"e1","label":"Solicitar nova prova","type":"event"},{"id":"e2","label":"Aceitar nova prova","type":"event"},{"id":"e3","label":"Encerrar sessão","type":"event"}],"relations":[{"id":"s0-e0","type":"transition","source":"s0","target":"s2","props":{"event":"e0","guard":"recente"}},{"id":"s0-e1","type":"transition","source":"s0","target":"s1","props":{"event":"e1","guard":"!recente"}},{"id":"s1-e2","type":"transition","source":"s1","target":"s2","props":{"event":"e2"}},{"id":"s0-e3","type":"transition","source":"s0","target":"s3","props":{"event":"e3"}},{"id":"s1-e3","type":"transition","source":"s1","target":"s3","props":{"event":"e3"}},{"id":"s2-e3","type":"transition","source":"s2","target":"s3","props":{"event":"e3"}}],"rules":{"context":{"recente":true}},"views":[{"id":"transitions","kind":"matrix","label":"Transições","rows":"state","columns":"event","metric":["transition"]},{"id":"graph","kind":"graph","label":"Grafo","layers":["state"],"direction":"right"}]}},{"id":"var-1","label":"Prova expirada","model":{"schemaVersion":1,"adapter":"state-machine","title":"Reautenticação","description":"A prova tem 300 s ou mais: a operação sensível pede uma nova prova antes.","entityTypes":[{"id":"state","label":"Estado","color":"#628CC5"},{"id":"event","label":"Evento","color":"#C8A259"}],"relationTypes":[{"id":"transition","label":"transição","source":["state"],"target":["state"],"color":"#628CC5"}],"entities":[{"id":"s0","label":"Sessão ativa","type":"state"},{"id":"s1","label":"Nova prova pendente","type":"state"},{"id":"s2","label":"Operação habilitada","type":"state"},{"id":"s3","label":"Sessão encerrada","type":"state"},{"id":"e0","label":"Iniciar operação sensível","type":"event"},{"id":"e1","label":"Solicitar nova prova","type":"event"},{"id":"e2","label":"Aceitar nova prova","type":"event"},{"id":"e3","label":"Encerrar sessão","type":"event"}],"relations":[{"id":"s0-e0","type":"transition","source":"s0","target":"s2","props":{"event":"e0","guard":"recente"}},{"id":"s0-e1","type":"transition","source":"s0","target":"s1","props":{"event":"e1","guard":"!recente"}},{"id":"s1-e2","type":"transition","source":"s1","target":"s2","props":{"event":"e2"}},{"id":"s0-e3","type":"transition","source":"s0","target":"s3","props":{"event":"e3"}},{"id":"s1-e3","type":"transition","source":"s1","target":"s3","props":{"event":"e3"}},{"id":"s2-e3","type":"transition","source":"s2","target":"s3","props":{"event":"e3"}}],"rules":{"context":{"recente":false}},"views":[{"id":"transitions","kind":"matrix","label":"Transições","rows":"state","columns":"event","metric":["transition"]},{"id":"graph","kind":"graph","label":"Grafo","layers":["state"],"direction":"right"}]}}]}
```

Na prova expirada, **Iniciar operação sensível** não é possível direto: o caminho é **Solicitar nova prova**, depois **Aceitar nova prova**, que leva a **Operação habilitada**. E **Encerrar sessão** é possível de qualquer estado ativo, nas duas variantes.

| Caso de integração | O que observar |
|---|---|
| Inatividade no limite contratado | A expiração por inatividade vale sozinha, sem depender da duração máxima |
| Duração máxima atingida com uso contínuo | A sessão termina ou pede nova prova, conforme o contrato |
| Logout da sessão atual | Uma nova operação com o mesmo identificador de sessão é recusada |
| Revogação com duas sessões | Terminam exatamente as sessões no alcance da revogação |
| Aplicação federada | A sessão da aplicação e a do provedor são observadas separadamente |
| Operações concorrentes | O resultado segue a ordem e as garantias declaradas |

Se o seu sistema segue os níveis da NIST, os limites viram oráculo direto: no AAL2, a duração máxima "SHOULD be no more than 24 hours" e a inatividade "SHOULD be no more than 1 hour"; no AAL3, a duração máxima "SHALL be no more than 12 hours". [NIST SP 800-63B-4, §2](https://pages.nist.gov/800-63-4/sp800-63b.html)

### 4.1 O identificador de sessão e o cookie

Dois testes baratos que pegam defeitos graves:

1. **Fixação de sessão.** Anote o identificador de sessão antes do login, faça o login e compare. Ele precisa ter mudado: a OWASP diz que "The session ID regeneration is mandatory to prevent session fixation attacks". Repita numa elevação de privilégio, como a reautenticação acima.
2. **Atributos do cookie.** Confira `Secure`, `HttpOnly` e `SameSite` no cookie de sessão. A OWASP pede `SameSite=Strict` ou `Lax` de forma explícita.

[OWASP — Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)

## 5. Recuperação e vínculo

Perder um fator é um fluxo diferente de esquecer a senha. Em cada caminho, registre qual prova autoriza a mudança, que ação vincula o substituto, quando o fator antigo é revogado e quais sessões precisam terminar. Compare recuperação normal, prova inconclusiva e cancelamento.

**Laboratório de vínculo por recuperação.** Compare **Em revisão × Vincular substituto** sem e com a confirmação da recuperação.

**Preveja antes de abrir:** **Conta ativa × Vincular substituto** é possível em alguma variante?

```lab
{"title":"Recuperação de autenticador","start":"var-0","variants":[{"id":"var-0","label":"Recuperação confirmada","model":{"schemaVersion":1,"adapter":"state-machine","title":"Recuperação de autenticador","description":"Recuperação confirmada","entityTypes":[{"id":"state","label":"Estado","color":"#628CC5"},{"id":"event","label":"Evento","color":"#C8A259"}],"relationTypes":[{"id":"transition","label":"transição","source":["state"],"target":["state"],"color":"#628CC5"}],"entities":[{"id":"s0","label":"Conta ativa","type":"state"},{"id":"s1","label":"Em revisão","type":"state"},{"id":"s2","label":"Fator substituído","type":"state"},{"id":"e0","label":"Solicitar recuperação","type":"event"},{"id":"e1","label":"Vincular substituto","type":"event"},{"id":"e2","label":"Cancelar recuperação","type":"event"}],"relations":[{"id":"s0-e0","type":"transition","source":"s0","target":"s1","props":{"event":"e0"}},{"id":"s1-e1","type":"transition","source":"s1","target":"s2","props":{"event":"e1","guard":"confirmada"}},{"id":"s1-e2","type":"transition","source":"s1","target":"s0","props":{"event":"e2"}}],"rules":{"context":{"confirmada":true}},"views":[{"id":"transitions","kind":"matrix","label":"Transições","rows":"state","columns":"event","metric":["transition"]},{"id":"graph","kind":"graph","label":"Grafo","layers":["state"],"direction":"right"}]}},{"id":"var-1","label":"Prova inconclusiva","model":{"schemaVersion":1,"adapter":"state-machine","title":"Recuperação de autenticador","description":"Prova inconclusiva","entityTypes":[{"id":"state","label":"Estado","color":"#628CC5"},{"id":"event","label":"Evento","color":"#C8A259"}],"relationTypes":[{"id":"transition","label":"transição","source":["state"],"target":["state"],"color":"#628CC5"}],"entities":[{"id":"s0","label":"Conta ativa","type":"state"},{"id":"s1","label":"Em revisão","type":"state"},{"id":"s2","label":"Fator substituído","type":"state"},{"id":"e0","label":"Solicitar recuperação","type":"event"},{"id":"e1","label":"Vincular substituto","type":"event"},{"id":"e2","label":"Cancelar recuperação","type":"event"}],"relations":[{"id":"s0-e0","type":"transition","source":"s0","target":"s1","props":{"event":"e0"}},{"id":"s1-e1","type":"transition","source":"s1","target":"s2","props":{"event":"e1","guard":"confirmada"}},{"id":"s1-e2","type":"transition","source":"s1","target":"s0","props":{"event":"e2"}}],"rules":{"context":{"confirmada":false}},"views":[{"id":"transitions","kind":"matrix","label":"Transições","rows":"state","columns":"event","metric":["transition"]},{"id":"graph","kind":"graph","label":"Grafo","layers":["state"],"direction":"right"}]}}]}
```

Não é: vincular um substituto só existe dentro do fluxo de recuperação. Se o produto deixa vincular um autenticador novo a partir de uma conta ativa sem nenhuma prova, esse é o defeito que este laboratório desenha.

No produto, confira o ciclo completo depois do vínculo: o autenticador novo funciona, o antigo está no estado que a política manda, as sessões no alcance da revogação terminaram, e o histórico mostra quem ou o que autorizou a mudança.

> **Nota:** duas recuperações concorrentes da mesma conta precisam de um oráculo que diga qual transação vence e quais credenciais ficam. O laboratório não modela concorrência: essa é uma pergunta para levar ao responsável antes do teste.

### 5.1 Convite

Considere um convite para o portal de Compras. No exemplo, ele vale para uma organização, só pode ser concluído uma vez e vence num instante indicado. São regras fictícias. No seu sistema, descubra primeiro se o convite cria a conta ou dá acesso a uma conta que já existe.

| Alcance | Variação | O que observar |
|---|---|---|
| Unitário | Um instante antes do vencimento, no vencimento e depois | A regra de prazo vale exatamente no limite aprovado |
| Integração | Duas conclusões concorrentes do mesmo convite | Uma única associação à organização |
| API | Identidade válida, mas da organização errada | Nenhum vínculo criado, e a conta original intacta |
| Interface | A pessoa abre um convite vencido | A tela informa o estado e oferece o caminho definido |

## 6. Federação e redes corporativas

| Integração | Caso de referência | Caso contrastante e o que observar |
|---|---|---|
| Google | Identidade Google válida, ligada à conta local de teste | O mesmo e-mail numa identidade sem o vínculo esperado. A conta local correta é preservada; o vínculo é por `iss` + `sub`, não por e-mail |
| Microsoft Entra | Conta de trabalho de um tenant admitido, com a condição de entrada satisfeita | Conta pessoal, convidada ou de tenant fora do permitido. Bloqueio no provedor e recusa local são eventos distintos |
| AD DS | Conta do domínio alcança um compartilhamento e é reconhecida | Outra conta reconhecida, sem o grupo exigido, recebe negação no recurso. Autenticação e autorização em evidências separadas |
| VPN | Dispositivo e usuário de teste elegíveis abrem o túnel | Túnel aberto, mas serviço fora do perfil de rede inacessível. Se o serviço responde e recusa a sessão, o defeito é da aplicação |
| Logout federado | Sair do portal com a sessão do provedor ainda ativa | Conforme o contrato: só a sessão local termina, ou o portal pede ao provedor o encerramento (*RP-Initiated Logout*) |

Quando algo falha nessas integrações, classifique a camada antes de abrir o defeito:

```mermaid
flowchart TD
  F["A pessoa não conseguiu"] --> R{"Alcançou a rede?"}
  R -->|"Não"| X1["Rede ou VPN"]
  R -->|"Sim"| A{"Alcançou a aplicação?"}
  A -->|"Não"| X2["Rota ou política de rede"]
  A -->|"Sim"| S{"A aplicação criou a sessão?"}
  S -->|"Não"| X3["Autenticação"]
  S -->|"Sim"| P{"A operação foi permitida?"}
  P -->|"Não"| X4["Autorização"]
  P -->|"Sim"| X5["Outro defeito, depois do acesso"]
```

*Cada folha manda o defeito para um time diferente.*

[OpenID Connect RP-Initiated Logout 1.0](https://openid.net/specs/openid-connect-rpinitiated-1_0.html)

## 7. Tokens e identidades de serviço

### 7.1 Valide o token antes de testar a ferramenta

Uma integração lê pedidos e aceita um token destinado à API de Compras. Deixe a conta, o pedido e a operação iguais; comece com uma credencial de teste válida e mude uma condição por vez. O contrato do exemplo exige emissor conhecido, destinatário correto, validade em vigor e escopo de leitura.

| Camada | O que variar | Esperado |
|---|---|---|
| Unitário | Instante anterior, exato e posterior à expiração | Decisão conforme a regra de tempo, inclusive tolerância de relógio, se houver |
| Integração | Emissor ou destinatário divergente | O serviço recusa e não cria identidade autenticada |
| API | Token aceito, com e sem escopo de leitura | A identidade é reconhecida nos dois, mas só a operação com escopo segue para a decisão de acesso |
| Renovação | Refresh token vigente, revogado ou já substituído | Renovação aceita ou recusada conforme a política, e o estado do antigo conferido |
| Operação | Revogar a integração com chamadas pendentes | As chamadas seguintes perdem acesso no prazo, e a auditoria identifica o cliente e a operação |

Um caso que vale a pena por si só: o **cliente** não deve depender do conteúdo do access token. O RFC 9068 diz que "the client MUST NOT inspect the content of the access token". Se a tela mostra o nome da pessoa decodificando o access token, a troca do formato do token pelo provedor quebra a tela. [RFC 9068, §6](https://www.rfc-editor.org/rfc/rfc9068)

### 7.2 Credenciais de serviço

Para identidades de serviço, troque a conta humana por um processo de teste e mantenha fixas as permissões da operação. Varie só a credencial: vigente, vencida e revogada. Depois mantenha a credencial vigente e varie a operação. Assim você sabe se a recusa veio da identidade ou da permissão. Na rotação, teste o intervalo em que a credencial antiga e a nova convivem, e o instante em que a antiga deixa de valer. [SPIFFE — identidade de cargas de trabalho](https://spiffe.io/docs/latest/spiffe-about/spiffe-concepts/)

Os resultados de autenticação e de autorização aparecem separados na evidência. Identificadores de correlação bastam para juntar as etapas sem colocar a credencial no relatório.

## 8. Catálogo de ataques de autenticação

Cada ataque abaixo tem uma fonte que o descreve e um caso mínimo que o reproduz num ambiente de teste, com contas sintéticas.

| Ataque | O que é | Caso mínimo | Esperado | Fonte |
|---|---|---|---|---|
| *Credential stuffing* | "Testing username/password pairs obtained from the breach of another site" | Muitas contas, uma tentativa cada, de uma mesma origem | O limite por origem age, não só o por conta; com MFA, a senha vazada não basta | OWASP Credential Stuffing |
| Enumeração de contas | A resposta do login ou da recuperação revela se a conta existe | E-mail existente e inexistente, senha errada nos dois | A mesma resposta nos dois: "respond (both HTTP and HTML) in a generic manner" | OWASP Authentication |
| *Replay* de OTP | Reapresentar um código já aceito | O mesmo código duas vezes na janela | A segunda é recusada | RFC 6238, §5.2 |
| Retransmissão por página falsa | Senha e código digitados num site falso e repassados | Comparar o fluxo com código e com passkey | Só a passkey resiste: a credencial está presa à origem | NIST SP 800-63B-4; W3C WebAuthn |
| Fixação de sessão | O identificador de antes do login continua valendo depois | Comparar o identificador antes e depois do login | Mudou | OWASP Session Management |
| CSRF no retorno do login | Um retorno forjado amarra a vítima à conta do atacante | `state` divergente ou ausente | Recusa | OIDC Core; RFC 9700, §4.7 |
| Injeção de código | Um código de autorização usado em outra sessão | Trocar o código sem o `code_verifier` | Recusa | RFC 7636; RFC 9700, §4.5 |
| Redirecionamento indevido | O código enviado a um endereço do atacante | `redirect_uri` com uma variação | Recusa por igualdade exata | RFC 9700, §2.1 e §4.1 |
| *Replay* de ID Token | Um ID Token antigo reapresentado | `nonce` de outro login | Recusa | OIDC Core, §3.1.2.1 |
| Recuperação como atalho | A recuperação exige menos que o login | Recuperar uma conta AAL2 só com e-mail | A recuperação exige garantia à altura do nível da conta | Guia de conceitos, seção 6 |

A OWASP lembra que a MFA "is by far the best defense against the majority of password-related attacks". Mesmo assim, as linhas de retransmissão e de recuperação mostram por que MFA não é tudo: o fator pode ser retransmitido, e a recuperação pode contorná-lo. [OWASP — Credential Stuffing Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html) · [OWASP — Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)

## 9. Camada, evidência e cobertura

O nível de teste define o alcance; API e interface são pontos de observação que servem a níveis diferentes. Para o mesmo requisito, escolha qual componente controlar e qual efeito observar. [ISTQB CTFL, §2.2](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)

| Nível ou ponto de observação | Caso | Oráculo e evidência |
|---|---|---|
| Unitário | A função de prova recente recebe 299, 300 e 301 s | Resultado determinístico em cada fronteira |
| Integração entre componentes | O validador aceita a prova, mas o cadastro diz que o vínculo foi revogado | Nenhuma sessão, motivo registrado pelo serviço |
| API | Login numa transação válida, sem convite nem vínculo | Resposta do contrato; nenhum vínculo ou sessão alterados |
| Integração entre sistemas | Respostas de um provedor de teste: conta autorizada e organização não admitida | Vínculo correto no primeiro, recusa no segundo |
| Interface | A pessoa cancela no provedor e volta ao portal | Continua sem sessão, vê orientação e consegue recomeçar |
| Aceitação operacional | O operador desativa uma conta com sessões em dois aparelhos | Prazo e alcance da revogação conforme a política |

### 9.1 Registre efeitos, não segredos

Registre a conta fictícia, o estado inicial, a ação, o horário, o esperado, o estado final e o evento correlacionado. Na recuperação, confira o vínculo anterior e o novo. No logout, a sessão posterior.

```kpi
Conta de teste | sintética | nunca uma conta real | good
Estado inicial e final | sempre | o efeito é a evidência | good
Correlação | identificador | junta as etapas sem o token | good
Segredo no relatório | nunca | senha, OTP, token, cookie | bad
```

*Um token colado num relatório é um vazamento, mesmo num ambiente de teste: quem tem um bearer token pode usá-lo.* [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html)

### 9.2 Cobertura

Cobertura mede o que você **executou**, não o que **passou**. Uma regra exercitada por um caso que falhou conta na cobertura e entra também na lista de falhas. Neste guia, os números se reportam separados: 5 de 5 regras viáveis da tabela federada, 3 de 3 valores da fronteira, transições válidas exercitadas sobre o total mapeado, e linhas do catálogo de ataques executadas. Não some técnicas diferentes num percentual só.

## 10. Para fixar

1. Por que o caso de comparação do AUT-01 usa uma tentativa nova aos 299 s, e não a mesma tentativa?
2. O login aceitou o mesmo código TOTP duas vezes em 20 segundos. Defeito ou configuração?
3. Na tabela da entrada federada, qual regra pega a checagem de organização esquecida?
4. O identificador de sessão é o mesmo antes e depois do login. O que isso permite?
5. O retorno do provedor chega com um `state` que não é o que a aplicação enviou, e o login funciona. Qual ataque fica aberto?

**Exercício.** Contrato de reautenticação: "trocar o e-mail da conta exige prova com menos de 300 s; sem isso, pedir nova prova; o logout vale de qualquer estado". Escreva os seis casos (três de fronteira, dois de transição, um de logout) e confira os de transição no laboratório da seção 4.

**Respostas.** (1) Para mudar uma coisa só: a tentativa expirada mudou de estado, e reaproveitá-la muda tempo e estado juntos. (2) Defeito: o uso único é obrigatório. (3) F2, a única com organização não admitida. (4) A fixação de sessão: quem plantou o identificador antes do login herda a sessão autenticada. (5) CSRF no retorno do login: a vítima pode ser amarrada à conta do atacante.

Para a outra metade da trilha, veja o [guia de testes de autorização](../controle-de-acesso-testes/).
