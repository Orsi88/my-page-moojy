// Sumário de "Por dentro dos requisitos" (edite aqui). Cada parte lista [título, ementa] dos capítulos;
// o número de cada capítulo é a posição dele no volume, então inserir um capítulo renumera os seguintes.
// O estado vem de src/content/colecao/por-dentro-dos-requisitos/: sem arquivo, planejado.
import { volume, type Colecao } from './colecao';

const v1 = volume('v1', 'I', 'Investigar e decidir',
  'Como investigar uma necessidade com as outras áreas, do primeiro pedido à origem do problema, e como decidir se a mudança vale a pena, qual alternativa seguir e que riscos assumir.', [
  ['1', 'Fundamentos da investigação', [
    ['A importância de questionar', 'Colocar-se no lugar de quem solicita, usa, opera, decide, implementa e recebe as consequências de uma mudança. Examinar o pedido, a explicação que veio com ele e a própria interpretação. Exercício interativo em que o leitor revisa sua decisão inicial depois de conhecer outras perspectivas, evidências e efeitos no sistema.'],
    ['Requisitos são trabalho coletivo', 'Tratar a investigação como atividade multidisciplinar. Envolver cliente, Produto, Design, Engenharia, quem testa, Operação, Atendimento e outras áreas conforme o impacto. Distinguir quem conhece a rotina, quem é afetado e quem pode decidir. Combinar conversas com pesquisa documental, observação do trabalho e análise de registros. Trabalhar com versões divergentes e reconhecer os limites da própria leitura.'],
    ['Pedido, necessidade, problema e solução', 'Separar o que foi solicitado, a situação que motivou o pedido, sua consequência e o resultado desejado. Reconhecer quando a solução já veio embutida na descrição do problema.'],
    ['Evidência, relato e interpretação', 'Distinguir comportamento observado, relato, dado registrado e hipótese. Cruzar fontes, examinar evidências contraditórias e explicitar o que ainda não é possível concluir.'],
    ['Ocorrência, padrão e criticidade', 'Delimitar circunstâncias, população afetada, recorrência, alcance e consequência. Distinguir uma preferência pontual, um problema recorrente e um caso raro de alto impacto.'],
    ['Origem do problema', 'Investigar defeito, limitação do produto, configuração, orientação insuficiente, usabilidade, dados, integração e lacuna de processo. Reconhecer causas que se combinam.'],
    ['Uso esperado e trabalho real', 'Comparar o fluxo previsto com o que as pessoas fazem. Investigar por que surgiu um atalho, se o caminho previsto é descobrível e se funciona nas condições reais de trabalho.'],
    ['Investigação de sistemas existentes', 'Reconstruir o comportamento a partir de documentação, software, registros e operação. Distinguir regra aprovada, comportamento legado, desvio conhecido e mudança ainda não formalizada.'],
  ]],
  ['2', 'Decisão de produto e viabilidade da mudança', [
    ['Valor, alcance e público da mudança', 'Identificar qual tarefa, resultado ou risco vai mudar e para quem. Avaliar a aderência à direção do produto e distinguir benefício compartilhado, necessidade de um segmento e demanda particular de uma conta.'],
    ['Alternativas de intervenção', 'Comparar ajuste de processo, orientação, documentação, configuração, melhoria da interação, correção de defeito e nova capacidade. Relacionar cada alternativa à origem do problema que ela pode resolver.'],
    ['Reaproveitar, ampliar ou criar uma capacidade', 'Identificar o que o produto já permite, qual limitação persiste e quando ampliar um recurso existente faz sentido diante de um fluxo novo.'],
    ['Regra fixa, configuração e personalização', 'Investigar se as variações têm estrutura comum. Comparar comportamento padronizado, parâmetros delimitados e solução específica, considerando os efeitos para quem usa, configura, testa e mantém.'],
    ['Limites da flexibilidade', 'Definir padrões, combinações válidas, escopo por unidade ou cliente, responsáveis pelas alterações e visibilidade da regra efetiva. Examinar a complexidade acrescentada ao caminho mais comum.'],
    ['Viabilidade, proporcionalidade e custo de oportunidade', 'Considerar restrições técnicas, dados, dependências, esforço de entrega e manutenção. Relacionar o tamanho da intervenção ao benefício, ao risco e ao trabalho que ela desloca.'],
    ['Impacto no produto que já existe', 'Examinar o efeito em públicos atuais, fluxos consolidados, integrações, permissões e responsabilidades. Identificar ganhos locais que podem tornar outras tarefas mais difíceis.'],
    ['Risco, reversibilidade e decisão', 'Comparar implementação, piloto, adiamento e manutenção do comportamento atual. Registrar evidências, riscos assumidos, opções de recuperação e condições para revisitar a decisão.'],
  ]],
]);

