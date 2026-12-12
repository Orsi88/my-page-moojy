---
title: '“BDD” para testes de software (Banalização, Desperdício e Deficiência Técnica)'
description: BDD não é automação de testes, Gherkin não é técnica de design e meia dúzia de exemplos não é requisito.
date: 2026-12-12
lang: pt-br
draft: false
---

A utilização daquilo que o mercado convencionou chamar de “BDD” para testes de software é, na minha concepção, uma das manifestações mais emblemáticas da estupidez operacional institucionalizada na engenharia da qualidade.

BDD significa Behavior-Driven Development. A última palavra deveria fornecer alguma pista sobre sua finalidade, mas, aparentemente, até mesmo essa interpretação mostrou-se demasiadamente complexa.

Minha crítica se dirige à deturpação dessa abordagem e à complacência de uma indústria que, embora se dedique a investigar defeitos e questionar a efetividade do trabalho alheio, demonstra uma constrangedora incapacidade de submeter suas próprias práticas ao mesmo escrutínio.

A crítica vale para o QA que aprendeu a preencher Gherkin e acha que aprendeu a projetar testes, para o time de Produto que entrega meia dúzia de “cenários de BDD” e tem a cara de pau de chamar isso de documentação de requisitos, e para o desenvolvedor que aceita e implementa tudo sem o mínimo de critério.

## 1. Apropriação indevida do termo

Em 2006, Dan North apresentou o Behavior-Driven Development em seu artigo *Introducing BDD*, descrevendo uma abordagem de desenvolvimento orientada pelo comportamento esperado do software.

Em 2020, Aslak Hellesøy, criador do Cucumber, publicou um artigo cujo título dispensa grandes esforços de interpretação: *BDD is not test automation*.

O próprio criador da ferramenta precisou esclarecer publicamente que escrever testes após a implementação do software, independentemente da ferramenta utilizada, não caracteriza a prática do BDD.

Conseguimos transformar uma abordagem de desenvolvimento colaborativo em uma atividade frequentemente atribuída ao QA após a implementação do software. Eliminamos justamente a participação antecipada dos envolvidos, da qual dependia boa parte do valor da proposta original.

Quando o requisito já passou por produto e desenvolvimento, a justificativa para escrevê-lo outra vez costuma ser que, em Gherkin, todo mundo finalmente vai entender.

## 2. Gherkin: necessidade técnica ou falta de interpretação de texto?

Uma das justificativas mais populares para a utilização do Gherkin é facilitar a compreensão dos requisitos por profissionais técnicos e não técnicos.

Mas estamos diante de uma necessidade técnica ou de uma deficiência na capacidade de especificação e interpretação de texto?

Ora, desde quando escrever requisitos claros, objetivos, consistentes e verificáveis deixou de ser responsabilidade da engenharia de requisitos?

Se uma regra de negócio precisa ser reescrita utilizando três palavras reservadas para se tornar compreensível, talvez o problema não esteja no formato da documentação.

É particularmente curioso que uma indústria composta por profissionais cuja atividade exige raciocínio lógico, capacidade analítica e interpretação de informações complexas tenha normalizado a necessidade de uma linguagem intermediária para compreender uma regra de negócio.

Mais curioso ainda é que as organizações estejam dispostas a financiar essa redundância.

Contratamos profissionais para especificar requisitos, outros para reinterpretá-los, outros para automatizar suas interpretações e, eventualmente, todos precisam participar da manutenção dessas diferentes representações.

Em vez de investir na competência analítica dos profissionais e na qualidade da informação produzida na origem, institucionalizamos um mecanismo compensatório e o comercializamos como maturidade de processo.

Evidentemente, uma especificação executável e construída colaborativamente pode ter valor. Mas reescrever requisitos em Gherkin simplesmente para facilitar sua leitura é outra discussão.

Se a compreensão de uma regra de negócio depende da presença de um Dado, Quando e Então, talvez a organização precise investir menos em ferramentas e metodologias rasas e mais na formação dos seus profissionais.

## 3. Pior que isso é só quando Produto passa meia dúzia de cenários e acha que especificou o sistema

Considero de uma irresponsabilidade elementar entregar ao desenvolvimento meia dúzia de exemplos e chamar isso de requisito. A superficialidade da documentação já seria um problema. O agravante é que ela induz o desenvolvedor a tratar as situações escolhidas por Produto como se representassem o comportamento inteiro da funcionalidade. As regras que ficaram de fora acabam sendo decididas por quem precisou escrever o código. Se o QA ainda se presta a usar os mesmos exemplos como critério de aceite, a equipe consegue aprovar uma entrega sem sequer perceber quantas decisões de negócio tomou por omissão.

