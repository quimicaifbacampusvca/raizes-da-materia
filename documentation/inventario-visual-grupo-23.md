# Inventário visual — Grupo 23 (interfaces 265–276)

Auditoria de referência: 07/12/2026. Capturas complementares de regressão plana, movimentação, progresso, Atlas, mesa online e Biblioteca. Propostas para aprovação; sem alteração funcional.

## Evidências e limites
- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42), [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491).
- R = inventario-chromium-rotas-e-mesas (16107436147), prefixo visual-results/; S = inventario-chromium-estados-e-subtelas (16106216954), prefixo inventory-results/. Os caminhos abaixo foram conferidos nos ZIPs. Grade 4×3 inspecionada, PNGs integrais redimensionados proporcionalmente sem recorte.
- Viewports 390×844 e 667×375; 274–275 são páginas inteiras de 667×873. Elementos fixos/sticky podem aparecer em posição dependente de scroll. Sobreposição visual não prova inacessibilidade; medir caixa, scroll e interação.
- Cabeçalho anterior à #41. Arte 3D carregada em 266; causa de renderização incompleta em outros cenários ainda não confirmada. Backend online simulado. Retenção limitada dos artefatos.
- Numeração cumulativa de registros, não rotas distintas. Cobertura efetiva exige cruzamento de caminhos dos 295 PNGs com os registros anteriores.

## Prioridades e referências
| Nº | Interface | Prioridade | Artefato | Caminho PNG | Dimensões |
|---|---|---|---|---|---|
| 265 | Regressão mapa plano — paisagem | Alta | S | `arena-mobile-Arena-Mobile--eed15-m-painel-aberto-em-paisagem-chromium/regressao-paisagem-667-acoes-plano.png` | 667×375 |
| 266 | Arena 3D — retrato | Média | R | `visual-mesa-local-visual-·-celular-390-chromium/local-arena.png` | 390×844 |
| 267 | Mapa ampliado — retrato | Média | R | `visual-mesa-local-visual-·-celular-390-chromium/local-arvore-ampliada.png` | 390×844 |
| 268 | Painel recolhido — retrato | Baixa | R | `visual-mesa-local-visual-·-celular-390-chromium/local-arvore-painel-recolhido.png` | 390×844 |
| 269 | Resultado dos dados — retrato | Alta | R | `visual-mesa-local-visual-·-celular-390-chromium/local-dados-resultado.png` | 390×844 |
| 270 | Movimentação — retrato | Baixa | R | `visual-mesa-local-visual-·-celular-390-chromium/local-movimentacao.png` | 390×844 |
| 271 | Progresso — retrato | Baixa | R | `visual-mesa-local-visual-·-celular-390-chromium/local-progresso-selecao.png` | 390×844 |
| 272 | Histórico — retrato | Baixa | R | `visual-mesa-local-visual-·-celular-390-chromium/local-progresso-historico.png` | 390×844 |
| 273 | Atlas local — paisagem | Alta | R | `visual-mesa-local-visual-·-paisagem-667-chromium/local-atlas.png` | 667×375 |
| 274 | Participantes online — paisagem | Alta | R | `visual-sala-online-visual-·-paisagem-667-chromium/online-jogadores.png` | 667×873 |
| 275 | Encerramento online — paisagem | Baixa | R | `visual-sala-online-visual-·-paisagem-667-chromium/online-confirmar-saida.png` | 667×873 |
| 276 | Carta aberta — retrato | Baixa | R | `visual-menu-e-carta-aberta-·-celular-390-chromium/carta-aberta.png` | 390×844 |

## Especificações individuais
### 265 — Regressão mapa plano — paisagem

**Prioridade:** Alta.

**Observação:** Apenas faixa estreita da arte aparece à esquerda do painel de movimentação. Três movimentos restantes; botão de caminhos disponível.

**Onde intervir:** LocalGame.tsx; BoardViewport.tsx; PhysicalBoards.tsx; estilos arenaWorkspace. Caminhos relativos a src/ quando indicados; confirmar componentes e seletores na main vigente.

**O que e como mudar:** Comparar com 216 (3D) na mesma suíte. Medir caixa do mapa, clipping e sobreposição; reservar regiões independentes em paisagem, recalcular fit após painel e manter lista de destinos sob demanda. Diagnosticar mídia separadamente.

**O que preservar e critérios de aceitação:** Testar raiz, todos destinos, rotação, painel aberto/recolhido, zoom, 2D/3D e estado preservado.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 266 — Arena 3D — retrato

**Prioridade:** Média.

**Observação:** Arte carregada e inteira na projeção a 45°, com espaço vertical acima e abaixo.

