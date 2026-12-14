// Sumário de "Desvendando o controle de acesso", da especificação (gerado; edite aqui).
// O estado de cada capítulo vem de src/content/colecao/controle-de-acesso/: sem arquivo, planejado.
export type Capitulo = { numero: number; titulo: string; ementa: string; secoes?: string[] };
export type Parte = { numero: string; titulo: string; capitulos: Capitulo[] };
export type Volume = { id: 'v1' | 'v2' | 'v3'; numero: string; titulo: string; descricao: string; partes: Parte[] };
export type Colecao = { slug: string; titulo: string; subtitulo: string; tema: string; proposito: string; comoLer: string[]; volumes: Volume[] };

type Rascunho = [numero: string, titulo: string, capitulos: [titulo: string, ementa: string][]];

/** Monta um volume a partir de [parte, título, [título, ementa][]]; o número do capítulo é a posição no volume. */
export const volume = (id: Volume['id'], numero: string, titulo: string, descricao: string, partes: Rascunho[]): Volume => {
  let n = 0;
  const ps: Parte[] = partes.map(([pn, pt, caps]) => ({
    numero: pn,
    titulo: pt,
    capitulos: caps.map(([t, ementa]) => ({ numero: ++n, titulo: t, ementa })),
  }));
  return { id, numero, titulo, descricao, partes: ps };
};