const v2 = volume('v2', 'II', 'Modelar e escrever',
  'Como transformar a decisão em comportamento modelado, com atores, regras, estados, dados e exceções, e como escrever e documentar esse comportamento para quem vai implementar, validar e operar.', [
  ['3', 'Modelagem do comportamento e das regras', [
    ['Vocabulário do domínio e termos ambíguos', 'Identificar palavras que cada área entende de um jeito, como «aprovado», «cliente» ou «pedido». Registrar definição, origem e exemplos de cada termo e conferir que requisitos, telas e registros usam o mesmo sentido.'],
    ['Fronteiras, atores e responsabilidades', 'Delimitar início e conclusão do fluxo. Definir quem inicia, decide, executa, recebe e corrige, incluindo as passagens entre pessoas, áreas e sistemas.'],
    ['Anatomia de uma regra de negócio', 'Definir evento, condição, alcance, efeito e exceção. Rastrear finalidade, origem, autoridade e validade da regra.'],
    ['Famílias e variações de regras', 'Modelar diferenças por organização, papel, categoria, canal, faixa, localidade, período e estado. Distinguir variante, exceção e regra independente.'],
    ['Combinação, conflito e precedência', 'Investigar condições sobrepostas, efeitos incompatíveis, combinações inviáveis e situações sem regra aplicável. Explicitar qual regra prevalece e por quê. Como testar essas combinações fica em «A arte de derivar testes».'],
    ['Limites, unidades e cálculos', 'Especificar inclusão de limites, unidade, moeda, precisão, arredondamento, acumulação e período de referência. Tratar zero, ausência e valores inválidos. O comportamento desses valores na tela fica em «Anatomia dos componentes».'],
    ['Estados, eventos e transições', 'Identificar estados com significado para o negócio, eventos que os alteram, responsáveis, ações permitidas e efeitos de cada mudança. Como derivar testes de transição fica em «A arte de derivar testes».'],
    ['Tempo, ordem e vigência', 'Definir contagem de prazo, expiração, agendamento, ordem de eventos e efeito de alterações sobre trabalhos já iniciados. Tratar ações simultâneas e decisões tomadas com dados desatualizados.'],
    ['Dados, origem e histórico', 'Acompanhar criação, edição, circulação e descarte do dado. Definir fonte de verdade, cópias históricas, correções, retenção e impacto sobre registros relacionados.'],
    ['Integrações e trabalho assíncrono', 'Especificar dados e eventos trocados, recebimento, confirmação, atraso, repetição, conclusão parcial e conciliação. Definir o que cada parte conhece durante a operação.'],
    ['Alternativas, exceções e recuperação', 'Tratar caminhos alternativos, rejeições, falhas, cancelamento, devolução, retomada e compensação. Definir o que permanece válido e o que precisa ser refeito.'],
    ['Requisitos de qualidade e controles', 'Tornar observáveis expectativas de desempenho, disponibilidade, acessibilidade, segurança, privacidade e auditabilidade, em condições de uso definidas.'],
    ['Legado e transição', 'Especificar o tratamento de registros antigos, rascunhos, operações abertas, migração e coexistência de regras ou versões durante a mudança.'],
  ]],
  ['4', 'Escrita e documentação de requisitos', [
    ['Da decisão ao requisito escrito', 'Formular comportamento com contexto, condição e resultado observável. Distinguir decisões vigentes, premissas e pendências.'],
    ['Histórias de usuário e recortes de entrega', 'Recortar entregas que façam sentido para quem usa. Explicitar dependências e regras compartilhadas sem perder a visão do processo.'],
    ['Critérios de aceite', 'Delimitar o que precisa ser demonstrado para aceitar a entrega. Relacionar critérios ao objetivo, às regras, aos limites e às exceções.'],
    ['Exemplos e contraexemplos', 'Escolher casos que esclarecem a regra e distinguem interpretações plausíveis. Separar exemplo, regra geral e situação fora do escopo.'],
    ['Representações complementares', 'Usar texto, tabelas de decisão, diagramas de estados, fluxos, protótipos e contratos conforme o comportamento a explicar. Conferir a coerência entre as representações.'],
    ['Documentação do fluxo proposto', 'Descrever percurso principal, variações, regras, exceções, entradas, saídas e responsabilidades. Documentar o que a pessoa vê, o que o sistema registra e como a operação continua depois de um erro.'],
    ['Documentação por finalidade e público', 'Definir o conteúdo da especificação, do procedimento operacional, da ajuda ao usuário, do material de suporte e do contrato de integração. Vincular as fontes quando compartilham uma regra.'],
    ['Rastreabilidade e registro de decisões', 'Ligar necessidade, alternativa, decisão, requisito, artefatos afetados e evidências. Preservar fonte, justificativa, responsável, vigência e condições para revisão.'],
  ]],
]);

