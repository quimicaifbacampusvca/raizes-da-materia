# Inventário visual — Grupo 14 (interfaces 157–168)

Auditoria de referência: 07/12/2026. Mesa local em 320×640. Variantes dos estados já descritos nos grupos 03, 07 e 08; não novas rotas. Propostas técnicas, sem autorização automática de implementação.

## Evidências e limites

- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42), [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491), artefato inventario-chromium-rotas-e-mesas (16107436147).
- 12 PNGs originais de 320×640, montados em grade 4×3, redimensionados sem recorte. Pasta `visual-results/visual-mesa-local-visual-·-celular-320-chromium/`, exceto 161 em `visual-results/visual-dados-durante-lançamento-·-celular-320-chromium/`.
- Cabeçalho anterior à #41. A arte 3D está carregada em 157, portanto falha permanente de mídia não está demonstrada. O recorte do zoom em 159 é intencional; falta validar pan. Painéis 164 e 166 mostram conteúdo parcialmente visível; medir rolagem antes de declarar controle inacessível. Artefatos com retenção limitada.

## Prioridades e referências

| Nº | Interface | Prioridade | PNG |
|---|---|---|---|
| 157 | Arena 3D | Média | `local-arena.png` |
| 158 | Mapa integral | Baixa | `local-arvore-inteira.png` |
| 159 | Mapa ampliado | Média | `local-arvore-ampliada.png` |
| 160 | Painel recolhido | Média | `local-arvore-painel-recolhido.png` |
| 161 | Lançamento dos dados | Média | `local-dados-animacao.png` |
| 162 | Resultado dos dados | Alta | `local-dados-resultado.png` |
| 163 | Movimentação | Média | `local-movimentacao.png` |
| 164 | Seleção de destinos | Alta | `local-mobile-movimentacao-acoes.png` |
| 165 | Baralhos | Alta | `local-mobile-cartas.png` |
| 166 | Guardiões | Média | `local-mobile-jogadores.png` |
| 167 | Progresso por jogador | Baixa | `local-progresso-selecao.png` |
| 168 | Histórico | Baixa | `local-progresso-historico.png` |

## Especificações individuais

### 157 — Arena 3D

**Prioridade:** Média.

**Observação:** Arte completa carregada, pequena na área 3D; há margem em cima e embaixo.

**Onde intervir:** LocalGame.tsx; components/Arena.tsx; arenaWorkspace.css. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Medir a caixa real e escala projetada, considerando inclinação da câmera. Ajustar fit para maior área possível sem cortar raízes ou guardiões; preservar zoom manual e gestos. Comparar com capturas de mídia incompleta antes de alterar motor.

**O que preservar e critérios de aceitação:** Testar 320×640, arte pronta, 2D/3D, pan, órbita, toque, alvos e turno preservado.

- [ ] Diagnóstico e medição da captura.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 158 — Mapa integral

**Prioridade:** Baixa.

**Observação:** Mapa integral ocupa quase toda a largura disponível, com margens verticais esperadas.

**Onde intervir:** LocalGame.tsx; components/PhysicalBoards.tsx; BoardViewport.tsx; boardViewport.css. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Preservar proporção e fit pela largura; centrar na altura útil, evitar forçar escala maior que o contêiner. Manter Ampliar árvore e doca independente.

**O que preservar e critérios de aceitação:** Conferir raízes e extremidades visíveis, posição dos guardiões, toque e alternância Atlas.

- [ ] Diagnóstico e medição da captura.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 159 — Mapa ampliado

**Prioridade:** Média.

**Observação:** Zoom mostra região superior esquerda e rota de casas 20–23; corte é esperado nesse estado.

**Onde intervir:** components/BoardViewport.tsx; boardViewport.css; PhysicalBoards.tsx. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Verificar limites de deslocamento horizontal/vertical, foco inicial e controles de restauração. Preservar zoom manual e gesto de pan; permitir acesso a todos os extremos, sem alterar coordenadas de casas.