const volumes: Volume[] = [
  {
    "id": "v1",
    "numero": "I",
    "titulo": "Fundamentos de controle de acesso",
    "partes": [
      {
        "numero": "I",
        "titulo": "Fundamentos e princípios",
        "capitulos": [
          {
            "numero": 1,
            "titulo": "O controle de acesso",
            "ementa": "Natureza, finalidade, proteção, acesso autorizado e não autorizado, controle físico e lógico, dimensões e aplicações."
          },
          {
            "numero": 2,
            "titulo": "Origem e evolução",
            "ementa": "Sistemas multiusuário, compartilhamento, proteção e evolução histórica."
          },
          {
            "numero": 3,
            "titulo": "Entidades e terminologia",
            "ementa": "Identidade, usuário, conta, sujeito, principal, agente, recurso, objeto, operação, direito, permissão, privilégio, papel, grupo, atributo, relação e contexto."
          },
          {
            "numero": 4,
            "titulo": "Processos fundamentais",
            "ementa": "Identificação, comprovação, autenticação, autorização, responsabilização e auditoria."
          },
          {
            "numero": 5,
            "titulo": "Princípios de proteção",
            "ementa": "Menor privilégio, necessidade de conhecimento, mediação completa, separação de privilégios e responsabilidades, negação por padrão, isolamento e defesa em profundidade."
          },
          {
            "numero": 6,
            "titulo": "Confiança e fronteiras",
            "ementa": "Domínios, fronteiras, confiança implícita e explícita, Zero Trust."
          }
        ]
      },
      {
        "numero": "II",
        "titulo": "Identidade digital",
        "capitulos": [
          {
            "numero": 7,
            "titulo": "Fundamentos da identidade",
            "ementa": "Identidade física e digital, identificadores, unicidade, identidades humanas e não humanas."
          },
          {
            "numero": 8,
            "titulo": "Contas e identidades",
            "ementa": "Pessoas, organizações, serviços, aplicações, dispositivos e agentes."
          },
          {
            "numero": 9,
            "titulo": "Comprovação de identidade",
            "ementa": "Evidências, verificação e níveis de garantia."
          },
          {
            "numero": 10,
            "titulo": "Ciclo de vida da identidade",
            "ementa": "Criação, ativação, atualização, suspensão, recuperação, desativação, exclusão e provisionamento."
          }
        ]
      },
      {
        "numero": "III",
        "titulo": "Autenticação",
        "capitulos": [
          {
            "numero": 11,
            "titulo": "Fundamentos da autenticação",
            "ementa": "Credenciais, fatores, evidências, verificadores e níveis de garantia."
          },
          {
            "numero": 12,
            "titulo": "Autenticação por conhecimento",
            "ementa": "Senhas, PINs, frases secretas, armazenamento e recuperação."
          },
          {
            "numero": 13,
            "titulo": "Autenticação por posse",
            "ementa": "Dispositivos, tokens, certificados, HOTP, TOTP e chaves."
          },
          {
            "numero": 14,
            "titulo": "Autenticação por inerência",
            "ementa": "Biometria física e comportamental, limitações e riscos."
          },
          {
            "numero": 15,
            "titulo": "Autenticação multifator",
            "ementa": "MFA, 2FA, independência, recuperação e resistência."
          },
          {
            "numero": 16,
            "titulo": "Autenticação sem senha",
            "ementa": "Passwordless, passkeys, FIDO2, WebAuthn e chave pública."
          },
          {
            "numero": 17,
            "titulo": "Autenticação contextual",
            "ementa": "Adaptativa, risco, contínua e elevação."
          }
        ]
      },
      {
        "numero": "IV",
        "titulo": "Sessões, tokens e federação",
        "capitulos": [
          {
            "numero": 18,
            "titulo": "Sessões",
            "ementa": "Criação, manutenção, expiração, renovação, concorrência e invalidação."
          },
          {
            "numero": 19,
            "titulo": "Tokens",
            "ementa": "Opacos, autocontidos, access, refresh e ID tokens, escopo e revogação."
          },
          {
            "numero": 20,
            "titulo": "Representação e proteção de tokens",
            "ementa": "JWT, JWS, JWE, JWK, JWKS, assinatura, integridade e confidencialidade."
          },
          {
            "numero": 21,
            "titulo": "Federação de identidade",
            "ementa": "Provedores de identidade e serviço, confiança e compartilhamento."
          },
          {
            "numero": 22,
            "titulo": "Protocolos e padrões",
            "ementa": "OAuth 2.0, OIDC, SAML, Kerberos, LDAP e SSO."
          },
          {
            "numero": 23,
            "titulo": "Identidades não humanas",
            "ementa": "Serviços, workloads, certificados e autenticação entre serviços."
          }
        ]
      },
      {
        "numero": "V",
        "titulo": "Fundamentos da autorização",
        "capitulos": [
          {
            "numero": 24,
            "titulo": "A autorização",
            "ementa": "Natureza, decisões, condições e aplicação."
          },
          {
            "numero": 25,
            "titulo": "Direitos, permissões e privilégios",
            "ementa": "Concessões, restrições, permissões diretas, indiretas, herdadas e efetivas."
          },
          {
            "numero": 26,
            "titulo": "Regras e políticas",
            "ementa": "Condições, efeitos, exceções, obrigações e composição."
          },
          {
            "numero": 27,
            "titulo": "Granularidade e escopo",
            "ementa": "Sistema, módulo, funcionalidade, operação, tipo, instância, registro, campo e atributo."
          },
          {
            "numero": 28,
            "titulo": "Contexto da autorização",
            "ementa": "Organização, localização, dispositivo, tempo, risco, finalidade e estado."
          },
          {
            "numero": 29,
            "titulo": "Decisões e conflitos",
            "ementa": "Concessão, negação, ausência, indeterminação, precedência e especificidade."
          }
        ]
      },
      {
        "numero": "VI",
        "titulo": "Modelos de controle de acesso",
        "capitulos": [
          {
            "numero": 30,
            "titulo": "Fundamentos dos modelos",
            "ementa": "Abstração, semântica, expressividade, propriedades e classificação."
          },
          {
            "numero": 31,
            "titulo": "DAC",
            "ementa": "Propriedade, delegação e administração discricionária."
          },
          {
            "numero": 32,
            "titulo": "MAC",
            "ementa": "Classificação, níveis e políticas obrigatórias."
          },
          {
            "numero": 33,
            "titulo": "RBAC",
            "ementa": "Papéis, atribuições, permissões, sessões, hierarquias e restrições."
          },
          {
            "numero": 34,
            "titulo": "ABAC",
            "ementa": "Atributos de sujeitos, recursos, operações e ambiente."
          },
          {
            "numero": 35,
            "titulo": "ReBAC",
            "ementa": "Relacionamentos, caminhos, grafos e dependências."
          },
          {
            "numero": 36,
            "titulo": "Controle baseado em regras e políticas",
            "ementa": "RuBAC, PBAC e diferenças terminológicas."
          },
          {
            "numero": 37,
            "titulo": "Modelos complementares",
            "ementa": "TBAC, OrBAC, UCON, temporal, contextual, adaptativo e risco."
          },
          {
            "numero": 38,
            "titulo": "Mecanismos e abordagens complementares",
            "ementa": "ACL, capabilities, FGA e granularidade; distinguir mecanismos de modelos formais."
          },
          {
            "numero": 39,
            "titulo": "Modelos híbridos",
            "ementa": "Composição, coexistência, conflitos e escolha."
          }
        ]
      },
      {
        "numero": "VII",
        "titulo": "Modelos formais de segurança",
        "capitulos": [
          {
            "numero": 40,
            "titulo": "Fundamentos dos modelos formais",
            "ementa": "Propriedades, estados, regras, premissas e garantias."
          },
          {
            "numero": 41,
            "titulo": "Matriz de acesso",
            "ementa": "Lampson, sujeitos, objetos e direitos."
          },
          {
            "numero": 42,
            "titulo": "Modelos de confidencialidade",
            "ementa": "Bell-LaPadula e fluxo de informação."
          },
          {
            "numero": 43,
            "titulo": "Modelos de integridade",
            "ementa": "Biba, Clark-Wilson e operações controladas."
          },
          {
            "numero": 44,
            "titulo": "Modelos de conflitos de interesse",
            "ementa": "Brewer-Nash, Chinese Wall e histórico."
          },
          {
            "numero": 45,
            "titulo": "Outros modelos formais",
            "ementa": "HRU, Take-Grant, Graham-Denning, reticulados e fluxo de informação."
          }
        ]
      },
      {
        "numero": "VIII",
        "titulo": "Estruturas, hierarquias e herança",
        "capitulos": [
          {
            "numero": 46,
            "titulo": "Fundamentos das estruturas",
            "ementa": "Ordenação, níveis, dependências, ancestralidade, profundidade e alcance."
          },
          {
            "numero": 47,
            "titulo": "Topologias",
            "ementa": "Linear, árvores, florestas, DAGs, grafos e reticulados."
          },
          {
            "numero": 48,
            "titulo": "Estruturas organizacionais",
            "ementa": "Verticais, horizontais, matriciais, funcionais, departamentais, federadas e híbridas."
          },
          {
            "numero": 49,
            "titulo": "Entidades hierarquizáveis",
            "ementa": "Usuários, grupos, papéis, recursos, organizações e políticas."
          },
          {
            "numero": 50,
            "titulo": "Relações entre modelos e estruturas",
            "ementa": "Compatibilidade, limitações e utilização."
          },
          {
            "numero": 51,
            "titulo": "Herança",
            "ementa": "Direta, indireta, transitiva, simples, múltipla e condicional."
          },
          {
            "numero": 52,
            "titulo": "Propagação e composição",
            "ementa": "Direção, alcance, união, interseção, exclusão, quebra e sobrescrita."
          },
          {
            "numero": 53,
            "titulo": "Permissões efetivas",
            "ementa": "Composição, caminhos alternativos, origem e rastreabilidade."
          },
          {
            "numero": 54,
            "titulo": "Restrições estruturais",
            "ementa": "Ciclos, cardinalidade, dependências, pré-requisitos e conflitos."
          },
          {
            "numero": 55,
            "titulo": "Múltiplas hierarquias",
            "ementa": "Independentes, interdependentes e simultâneas."
          },
          {
            "numero": 56,
            "titulo": "Isolamento e compartilhamento",
            "ementa": "Multi-tenancy, fronteiras e relações entre domínios."
          }
        ]
      },
      {
        "numero": "IX",
        "titulo": "Representação e modelagem",
        "capitulos": [
          {
            "numero": 57,
            "titulo": "Representação do controle de acesso",
            "ementa": "Abstração, fidelidade e limitações."
          },
          {
            "numero": 58,
            "titulo": "Matrizes",
            "ementa": "Acesso, usuário-papel, papel-permissão, diretas, herdadas e efetivas."
          },
          {
            "numero": 59,
            "titulo": "Grafos",
            "ementa": "Nós, arestas, caminhos, alcance e dependências."
          },
          {
            "numero": 60,
            "titulo": "Tabelas e árvores de decisão",
            "ementa": "Condições, combinações, resultados e precedência."
          },
          {
            "numero": 61,
            "titulo": "Estados e transições",
            "ementa": "Identidade, sessão, recurso, permissão e tempo."
          },
          {
            "numero": 62,
            "titulo": "Fundamentos matemáticos aplicados",
            "ementa": "Conjuntos, relações, lógica, transitividade e ordenação."
          },
          {
            "numero": 63,
            "titulo": "Correspondência entre representações",
            "ementa": "Matrizes, grafos, hierarquias, regras textuais e declarativas."
          }
        ]
      },
      {
        "numero": "X",
        "titulo": "Arquitetura e implementação",
        "capitulos": [
          {
            "numero": 64,
            "titulo": "Arquitetura do controle de acesso",
            "ementa": "Componentes, fronteiras e fluxo de avaliação."
          },
          {
            "numero": 65,
            "titulo": "Pontos de decisão e aplicação",
            "ementa": "PDP, PEP, PAP, PIP e PRP."
          },
          {
            "numero": 66,
            "titulo": "Distribuição da autorização",
            "ementa": "Centralizada, descentralizada, distribuída, embarcada e externalizada."
          },
          {
            "numero": 67,
            "titulo": "Aplicação das decisões",
            "ementa": "Interfaces, serviços, APIs, bancos, filas e processamento assíncrono."
          },
          {
            "numero": 68,
            "titulo": "Políticas como código",
            "ementa": "Representação declarativa, versionamento e avaliação."
          },
          {
            "numero": 69,
            "titulo": "Motores de autorização",
            "ementa": "OpenFGA, SpiceDB, OPA, Cedar, Casbin e Cerbos."
          },
          {
            "numero": 70,
            "titulo": "Consistência e disponibilidade",
            "ementa": "Cache, sincronização, propagação, latência e falhas."
          },
          {
            "numero": 71,
            "titulo": "Controle de acesso em diferentes ambientes",
            "ementa": "Sistemas operacionais, bancos, web, mobile, nuvem e distribuídos."
          },
          {
            "numero": 72,
            "titulo": "Controle de acesso em sistemas de IA",
            "ementa": "Agentes, ferramentas, delegação, MCP, RAG e autoridade."
          }
        ]
      },
      {
        "numero": "XI",
        "titulo": "Administração e governança",
        "capitulos": [
          {
            "numero": 73,
            "titulo": "Administração de acessos",
            "ementa": "Concessão, alteração, suspensão, revogação, expiração e delegação."
          },
          {
            "numero": 74,
            "titulo": "Ciclo de vida dos acessos",
            "ementa": "Admissão, movimentação, desligamento e acessos temporários."
          },
          {
            "numero": 75,
            "titulo": "Gestão de identidades e acessos",
            "ementa": "IAM, IGA, PAM, CIAM e provisionamento."
          },
          {
            "numero": 76,
            "titulo": "Engenharia de papéis",
            "ementa": "Role engineering, role mining e manutenção."
          },
          {
            "numero": 77,
            "titulo": "Revisão e certificação",
            "ementa": "Recertificação, acessos órfãos, acúmulo de privilégios e segregação."
          }
        ]
      },
      {
        "numero": "XII",
        "titulo": "Riscos, falhas e segurança",
        "capitulos": [
          {
            "numero": 78,
            "titulo": "Falhas de autenticação",
            "ementa": "Credenciais, fatores, recuperação, sessões, tokens e federação."
          },
          {
            "numero": 79,
            "titulo": "Falhas de autorização",
            "ementa": "Broken Access Control, escalonamento, IDOR, BOLA, BFLA e BOPLA."
          },
          {
            "numero": 80,
            "titulo": "Falhas estruturais",
            "ementa": "Herança, ciclos, conflitos, permissões residuais e isolamento."
          },
          {
            "numero": 81,
            "titulo": "Falhas temporais e distribuídas",
            "ementa": "Corridas, TOCTOU, inconsistência e revogação tardia."
          },
          {
            "numero": 82,
            "titulo": "Falhas de delegação e confiança",
            "ementa": "Confused deputy, delegação excessiva e autoridade indevida."
          },
          {
            "numero": 83,
            "titulo": "Modelagem de ameaças",
            "ementa": "Ativos, fronteiras, ameaças, riscos, abuso e STRIDE."
          }
        ]
      },
      {
        "numero": "XIII",
        "titulo": "Auditoria, privacidade e conformidade",
        "capitulos": [
          {
            "numero": 84,
            "titulo": "Auditoria de acessos",
            "ementa": "Registros, eventos, responsabilização e reconstrução de decisões."
          },
          {
            "numero": 85,
            "titulo": "Observabilidade",
            "ementa": "Logs, métricas, rastreamento e explicabilidade."
          },
          {
            "numero": 86,
            "titulo": "Privacidade",
            "ementa": "Minimização, finalidade e informações pessoais."
          },
          {
            "numero": 87,
            "titulo": "Normas e regulamentações",
            "ementa": "NIST, ISO, OWASP, LGPD e GDPR."
          }
        ]
      },
      {
        "numero": "XIV",
        "titulo": "Consolidação dos fundamentos",
        "capitulos": [
          {
            "numero": 88,
            "titulo": "Especificação de um sistema de controle de acesso",
            "ementa": "Entidades, recursos, operações, regras, modelos e restrições."
          },
          {
            "numero": 89,
            "titulo": "Estudo de caso integrado",
            "ementa": "Organizações, recursos, modelos, hierarquias e políticas."
          },
          {
            "numero": 90,
            "titulo": "Síntese e continuidade dos estudos",
            "ementa": "Relações, limitações, questões em aberto e Volume II."
          }
        ]
      }
    ],
    "descricao": ""
  },
  {
    "id": "v2",
    "numero": "II",
    "titulo": "Validando controle de acesso",
    "partes": [
      {
        "numero": "I",
        "titulo": "Fundamentos da validação",
        "capitulos": [
          {
            "numero": 1,
            "titulo": "A validação do controle de acesso",
            "ementa": "Finalidade, objetivos, escopo e propriedades."
          },
          {
            "numero": 2,
            "titulo": "Verificação e validação",
            "ementa": "Especificações e comportamento implementado."
          },
          {
            "numero": 3,
            "titulo": "Qualidade e segurança",
            "ementa": "Qualidade funcional, confiabilidade, consistência e integridade."
          },
          {
            "numero": 4,
            "titulo": "Defeitos, erros e falhas",
            "ementa": "Classificação, causas, manifestações e riscos."
          },
          {
            "numero": 5,
            "titulo": "Estratégias de validação",
            "ementa": "Estática, dinâmica, funcional, estrutural, exploratória e risco."
          }
        ]
      },
      {
        "numero": "II",
        "titulo": "Análise e mapeamento",
        "capitulos": [
          {
            "numero": 6,
            "titulo": "Análise das especificações",
            "ementa": "Requisitos explícitos, implícitos, ambiguidades e lacunas."
          },
          {
            "numero": 7,
            "titulo": "Inventário de entidades e recursos",
            "ementa": "Sujeitos, identidades, recursos, operações, grupos, papéis, atributos e relações."
          },
          {
            "numero": 8,
            "titulo": "Mapeamento das regras",
            "ementa": "Condições, restrições, exceções, precedência e dependências."
          },
          {
            "numero": 9,
            "titulo": "Mapeamento das estruturas",
            "ementa": "Hierarquias, heranças, fronteiras e caminhos."
          },
          {
            "numero": 10,
            "titulo": "Mapeamento das superfícies",
            "ementa": "Interfaces, APIs, serviços, bancos e pontos de aplicação."
          },
          {
            "numero": 11,
            "titulo": "Análise de riscos",
            "ementa": "Criticidade, impacto, probabilidade, exposição e risco residual."
          }
        ]
      },
      {
        "numero": "III",
        "titulo": "Modelagem para validação",
        "capitulos": [
          {
            "numero": 12,
            "titulo": "Modelos de teste",
            "ementa": "Abstrações, finalidade, representação e limites."
          },
          {
            "numero": 13,
            "titulo": "Matrizes de teste",
            "ementa": "Construção, permissões esperadas e cobertura."
          },
          {
            "numero": 14,
            "titulo": "Grafos de teste",
            "ementa": "Caminhos, dependências, alcance e herança."
          },
          {
            "numero": 15,
            "titulo": "Tabelas e árvores de decisão",
            "ementa": "Combinações, conflitos, resultados e completude."
          },
          {
            "numero": 16,
            "titulo": "Estados e transições",
            "ementa": "Ciclo de vida, contexto, revogação e expiração."
          },
          {
            "numero": 17,
            "titulo": "Propriedades e invariantes",
            "ementa": "Comportamentos preservados sob mudanças permitidas."
          },
          {
            "numero": 18,
            "titulo": "Oráculos de teste",
            "ementa": "Determinação independente do esperado e fontes de verdade."
          }
        ]
      },
      {
        "numero": "IV",
        "titulo": "Derivação de cenários de teste",
        "capitulos": [
          {
            "numero": 19,
            "titulo": "Fundamentos da derivação",
            "ementa": "Condição, cenário, caso, modelo, propriedade, risco e rastreabilidade."
          },
          {
            "numero": 20,
            "titulo": "Técnicas de projeto de testes",
            "ementa": "Equivalência, valores-limite, decisão, estados e combinatórias."
          },
          {
            "numero": 21,
            "titulo": "Técnicas baseadas em modelos",
            "ementa": "MBT, grafos, propriedades, metamórficos e diferenciais."
          },
          {
            "numero": 22,
            "titulo": "Como derivar cenários de teste de controle de acesso",
            "ementa": "Transformação completa de especificações e modelos em cenários verificáveis.",
            "secoes": [
              "Identificação do objeto de validação",
              "Decomposição das entidades, recursos e operações",
              "Derivação a partir dos requisitos",
              "Derivação a partir dos modelos de autorização",
              "Derivação a partir das hierarquias e topologias",
              "Derivação a partir das matrizes e grafos",
              "Derivação a partir das regras e políticas",
              "Identificação de condições necessárias e suficientes",
              "Seleção e aplicação das técnicas de teste",
              "Derivação de concessões, negações e restrições",
              "Permissões diretas, indiretas e efetivas",
              "Conflitos",
              "Mudanças de estado",
              "Propriedades e invariantes",
              "Riscos e falhas conhecidas",
              "Determinação independente dos resultados esperados",
              "Redução de redundâncias e análise de cobertura",
              "Especificação dos cenários derivados",
              "Estudos de caso completos",
              "Erros recorrentes"
            ]
          },
          {
            "numero": 23,
            "titulo": "Combinação de técnicas",
            "ementa": "Escolha, aplicação conjunta e limitações."
          },
          {
            "numero": 24,
            "titulo": "Redução e otimização",
            "ementa": "Equivalência, redundância, caminhos representativos e explosão combinatória."
          },
          {
            "numero": 25,
            "titulo": "Especificação dos cenários",
            "ementa": "Precondições, dados, configurações, operações, esperado, evidências e rastreabilidade."
          }
        ]
      },
      {
        "numero": "V",
        "titulo": "Validação da identidade e autenticação",
        "capitulos": [
          {
            "numero": 26,
            "titulo": "Validação da identidade",
            "ementa": "Criação, unicidade, comprovação, associação e ciclo de vida."
          },
          {
            "numero": 27,
            "titulo": "Validação de credenciais",
            "ementa": "Senhas, políticas, recuperação, armazenamento e alterações."
          },
          {
            "numero": 28,
            "titulo": "Validação dos fatores",
            "ementa": "Conhecimento, posse, inerência e combinação."
          },
          {
            "numero": 29,
            "titulo": "Validação de MFA e passwordless",
            "ementa": "Inscrição, autenticação, recuperação, substituição e desativação."
          },
          {
            "numero": 30,
            "titulo": "Validação de sessões",
            "ementa": "Criação, concorrência, renovação, expiração e invalidação."
          },
          {
            "numero": 31,
            "titulo": "Validação de tokens",
            "ementa": "Emissão, validade, escopo, assinatura, renovação e revogação."
          },
          {
            "numero": 32,
            "titulo": "Validação da federação",
            "ementa": "Provedores, confiança, associação, protocolos e encerramento."
          },
          {
            "numero": 33,
            "titulo": "Validação de identidades não humanas",
            "ementa": "Serviços, aplicações, dispositivos, workloads e agentes."
          }
        ]
      },
      {
        "numero": "VI",
        "titulo": "Validação dos modelos de autorização",
        "capitulos": [
          {
            "numero": 34,
            "titulo": "Validação de DAC",
            "ementa": "Propriedade, concessão, delegação, transferência e revogação."
          },
          {
            "numero": 35,
            "titulo": "Validação de MAC",
            "ementa": "Classificações, níveis, restrições e fluxo de informação."
          },
          {
            "numero": 36,
            "titulo": "Validação de RBAC",
            "ementa": "Atribuições, papéis, permissões, sessões, hierarquias e restrições."
          },
          {
            "numero": 37,
            "titulo": "Validação de ABAC",
            "ementa": "Atributos, condições, operadores, contexto e combinação."
          },
          {
            "numero": 38,
            "titulo": "Validação de ReBAC",
            "ementa": "Relacionamentos, caminhos, alcance e remoção."
          },
          {
            "numero": 39,
            "titulo": "Validação de regras e políticas",
            "ementa": "Condições, exceções, precedência, conflitos e indeterminação."
          },
          {
            "numero": 40,
            "titulo": "Validação de modelos complementares",
            "ementa": "Temporal, contextual, adaptativo, risco e uso."
          },
          {
            "numero": 41,
            "titulo": "Validação de modelos híbridos",
            "ementa": "Interações, composição, sobreposição e cobertura."
          }
        ]
      },
      {
        "numero": "VII",
        "titulo": "Validação de hierarquias e estruturas",
        "capitulos": [
          {
            "numero": 42,
            "titulo": "Estruturas lineares",
            "ementa": "Ordenação, direção, propagação e limites."
          },
          {
            "numero": 43,
            "titulo": "Árvores e florestas",
            "ementa": "Ancestralidade, descendência, ramificações e isolamento."
          },
          {
            "numero": 44,
            "titulo": "DAGs e grafos",
            "ementa": "Múltiplos caminhos, dependências, alcance e ciclos."
          },
          {
            "numero": 45,
            "titulo": "Herança simples e múltipla",
            "ementa": "Permissões diretas, indiretas, transitivas e composição."
          },
          {
            "numero": 46,
            "titulo": "Quebra e sobrescrita de herança",
            "ementa": "Exceções, restrições, precedência e interrupção."
          },
          {
            "numero": 47,
            "titulo": "Múltiplas hierarquias",
            "ementa": "Interações, dependências, conflitos e permissões efetivas."
          },
          {
            "numero": 48,
            "titulo": "Alterações estruturais",
            "ementa": "Movimentação, reorganização, remoção e impacto."
          },
          {
            "numero": 49,
            "titulo": "Isolamento organizacional",
            "ementa": "Multi-tenancy, compartilhamento e fronteiras."
          }
        ]
      },
      {
        "numero": "VIII",
        "titulo": "Validação das regras e decisões",
        "capitulos": [
          {
            "numero": 50,
            "titulo": "Validação das permissões efetivas",
            "ementa": "Cálculo independente, composição, origem e consistência."
          },
          {
            "numero": 51,
            "titulo": "Validação de conflitos",
            "ementa": "Concessão, negação, precedência e especificidade."
          },
          {
            "numero": 52,
            "titulo": "Validação de granularidade",
            "ementa": "Sistema, módulo, operação, recurso, registro, campo e atributo."
          },
          {
            "numero": 53,
            "titulo": "Validação contextual",
            "ementa": "Tempo, localização, dispositivo, risco, finalidade e estado."
          },
          {
            "numero": 54,
            "titulo": "Validação de restrições",
            "ementa": "Cardinalidade, pré-requisitos, separação e limites."
          },
          {
            "numero": 55,
            "titulo": "Validação da delegação",
            "ementa": "Concessões temporárias, compartilhamento e autoridade."
          }
        ]
      },
      {
        "numero": "IX",
        "titulo": "Validação do ciclo de vida",
        "capitulos": [
          {
            "numero": 56,
            "titulo": "Concessão e alteração",
            "ementa": "Criação, atribuição, atualização e propagação."
          },
          {
            "numero": 57,
            "titulo": "Revogação e expiração",
            "ementa": "Remoção, invalidação, acessos residuais e caminhos alternativos."
          },
          {
            "numero": 58,
            "titulo": "Mudanças organizacionais",
            "ementa": "Admissão, movimentação, desligamento e responsabilidades."
          },
          {
            "numero": 59,
            "titulo": "Análise de impacto",
            "ementa": "Sujeitos, recursos e decisões afetados."
          },
          {
            "numero": 60,
            "titulo": "Regressão",
            "ementa": "Propriedades, cobertura de alterações e reincidências."
          }
        ]
      },
      {
        "numero": "X",
        "titulo": "Validação arquitetural",
        "capitulos": [
          {
            "numero": 61,
            "titulo": "Pontos de aplicação",
            "ementa": "Consistência entre interfaces, serviços e APIs."
          },
          {
            "numero": 62,
            "titulo": "Validação de APIs",
            "ementa": "REST, GraphQL, gRPC, operações, campos e identificadores."
          },
          {
            "numero": 63,
            "titulo": "Validação de bancos de dados",
            "ementa": "Isolamento, filtros, linha, coluna e acesso direto."
          },
          {
            "numero": 64,
            "titulo": "Validação de motores de autorização",
            "ementa": "Políticas, decisões, consultas, expansão e explicabilidade."
          },
          {
            "numero": 65,
            "titulo": "Validação de sistemas distribuídos",
            "ementa": "Cache, sincronização, propagação e falhas parciais."
          },
          {
            "numero": 66,
            "titulo": "Validação de aplicações e agentes de IA",
            "ementa": "Ferramentas, delegação, contexto e recuperação."
          }
        ]
      },
      {
        "numero": "XI",
        "titulo": "Validação de segurança",
        "capitulos": [
          {
            "numero": 67,
            "titulo": "Testes de falhas de autenticação",
            "ementa": "Credenciais, fatores, recuperação, sessões e tokens."
          },
          {
            "numero": 68,
            "titulo": "Testes de falhas de autorização",
            "ementa": "Escalonamento, IDOR, BOLA, BFLA e BOPLA."
          },
          {
            "numero": 69,
            "titulo": "Testes de falhas estruturais",
            "ementa": "Herança, ciclos, conflitos, isolamento e resíduos."
          },
          {
            "numero": 70,
            "titulo": "Testes de falhas temporais",
            "ementa": "Concorrência, TOCTOU, revogação tardia e inconsistência."
          },
          {
            "numero": 71,
            "titulo": "Testes de confiança e delegação",
            "ementa": "Autoridade excessiva, relações indevidas e confused deputy."
          },
          {
            "numero": 72,
            "titulo": "Testes baseados em ameaças",
            "ementa": "Abuso, propriedades de segurança e riscos."
          }
        ]
      },
      {
        "numero": "XII",
        "titulo": "Validação não funcional",
        "capitulos": [
          {
            "numero": 73,
            "titulo": "Desempenho",
            "ementa": "Tempo de decisão, volume, profundidade e capacidade."
          },
          {
            "numero": 74,
            "titulo": "Concorrência",
            "ementa": "Alterações simultâneas, decisões concorrentes e corridas."
          },
          {
            "numero": 75,
            "titulo": "Resiliência",
            "ementa": "Indisponibilidade, recuperação e falhas parciais."
          },
          {
            "numero": 76,
            "titulo": "Usabilidade e acessibilidade",
            "ementa": "Compreensão, administração, mensagens e prevenção de erros."
          },
          {
            "numero": 77,
            "titulo": "Escalabilidade",
            "ementa": "Crescimento de identidades, recursos, relações, regras e organizações."
          }
        ]
      },
      {
        "numero": "XIII",
        "titulo": "Automação de testes",
        "capitulos": [
          {
            "numero": 78,
            "titulo": "Estratégias de automação",
            "ementa": "Objetivos, níveis, seleção e viabilidade."
          },
          {
            "numero": 79,
            "titulo": "Testes unitários",
            "ementa": "Funções de avaliação, regras, propriedades e composição."
          },
          {
            "numero": 80,
            "titulo": "Testes de integração",
            "ementa": "Componentes, serviços, motores e atributos."
          },
          {
            "numero": 81,
            "titulo": "Testes de API",
            "ementa": "Decisões, operações, isolamento, efeitos e contratos."
          },
          {
            "numero": 82,
            "titulo": "Testes de interface",
            "ementa": "Visibilidade, disponibilidade, fluxos e experiência."
          },
          {
            "numero": 83,
            "titulo": "Testes ponta a ponta",
            "ementa": "Comportamento completo do sistema."
          },
          {
            "numero": 84,
            "titulo": "Geração de massa de teste",
            "ementa": "Identidades, recursos, hierarquias, atributos, políticas e relações."
          },
          {
            "numero": 85,
            "titulo": "Automação baseada em propriedades",
            "ementa": "Entradas, invariantes, contraexemplos e redução."
          },
          {
            "numero": 86,
            "titulo": "Testes metamórficos e diferenciais",
            "ementa": "Relações esperadas, comparação e limites."
          },
          {
            "numero": 87,
            "titulo": "Testes de mutação",
            "ementa": "Alterações controladas para avaliar efetividade."
          },
          {
            "numero": 88,
            "titulo": "Execução contínua",
            "ementa": "Pipelines, isolamento, repetibilidade e evidências."
          }
        ]
      },
      {
        "numero": "XIV",
        "titulo": "Cobertura, evidências e análise",
        "capitulos": [
          {
            "numero": 89,
            "titulo": "Cobertura de controle de acesso",
            "ementa": "Entidades, operações, regras, condições, relações e decisões."
          },
          {
            "numero": 90,
            "titulo": "Cobertura estrutural",
            "ementa": "Nós, arestas, caminhos, hierarquias e dependências."
          },
          {
            "numero": 91,
            "titulo": "Cobertura de propriedades e riscos",
            "ementa": "Invariantes, ameaças, criticidade e risco residual."
          },
          {
            "numero": 92,
            "titulo": "Evidências",
            "ementa": "Resultados, configurações, registros, decisões, efeitos e reprodução."
          },
          {
            "numero": 93,
            "titulo": "Indicadores",
            "ementa": "Efetividade, lacunas, redundância, estabilidade e limites."
          },
          {
            "numero": 94,
            "titulo": "Rastreabilidade",
            "ementa": "Literatura, requisitos, modelos, cenários, execução e defeitos."
          }
        ]
      },
      {
        "numero": "XV",
        "titulo": "Análise e verificação formal",
        "capitulos": [
          {
            "numero": 95,
            "titulo": "Fundamentos da verificação formal",
            "ementa": "Propriedades, premissas, modelos e garantias."
          },
          {
            "numero": 96,
            "titulo": "Análise de políticas",
            "ementa": "Consistência, completude, redundância, alcance e conflitos."
          },
          {
            "numero": 97,
            "titulo": "Análise de grafos",
            "ementa": "Caminhos, ciclos, dependências e fechamento transitivo."
          },
          {
            "numero": 98,
            "titulo": "Verificação de modelos",
            "ementa": "Model checking, estados, invariantes e contraexemplos."
          },
          {
            "numero": 99,
            "titulo": "Ferramentas especializadas",
            "ementa": "Alloy, TLA+, SAT, SMT e Z3, com literatura especializada."
          }
        ]
      },
      {
        "numero": "XVI",
        "titulo": "Estudos de caso integrados",
        "capitulos": [
          {
            "numero": 100,
            "titulo": "Validação de um sistema documental",
            "ementa": "Recursos, versões, operações, aprovação e hierarquias."
          },
          {
            "numero": 101,
            "titulo": "Validação de um sistema financeiro",
            "ementa": "Limites, aprovação, segregação e restrições."
          },
          {
            "numero": 102,
            "titulo": "Validação de um sistema hospitalar",
            "ementa": "Contexto, confidencialidade, emergência e finalidade."
          },
          {
            "numero": 103,
            "titulo": "Validação de um sistema colaborativo",
            "ementa": "Compartilhamento, propriedade, delegação e relações."
          },
          {
            "numero": 104,
            "titulo": "Validação de um sistema multi-tenant",
            "ementa": "Isolamento, organizações e administração."
          },
          {
            "numero": 105,
            "titulo": "Validação de um sistema híbrido",
            "ementa": "Integração de modelos, hierarquias, políticas e mecanismos."
          },
          {
            "numero": 106,
            "titulo": "Construção de uma estratégia completa",
            "ementa": "Levantamento, modelagem, derivação, execução, cobertura e análise."
          }
        ]
      }
    ],
    "descricao": ""
  }
];