**Onde intervir:** LocalGame.tsx; componente de renderização 3D; estilos arenaWorkspace. Caminhos relativos a src/ quando indicados; confirmar componentes e seletores na main vigente.

**O que e como mudar:** Preservar projeção e arte; medir caixa, inclinação e escala para avaliar ganho real de área, sem recortar mapa. Manter gestos e zoom manual. Usar evidência de mídia carregada na comparação com 216/250.

**O que preservar e critérios de aceitação:** Testar carregamento estabilizado, câmera, pan, rotação, abertura de painel e seleção; não substituir motor sem diagnóstico.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 267 — Mapa ampliado — retrato

**Prioridade:** Média.

**Observação:** Detalhe superior esquerdo, com casas e santuário; recorte esperado no modo ampliado.

**Onde intervir:** components/BoardViewport.tsx; PhysicalBoards.tsx; estilos boardViewport. Caminhos relativos a src/ quando indicados; confirmar componentes e seletores na main vigente.

**O que e como mudar:** Preservar zoom proporcional e permitir deslocamento nos dois eixos até todos os extremos. Avaliar foco inicial no ponto de interesse; manter Ver mapa inteiro acessível. Não modificar coordenadas de casas.

**O que preservar e critérios de aceitação:** Testar pan até quatro extremos, zoom/reset, casas e guardiões, toque e seleção.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 268 — Painel recolhido — retrato

**Prioridade:** Baixa.

**Observação:** Mapa integral ocupa quase a largura disponível, doca abaixo; margem vertical esperada.

**Onde intervir:** LocalGame.tsx; BoardViewport.tsx; estilos arenaWorkspace. Caminhos relativos a src/ quando indicados; confirmar componentes e seletores na main vigente.

**O que e como mudar:** Preservar fit pela menor razão largura/altura. Recalcular caixa quando painel fechar, sem forçar escala superior à largura. Manter centralização e estado de exploração quando possível.

**O que preservar e critérios de aceitação:** Testar abrir/recolher repetidamente, extremos visíveis, zoom, doca e rotação sem reinício.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 269 — Resultado dos dados — retrato

**Prioridade:** Alta.

**Observação:** Painel cobre região inferior da mesa 3D; seis movimentos restantes, três opções de destino visíveis (casas 2, 32, 43).

**Onde intervir:** LocalGame.tsx; componentes de dados e ações; estilos arenaWorkspace. Caminhos relativos a src/ quando indicados; confirmar componentes e seletores na main vigente.

**O que e como mudar:** Compartilhar solução dos grupos 14/15/18: resumo compacto de movimento, seleção pelo mapa, lista alternativa expansível com todos destinos válidos e área reservada para doca. Reenquadrar mapa acima do painel. Preservar valores e regras.

**O que preservar e critérios de aceitação:** Testar três caminhos, acesso por toque/teclado, seleção única, avanço/retorno, chegada ao santuário e fechamento.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 270 — Movimentação — retrato

**Prioridade:** Baixa.

**Observação:** Mapa integral sem painel ativo; guardiões visíveis junto à raiz.

**Onde intervir:** LocalGame.tsx; PhysicalBoards.tsx; BoardViewport.tsx. Caminhos relativos a src/ quando indicados; confirmar componentes e seletores na main vigente.

**O que e como mudar:** Preservar mapa integral; realçar destinos válidos com contorno/rótulo acessível somente na fase pertinente. Manter zoom/lista alternativa e coordenadas originais, sem cobrir guardiões.

**O que preservar e critérios de aceitação:** Testar destinos válidos, bifurcações, toque, teclado, santuários e contagem de movimentos.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 271 — Progresso — retrato

**Prioridade:** Baixa.

**Observação:** Jogador 2 selecionado, oito famílias em duas colunas e contagens zero.

**Onde intervir:** LocalGame.tsx; painel de progresso; estilos domainAtlas. Caminhos relativos a src/ quando indicados; confirmar componentes e seletores na main vigente.

**O que e como mudar:** Preservar grade e seleção independente da vez ativa. Mostrar contagens reais e famílias iniciadas quando houver dados; rolagem quando necessário. Não adicionar pontuação.

**O que preservar e critérios de aceitação:** Testar 2–4 jogadores, troca de consulta, contagens, conquista e acesso às abas.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 272 — Histórico — retrato

**Prioridade:** Baixa.

**Observação:** Mensagem de nenhuma conquista ou duelo registrado; estado inicial esperado.

**Onde intervir:** Painel de progresso/histórico; estilos domainAtlas. Caminhos relativos a src/ quando indicados; confirmar componentes e seletores na main vigente.