**O que preservar e critérios de aceitação:** Testar deslocamento até quatro extremidades, seleção de destino válido, restaurar mapa inteiro, rotação e turno.

- [ ] Diagnóstico e medição da captura.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 160 — Painel recolhido

**Prioridade:** Média.

**Observação:** Mapa inteiro semelhante ao 158; em 320px a largura limita escala mesmo após recolher.

**Onde intervir:** LocalGame.tsx; arenaWorkspace.css; components/BoardViewport.tsx. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Recalcular fit quando painel mudar, com menor razão largura/altura, sem aumentar artificialmente além da largura. Manter centralização, preservar estado de zoom quando aplicável e devolver área útil ao mapa.

**O que preservar e critérios de aceitação:** Comparar caixa e escala antes/depois de abrir/recolher; testar ausência de recorte, alvos e retorno à exploração.

- [ ] Diagnóstico e medição da captura.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 161 — Lançamento dos dados

**Prioridade:** Média.

**Observação:** Modal cabe na tela; legenda dos dois dados ocupa grande área e o segundo dado ainda não foi lançado.

**Onde intervir:** components/DiceTray.tsx; MatchLayers.tsx; LocalGame.tsx. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Destacar dado numérico e sentido obrigatório indicado separadamente quando aplicável. Compactar legenda em duas áreas legíveis, com detalhes expansíveis se necessário; preservar indicação de que dado de sentido não foi lançado. Não reduzir alvos nem modificar resultados.

**O que preservar e critérios de aceitação:** Testar início na raiz, lançamento com dois dados quando previsto, animação reduzida, bloqueio durante sorteio e coerência com resultado.

- [ ] Diagnóstico e medição da captura.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 162 — Resultado dos dados

**Prioridade:** Alta.

**Observação:** Painel de movimento aberto sobre a mesa 3D, lista de caminhos parcialmente visível.

**Onde intervir:** LocalGame.tsx (arena-action-zone); arenaWorkspace.css; components/DiceTray.tsx. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Mostrar resumo compacto da distância restante, direção e casa atual; ação Selecionar no mapa sempre alcançável, lista alternativa expansível/rolável. Evitar repetir contexto do turno e não ocultar destinos válidos; limitar altura pela caixa útil.

**O que preservar e critérios de aceitação:** Testar resultado, três caminhos, abertura/recolhimento e scroll até última opção, mapa acessível e seleção única.

- [ ] Diagnóstico e medição da captura.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 163 — Movimentação

**Prioridade:** Média.

**Observação:** Mapa integral aparece sem painel aberto; guardiões próximos da raiz e destinos pequenos nessa escala.

**Onde intervir:** LocalGame.tsx; components/PhysicalBoards.tsx; Arena.tsx. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Preservar seleção no mapa com realce distinguível por contorno e rótulo acessível, sem cobrir guardião ou alterar rota. Manter zoom e alternativa por lista; foco na casa atual quando necessário.

**O que preservar e critérios de aceitação:** Testar bifurcação, alvos corretos, movimento após dado/efeito, chegada a santuário e acesso por teclado/toque.

- [ ] Diagnóstico e medição da captura.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 164 — Seleção de destinos

**Prioridade:** Alta.

**Observação:** Painel mostra três caminhos disponíveis, mas apenas dois aparecem inteiramente na imagem.

**Onde intervir:** LocalGame.tsx; arenaWorkspace.css; PhysicalBoards.tsx. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Medir scrollHeight/clientHeight e acesso à última opção. Propor painel compacto com ação de seleção no mapa e lista expansível ou rolável, mantendo 44px nos botões e fechamento visível. Não ocultar opção nem alterar o grafo.

**O que preservar e critérios de aceitação:** Testar acesso aos três destinos, scroll, foco, seleção por mapa/lista, turno, rotação e ausência de dupla ação. A captura isolada não comprova inacessibilidade do terceiro.

