# Simulado ADS

Site estático de simulados (uma única página, `public/index.html`). O progresso fica salvo no `localStorage` do navegador.

## Rodar no computador

```bash
npm start      # abre em http://localhost:3000
```

Ou simplesmente abra `public/index.html` no navegador.

## Publicação

A Vercel publica a pasta `public/` (configurado em `vercel.json`, sem build).

## Atualizar questões

Substitua `public/index.html` pela versão nova da página e faça commit/push.
**Atenção:** a página nova precisa levar junto o Resumo (veja abaixo), senão ele some.

## Revisão do professor (Dispositivos Móveis, 2026-12-04)

- 13 questões da revisão geral do professor, no **fim** do banco `pdm` (índices 130 a 142), todas com `d: 3`
  (Difícil) e `p: 1`, que mostra a etiqueta **revisão do prof.**
- Têm 5 alternativas (A–E; uma tem 4), como nos slides, e o enunciado respeita as quebras de linha.
- No Resumo, o **bloco P** (primeiro) e o grupo "Bloco P" da Revisão de 5 minutos vêm desse material.
- Ao trocar o `index.html`, leve essas questões, o bloco P, o `"E"` em `L` e o `white-space: pre-line` de `.q-text`.

## Resumo (2026-11-30)

O seletor **Simulado | Resumo**, logo abaixo das matérias, troca entre as questões e o resumo da matéria escolhida.
Há resumo de **Teste de Software** e **Programação para Dispositivos Móveis**; as outras matérias mostram um aviso
com atalho para esses dois.

- Cada resumo foi feito a partir das 16 UAs (conteúdo e exercícios) e do banco de questões. São 10 blocos com peso
  de 3 a 5 estrelas (5 = aulas "cai muito" do simulado), mapa de peso, índice preso no topo, "Teste-se" em cada
  bloco, botão "Revisei este bloco" e uma Revisão de 5 minutos com modo treino.
- A Revisão de 5 minutos (2026-12-05) resume **só os blocos de 5 estrelas** (TS: A a E; PDM: P e A a D), agrupados
  por bloco. É escrita à mão: se um peso ou bloco mudar, atualize-a também.
- O modo escolhido e os blocos revisados ficam no mesmo `localStorage` do simulado (`simulado-ads-v1`, campos `mode`
  e `rev`). Quem nunca abriu o Resumo continua começando no Simulado.
- No HTML, o resumo fica entre os comentários `resumo:css`, `resumo:modo` e `resumo:resumo`; o JavaScript está nas
  funções `buildResumos`, `renderRev`, `renderResumo`, `renderMode`, `setMode` e `goTo`.

### Regras para não regredir

- Ao trocar o `index.html` por uma versão nova, leve os trechos `resumo:*` e as funções acima.
- O mapa de peso e o índice são gerados dos atributos `data-b`, `data-w` e `data-short` de cada bloco
  (`<section class="blk">`): bloco novo precisa deles.
- Nada pode alargar a tela no celular: código e palavras longas quebram linha (`overflow-wrap` nas regras `.rs`) e as
  grades de uma coluna usam `minmax(0, 1fr)`.
- O painel do simulado não mudou: com o seletor escondido, as capturas batem pixel a pixel com a versão anterior.

### O que não foi verificado

- Celular de verdade: testado no Chrome com tela e toque de celular emulados, de 320 a 1440 px, claro e escuro.
- Leitor de tela real.
- As bolinhas do índice ficam com cerca de 25 px a 320 px (abaixo dos 44 px recomendados), igual ao cartão-resposta.

## Filtro de dificuldade (2026-12-02)

Acima do botão **Refazer com novas questões** há o seletor **Todas | Fácil | Média | Difícil**, que vale para a
próxima rodada de 15 questões. A escolha fica em `store.diff` (mesmo `localStorage`, `simulado-ads-v1`).

- Cada questão do `BANK` tem o campo `d` (1 fácil, 2 média, 3 difícil). Não veio dos PDFs: foi estimado por
  heurística (tamanho do enunciado e das alternativas, código, negação "NÃO/EXCETO", afirmativas I/II/III,
  cálculo, alternativas parecidas entre si) e dividido em três partes iguais por matéria. É relativo à matéria.
- Ao trocar o `index.html`, **questão nova precisa do campo `d`**, senão ela só aparece em "Todas".
- Cada nível tem o próprio controle de inéditas: ao esgotar um nível, só ele é reiniciado; o ciclo geral
  (`cycle`) só avança em "Todas". Funções: `poolFor`, `seenIn`, `newRound`, `renderFinish`.
