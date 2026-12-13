---
title: "Autenticação: do cadastro da conta ao fim da sessão"
description: 'O que senha, MFA, passkey e login federado comprovam, por que só alguns resistem a phishing, e como sessão, recuperação e tokens mudam essa garantia.'
lang: pt-br
category: Desvendando o controle de acesso
track: Autenticação
trackStep: concepts
draft: false
---

Quando a Nami entra com uma passkey, o sistema confere uma prova ligada à conta dela. Quando ela tenta editar o Documento D, uma segunda decisão determina se a edição é permitida. A primeira é **autenticação**. A segunda é **[autorização](../controle-de-acesso-conceitos/)**. Uma prova de identidade excelente pode conviver com uma permissão indevida, e o contrário também.

> **O que você vai aprender:** acompanhe uma conta do portal de Compras desde o convite até o logout. Em cada etapa, procure a mesma resposta: **quem confirmou a identidade, com qual prova, e até quando o portal aceita essa confirmação?**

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

## 1. Duas decisões, não uma

A jornada da Nami no portal, do primeiro dia ao último:

```steps
A Nami recebe um convite, e o portal cria ou vincula uma conta na organização certa
Ela vincula um autenticador à conta: uma passkey no celular
No login, prova que controla esse autenticador
O portal abre uma **sessão**, para ela não repetir a prova a cada clique
Ela pede para aprovar um pedido: aqui entra **outra decisão**, a de autorização
Ela perde o celular, e a **recuperação** troca o autenticador sem passar pelo login normal
Ela sai, e a sessão termina
```

*Os passos 1 a 4, 6 e 7 são autenticação. O passo 5 é autorização, e está no [guia de autorização](../controle-de-acesso-conceitos/).*

Em termos da NIST: depois do cadastro, autenticar é conferir se quem está entrando controla algo que foi ligado à conta. Pode ser uma senha que só a pessoa conhece, um aplicativo no celular dela, uma passkey. Quanto mais grave o que a conta pode fazer, mais forte precisa ser essa conferência. A sessão mantém essa associação entre um clique e o seguinte, e tem regras próprias de duração e de encerramento. [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html)

```mermaid
flowchart LR
  C["Conta criada"] --> V["Vincular autenticador"]
  V --> P["Verificar a prova"]
  P --> S["Criar sessão"]
  S --> R["Operação sensível: reautenticar"]
  R --> P
  L["Perdeu o autenticador"] --> A["Recuperação"]
  A --> V
```

*Da conta criada à sessão. A recuperação é um atalho que troca o autenticador sem passar pelo login normal, e por isso merece tanto cuidado quanto ele.*