Documentar um requisito exige que Produto faça o trabalho intelectual que antecede a implementação. Isso inclui descrever os fluxos de uso e suas exceções, explicitar as regras de negócio, definir o comportamento das interfaces e registrar as dependências e os contratos de integração. Quando uma regra pede um exemplo, escreve-se um exemplo com os valores, as condições e os resultados pertinentes. É constrangedor que a engenharia de software precise discutir se um exemplo escrito em português continua sendo um exemplo quando a frase não começa com Dado.

Há ainda quem entregue uma documentação porca e acrescente, com a mesma falta de critério, alguns cenários em Gherkin. Os exemplos repetem o fluxo principal, deixam as mesmas regras em aberto e, quando conseguem divergir do requisito, dão à equipe mais uma interpretação para arbitrar. Em alguns casos, Produto se poupa até do esforço de escrever a documentação ruim e entrega só os cenários.

## 4. Desde quando preencher Gherkin é criar um cenário?

Suponha que a regra esteja clara desde o início. O QA ainda precisa decidir o que testar, quais condições combinar e onde uma falha teria consequências. É perfeitamente possível entender o requisito, escrever um cenário legível e deixar de fora a condição em que o sistema falha.

O ISTQB, por meio do syllabus CTFL v4.0.1 (certificação base), contempla competências relacionadas à derivação sistemática de testes, incluindo técnicas como particionamento de equivalência, análise de valor limite, tabelas de decisão e transição de estados. A ISO/IEC/IEEE 29119-4:2021 também estabelece técnicas de design de testes.

Qual é, exatamente, a contribuição analítica do Gherkin para a identificação de uma partição de equivalência? Para a determinação dos valores limítrofes de um domínio? Para a identificação de transições inválidas em uma máquina de estados? Para a avaliação da cobertura de uma tabela de decisão?

Um sistema com regras de negócio complexas pode demandar a utilização de matrizes, grafos, modelos de estados, tabelas de decisão, técnicas combinatórias e diferentes critérios de cobertura. A escolha da técnica depende das características do objeto de teste, dos riscos envolvidos e das informações que se pretende obter.

A quantidade de cenários, isoladamente, pouco informa sobre a cobertura dos riscos, a diversidade das condições avaliadas ou a capacidade dos testes de detectar defeitos.

O CTFL apresenta Dado, Quando e Então como um formato para escrever critérios de aceitação, na seção de abordagens colaborativas. No mesmo capítulo, dedica outras seções às técnicas que o profissional usa para derivar testes. Se você leu o título do capítulo e concluiu que preencher Gherkin é uma técnica de design, parabéns, ó sábio dos sábios (contém ironia).

## 5. Anos de experiência fazendo a mesma estupidez

Pouco me interessa há quantos anos você escreve cenários em Gherkin, quantas certificações possui ou quantas empresas reproduzem o mesmo procedimento. A perpetuação de uma estupidez não lhe confere legitimidade técnica.

Se você defende a utilização do Gherkin, demonstre sua contribuição efetiva. Apresente indicadores, estabeleça relações de custo-benefício, identifique suas limitações e justifique sua necessidade diante das alternativas disponíveis. Caso contrário, tenha ao menos a decência intelectual de reconhecer que está defendendo uma preferência pessoal ou só sendo maria vai com as outras.

## 6. Depois reclamam da inteligência artificial

Passamos anos reduzindo uma disciplina de engenharia a atividades de transcrição, execução e reprodução de padrões, para posteriormente nos surpreendermos quando uma tecnologia demonstra capacidade de realizar essas mesmas atividades.

Se a sua principal contribuição para a engenharia da qualidade consiste em converter requisitos em Dado, Quando e Então, não me parece particularmente absurda a decisão empresarial de automatizar essa atividade utilizando inteligência artificial.

O BDD possui fundamentos, aplicações legítimas e benefícios que merecem ser compreendidos. Justamente por isso, sua banalização deveria incomodar aqueles que alegam defendê-lo.

Aparentemente, o pensamento crítico é uma competência indispensável para avaliar o trabalho dos outros, mas absolutamente dispensável para avaliar o próprio.

Um beijo.

## Referências

- NORTH, Dan. *Introducing BDD*. 2006.
- HELLESØY, Aslak. *BDD is not test automation*. Cucumber, 13 fev. 2020.
- ISTQB. *Certified Tester Foundation Level Syllabus*, versão 4.0.1, seções 4.2–4.5.
- ISO/IEC/IEEE 29119-4:2021. *Software and systems engineering — Software testing — Part 4: Test techniques*.
