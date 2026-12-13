---
title: "Autenticação: do cadastro da conta ao fim da sessão"
description: 'O que senha, MFA, passkey e login federado comprovam, e como sessão e recuperação mudam essa garantia.'
lang: pt-br
category: Desvendando o controle de acesso
track: Autenticação
trackStep: concepts
draft: false
---

Quando Nami entra com uma passkey, o sistema verifica uma prova associada à conta dela. Quando ela tenta editar o Documento D, uma segunda decisão determina se a edição é permitida. A primeira etapa é **autenticação**. A segunda é **[autorização](../controle-de-acesso-conceitos/)**. Uma boa prova de identidade pode coexistir com uma permissão indevida.

Se isso parece duas catracas para abrir um documento, espere até a VPN entrar na história.

> **O que você vai aprender.** Acompanhe uma conta do portal de Compras desde o convite até o logout. Em cada etapa, procure a mesma resposta: quem confirmou a identidade, qual foi a prova e até quando o portal aceita essa confirmação?

| No portal de Compras | O que o sistema faz |
|---|---|
| Nami recebe um convite | Cria ou vincula uma conta à organização certa, conforme a regra de cadastro. |
| Nami confirma a entrada no celular | Verifica uma prova de que ela controla o meio de acesso cadastrado. |
| Nami abre outras páginas | Usa a sessão criada após a confirmação. |
| Nami tenta aprovar um pedido | Confere a permissão de aprovação. Essa é outra decisão, explicada na trilha de autorização. |
| Nami perde o celular ou sai do portal | Trata a recuperação do acesso ou o encerramento da sessão, conforme o evento. |

## 1. Vamos do começo…

Pense na hora de entrar no portal da empresa. Quando você digita seu e-mail, está dizendo qual conta quer usar. Quando confirma pelo celular, está mostrando que controla o meio de acesso cadastrado naquela conta. Depois disso, o portal abre uma sessão para você navegar sem repetir a mesma prova a cada clique. O cadastro associa a conta a credenciais e, quando necessário, inclui uma etapa separada de comprovação de identidade. Depois do cadastro, autenticar consiste em verificar que o solicitante controla o autenticador vinculado à conta, com a garantia exigida naquele contexto. Uma sessão permite manter essa associação entre interações e precisa ter regras próprias de duração e encerramento. [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html)

**Do cadastro à sessão.** Recuperar acesso pode voltar a alterar quais autenticadores pertencem à conta.

```mermaid
flowchart LR
  C["Cadastro"] --> V["Vincular autenticador"]
  V --> P["Verificar prova"]
  P --> S["Criar sessão"]
  S --> R["Reautenticar"]
  R --> P
  C -.-> A["Recuperação"]
  A --> V
```

**Para assistir em inglês (12 min 28 s).** Autenticação moderna na plataforma Microsoft

