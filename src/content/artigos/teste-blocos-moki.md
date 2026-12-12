---
title: Teste dos blocos do Moki
description: Um bloco de cada tipo, para ver como o site mostra o que é escrito no Moki.
date: 2026-12-12
draft: true # rascunho: só aparece no npm run dev
---

Fórmula na linha: $\frac{a}{b}$. Em bloco:

$$
E = mc^2
$$

Fórmula com erro (deve aparecer em vermelho): $\frac{a}{$.

## Imagem e vídeo

Imagem guardada ao lado do artigo:

![Caixa do Moki](./_teste/box.png)

Vídeo do YouTube (link sozinho na linha):

https://www.youtube.com/watch?v=dQw4w9WgXcQ

Um parágrafo comum, para conferir a largura da coluna de texto. Ele precisa ter algumas linhas, então segue mais um pouco de texto corrido só para ocupar espaço e mostrar quantos caracteres cabem em cada linha agora que a coluna ficou mais larga.

## Mermaid

```mermaid
flowchart LR
  A[Moki] --> B[Artigo .md] --> C[Site]
```

```mermaid
sequenceDiagram
  Pessoa->>Moki: escreve o artigo
  Moki-->>Site: .md com blocos
  Site-->>Pessoa: página publicada
```

## Gráfico

```chart
{"type":"bar","title":"Visitas por mês","labels":["Jan","Fev","Mar","Abr"],"series":[{"name":"Artigos","values":[120,180,150,240]},{"name":"Biblioteca","values":[80,95,130,160]}]}
```

```chart
{"type":"line","title":"Leitores","labels":["S1","S2","S3","S4","S5","S6"],"series":[{"name":"Leitores","values":[12,19,15,28,34,31]}]}
```

```chart
{"type":"pie","title":"Origem","labels":["Busca","Redes","Direto"],"series":[{"name":"Visitas","values":[55,30,15]}]}
```

### Gráfico com erro

Gráfico inválido (deve mostrar o motivo):

```chart
{"type":"bar","labels":["A","B"],"series":[{"name":"x","values":[1]}]}
```

## KPI

```kpi
Artigos | 12 | no ano | good
Rascunhos | 3 | para revisar | warn
Links quebrados | 1 | | bad
Leitores | 1.240 | no mês
```

## Passos

```steps
Escrever no **Moki**
Copiar o `.md` para `src/content/artigos/`
Publicar com um [commit](https://github.com)
```

## Matemática 2D

```math
{"view":{"x":[-10,10],"y":[-6,6]},"objects":[{"id":"A","type":"point","x":1,"y":2},{"id":"f","type":"function","expr":"x^2 - 3"}]}
```

## Matemática 3D

```math
{"view":{"3d":true,"x":[-3,3],"y":[-3,3],"z":[-3,3]},"objects":[{"id":"s","type":"surface","expr":"sin(x) * cos(y)"}]}
```

## Desenho (Excalidraw)

```excalidraw
{"type":"excalidraw","version":2,"elements":[],"appState":{}}
```

## Laboratório

```lab
{"schemaVersion":1,"title":"Exemplo","adapter":"authorization","entityTypes":[{"id":"user"},{"id":"doc"}],"relationTypes":[{"id":"viewer","source":["user"],"target":["doc"]}],"entities":[{"id":"ana","type":"user","label":"Ana"},{"id":"d1","type":"doc","label":"Doc 1"}],"relations":[{"id":"r1","type":"viewer","source":"ana","target":"d1"}],"rules":{"types":{"doc":{"viewer":"direct"}}},"views":[{"id":"m","kind":"matrix","rows":"user","columns":"doc","metric":["viewer"]}]}
```