- [ ] Diagnóstico e medição da captura.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 165 — Baralhos

**Prioridade:** Alta.

**Observação:** Cinco miniaturas comprimidas e palavras como Investigação/Acontecimento quebradas em várias linhas.

**Onde intervir:** LocalGame.tsx; components/SharedDecks.tsx; arenaWorkspace.css. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Propor trilho horizontal rolável com largura mínima por card, arte proporcional, nome oficial e quantidade real em linhas legíveis. Indicar itens fora da viewport e garantir foco/scroll por teclado. Não substituir cinco baralhos nem criar ação de compra.

**O que preservar e critérios de aceitação:** Testar acesso aos cinco baralhos, contagens após encontros, rótulos sem quebra indevida, toque e recolhimento.

- [ ] Diagnóstico e medição da captura.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 166 — Guardiões

**Prioridade:** Média.

**Observação:** Título Guardiões repetido; segundo cartão parcialmente abaixo do painel.

**Onde intervir:** LocalGame.tsx (arena-player-zone); components/PhysicalBoards.tsx; arenaWorkspace.css. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Manter um título, cartões compactos com avatar oficial, nome, vez atual e dados reais. Corpo com rolagem interna e fechar acessível; não reduzir contraste ou fonte para caber.

**O que preservar e critérios de aceitação:** Testar 2–4 jogadores, nomes longos, rolagem até último, mudança de vez, domínio/reserva e fechamento.

- [ ] Diagnóstico e medição da captura.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 167 — Progresso por jogador

**Prioridade:** Baixa.

**Observação:** Jogador 2 selecionado, oito grupos em grade 2×4; todos em zero.

**Onde intervir:** components/FamilyProgress.tsx; MatchLayers.tsx; domainAtlas.css. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Preservar layout. Diferenciar consulta de jogador e vez ativa, destacar famílias iniciadas quando houver dados; contagens reais e rótulos legíveis. Permitir rolagem quando fonte ampliada.

**O que preservar e critérios de aceitação:** Testar 2–4 jogadores, troca de consulta, contagens com Atlas, estado vazio e conquista, fechamento.

- [ ] Diagnóstico e medição da captura.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 168 — Histórico

**Prioridade:** Baixa.

**Observação:** Histórico vazio com mensagem coerente: nenhuma conquista ou duelo registrado.

**Onde intervir:** components/FamilyProgress.tsx; MatchLayers.tsx; domainAtlas.css. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Preservar estado vazio sem preenchimento artificial. Quando houver eventos, mostrar tipo e contexto real em lista cronológica com rolagem interna; não inventar registros ou pontuações.

**O que preservar e critérios de aceitação:** Testar vazio, conquista, duelo, seleção de jogador, alternância Famílias/Histórico, foco e retorno.

- [ ] Diagnóstico e medição da captura.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.


## Dependências e ordem

1. Consolidar 157–160 com 25–26 e 73/82–84; corrigir fit após diagnóstico e cabeçalho #41, sem mudar arte, grafo ou motor.
2. Consolidar 161–164 com 27–29 e 74/76/80–81; priorizar acesso a destinos e painel compacto, preservar regras de dados, santuários e movimentação.
3. Consolidar 165–166 com 75/77; priorizar legibilidade dos baralhos e rolagem acessível de guardiões.
4. Preservar 167–168 e agrupar ajustes com 34–35 e 78. Estado vazio esperado.
5. Rodar auditoria visual, arena-mobile e domain-atlas; verificar 320×640/568, 390×844, 667×375 e 844×390, Chromium/Firefox/WebKit, mídia carregada, foco, contraste, texto ampliado e alvos 44px. Comparar mesmo cenário e viewport, medindo área útil e acesso a último controle. Testar aparelho real separadamente.
6. Branch temporária a partir da main, PR, testes, inspeção e aprovação explícita antes de merge; registro seletivo no arquivo. Não mesclar o ramo documental diretamente.
