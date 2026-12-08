# Inventário visual — Grupo 25 (registros 289–295)

Auditoria de referência: 07/12/2026. Sete registros complementares da Biblioteca, Jogar, Tutorial, História e Manuário. Encerra a numeração inicialmente prevista de 295 registros, mas não certifica a cobertura individual de todos os arquivos. Propostas sujeitas à aprovação; nenhuma alteração funcional.

## Evidências e limites
- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42), [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491).
- R = inventario-chromium-rotas-e-mesas (16107436147), prefixo visual-results/; S = inventario-chromium-estados-e-subtelas (16106216954), prefixo inventory-results/. Caminhos e dimensões conferidos diretamente nos ZIPs. Montagem de sete imagens em duas linhas, 289 recortado na primeira viewport de 320×640; demais integrais.
- Cabeçalho anterior à PR #41. Não interpretar captura de vídeo como homologação linguística; preservar Tela 10 homologada. Retenção limitada dos artefatos.

## Referências e prioridades
| Nº | Interface | Prioridade | Artefato | Caminho PNG | Dimensões originais |
|---|---|---|---|---|---|
| 289 | Cartas — 320 px | Média | R | `visual-rota-Cartas-·-celular-320-chromium/rota-Cartas.png` | 320×19239 |
| 290 | Jogar — 390 px | Preservar | R | `visual-rota-Jogar-·-celular-390-chromium/rota-Jogar.png` | 390×844 |
| 291 | Libras — 390 px | Preservar | R | `visual-rota-Libras-·-celular-390-chromium/rota-Libras.png` | 390×844 |
| 292 | Tutorial — 390 px | Alta | R | `visual-rota-Tutorial-·-celular-390-chromium/rota-Tutorial.png` | 390×844 |
| 293 | História — coleções desktop | Expansão | S | `history.audit.ts-História-das-expedições-·-1440x900-chromium/historia-colecoes-1440.png` | 1440×900 |
| 294 | Manuário — paisagem | Média | S | `manual-layout.audit.ts-Tela-8-·-consulta-e-prática-·-844x390-chromium/tela8-consultar-844.png` | 844×390 |
| 295 | Modalidades — desktop | Preservar | S | `play-modes.audit.ts-Jogar--d6948-dades-e-tutorial-·-1440x900-chromium/jogar-tres-modalidades-1440.png` | 1440×900 |

## Especificações individuais
### 289 — Cartas — 320 px

**Prioridade:** Média.

**Observação:** Duas colunas de cartas, filtros em faixa horizontal, busca e contagem 136. O PNG é byte a byte idêntico ao de Baralhos na mesma resolução (item 133).

**Onde intervir:** App.tsx; components/cardLibrary.css. Caminhos relativos a src/ quando indicados; conferir revisão vigente.

**O que e como mudar:** Compartilhar solução 133–136: filtros roláveis com indicação de continuidade, largura mínima de cartas e rótulos legíveis, possibilidade de uma coluna quando necessário. Manter cinco baralhos e uma implementação do catálogo.

**O que preservar e critérios de aceitação:** Testar ambas rotas, cinco filtros, busca, último item, visualizador, foco, contagens e ausência de overflow.

- [ ] Conferir revisão e diagnóstico.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 290 — Jogar — 390 px

**Prioridade:** Preservar.

**Observação:** Três portais empilhados, artes carregadas e ações visíveis.

**Onde intervir:** App.tsx; components/playModes.css. Caminhos relativos a src/ quando indicados; conferir revisão vigente.

**O que e como mudar:** Preservar composição e três destinos. Agrupar com 112–114 e 282; corrigir somente regressões verificadas após cabeçalho definitivo.

**O que preservar e critérios de aceitação:** Testar Mesa local, Mesa online, Tutorial, retorno, seleção de expedição e foco.

- [ ] Conferir revisão e diagnóstico.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 291 — Libras — 390 px

**Prioridade:** Preservar.

**Observação:** Hidrogênio e seletor legíveis, vídeo inteiro, controles de repetição/velocidade, navegação e pista B.

**Onde intervir:** Componente do Manuário e estilos associados. Caminhos relativos a src/ quando indicados; conferir revisão vigente.

**O que e como mudar:** Preservar composição e proporção do vídeo, manter fonte/classificação sob demanda e 50 elementos. Ajustar somente regressões comprovadas; revisão linguística independente.

**O que preservar e critérios de aceitação:** Testar seleção, playback/currentTime, repetir, velocidade, anterior/próximo, pista, fallback e foco.

- [ ] Conferir revisão e diagnóstico.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 292 — Tutorial — 390 px

**Prioridade:** Alta.

**Observação:** Primeira etapa exclusivamente textual e CTA Continuar; área inferior livre.

**Onde intervir:** App.tsx (step e ramo Tutorial); componente didático proposto. Caminhos relativos a src/ quando indicados; conferir revisão vigente.

**O que e como mudar:** Reusar proposta 61–64/145–148/227–228: quatro etapas ilustradas com indicador e anterior/próxima; exemplos de preparação, dados, percurso, encontros e vitória por família. Demonstrações isoladas da partida real; validar conteúdo com motor vigente.

**O que preservar e critérios de aceitação:** Testar quatro etapas, imagens, foco, rotação, conclusão para Jogar; não consumir cartas, turno ou domínios.