[Autenticação moderna na plataforma Microsoft](https://www.youtube.com/watch?v=tkQJSHFsduY)

Volte ao exemplo de Nami. Quando o provedor confirma quem ela é, temos uma prova de identidade. Quando o portal deixa Nami editar um documento, temos uma decisão de acesso feita pelo portal. Qual dessas duas decisões o vídeo está mostrando em cada etapa? O módulo introdutório continua por diretórios, Active Directory e federação. [Página da aula](https://learn.microsoft.com/en-us/entra/identity-platform/authentication-vs-authorization) · [Módulo Microsoft Learn](https://learn.microsoft.com/training/modules/describe-identity-principles-concepts/)

## 2. Como os mecanismos funcionam

| Mecanismo | O que é verificado | Onde a complexidade aparece |
|---|---|---|
| Senha | Um segredo conhecido pelo titular da conta | Reutilização de senha, armazenamento seguro, limitação de tentativas e recuperação |
| OTP por aplicativo | Um código de curta validade emitido pelo autenticador vinculado | Janela de tempo, uso único quando exigido, ressincronização e troca de dispositivo |
| Código por SMS | A capacidade de receber um código no número cadastrado | Troca de número, entrega, portabilidade e recuperação pelo mesmo canal |
| Passkey | Uma assinatura sobre um desafio com chave vinculada ao serviço | Cadastro, origem do desafio, verificação local do usuário e acesso a um dispositivo alternativo |
| Federação com OpenID Connect | Uma afirmação de identidade emitida por um provedor confiável | Validação de emissor e destinatário, vinculação de contas e distinção entre sessão local e sessão no provedor |

## 3. Senha, códigos e fatores adicionais

### 3.1 Senha e limites de tentativas

No cadastro, o serviço transforma a senha com um cálculo que combina a senha com um valor aleatório escolhido para aquela conta, chamado salt. No login, o verificador compara o resultado da derivação com o valor armazenado. A escolha do armazenamento trata a exposição do banco. Limitar tentativas e observar padrões anormais trata o volume de tentativas online. São problemas diferentes e pedem evidências diferentes.

Uma política precisa especificar quais senhas já conhecidas são rejeitadas no cadastro, como tentativas repetidas são limitadas e como uma pessoa legítima volta a entrar. Limites associados só a uma origem podem se comportar de forma diferente dos limites por conta. Um bloqueio também pode indisponibilizar a conta legítima. Ao avaliar o controle, considere ataques de reutilização de senhas, exposição em logs, recuperação e impacto do bloqueio. [NIST SP 800-63B-4, §3.1.1](https://pages.nist.gov/800-63-4/sp800-63b.html)

### 3.2 Código gerado por aplicativo e código entregue por canal

O TOTP usa uma chave compartilhada e um contador derivado do relógio. O celular calcula o código; o servidor calcula o resultado esperado para a janela configurada. Como a janela tem bordas, o sistema precisa definir a tolerância ao desvio do relógio. Dentro da janela de validade, a política também precisa tratar a reutilização de um código já aceito. [RFC 6238, §§4–6](https://www.rfc-editor.org/rfc/rfc6238) · [NIST SP 800-63B-4, §3.1.4](https://pages.nist.gov/800-63-4/sp800-63b.html)

No SMS ou em outro canal de entrega, passa a importar quem controla o destino no momento da prova e como ele foi vinculado. Compare o risco da troca de número com o de trocar um aplicativo autenticador. Em ambos, a migração precisa controlar a vinculação do novo fator e a permanência do anterior. Um código digitado pode ser retransmitido, então a presença de dois fatores, sozinha, não comprova resistência a phishing.

## 4. Passkeys e o papel de cada componente

No registro WebAuthn, o autenticador cria um par de chaves associado ao serviço. O serviço guarda a chave pública e associa a credencial à conta. Na autenticação, o serviço emite um desafio novo. O autenticador produz uma resposta assinada, e o serviço confere desafio, origem, identidade do serviço, assinatura e flags exigidas pelo fluxo. Presença e verificação local do usuário respondem a perguntas diferentes: a primeira indica interação; a segunda depende de uma verificação como PIN ou biometria local. [W3C WebAuthn, cerimônias de registro e autenticação](https://www.w3.org/TR/webauthn-3/)

**Quem vê o quê na autenticação com chave pública.**

```mermaid
sequenceDiagram
    participant S as Serviço
    participant N as Navegador
    participant A as Autenticador
    S->>N: Envia desafio
    N->>A: Solicita prova para o serviço
    A->>A: Confirma interação e verifica usuário quando exigido
    A-->>N: Retorna resposta assinada
    N->>S: Entrega resposta
    S->>S: Confere prova e política
```

O risco também depende de como a credencial circula. Uma credencial ligada a um dispositivo e uma passkey sincronizada exigem planos distintos de continuidade. Pergunte se a conta pode ter mais de uma credencial, como uma credencial perdida é removida e se a recuperação oferece uma garantia adequada para o perfil. Modelar só o primeiro login deixa essas decisões de fora.

**Para acompanhar em inglês.** Passkeys e credenciais digitais em uma demonstração do Chrome for Developers

[Authentication in 2026: A guide to passkeys, digital credentials and more](https://www.youtube.com/watch?v=W07fSGVlcw8)

A parte de verificação do usuário e do e-mail começa em **08:43**. Em **20:06**, a sessão entra na criação de passkeys e no tratamento de erros. Ao acompanhar a demonstração, separe duas situações: a pessoa cadastrou uma credencial com sucesso ou cancelou e precisa conseguir voltar ao fluxo sem ficar com um cadastro incompleto. [Abrir a demonstração completa](https://www.youtube.com/watch?v=W07fSGVlcw8)

## 5. Federação e sessões em dois domínios

Num fluxo OpenID Connect, o provedor autentica e a aplicação confia em uma afirmação sob condições. Em um fluxo por código, a aplicação recebe o resultado da autorização no redirecionamento e troca o código recebido pelos tokens que o provedor emitir para aquela aplicação. A aplicação valida a identidade afirmada e cria a própria sessão. O ID Token informa o resultado da autenticação para a aplicação. O access token tem o contrato do recurso para o qual foi emitido. [OpenID Connect Core, §§2 e 3.1](https://openid.net/specs/openid-connect-core-1_0.html)

A associação estável de uma conta federada precisa considerar o emissor e o identificador do sujeito. Um endereço de e-mail, sozinho, não representa a mesma garantia em todas as integrações. Registre qual provedor pode afirmar aquela identidade, como ocorre o vínculo com uma conta já existente e o que a aplicação faz quando a identidade federada muda ou deixa de estar disponível.

**Para assistir em inglês.** OAuth e OpenID Connect em linguagem simples — Nate Barbettini

[OAuth e OpenID Connect em linguagem simples — Nate Barbettini](https://www.youtube.com/watch?v=sSy5-3IkXHE)

No exemplo de entrar com Google, o portal precisa saber qual conta entrou. No exemplo de acessar um calendário, precisa de autorização para chamar a API do calendário. O vídeo ajuda a acompanhar essas duas necessidades no desenho do fluxo. Como a palestra é de 2020, confira as orientações de segurança atuais antes de aplicar detalhes de implementação. [Página da palestra GOTO](https://gotochgo.com/2020/sessions/1276/oauth-and-openid-connect-in-plain-english) · [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html)

## 6. SSO, Google, Microsoft, Active Directory e VPN na prática

O melhor login corporativo é o que você nem percebeu que aconteceu. Até o dia em que ele pede senha três vezes e ninguém sabe qual sistema está pedindo.

Imagine que você entrou no e-mail da empresa. Depois abriu o portal de férias e ele reconheceu sua conta sem pedir senha de novo. Essa experiência é o **SSO**. Se o portal confia no login feito por outro serviço, existe uma **federação**. OIDC e SAML são formas de o portal e esse serviço trocarem a informação necessária.

O **Active Directory de domínio (AD DS)** mantém contas e grupos da rede da empresa. A **VPN** permite que o computador de quem está fora chegue a recursos dessa rede. É possível usar todos esses recursos no mesmo dia: conectar à VPN, abrir um sistema interno e entrar nele com a conta corporativa.

| Situação | O que costuma entrar em cena | Que pergunta precisa ser respondida |
|---|---|---|
| Produto público oferece “Entrar com Google” | Google Identity Services ou integração OIDC | Que conta do produto corresponde à identidade Google validada? |
| Portal corporativo usa conta de trabalho Microsoft | Microsoft Entra ID, OIDC ou SAML conforme a aplicação | Que organizações, convidados e condições de acesso o portal aceita? |
| Estação de domínio acessa servidor de arquivos interno | AD DS, Kerberos e permissões do servidor | A identidade do domínio está reconhecida e tem autorização naquele compartilhamento? |
| Pessoa remota acessa uma rede privada | VPN, gateway e um mecanismo de autenticação escolhido pela organização | A pessoa e o dispositivo podem estabelecer o túnel, e quais redes ficam acessíveis? |

### 6.1 Entrar com Google

Imagine um site de cursos que oferece **Entrar com Google**. Em uma integração por código OIDC, o navegador vai ao provedor; a pessoa escolhe uma Conta Google e, se necessário, se autentica. A aplicação recebe o resultado do fluxo e, no backend, valida a prova de identidade antes de criar sua própria sessão. Em uma integração via botão do Google Identity Services, a entrega da credencial ao aplicativo segue o fluxo da biblioteca adotada, mas a validação da identidade no backend continua sendo uma responsabilidade da aplicação.

Para o vínculo da conta, use o identificador estável do sujeito, `sub`, no contexto do emissor validado. Se a regra admite só uma organização Google Workspace, confira a informação de domínio hospedado prevista na integração; o texto do e-mail sozinho não corresponde à mesma garantia. A validação verifica, entre outras condições, assinatura, emissor, audiência e validade da afirmação. O produto ainda precisa decidir como tratar primeiro acesso, vínculo com cadastro anterior e permissões locais. [Google — OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect) · [Google — Verificar o ID Token](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token)

### 6.2 Entrar com Microsoft

Imagine um portal financeiro de duas empresas. No Microsoft Entra ID, o registro da aplicação e a autoridade escolhida delimitam quais identidades podem entrar. A organização pode exigir condições adicionais, como MFA ou determinado estado do dispositivo, conforme a política configurada. Depois de validar a afirmação emitida pelo provedor, o portal ainda decide se aquele tenant é admitido e o que aquele sujeito pode ver.

Uma sessão prévia no provedor pode evitar um novo pedido de senha. Ainda assim, o portal pode recusar o acesso por política própria ou exigir uma prova recente para uma operação sensível. Separe também **conta pessoal Microsoft**, **conta corporativa de trabalho ou escola** e **identidade convidada**, pois a aplicação pode aceitar combinações diferentes. Defina o vínculo local com identificadores adequados ao emissor e tenant. [Microsoft — OpenID Connect](https://learn.microsoft.com/en-us/entra/identity-platform/v2-protocols-oidc)

**O provedor prova a identidade, a aplicação controla a sessão e as permissões locais.**

```mermaid
sequenceDiagram
    participant P as Pessoa
    participant A as Aplicação
    participant I as Provedor
    P->>A: Solicita entrada
    A->>I: Inicia fluxo de identidade
    I->>I: Reutiliza sessão ou solicita prova
    I-->>A: Retorna resultado do fluxo
    A->>A: Valida afirmação e vínculo
    A-->>P: Cria sessão local quando permitido
    P->>A: Solicita operação protegida
    A->>A: Decide permissão local
```

### 6.3 Active Directory de domínio

**AD DS** guarda objetos como usuários, computadores e grupos e integra a autenticação ao domínio. Num ambiente Windows com Kerberos, uma estação e um serviço configurados no domínio podem usar tíquetes para acessar recursos internos. Em termos simplificados, o cliente obtém do domínio uma credencial inicial e depois pede um tíquete para o serviço. O serviço verifica a identidade apresentada e aplica suas permissões. A pessoa pode abrir um compartilhamento sem digitar a senha outra vez, mas a ACL do compartilhamento ou do recurso ainda define o acesso.

**LDAP** pode ser usado para consultar o diretório, por exemplo para localizar grupos e atributos. **Kerberos**, **LDAP**, **AD FS** e **Entra ID** designam peças diferentes. Ao ouvir “usa AD”, pergunte se a aplicação recebe autenticação integrada do Windows, consulta grupos no diretório, delega login para um provedor federado ou combina esses caminhos. Em ambiente híbrido, descubra de onde vem cada conta e como desativação e mudanças chegam aos serviços. [Microsoft — visão geral do AD DS](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview)

### 6.4 VPN e aplicações internas

Uma VPN faz sentido quando um dispositivo remoto precisa alcançar recursos de uma rede privada. O gateway pode exigir credencial de usuário, certificado de dispositivo, MFA ou uma combinação, conforme a arquitetura. Uma implantação pode consultar um servidor RADIUS, como Microsoft NPS. Outra pode integrar o gateway com um provedor federado, conforme o produto. A rede entregue após a conexão pode ser diferente por perfil.

Imagine que Robin conecta à VPN e alcança o portal financeiro, mas recebe negação ao abrir um relatório. Isso pode estar correto. O túnel foi autorizado. O acesso ao relatório é uma decisão do portal. Se Robin nem consegue alcançar o portal, investigue conectividade, rota e política de rede antes de classificar o defeito como falha de login da aplicação. [Microsoft — Network Policy Server](https://learn.microsoft.com/en-us/windows-server/networking/technologies/nps/nps-top)


## 7. Escolha a garantia por consequência

| Decisão de desenho | Exemplo de pergunta | Onde observar impacto |
|---|---|---|
| Prova inicial | Uma conta de consulta e uma conta administrativa seguem os mesmos requisitos? | Cadastro e política de autenticação |
| Fator alternativo | O que acontece quando a pessoa perde o celular? | Recuperação, atendimento e trilha de auditoria |
| Reautenticação | Uma sessão antiga é suficiente para trocar fatores ou aprovar uma ação sensível? | Operação e momento da prova |
| Encerramento | Qual sessão deve terminar no logout ou na desativação? | Navegador, serviço e provedor federado |
| Contas não interativas | Quem emite, usa e revoga a identidade de um serviço? | Automação, rotação e logs de serviço |

Use os níveis de garantia do NIST como referência quando forem aplicáveis, com a classificação e requisitos do sistema documentados. A decisão também precisa considerar disponibilidade, acessibilidade e recuperação. Uma exigência tecnicamente forte pode ter um caminho de exceção que domine o risco na prática. [NIST SP 800-63B-4, §§2–4](https://pages.nist.gov/800-63-4/sp800-63b.html)


## 8. Os fluxos que mudam a garantia

- **Cadastro de fator.** Vincular um novo autenticador altera quem pode provar controle da conta. O sistema precisa definir quando exige uma prova adicional e como registra a mudança.
- **Recuperação.** Uma pessoa que perdeu todos os fatores pode seguir um fluxo com regras diferentes das do login. Identifique quem verifica a recuperação, quais provas aceita e o que acontece com os fatores e sessões anteriores.
- **Sessão.** Expiração ociosa, duração máxima e reautenticação por operação são condições distintas. Defina também o alcance do logout, especialmente quando há provedor externo ou mais de um dispositivo.
- **Contas de serviço.** Registre como a identidade da carga de trabalho foi vinculada à sua credencial, quem pode renová-la e como revogá-la. O ciclo é diferente do de uma conta interativa.

## 9. Antes do login, alguém precisou criar essa identidade

Imagine que um portal convida Nami por e-mail. Clicar no convite pode mostrar que ela tem acesso àquela caixa de entrada. Se o serviço precisa comprovar que ela é uma determinada pessoa no mundo real, pode exigir uma verificação adicional antes de ativar a conta. Essa etapa é a **comprovação de identidade**. O login posterior verifica se quem voltou controla uma credencial vinculada à conta. Um serviço pode precisar de uma dessas garantias com mais rigor do que da outra. [NIST SP 800-63A-4](https://pages.nist.gov/800-63-4/sp800-63a.html)

| Situação | Pergunta que o sistema precisa responder |
|---|---|
| Primeiro cadastro | Que evidência é suficiente para criar essa identidade? |
| Convite corporativo | A pessoa certa aceitou o convite, e para a organização certa? |
| Vínculo com Google ou Microsoft | A identidade recebida pode ser ligada à conta local que já existe? |
| Recuperação após perda de todos os fatores | O que justifica devolver o controle da conta e quais credenciais anteriores serão revogadas? |

### Quando quem entra é um serviço

Um importador de notas fiscais pode chamar a API sem ninguém digitando senha. Nesse caso, o sistema que recebe a chamada precisa saber **qual programa está chamando**. Algumas arquiteturas usam certificados, outras usam tokens emitidos para a identidade da aplicação. Com **TLS mútuo (mTLS)**, cliente e servidor podem verificar os certificados um do outro. O certificado ajuda a estabelecer a identidade da conexão. A aplicação ainda precisa decidir se aquele programa pode importar, consultar ou apagar dados. [SPIFFE — identidade de cargas de trabalho](https://spiffe.io/docs/latest/spiffe-about/spiffe-concepts/)

A pergunta muda de “quem sabe a senha?” para “quem consegue obter e usar a credencial deste serviço?”. Descubra quem emite a credencial, onde ela funciona, como é renovada e o que ocorre se o serviço for desativado. Quando há renovação sem interrupção, antigo e novo podem coexistir por um intervalo previsto na política. Esse intervalo merece um teste.

## 10. Quando o acesso vem com um token

Imagine que Nami pede a um assistente para consultar os pedidos de Compras. Ela entra no aplicativo uma vez. Depois, o aplicativo envia uma credencial digital em cada chamada ao serviço. Essa credencial é um **token**. Para saber o que ele permite, comece perguntando quem o emitiu, quem pode recebê-lo e quando perde a validade.

| O que aparece no fluxo | Para que serve | Quem deve recebê-lo |
|---|---|---|
| ID Token | Comunica à aplicação o resultado da autenticação da pessoa | A aplicação para a qual foi emitido |
| Access token | Permite que o cliente solicite operações em um serviço protegido, dentro do acesso concedido | O serviço destinatário |
| Refresh token | Permite ao cliente pedir novos access tokens, quando a política admite renovação | O servidor que emite os tokens |
| Chave de API | Identifica um cliente, projeto ou integração conforme as regras de quem a emite | O serviço que aceita essa chave |

**JWT** é um formato. Um access token pode ser um JWT ou um valor opaco, cujo conteúdo o cliente não interpreta. Em ambos os casos, o serviço precisa conseguir verificar se o token ainda vale e se foi emitido para ele. Se a credencial for do tipo **bearer**, quem a possui pode apresentá-la. Por isso ela precisa ser protegida no armazenamento, no trânsito e nos registros de diagnóstico. [IETF — RFC 9700, §§2.2–2.3 e 4.14](https://www.rfc-editor.org/rfc/rfc9700.html)

A identidade também muda conforme o fluxo. Se Nami concedeu acesso delegado, a chamada carrega uma autorização vinculada ao acesso dela. Se um importador roda com identidade própria, ele usa as permissões do serviço. Isso muda quem aparece na auditoria e o que acontece quando Nami perde acesso.

Continue em [Como testar autenticação](../autenticacao-testes/).
