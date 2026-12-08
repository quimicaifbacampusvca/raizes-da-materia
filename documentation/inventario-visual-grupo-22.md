# Inventário visual — Grupo 22 (interfaces 253–264)

Auditoria de referência: 07/12/2026. Atlas de consulta e painéis da mesa local em resoluções reduzidas. Complementa grupos 07, 08, 14, 15, 17, 18 e 21. São estados e variantes, não novas rotas. Propostas para aprovação.

## Evidências e limites
- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42), [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491), artefato inventario-chromium-rotas-e-mesas (16107436147).
- 12 PNGs originais selecionados do ZIP e montagem 4×3 inspecionada. 253–255 recortados na primeira viewport; demais integrais, redimensionados proporcionalmente. Originais inalterados. Caminhos exatos abaixo, prefixo visual-results/.
- Cabeçalho anterior à #41. Atlas de consulta independente da partida; rolagem natural não constitui defeito. Sobreposição visual não comprova inacessibilidade sem testes de interação. Contagem cumulativa de registros ainda requer deduplicação por caminho exato. Retenção limitada do artefato.
- A regressão 3D plana complementar e outros estados ainda não selecionados ficam para próximo grupo; nenhuma nova causa de falha de renderização foi comprovada neste grupo.

## Referências e prioridades
| Nº | Interface | Prioridade | Caminho PNG | Dimensões |
|---|---|---|---|---|
| 253 | Atlas de consulta — 320 | Alta | `visual-rota-Atlas-·-celular-320-chromium/rota-Atlas.png` | 320×1643 |
| 254 | Atlas de consulta — 390 | Média | `visual-rota-Atlas-·-celular-390-chromium/rota-Atlas.png` | 390×1644 |
| 255 | Atlas de consulta — paisagem | Alta | `visual-rota-Atlas-·-paisagem-667-chromium/rota-Atlas.png` | 667×1186 |
| 256 | Ações — 320 | Alta | `visual-mesa-local-visual-·-celular-320-chromium/local-mobile-acoes.png` | 320×640 |
| 257 | Ações — 390 | Alta | `visual-mesa-local-visual-·-celular-390-chromium/local-mobile-acoes.png` | 390×844 |
| 258 | Ações — paisagem | Alta | `visual-mesa-local-visual-·-paisagem-667-chromium/local-mobile-acoes.png` | 667×375 |
| 259 | Dados — 320 | Baixa | `visual-mesa-local-visual-·-celular-320-chromium/local-mobile-dados.png` | 320×640 |
| 260 | Dados — paisagem | Média | `visual-mesa-local-visual-·-paisagem-667-chromium/local-mobile-dados.png` | 667×375 |
| 261 | Mestre — 320 | Média | `visual-mesa-local-visual-·-celular-320-chromium/local-mobile-mestre.png` | 320×640 |
| 262 | Mestre — paisagem | Média | `visual-mesa-local-visual-·-paisagem-667-chromium/local-mobile-mestre.png` | 667×375 |
| 263 | Progresso — 320 | Baixa | `visual-mesa-local-visual-·-celular-320-chromium/local-mobile-progresso.png` | 320×640 |
| 264 | Progresso — paisagem | Baixa | `visual-mesa-local-visual-·-paisagem-667-chromium/local-mobile-progresso.png` | 667×375 |

## Especificações individuais
### 253 — Atlas de consulta — 320

**Prioridade:** Alta.

**Observação:** Texto introdutório longo ocupa boa parte da primeira viewport; apenas parte superior da tabela aparece.

**Onde intervir:** App.tsx (rota Atlas); components/PhysicalBoards.tsx; estilos do Atlas. Caminhos relativos a src/; confirmar arquivos/seletores na main vigente.

**O que e como mudar:** Consolidar título/introdução com cabeçalho definitivo, resumir em indicadores de 118 elementos e 50 conquistáveis obtidos do catálogo, deixar regra completa sob demanda. Priorizar arte integral em fit pela largura e ação Ampliar; preservar grupos abaixo.

**O que preservar e critérios de aceitação:** Testar 320×640/568, tabela proporcional, zoom/reset, oito famílias, acesso a todo conteúdo e texto ampliado; sem estado de partida.

- [ ] Diagnosticar e medir.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 254 — Atlas de consulta — 390

**Prioridade:** Média.

**Observação:** Tabela inteira visível na primeira viewport, início do Grupo 1 abaixo; texto introdutório ainda extenso.

**Onde intervir:** App.tsx; PhysicalBoards.tsx; estilos do Atlas. Caminhos relativos a src/; confirmar arquivos/seletores na main vigente.

**O que e como mudar:** Compartilhar resumo de 253 e organizar famílias em grade adaptável somente quando símbolos e rótulos couberem; preservar todos os grupos, nomes e células. A tabela deve continuar como elemento principal, sem duplicar estado de domínio.