Para uma introdução em vídeo, a Microsoft tem [uma aula de 12 minutos sobre autenticação moderna](https://www.youtube.com/watch?v=tkQJSHFsduY) (em inglês). Enquanto assiste, pergunte em cada etapa: isto é prova de identidade ou decisão de acesso? [Página da aula](https://learn.microsoft.com/en-us/entra/identity-platform/authentication-vs-authorization)

## 2. Antes do login: criar e vincular a identidade

O primeiro evento da jornada não é o login. É o cadastro.

Imagine que o portal convida a Nami por e-mail. Clicar no convite mostra que ela tem acesso àquela caixa de entrada, e só isso. Se o serviço precisa comprovar que ela é uma determinada pessoa no mundo real, pode exigir uma verificação adicional antes de ativar a conta. Essa etapa é a **comprovação de identidade**. O login de depois verifica outra coisa: se quem voltou controla uma credencial vinculada à conta. Um serviço pode precisar de uma dessas garantias com muito mais rigor do que da outra. [NIST SP 800-63A-4](https://pages.nist.gov/800-63-4/sp800-63a.html)

```mermaid
flowchart TD
  I["Convite aceito"] --> E{"Já existe conta?"}
  E -->|"Sim"| VI["Vincular à conta existente"]
  E -->|"Não"| CR["Criar conta"]
  CR --> CP{"Comprovação de identidade exigida?"}
  VI --> CP
  CP -->|"Sim"| PR["Verificar evidências"]
  CP -->|"Não"| AU["Vincular autenticador"]
  PR --> AU
```

*Cada losango é uma regra de negócio, e cada regra vira um caso no guia de testes.*

| Situação | Pergunta que o sistema precisa responder |
|---|---|
| Primeiro cadastro | Que evidência basta para criar essa identidade? |
| Convite corporativo | A pessoa certa aceitou o convite, e para a organização certa? |
| Vínculo com Google ou Microsoft | A identidade recebida pode ser ligada à conta local que já existe? |
| Recuperação depois de perder todos os fatores | O que justifica devolver o controle da conta, e quais credenciais antigas serão revogadas? |

## 3. O que cada autenticador prova

A NIST descreve os fatores pelo que provam: a senha é "something you know"; um autenticador físico serve como "something you have"; uma correspondência biométrica, como "something you are". **Autenticação multifator** combina fatores de tipos diferentes. Duas senhas não são dois fatores. [NIST SP 800-63B-4, §2 e §3.1.1](https://pages.nist.gov/800-63-4/sp800-63b.html)

```mermaid
mindmap
  root((Autenticadores))
    Algo que você sabe
      Senha
      PIN
    Algo que você tem
      App de código no celular
      Número que recebe SMS
      Chave de segurança
      Passkey no dispositivo
    Algo que você é
      Biometria local que desbloqueia a passkey
```

*Na passkey, a biometria não viaja para o servidor: ela só destrava a chave no próprio aparelho.*

| Mecanismo | O que é verificado | Onde a complexidade aparece |
|---|---|---|
| Senha | Um segredo conhecido pelo titular da conta | Reutilização, armazenamento, limite de tentativas e recuperação |
| OTP por aplicativo | Um código de curta validade gerado pelo autenticador vinculado | Janela de tempo, **uso único obrigatório**, ressincronização e troca de aparelho |
| Código por SMS | A capacidade de receber um código no número cadastrado | Troca de número, entrega e portabilidade; a NIST trata como autenticador **restrito** |
| Passkey | Uma assinatura sobre um desafio, com chave presa ao serviço | Cadastro, origem do desafio, verificação local e aparelho alternativo |
| Federação com OpenID Connect | Uma afirmação de identidade emitida por um provedor confiável | Emissor e destinatário, vínculo de contas, sessão local × sessão no provedor |

### 3.1 Senha e limite de tentativas

No cadastro, o serviço transforma a senha com um cálculo que a combina com um valor aleatório escolhido para aquela conta, o **salt**, e guarda só o resultado. No login, repete o cálculo e compara.

São dois ataques diferentes, e cada um pede um controle e um teste diferentes. Guardar a senha transformada protege contra quem copia o banco de dados. Limitar tentativas protege contra quem tenta adivinhar a senha pela tela de login.

A política precisa dizer quais senhas já conhecidas são rejeitadas no cadastro, como as tentativas repetidas são limitadas e como a pessoa legítima volta a entrar. Um limite só por origem se comporta diferente de um limite por conta, e um bloqueio agressivo pode tirar do ar a conta legítima. A NIST lembra também: "Passwords are not phishing-resistant." [NIST SP 800-63B-4, §3.1.1](https://pages.nist.gov/800-63-4/sp800-63b.html)

### 3.2 Código por aplicativo e código por SMS

O TOTP usa uma chave compartilhada e um contador derivado do relógio. O celular calcula o código; o servidor calcula o esperado para a janela configurada. Como a janela tem bordas, o sistema precisa definir a tolerância ao desvio do relógio. [RFC 6238, §§4–6](https://www.rfc-editor.org/rfc/rfc6238)

> **Atenção:** o uso único **não é opcional**. O RFC 6238 diz que o verificador "MUST NOT accept the second attempt of the OTP after the successful validation has been issued for the first OTP", e a NIST: "Verifiers SHALL accept a given OTP only once while it is valid". Aceitar o mesmo código duas vezes dentro da janela é um *replay*. [RFC 6238, §5.2](https://www.rfc-editor.org/rfc/rfc6238) · [NIST SP 800-63B-4, §3.1.4](https://pages.nist.gov/800-63-4/sp800-63b.html)

No SMS, o que importa é quem controla o número no momento da prova, e como ele foi vinculado. A NIST classifica o uso da rede telefônica para entregar códigos como **restrito**: permitido, mas com exigências próprias (§3.2.9). E, no nível AAL2, o verificador "SHALL offer at least one phishing-resistant authentication option". Um portal que só oferece SMS como segundo fator não cumpre esse nível. [NIST SP 800-63B-4, §2 e §3.1.3](https://pages.nist.gov/800-63-4/sp800-63b.html)

## 4. Phishing e a vinculação à origem

Esta é a peça que explica por que as passkeys existem.

Um código digitado é só um número. Se a Nami digitar o código numa página falsa, idêntica à do portal, quem controla a página falsa pode repassar o mesmo código ao portal verdadeiro enquanto ele ainda vale. Ter dois fatores, sozinho, não impede isso: a senha e o código foram entregues juntos ao lugar errado.

```mermaid
sequenceDiagram
  participant N as Nami
  participant F as Página falsa
  participant P as Portal verdadeiro
  N->>F: senha + código de 6 dígitos
  F->>P: mesma senha + mesmo código
  P-->>F: sessão criada
  Note over F,P: O portal não tem como saber onde o código foi digitado
```

*O ataque de retransmissão: o código não sabe de onde veio.*

Na passkey, a prova não é um número que a pessoa digita: é uma assinatura que o aparelho calcula, e o navegador informa ao autenticador **de qual site** veio o pedido. A WebAuthn diz que, depois do registro, a credencial "can only be accessed by origins belonging to that Relying Party". Numa página falsa, de outra origem, o aparelho não encontra a credencial do portal e não assina nada que o portal aceite. [W3C WebAuthn Level 3, §1](https://www.w3.org/TR/webauthn-3/)

```mermaid
sequenceDiagram
  participant N as Navegador da Nami
  participant F as Página falsa
  participant A as Autenticador
  F->>N: pede uma assinatura
  N->>A: pedido vindo da origem da página falsa
  A-->>N: nenhuma credencial para esta origem
  Note over N,A: A chave do portal não serve fora da origem do portal
```

*A mesma tentativa, com passkey. Não há o que retransmitir.*

| Autenticador | Pode ser retransmitido por uma página falsa? | Por quê |
|---|---|---|
| Senha | Sim | A NIST: "Passwords are not phishing-resistant" |
| Código de aplicativo (TOTP) | Sim, dentro da janela | É um número digitado, sem ligação com o site |
| Código por SMS | Sim, dentro da janela | Idem, mais o risco da troca de número |
| Passkey (WebAuthn) | Não | A credencial só é acessível pelas origens do serviço que a registrou |

### 4.1 Como a passkey funciona por dentro

No **registro**, o autenticador cria um par de chaves associado ao serviço. O serviço guarda só a chave pública e liga a credencial à conta.

No **login**, o serviço emite um desafio novo. O autenticador devolve uma resposta assinada, e o serviço confere o desafio, a origem, a identidade do serviço, a assinatura e os indicadores exigidos. Dois indicadores respondem a perguntas diferentes: **presença** diz que houve interação com o aparelho; **verificação** diz que a pessoa foi conferida localmente, por PIN ou biometria. [W3C WebAuthn, cerimônias de registro e autenticação](https://www.w3.org/TR/webauthn-3/)

```mermaid
sequenceDiagram
    participant S as Serviço
    participant N as Navegador
    participant A as Autenticador
    S->>N: Envia desafio
    N->>A: Pede prova para o serviço (com a origem)
    A->>A: Confirma interação e, se exigido, verifica a pessoa
    A-->>N: Resposta assinada
    N->>S: Entrega a resposta
    S->>S: Confere desafio, origem, assinatura e indicadores
```

O risco também depende de como a credencial circula. Uma credencial presa a um aparelho e uma passkey sincronizada entre aparelhos pedem planos diferentes de continuidade. Pergunte se a conta pode ter mais de uma credencial, como uma credencial perdida é removida, e se a recuperação tem uma garantia à altura do perfil. Modelar só o primeiro login deixa essas decisões de fora.

**Para acompanhar em inglês.** Passkeys e credenciais digitais numa demonstração do Chrome for Developers.

[Authentication in 2026: A guide to passkeys, digital credentials and more](https://www.youtube.com/watch?v=W07fSGVlcw8)

A verificação do usuário e do e-mail começa em **08:43**. Em **20:06** entra a criação de passkeys e o tratamento de erros. Separe duas situações: a pessoa cadastrou a credencial, ou cancelou e precisa conseguir voltar sem ficar com um cadastro pela metade.

## 5. Sessão: da prova à continuidade

Depois da prova, o portal entrega à Nami um **segredo de sessão**, que a NIST define como "a secret issued by the verifier at authentication and used to establish the continuity of authenticated sessions". Enquanto a sessão vale, ela navega sem repetir a prova. [NIST SP 800-63B-4, §3](https://pages.nist.gov/800-63-4/sp800-63b.html)

```mermaid
stateDiagram-v2
  [*] --> SemSessao
  SemSessao --> Ativa: prova aceita
  Ativa --> NovaProvaPendente: operação sensível com prova velha
  NovaProvaPendente --> Ativa: nova prova aceita
  Ativa --> SemSessao: inatividade
  Ativa --> SemSessao: duração máxima
  Ativa --> SemSessao: logout ou revogação
```

*Três motivos diferentes encerram a sessão, e cada um tem o seu teste. É o mesmo modelo do laboratório de reautenticação do guia de testes.*

Três relógios diferentes estão correndo ao mesmo tempo:

| Relógio | Pergunta | Exemplo |
|---|---|---|
| Inatividade | Quanto tempo sem uso até a sessão cair? | 15 min parada, e o portal pede login |
| Duração máxima | Quanto tempo no total, mesmo com uso? | Depois de 12 h, nova prova, mesmo navegando |
| Idade da prova | Há quanto tempo foi a última prova? | Trocar o fator exige prova dos últimos 5 min |

A NIST dá limites para os dois primeiros, por nível de garantia:

| Nível | Duração máxima | Inatividade |
|---|---|---|
| AAL1 | "SHOULD be no more than 30 days" | "MAY be applied but is not required" |
| AAL2 | "SHOULD be no more than 24 hours" | "SHOULD be no more than 1 hour" |
| AAL3 | "SHALL be no more than 12 hours" | "SHOULD be no more than 15 minutes" |

*Fonte: [NIST SP 800-63B-4, §2](https://pages.nist.gov/800-63-4/sp800-63b.html), requisitos de reautenticação de cada nível. Repare no verbo: só o limite total do AAL3 é obrigatório (SHALL); os outros são recomendações fortes (SHOULD).*

**Onde a sessão mora.** Na web, o segredo de sessão costuma viajar num cookie, e a OWASP pede três atributos nele:

| Atributo | O que faz |
|---|---|
| `Secure` | "instructs web browsers to only send the cookie through an encrypted HTTPS (SSL/TLS) connection" |
| `HttpOnly` | Impede que scripts da página (JavaScript, por exemplo) leiam o cookie |
| `SameSite` | "Session cookies must explicitly set `SameSite=Strict` (preferred) or `SameSite=Lax`" |

> **Atenção:** o identificador de sessão "must be renewed or regenerated by the web application after any privilege level change", e o login é a primeira mudança de privilégio. Se o portal mantém, depois do login, o mesmo identificador que o navegador tinha antes, quem plantou esse identificador herda a sessão autenticada. O nome disso é **fixação de sessão**, e a OWASP é direta: "The session ID regeneration is mandatory to prevent session fixation attacks". [OWASP — Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)

**Logout é uma palavra com vários alcances.** Encerrar a sessão atual, todas as sessões da conta, ou também a sessão no provedor federado? Cada resposta é um requisito diferente, e "o logout funciona" só tem oráculo depois que alguém escolher. Para a sessão no provedor, o OpenID define o *RP-Initiated Logout*: "An RP requests that the OP log out the End-User by redirecting the End-User's User Agent to the OP's Logout Endpoint". Sem isso, a Nami sai do portal e continua logada no provedor, e um clique em "Entrar" pode colocá-la de volta sem prova nenhuma. [OpenID Connect RP-Initiated Logout 1.0, §2](https://openid.net/specs/openid-connect-rpinitiated-1_0.html)

## 6. Recuperação e troca de fatores

A recuperação é o caminho que contorna tudo o que veio antes. Se ela for fraca, não importa quão forte é o login: o atacante não ataca o login, ataca a recuperação.

```mermaid
flowchart TD
  P["Perdeu um fator"] --> O{"Tem outro fator vinculado?"}
  O -->|"Sim"| T["Troca autenticada: entra com o outro fator e vincula o novo"]
  O -->|"Não"| R["Recuperação assistida"]
  R --> A{"A prova foi aceita?"}
  A -->|"Não"| N["Nada muda; tentativa registrada"]
  A -->|"Sim"| V["Vincular o novo autenticador"]
  T --> X["Revogar o antigo e encerrar as sessões no alcance"]
  V --> X
```

*Cada losango vira uma linha no guia de testes. A caixa do fim é a mais esquecida.*

- **Cadastro de um fator novo:** vincular um autenticador muda quem consegue provar o controle da conta. O sistema precisa definir quando exige uma prova adicional e como registra a mudança.
- **Recuperação sem nenhum fator:** quem verifica, quais provas aceita, e o que acontece com os fatores e as sessões antigas.
- **Troca de número ou de aparelho:** a migração controla o vínculo do novo e a permanência do antigo.

## 7. Tokens: o que circula depois do login

A Nami pede a um assistente para consultar os pedidos de Compras. Ela entra no aplicativo uma vez; depois, o aplicativo envia uma credencial digital em cada chamada ao serviço. Essa credencial é um **token**. Para entender o que ele permite, pergunte sempre: quem o emitiu, para quem, e até quando vale.

| Token | Para que serve | Quem deve recebê-lo e lê-lo |
|---|---|---|
| ID Token | Conta à aplicação o resultado da autenticação da pessoa | A aplicação para a qual foi emitido |
| Access token | Permite ao cliente pedir operações num serviço protegido, dentro do acesso concedido | O serviço destinatário. O cliente só o carrega |
| Refresh token | Permite ao cliente pedir novos access tokens, quando a política admite | O servidor que emite os tokens |
| Chave de API | Identifica um cliente, projeto ou integração | O serviço que aceita a chave |

```mermaid
sequenceDiagram
  participant C as Aplicação (cliente)
  participant P as Provedor
  participant API as API de Compras
  C->>P: login da Nami (fluxo por código)
  P-->>C: ID Token + access token
  Note over C: Lê o ID Token. Não lê o access token
  C->>API: chamada com o access token
  Note over API: Valida e lê o access token
  API-->>C: pedidos autorizados
```

*Cada token tem um leitor. O ID Token é para a aplicação; o access token é para a API.*

**JWT é um formato, não um tipo de token.** Um access token pode ser um JWT ou um valor opaco, e **para o cliente ele é opaco nos dois casos**: o RFC 9068 diz que "the client MUST NOT inspect the content of the access token". Quem valida e interpreta é o serviço destinatário. A Microsoft vai na mesma linha: "Don't attempt to validate or read tokens for any API you don't own". [RFC 9068, §6](https://www.rfc-editor.org/rfc/rfc9068) · [Microsoft — OpenID Connect](https://learn.microsoft.com/en-us/entra/identity-platform/v2-protocols-oidc)

Se o token é do tipo **bearer**, quem o tem pode usá-lo. É como dinheiro em espécie: quem acha usa. Por isso um token num log ou numa captura de tela é um vazamento, e o RFC 9700 manda tratar access tokens "like other sensitive secrets and not store or transfer them in plaintext". [RFC 9700, §4.9.3](https://www.rfc-editor.org/rfc/rfc9700.html)

A identidade também muda conforme o fluxo. Se a Nami concedeu acesso delegado, a chamada carrega uma autorização ligada a ela. Se um importador roda com identidade própria, ele usa as permissões do serviço. Isso muda quem aparece na auditoria e o que acontece quando a Nami perde o acesso. O guia de autorização trata desse ponto em [entre sistemas](../controle-de-acesso-conceitos/).

## 8. Federação: quando outro serviço autentica

Num fluxo OpenID Connect, o provedor autentica e a aplicação confia numa afirmação, sob condições. No fluxo por código, a aplicação recebe um código no redirecionamento, troca esse código pelos tokens no próprio backend, valida a identidade afirmada e só então cria a **sua** sessão. [OpenID Connect Core, §§2 e 3.1](https://openid.net/specs/openid-connect-core-1_0.html)

```mermaid
sequenceDiagram
  participant N as Navegador
  participant A as Aplicação
  participant P as Provedor
  A->>N: redireciona ao provedor (state, nonce, code_challenge)
  N->>P: a Nami se autentica no provedor
  P-->>N: volta para o redirect_uri com o código e o state
  N->>A: entrega código e state
  A->>A: confere o state
  A->>P: troca o código pelos tokens (code_verifier)
  P-->>A: ID Token (com o nonce)
  A->>A: valida iss, aud, exp, assinatura e nonce
  A->>A: vincula por iss + sub e cria a sessão local
```

*O fluxo por código, com as quatro proteções que fazem parte dele.*

As quatro proteções do fluxo são o que separa uma integração segura de uma que só funciona:

| Proteção | Contra o quê | Fonte |
|---|---|---|
| `redirect_uri` com correspondência exata | Mandar o código para um endereço do atacante | RFC 9700, §2.1 e §4.1 |
| `state` | Falsificação de requisição entre sites (CSRF) no retorno | OIDC Core, §3.1.2.1; RFC 9700, §4.7 |
| PKCE (`code_challenge` e `code_verifier`) | Código interceptado ou injetado em outra sessão | RFC 7636; RFC 9700, §2.1.1 e §4.5 |
| `nonce` | Reaproveitar um ID Token antigo (*replay*) | OIDC Core, §3.1.2.1 |

Nas palavras das fontes: o servidor de autorização "MUST utilize exact string matching except for port numbers" ao comparar o `redirect_uri`; "Public clients MUST use PKCE", e o RFC 9700 diz que o conselho vale para todo tipo de cliente, inclusive aplicações web; o PKCE existe porque clientes públicos "are susceptible to the authorization code interception attack"; o `nonce` serve "to associate a Client session with an ID Token, and to mitigate replay attacks"; e o `state` é o valor opaco que liga o pedido ao retorno. [RFC 9700, §2.1](https://www.rfc-editor.org/rfc/rfc9700.html) · [RFC 7636](https://www.rfc-editor.org/rfc/rfc7636) · [OpenID Connect Core, §3.1.2.1](https://openid.net/specs/openid-connect-core-1_0.html)

O vínculo estável de uma conta federada usa o **emissor** e o **identificador do sujeito** (`iss` + `sub`). Um e-mail, sozinho, não representa a mesma garantia em todas as integrações. Registre qual provedor pode afirmar aquela identidade, como acontece o vínculo com uma conta que já existe, e o que a aplicação faz quando a identidade federada muda ou some.

**Para assistir em inglês.** OAuth e OpenID Connect em linguagem simples, com Nate Barbettini.

[OAuth and OpenID Connect in plain English — Nate Barbettini](https://www.youtube.com/watch?v=sSy5-3IkXHE)

No exemplo de entrar com Google, o portal precisa saber **qual conta** entrou. No exemplo do calendário, precisa de **autorização** para chamar a API do calendário. A palestra é de 2020: as proteções da tabela acima são as do BCP atual, o [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html), de 2025.

### 8.1 Entrar com Google

Um site de cursos oferece **Entrar com Google**. No fluxo por código, o navegador vai ao Google, a pessoa escolhe uma conta e, se preciso, se autentica. A aplicação recebe o resultado e, no backend, valida a prova antes de criar a própria sessão. Com o botão do Google Identity Services, a entrega da credencial segue a biblioteca adotada, mas a validação no backend continua sendo da aplicação.

Para vincular a conta, use o `sub` no contexto do emissor validado, não o e-mail. Se a regra admite só uma organização Google Workspace, confira o domínio hospedado (`hd`): o texto do e-mail sozinho não dá a mesma garantia. A validação confere assinatura, emissor, audiência e validade. [Google — OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect) · [Google — Verificar o ID Token](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token)

### 8.2 Entrar com Microsoft

Um portal financeiro atende duas empresas. No Microsoft Entra ID, o registro da aplicação e a autoridade escolhida (`common`, `organizations`, `consumers` ou um tenant específico) delimitam quais identidades podem entrar. A organização pode exigir condições adicionais, como MFA ou o estado do dispositivo. Depois de validar a afirmação, o portal ainda decide se aquele tenant é admitido e o que aquele sujeito pode ver. [Microsoft — OpenID Connect](https://learn.microsoft.com/en-us/entra/identity-platform/v2-protocols-oidc)

Separe **conta pessoal Microsoft**, **conta de trabalho ou escola** e **identidade convidada**: a aplicação pode aceitar combinações diferentes. Qual *claim* usar como identificador estável é uma decisão a confirmar na documentação de *claims* do provedor, não no e-mail exibido.

Uma sessão prévia no provedor pode evitar um novo pedido de senha. Mesmo assim, o portal pode recusar o acesso por política própria, ou exigir uma prova recente para uma operação sensível.

```mermaid
sequenceDiagram
    participant P as Pessoa
    participant A as Aplicação
    participant I as Provedor
    P->>A: Pede para entrar
    A->>I: Inicia o fluxo de identidade
    I->>I: Reaproveita a sessão ou pede prova
    I-->>A: Resultado do fluxo
    A->>A: Valida a afirmação e o vínculo
    A-->>P: Cria a sessão local, se permitido
    P->>A: Pede uma operação protegida
    A->>A: Decide a permissão local
```

*O provedor prova a identidade. A aplicação controla a sessão e as permissões locais.*

## 9. Rede corporativa: AD, Kerberos, LDAP e VPN

O melhor login corporativo é o que você nem percebeu que aconteceu. Até o dia em que ele pede senha três vezes e ninguém sabe qual sistema está pedindo.

Você entrou no e-mail da empresa, depois abriu o portal de férias, e ele reconheceu sua conta sem pedir senha. Essa experiência é o **SSO**. Se o portal confia no login feito por outro serviço, existe uma **federação**, e OIDC e SAML são as formas de os dois trocarem essa informação. O SAML, da OASIS, "defines a framework for exchanging security information between online business partners": em vez de um ID Token em JSON, o provedor entrega uma asserção em XML, mas a lição é a mesma da seção 8, com o provedor afirmando e a aplicação validando e criando a própria sessão. [OASIS — SAML 2.0 Technical Overview](https://docs.oasis-open.org/security/saml/Post2.0/sstc-saml-tech-overview-2.0.html)

| Situação | O que costuma entrar em cena | Pergunta que precisa ser respondida |
|---|---|---|
| Produto público oferece "Entrar com Google" | Google Identity Services ou OIDC | Que conta do produto corresponde à identidade Google validada? |
| Portal corporativo usa conta de trabalho Microsoft | Microsoft Entra ID, por OIDC ou SAML | Que organizações, convidados e condições de acesso o portal aceita? |
| Estação do domínio acessa servidor de arquivos | AD DS, Kerberos e permissões do servidor | A identidade do domínio foi reconhecida, e tem permissão naquele compartilhamento? |
| Pessoa remota acessa uma rede privada | VPN, gateway e o mecanismo de autenticação escolhido | A pessoa e o dispositivo podem abrir o túnel, e quais redes ficam acessíveis? |

**AD DS** guarda usuários, computadores e grupos e integra a autenticação ao domínio. Com Kerberos, de forma simplificada, o cliente obtém do domínio uma credencial inicial e depois pede um tíquete para cada serviço. O serviço verifica a identidade e aplica as suas permissões: a pessoa abre o compartilhamento sem digitar senha, mas a ACL do compartilhamento ainda decide o acesso. **LDAP** serve para consultar o diretório, por exemplo para buscar grupos e atributos. Ao ouvir "usa AD", pergunte: a aplicação recebe autenticação integrada do Windows, consulta grupos no diretório, delega o login a um provedor federado, ou combina esses caminhos? [Microsoft — visão geral do AD DS](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview)

Uma **VPN** faz sentido quando um aparelho remoto precisa alcançar recursos de uma rede privada. O gateway pode exigir credencial do usuário, certificado do dispositivo, MFA ou uma combinação, e pode consultar um servidor RADIUS, como o Microsoft NPS. [Microsoft — Network Policy Server](https://learn.microsoft.com/en-us/windows-server/networking/technologies/nps/nps-top)

Imagine que a Robin conecta à VPN, alcança o portal financeiro e recebe negação ao abrir um relatório. Isso pode estar certo. Cada camada fez uma pergunta diferente:

```mermaid
flowchart LR
  D["Aparelho da Robin"] --> V{"VPN: túnel autorizado?"}
  V -->|"Sim"| R{"Rede: o portal é alcançável?"}
  R -->|"Sim"| S{"Aplicação: há sessão?"}
  S -->|"Sim"| P{"Recurso: tem permissão?"}
  P -->|"Não"| X["403 no relatório: decisão de autorização"]
  V -->|"Não"| XV["Falha de rede, não de login"]
  R -->|"Não"| XR["Falha de rota ou política de rede"]
  S -->|"Não"| XS["Falha de autenticação da aplicação"]
```

*Antes de classificar um defeito como "falha de login", descubra em qual losango ele parou.*

## 10. Quando quem entra é um programa

Um importador de notas fiscais chama a API sem ninguém digitando senha. O sistema que recebe a chamada precisa saber **qual programa** está chamando. Algumas arquiteturas usam certificados; outras, tokens emitidos para a identidade da aplicação. Com **TLS mútuo (mTLS)**, cliente e servidor verificam os certificados um do outro: o certificado estabelece a identidade da conexão, mas a aplicação ainda decide se aquele programa pode importar, consultar ou apagar. [SPIFFE — identidade de cargas de trabalho](https://spiffe.io/docs/latest/spiffe-about/spiffe-concepts/)

A pergunta muda de "quem sabe a senha?" para "**quem consegue obter e usar a credencial deste serviço?**". Descubra quem emite a credencial, onde ela funciona, como é renovada e o que acontece quando o serviço é desativado. Quando a renovação acontece sem interrupção, a credencial antiga e a nova convivem por um intervalo previsto na política, e esse intervalo merece um teste.

## 11. Escolher a garantia pela consequência

Com tudo isso no lugar, dá para responder à pergunta do começo: **qual força de autenticação eu exijo?** A NIST organiza a resposta em três níveis de garantia de autenticação (AAL):

| Nível | O que garante, nas palavras da NIST | Conta típica no exemplo |
|---|---|---|
| AAL1 | "basic confidence that the claimant controls an authenticator that is bound to the subscriber account" | Consulta pública de status de pedido |
| AAL2 | "high confidence that the claimant controls one or more authenticators", e o verificador tem de oferecer ao menos uma opção resistente a phishing | A Nami aprovando pedidos |
| AAL3 | "very high confidence that the claimant controls authenticators that are bound to the subscriber account" | O Luffy administrando as duas pastas |

*Fonte: [NIST SP 800-63B-4, §2](https://pages.nist.gov/800-63-4/sp800-63b.html). A coluna "conta típica" é ilustração deste guia, não da norma.*

| Decisão de desenho | Pergunta | Onde o impacto aparece |
|---|---|---|
| Prova inicial | Uma conta de consulta e uma administrativa seguem os mesmos requisitos? | Cadastro e política de autenticação |
| Fator alternativo | O que acontece quando a pessoa perde o celular? | Recuperação, atendimento e auditoria |
| Reautenticação | Uma sessão antiga basta para trocar fatores ou aprovar algo sensível? | Operação e idade da prova |
| Encerramento | Qual sessão termina no logout ou na desativação? | Navegador, serviço e provedor federado |
| Contas não interativas | Quem emite, usa e revoga a identidade de um serviço? | Automação, rotação e logs |

A decisão também precisa considerar disponibilidade, acessibilidade e recuperação. Uma exigência forte no login com um caminho de exceção fraco na recuperação tem, na prática, a força da exceção.

## 12. Para fixar

1. A Nami digitou senha e código de aplicativo numa página falsa. Por que os dois fatores não a protegeram, e o que teria protegido?
2. O mesmo código TOTP é aceito duas vezes dentro dos 30 segundos da janela. É uma questão de configuração?
3. O cliente decodifica o access token JWT para mostrar o nome da pessoa na tela. O que está errado?
4. A Robin conecta à VPN e recebe 403 no relatório. Login, rede ou permissão?
5. Uma conta de administração com sessão de 7 dias sem pedir nova prova cumpre o AAL3?

**Respostas.** (1) Os dois foram entregues ao lugar errado e retransmitidos; uma passkey, presa à origem do portal, teria protegido (seção 4). (2) Não: o uso único é obrigatório no RFC 6238 e na NIST; aceitar duas vezes é *replay*. (3) O cliente não deve ler o access token (RFC 9068, §6); o nome vem do ID Token ou de uma API. (4) Permissão: ela passou pela VPN, pela rede e pela sessão. (5) Não: no AAL3, a duração máxima "SHALL be no more than 12 hours".

**Próximo passo:** o [guia de testes de autenticação](../autenticacao-testes/) transforma cada uma dessas regras em casos, com laboratórios de estados para MFA, recuperação e reautenticação.