**O que e como mudar:** Preservar estado vazio, aba selecionada e fechar. Em histórico preenchido, lista cronológica rolável com dados reais, sem conteúdo fictício.

**O que preservar e critérios de aceitação:** Testar vazio/preenchido, conquistas e duelos, troca de jogador, rolagem e foco.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 273 — Atlas local — paisagem

**Prioridade:** Alta.

**Observação:** Tabela extremamente pequena na parte inferior, abaixo de filtros e botão de ampliação.

**Onde intervir:** LocalGame.tsx; PhysicalBoards.tsx; BoardViewport.tsx; estilos arenaWorkspace. Caminhos relativos a src/ quando indicados; confirmar componentes e seletores na main vigente.

**O que e como mudar:** Consolidar diagnóstico com 94 e 197: medir área útil, SVG, escala e restrições de altura. Propor filtros compactos em área lateral, tabela proporcional em região independente e doca reservada. Preservar zoom, filtros e estado da partida.

**O que preservar e critérios de aceitação:** Comparar área renderizada em 667/844, filtros ativos e inativos, zoom, células/extremos, domínio e alternância mapa.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 274 — Participantes online — paisagem

**Prioridade:** Alta.

**Observação:** Painel apresenta mestre e jogador A; doca atravessa a região entre painel e Atlas no PNG de página inteira.

**Onde intervir:** OnlineRoom.tsx; painel de participantes; estilos arenaWorkspace. Caminhos relativos a src/ quando indicados; confirmar componentes e seletores na main vigente.

**O que e como mudar:** Medir viewport com scrollY=0 e após rolagem; separar doca, tabuleiro e painel. Reusar apresentação do progresso local com adaptador de estado online, rolagem interna e fechamento. Não substituir estado autoritativo.

**O que preservar e critérios de aceitação:** Testar 1–4 jogadores, consulta, domínios, scroll, alternância, rotação e sincronização; validar sala real separadamente.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 275 — Encerramento online — paisagem

**Prioridade:** Baixa.

**Observação:** Diálogo Encerrar sala com aviso de consequência para todos, Cancelar e Encerrar para todos. Fundo da página continua abaixo no PNG integral.

**Onde intervir:** OnlineRoom.tsx (exitConfirm); componentes de modal. Caminhos relativos a src/ quando indicados; confirmar componentes e seletores na main vigente.

**O que e como mudar:** Preservar hierarquia e ação destrutiva distinta. Confirmar cobertura do backdrop e bloqueio de interação em toda viewport, foco inicial seguro em Cancelar, máximo de altura e envio único. Manter consequências conforme papel.

**O que preservar e critérios de aceitação:** Testar cancelar, mestre autorizado, saída de participante, erro, foco/teclado e ausência de ação dupla.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 276 — Carta aberta — retrato

**Prioridade:** Baixa.

**Observação:** Carta A de Hidrogênio inteira, controles inferiores e navegação 1/2.

**Onde intervir:** App.tsx; visualizador da Biblioteca; components/cardLibrary.css. Caminhos relativos a src/ quando indicados; confirmar componentes e seletores na main vigente.

**O que e como mudar:** Preservar arte proporcional e navegação. Integrar ampliação progressiva proposta em 139 apenas após aprovação, com reset e pan acessíveis. Manter informações, Libras e foco sem duplicar dados.

**O que preservar e critérios de aceitação:** Testar anterior/próxima, zoom/reset, informações, Libras, fechar, imagem pronta e teclado.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.


## Dependências e ordem
1. Consolidar 265–270 com grupos 07, 14, 15, 18 e 22. Comparar 265 e 216 na mesma regressão; diagnosticar mídia e geometria independentemente. Preservar motor, grafo, guardiões e regras.
2. Preservar 271–272 e agrupar com grupos 17/21/22. Priorizar 273 junto de 94/197, sem correções isoladas por resolução.
3. Consolidar 274–275 com grupos 04/11/16. Preservar permissões e estado autoritativo; mock não homologa sala real.
4. Preservar 276 e agrupar zoom com 139. Conferir cabeçalho definitivo antes de medidas finais.
5. Rodar auditoria visual, arena-mobile, domain-atlas, inventário e multiplayer em Chromium/Firefox/WebKit, com 390×844, 667×375, 844×390, 320×640 e desktop; mídia pronta, foco, contraste, alvos principais 44px, rolagem, destinos e ausência de sobreposição impeditiva. Comparar mesmo cenário e viewport.
6. Branch temporária da main, PR, testes, inspeção e aprovação explícita antes de merge. Registrar seletivamente no arquivo, sem mesclar ramo documental diretamente.