**O que preservar e critérios de aceitação:** Testar 390×844, grupos 1/2/13–18, leitura, ampliação, contraste e rolagem até fim.

- [ ] Diagnosticar e medir.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 255 — Atlas de consulta — paisagem

**Prioridade:** Alta.

**Observação:** Primeira viewport contém cabeçalho e descrição, sem a tabela; conteúdo completo disponível abaixo da dobra.

**Onde intervir:** App.tsx; PhysicalBoards.tsx; estilos do Atlas. Caminhos relativos a src/; confirmar arquivos/seletores na main vigente.

**O que e como mudar:** Propor faixa compacta de indicadores e ação de ampliação no topo; avaliar painel lateral de informações e região independente da tabela quando altura permitir. Preservar aspect ratio original e rolagem natural da página de consulta; não forçar tabela inteira à custa de legibilidade.

**O que preservar e critérios de aceitação:** Comparar primeira viewport antes/depois em 667×375/844×390; acesso imediato ou mais próximo da tabela, todos os grupos e zoom, foco e proporção.

- [ ] Diagnosticar e medir.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 256 — Ações — 320

**Prioridade:** Alta.

**Observação:** Painel inferior cobre grande parte do mapa, inclusive raízes; botão Lançar dado numérico visível.

**Onde intervir:** LocalGame.tsx; arenaWorkspace.css; BoardViewport.tsx. Caminhos relativos a src/; confirmar arquivos/seletores na main vigente.

**O que e como mudar:** Usar área reservada para painel compacto com resumo da rodada, jogador e ação principal; detalhes expansíveis/roláveis. Recalcular fit na área acima, preservando doca e botão ampliar. Se altura não permitir mapa legível, manter recolhimento rápido e zoom sob demanda.

**O que preservar e critérios de aceitação:** Testar 320×640/568, abrir/recolher, raiz acessível, lançamento, destinos, foco e ausência de sobreposição impeditiva.

- [ ] Diagnosticar e medir.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 257 — Ações — 390

**Prioridade:** Alta.

**Observação:** Painel sobrepõe parte inferior da árvore apesar da área verde disponível acima.

**Onde intervir:** LocalGame.tsx; arenaWorkspace.css; BoardViewport.tsx. Caminhos relativos a src/; confirmar arquivos/seletores na main vigente.

**O que e como mudar:** Compartilhar estrutura de 256 e recalcular centralização/fit após abrir painel, usando altura real disponível. Compactar informações repetidas sem reduzir alvos; manter ação autorizada e detalhes sob demanda.

**O que preservar e critérios de aceitação:** Comparar área de mapa antes/depois, abrir/recolher, dados, seleção, rotação e turno preservado.

- [ ] Diagnosticar e medir.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 258 — Ações — paisagem

**Prioridade:** Alta.

**Observação:** Painel direito cobre quase toda a pequena árvore; espaço livre à esquerda.

**Onde intervir:** LocalGame.tsx; arenaWorkspace.css; BoardViewport.tsx. Caminhos relativos a src/; confirmar arquivos/seletores na main vigente.

**O que e como mudar:** Usar grid de regiões independentes para mapa e ações, doca em linha reservada; recalcular fit proporcional após mudança de caixa, permitir scroll interno e recolhimento. Não duplicar motor nem estado.

**O que preservar e critérios de aceitação:** Testar 667/844, mapa e CTA acessíveis, todos destinos, rolagem, fechamento, rotação e seleção única.

- [ ] Diagnosticar e medir.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 259 — Dados — 320

**Prioridade:** Baixa.

**Observação:** Modal mostra dado 2, avanço obrigatório na raiz (dado de sentido não lançado), resultado e legendas.

**Onde intervir:** components/DiceTray.tsx; MatchLayers.tsx; LocalGame.tsx. Caminhos relativos a src/; confirmar arquivos/seletores na main vigente.

**O que e como mudar:** Preservar resultado e distinção entre direção obrigatória e dado lançado. Manter arte dos dados, fechar acessível e rótulos claros; compactar somente se texto ampliado exigir, com scroll interno.

**O que preservar e critérios de aceitação:** Testar consulta de resultado sem novo sorteio, sentido obrigatório, dois dados quando aplicável, fechar/foco e 320px.

- [ ] Diagnosticar e medir.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 260 — Dados — paisagem

**Prioridade:** Média.

**Observação:** Resultado visível, legendas inferiores parcialmente cortadas no quadro.

**Onde intervir:** components/DiceTray.tsx; MatchLayers.tsx. Caminhos relativos a src/; confirmar arquivos/seletores na main vigente.