- [ ] Conferir revisão e diagnóstico.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 293 — História — coleções desktop

**Prioridade:** Expansão.

**Observação:** Três abas e cartão amplo de Yggdrasil com mapa e leitura.

**Onde intervir:** pages/History.tsx; pages/history.css; catálogo de expedições. Caminhos relativos a src/ quando indicados; conferir revisão vigente.

**O que e como mudar:** Preservar Tela 10 homologada. Quando novos mapas forem aprovados, adaptar catálogo para múltiplos cartões, status de leitura e de jogo separados; manter arte e narrativa reais. Não habilitar mapa sem grafo e motor homologados.

**O que preservar e critérios de aceitação:** Testar uma/múltiplas expedições, abas, imagens, leitura, navegação e status coerentes.

- [ ] Conferir revisão e diagnóstico.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 294 — Manuário — paisagem

**Prioridade:** Média.

**Observação:** Lista de elementos à esquerda e vídeo inteiro à direita; controles inferiores em linha. Há margem lateral no player.

**Onde intervir:** Componente do Manuário; estilos associados. Caminhos relativos a src/ quando indicados; conferir revisão vigente.

**O que e como mudar:** Preservar duas colunas, medir altura útil e proporção do clipe; ajustar largura do player/lista somente se houver ganho sem cortar gestos. Lista rolável, controles legíveis, manter object-fit:contain e revisão linguística explícita.

**O que preservar e critérios de aceitação:** Testar 667/844, 50 elementos, lista até fim, clipe pronto, controles, pista, rotação, foco e texto ampliado.

- [ ] Conferir revisão e diagnóstico.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 295 — Modalidades — desktop

**Prioridade:** Preservar.

**Observação:** Três portais em colunas com artes oficiais e ações na base, composição equilibrada.

**Onde intervir:** App.tsx; components/playModes.css. Caminhos relativos a src/ quando indicados; conferir revisão vigente.

**O que e como mudar:** Preservar layout, identidade, ordem e três modalidades. Reusar breakpoint adaptável discutido no item 282; não criar novas modalidades nem aplicar mudanças de preparação à seleção.

**O que preservar e critérios de aceitação:** Testar destinos, 1366/1440, arte proporcional, foco, texto ampliado, retorno e seleção de expedição.

- [ ] Conferir revisão e diagnóstico.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.


## Conferência de duplicidades dos artefatos

Contagem direta de entradas PNG e agrupamento por SHA-256 dos bytes originais descompactados: 171 arquivos no R e 124 no S, total 295. Resultado: 288 hashes distintos, sete pares idênticos, 14 arquivos envolvidos. Não é contagem de telas nem prova de que cada hash distinto esteja associado a um registro documental.

| Artefato | Arquivos byte a byte idênticos |
|---|---|
| R | rota-Baralhos.png e rota-Cartas.png em celular-320 |
| R | rota-Baralhos.png e rota-Cartas.png em celular-390 |
| R | rota-Baralhos.png e rota-Cartas.png em desktop-1440 |
| R | rota-Baralhos.png e rota-Cartas.png em paisagem-667 |
| R/S | visual-mesa-local-visual-·-celular-390-chromium/local-progresso-historico.png e domain-atlas-Atlas-interativo-·-390x844-chromium/tela6-historico-390x844.png |
| R | visual-mesa-local-visual-·-paisagem-667-chromium/local-arvore-inteira.png e local-arvore-painel-recolhido.png na mesma pasta |
| S | play-modes.audit.ts-Seleção-de-expedição-·-1440x900-chromium/expedicao-lista-1440.png e expedicao-yggdrasil-1440.png na mesma pasta |

A igualdade da lista/detalhe de expedição desktop pode indicar captura do mesmo estado: verificar sequência de abertura e asserções de estado antes de homologar detalhe distinto. Não inferir causa apenas pelo hash. As rotas Cartas/Baralhos são visualmente idênticas nas quatro resoluções; preservar compatibilidade e evitar trabalho duplicado.

## Dependências e próximos passos
1. Consolidar 289 com 133–136, 290/295 com 112–114/282, 291/294 com grupos 05/12, 292 com 61–64/145–148/227–228 e 293 com grupos 06/13/20/24. Não criar tarefas separadas para a mesma interface.
2. Reconciliar caminhos completos de todos os 295 arquivos com os registros 01–25; os primeiros grupos têm referências menos específicas. Identificar repetições de caminho, aliases por hash e arquivos distintos ainda não associados. A numeração 295/295 é de registros, não cobertura de arquivos verificada. Se houver lacunas, acrescentar grupo suplementar, sem apagar numeração anterior.
3. Consolidar plano único de implementação por componente/tela, prioridade, dependências e critérios de aceitação. Separar regressões, propostas e expansão de conteúdo; preservar homologações anteriores.
4. Conferir cabeçalho vigente. Rodar auditorias inventory, manual-layout, play-modes e history em Chromium/Firefox/WebKit, com viewports comparáveis, foco, contraste, alvos 44px, mídia pronta, texto ampliado, rolagem e preservação de estado.
5. Branch temporária da main, PR, testes, inspeção, aprovação explícita e merge. Registro seletivo neste ramo documental; não mesclar diretamente.