volumes[0].descricao = 'O que é o controle de acesso, como funciona e por que é assim: identidade, autenticação, autorização, modelos, estruturas, arquitetura, riscos e governança.';
volumes[1].descricao = 'Como saber se um sistema controla o acesso corretamente: análise, modelagem, derivação de cenários, execução, automação, cobertura e evidências.';

export const controleDeAcesso: Colecao = {
  slug: 'controle-de-acesso',
  titulo: 'Desvendando o controle de acesso',
  subtitulo: 'Autenticação, autorização, permissões e auditoria, e como testar quem pode fazer o quê.',
  tema: 'access', // arte do pôster em src/components/LibraryPoster.astro
  proposito:
    'Sistematizar o conhecimento científico e técnico sobre controle de acesso numa sequência progressiva, acessível e fundamentada. A contribuição desta coleção está na organização, na explicação, nos exemplos, nas demonstrações, nos exercícios e nos métodos de validação.',
  comoLer: [
    'Os dois volumes são independentes. O Volume I explica o que é o controle de acesso e como funciona; o Volume II, como verificar se um sistema faz certo. Cada capítulo aponta onde o mesmo tema aparece no outro volume.',
    'Os capítulos seguem uma ordem de pré-requisitos. Quando um conceito anterior é necessário, ele é relembrado no ponto de uso, com link para o capítulo de origem.',
    'Cada exemplo diz o que é: conceitual, aplicado, contraexemplo, demonstração, simulação ou experimento. Um laboratório é uma simulação; um experimento foi executado numa ferramenta real, com a versão indicada.',
    'As afirmações trazem a obra que as sustenta. Na bibliografia, cada obra mostra o que foi conferido nela.',
    'Todos os exemplos acontecem na Sunny, uma organização fictícia que cresce ao longo do Volume I e é validada no Volume II.',
  ],
  volumes,
};