**O que e como mudar:** Medir rolagem interna e altura disponível; usar linha horizontal de resultado e legendas compactas ou expansíveis, preservando conteúdo, rótulos e fechamento. Não inferir inacessibilidade pelo quadro.

**O que preservar e critérios de aceitação:** Testar scroll até fim, consulta sem relançar, direção correta, teclado, 667/844 e foco.

- [ ] Diagnosticar e medir.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 261 — Mestre — 320

**Prioridade:** Média.

**Observação:** Gaveta mostra rodada, jogador, explicação, histórico de dados e Reiniciar; textos de contexto repetidos.

**Onde intervir:** LocalGame.tsx (painel mestre); arenaWorkspace.css. Caminhos relativos a src/; confirmar arquivos/seletores na main vigente.

**O que e como mudar:** Separar resumo de rodada/vez, histórico real em lista e ação Reiniciar em região de ação excepcional. Manter explicação breve e fechamento; avaliar confirmação explícita antes de reiniciar se ainda não houver, como proposta separada.

**O que preservar e critérios de aceitação:** Testar histórico vazio/preenchido, abrir/recolher, rolagem, reinício somente após intenção explícita, cancelamento se implementado, foco e estado.

- [ ] Diagnosticar e medir.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 262 — Mestre — paisagem

**Prioridade:** Média.

**Observação:** Gaveta cobre parte direita da árvore e doca; região esquerda relativamente livre.

**Onde intervir:** LocalGame.tsx; arenaWorkspace.css. Caminhos relativos a src/; confirmar arquivos/seletores na main vigente.

**O que e como mudar:** Reusar conteúdo de 261; avaliar painel lateral em área reservada e reenquadrar mapa proporcionalmente. Se gaveta modal intencional, preservar fechamento imediato e foco. Distinguir ação de reiniciar das ações de rotina.

**O que preservar e critérios de aceitação:** Testar histórico longo, fechamento, mapa após recolher, 667/844, reinício e permissões de acordo com lógica vigente.

- [ ] Diagnosticar e medir.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 263 — Progresso — 320

**Prioridade:** Baixa.

**Observação:** Dois jogadores, oito grupos em duas colunas, todas contagens zero; nenhuma família iniciada.

**Onde intervir:** Painel de progresso (FamilyProgress/MatchLayers, confirmar exportações); estilos domainAtlas. Caminhos relativos a src/; confirmar arquivos/seletores na main vigente.

**O que e como mudar:** Preservar grade e estado vazio, seleção de jogador e distinção da vez ativa. Corpo rolável para quatro participantes ou fonte maior, sem inventar pontuação.

**O que preservar e critérios de aceitação:** Testar 2–4 jogadores, contagens coerentes com Atlas, conquista, nomes longos, histórico e fechamento.

- [ ] Diagnosticar e medir.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 264 — Progresso — paisagem

**Prioridade:** Baixa.

**Observação:** Oito famílias em quatro colunas e dois jogadores em linha; leitura adequada.

**Onde intervir:** Painel de progresso; estilos domainAtlas. Caminhos relativos a src/; confirmar arquivos/seletores na main vigente.

**O que e como mudar:** Preservar composição horizontal quando largura comportar rótulos; diminuir colunas se necessário em texto ampliado. Manter abas, foco e fechamento; eventual alteração da geometria da gaveta depende da proposta comum dos grupos 17/21.

**O que preservar e critérios de aceitação:** Testar 667/844, quatro jogadores, famílias completas, contagens, histórico, scroll e retorno à arena.

- [ ] Diagnosticar e medir.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.


## Dependências e ordem
1. Consolidar 253–255 com 247: Atlas de consulta, arte e zoom compartilhados com Atlas de partida, mas sem estado de domínios compartilhado indevidamente.
2. Consolidar 256–258 com grupos 07, 14, 15 e 18. Prioridade: evitar sobreposição impeditiva, reservar doca, preservar proporção e seleção por mapa/lista. Conferir cabeçalho definitivo antes de fixar dimensões.
3. Consolidar 259–260 com 76, 161 e 173; preservar consulta de dados sem novo lançamento. Consolidar 261–262 com 79; eventual confirmação de reinício sujeita à aprovação, sem mudança automática de mecânica.
4. Preservar 263–264 e relacionar a grupos 17/21; evitar remodelações duplicadas. Testar contagens e histórico com dados reais.
5. Rodar auditoria visual, arena-mobile, domain-atlas e navegação em Chromium/Firefox/WebKit; verificar 320×640/568, 390×844, 667×375, 844×390 e desktop. Medir caixas e rolagem, mídia pronta, alvos principais 44px, foco, contraste, texto ampliado e preservação de estado.
6. Branch temporária a partir da main, PR, testes, inspeção e aprovação explícita antes de merge. Registro seletivo neste ramo documental. Nenhuma mudança funcional realizada.