const v3 = volume('v3', 'III', 'Revisar, validar e manter',
  'Como revisar e validar a especificação antes de implementar, entregá-la para implementação e testes, e acompanhar a mudança depois da entrega, mantendo a documentação válida.', [
  ['5', 'Revisão e validação de requisitos', [
    ['Revisão da qualidade da especificação', 'Avaliar clareza, completude, consistência e verificabilidade. Localizar o trecho que admite resultados diferentes, deixa uma condição em aberto ou contradiz outra definição.'],
    ['Validação da necessidade e da proposta', 'Conferir se as evidências sustentam o problema, o público afetado e o resultado esperado. Verificar se a solução resolve a necessidade no contexto real e reavaliar alternativas quando a evidência mudar.'],
    ['Revisão entre perspectivas', 'Comparar como quem usa, decide, opera, desenha, implementa e valida interpreta a mesma definição. Usar casos concretos para revelar divergências que uma leitura aparentemente consensual esconde.'],
    ['Revisão em pares da história de usuário', 'Apresentar como alternativa a revisão conjunta em que quem analisou o requisito prepara a história e Dev e QA discutem a US em par. Comparar interpretações usando exemplos, dependências, estados e falhas. Registrar correções e encaminhar decisões pendentes a quem pode tomá-las. O retorno da revisão é a história atualizada, com exemplos e decisões incorporados.'],
    ['Revisão cruzada de artefatos', 'Confrontar história, protótipo, procedimento, política, contrato e software existente. Localizar as divergências e confirmar qual fonte sustenta a decisão em cada contexto.'],
    ['Simulação antes da implementação', 'Percorrer casos com pessoas, dados, estados e eventos. Incluir variações, atraso, ações simultâneas e falha parcial para expor decisões ainda não tomadas.'],
    ['Validação de riscos e impacto sistêmico', 'Verificar efeitos em fluxos vizinhos, perfis, integrações, relatórios, suporte, controles e registros históricos. Avaliar quais consequências precisam ser evitadas, detectadas ou recuperadas.'],
    ['Resolução de achados e fechamento da revisão', 'Registrar trecho, evidência, consequência e decisão necessária. Acompanhar responsáveis e pendências e confirmar se as respostas chegaram aos artefatos pertinentes.'],
    ['Passagem para implementação e testes', 'Entregar comportamento, regras, exemplos, decisões e pontos em aberto com rastreabilidade. Distinguir dúvidas de requisito, decisões de implementação e trabalho de derivação de cenários.'],
  ]],
  ['6', 'Acompanhamento da mudança e manutenção da documentação', [
    ['Valor observado após a entrega', 'Comparar o resultado pretendido com o uso real. Acompanhar efeitos para públicos diferentes e identificar se o ganho de uma etapa transferiu espera, esforço ou risco para outra.'],
    ['Mudança de regra em produção', 'Definir alcance, vigência e tratamento de registros existentes. Atualizar as orientações para quem usa, opera, atende e mantém o sistema.'],
    ['Documentação que perdeu validade', 'Identificar fontes desatualizadas, instruções contraditórias e referências à regra anterior. Preservar o histórico necessário e encaminhar a consulta para a definição vigente.'],
    ['Reabertura de uma decisão', 'Usar novas evidências, mudanças de contexto e consequências observadas para manter, ajustar ou retirar a solução. Atualizar a justificativa e os artefatos que dependem dela.'],
  ]],
]);

export const porDentroDosRequisitos: Colecao = {
  slug: 'por-dentro-dos-requisitos',
  titulo: 'Por dentro dos requisitos',
  subtitulo: 'Como revisar histórias, especificações, regras de negócio e critérios de aceite antes de o código existir.',
  tema: 'requirements',
  proposito:
    'Acompanhar uma necessidade desde o primeiro pedido até a decisão de produto, a especificação do comportamento e a manutenção da documentação. A enciclopédia ensina a investigar com outras áreas, avaliar se uma mudança faz sentido e transformar a decisão em algo que as pessoas consigam implementar, validar e operar.',
  comoLer: [
    'Os três volumes são de consulta independente. O Volume I investiga a necessidade e decide a mudança; o Volume II modela e escreve o comportamento; o Volume III revisa, valida e mantém a especificação.',
    'Aqui se ensina a especificar uma regra. Como testá-la fica em «A arte de derivar testes», e como ela aparece na tela, em «Anatomia dos componentes». Cada capítulo remete aos outros em vez de repetir.',
    'O caso condutor é o pedido de aprovação automática no portal de compras da Sunny, a mesma organização fictícia das outras enciclopédias. O leitor começa com informação parcial, revê a própria interpretação e documenta a decisão que consegue sustentar.',
    'Outros casos aparecem onde ajudam: uma variação pedida por um cliente, um estorno parcial, um cadastro legado e um agendamento com vagas concorrentes.',
    'Cada exemplo diz o que é: conceitual, aplicado, contraexemplo, demonstração, simulação ou experimento. O que vem da prática de quem escreve, e não de uma fonte, aparece separado e identificado.',
  ],
  volumes: [v1, v2, v3],
};
