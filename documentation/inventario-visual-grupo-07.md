# Inventário visual — Grupo 07 (interfaces 73–84)

Data: 07/12/2026. Continuação dos grupos anteriores. Estados e variantes responsivas da Arena Mobile V2; não são doze rotas novas. As propostas não substituem a homologação anterior da Arena, nem autorizam alteração de mecânicas.

## Evidências e limitações
- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42), [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491).
- Artefatos rotas-e-mesas (16107436147) e estados-e-subtelas (16106216954). Grade 4×3 feita de 12 PNGs originais: 73–80, 390×844; 81, 320×640; 82–84, 844×390. Apenas redimensionamento para comparação, sem alterar arte. Retenção limitada.
- Cabeçalho anterior à PR #41. Os itens 82–84 exigem diagnóstico de carregamento e câmera; não concluir causa pela captura isolada. O item 84 é um estado após gestos/rotação, não necessariamente mapa inteiro em zoom padrão.
- Numeração de inspeção, não identificadores de rotas. Agrupar tarefas equivalentes com os Grupos 01, 03 e 04 para evitar duplicação.

## Prioridades
| Nº | Interface | Prioridade | Captura |
|---|---|---|---|
| 73 | Mapa em retrato | Média | estados-e-subtelas / mobile-v2-390x844-mapa.png |
| 74 | Ações do turno | Média | estados-e-subtelas / mobile-v2-390x844-acoes.png |
| 75 | Baralhos compartilhados | Média | rotas-e-mesas / celular-390 / local-mobile-cartas.png |
| 76 | Dados do turno | Média | rotas-e-mesas / celular-390 / local-mobile-dados.png |
| 77 | Jogadores | Média | rotas-e-mesas / celular-390 / local-mobile-jogadores.png |
| 78 | Progresso | Baixa | rotas-e-mesas / celular-390 / local-mobile-progresso.png |
| 79 | Painel do mestre | Alta | rotas-e-mesas / celular-390 / local-mobile-mestre.png |
| 80 | Movimentação | Alta | rotas-e-mesas / celular-390 / local-mobile-movimentacao-acoes.png |
| 81 | Ações em 320 px | Alta | estados-e-subtelas / mobile-v2-320x640-acoes.png |
| 82 | Arena 3D em paisagem | Alta | estados-e-subtelas / regressao-paisagem-844-acoes-3d.png |
| 83 | Mapa plano em paisagem | Alta | estados-e-subtelas / regressao-paisagem-844-acoes-plano.png |
| 84 | Arena após rotação | Alta | estados-e-subtelas / mobile-v2-paisagem.png |

## Especificações técnicas
### 73 — Mapa em retrato

**Prioridade:** Média.

**Observação:** Árvore integral centralizada, com faixas livres acima/abaixo; doca e abas permanecem visíveis. A proporção vertical da arte limita o fit.

**Onde intervir:** LocalGame.tsx; components/BoardViewport.tsx; arenaWorkspace.css; boardViewport.css. Caminhos relativos a src/; confirmar seletor e versão na main.

**O que e como mudar:** Medir área disponível entre navegação e doca; centralizar mapa e aplicar fit proporcional sem recortar rotas. Avaliar uso de margem e do controle Ampliar árvore sem criar novos botões de câmera. Recalcular fit após abrir/fechar painéis, mantendo zoom manual se aplicável.

**O que preservar e critérios de aceitação:** Testar mapa inteiro, ampliação, acesso a extremos, seleção de casas e alternância Atlas em 320/390/428 e paisagem; preservar proporção, arte e turno.

- [ ] Diagnóstico com captura original e medição da área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 74 — Ações do turno

**Prioridade:** Média.

**Observação:** Painel inferior contém rodada, efeitos, jogador, instrução e botão; cobre parte inferior da árvore.

**Onde intervir:** LocalGame.tsx (arena-action-zone); arenaWorkspace.css; localWorkspace.css. Caminhos relativos a src/; confirmar seletor e versão na main.

**O que e como mudar:** Apresentar resumo compacto da etapa, jogador e ação principal; eliminar repetições de contexto entre cabeçalho e painel. Permitir expansão/rolagem interna para informações adicionais e manter recolher visível. Calcular altura pela viewport e conteúdo, sem encolher alvos de toque.

**O que preservar e critérios de aceitação:** Testar início, lançamento, encontro, fim de turno, abrir/recolher e troca de painel sem alterar estado do motor. Manter alvos principais 44px.

- [ ] Diagnóstico com captura original e medição da área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 75 — Baralhos compartilhados

**Prioridade:** Média.

**Observação:** Cinco miniaturas em linha, nomes e quantidades muito pequenos na grade; painel sobre parte inferior do mapa.

**Onde intervir:** LocalGame.tsx; components/SharedDecks.tsx; arenaWorkspace.css. Caminhos relativos a src/; confirmar seletor e versão na main.

**O que e como mudar:** Preservar cinco baralhos oficiais, arte proporcional e contagem real. Ajustar tamanho das miniaturas e rótulos; usar faixa horizontal rolável se largura insuficiente, com indicação de continuação e foco visível. Recolher painel para devolver área ao mapa. Não transformar consulta de baralho em compra de carta.

**O que preservar e critérios de aceitação:** Conferir contagens antes/depois de encontros, nomes oficiais, leitura em 320/390, rolagem, fechamento e nenhuma alteração de sorteio.

- [ ] Diagnóstico com captura original e medição da área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 76 — Dados do turno

**Prioridade:** Média.

**Observação:** Modal mostra distância 6, avanço obrigatório na raiz e legenda de ambos os dados; parte das informações se repete.

**Onde intervir:** components/DiceTray.tsx (DiceTray, DiceLegend); LocalGame.tsx; MatchLayers.tsx. Caminhos relativos a src/; confirmar seletor e versão na main.

**O que e como mudar:** Priorizar resultado com pictogramas e rótulos; distinguir sentido obrigatório por regra de um dado efetivamente lançado. Legendas compactas ou expansíveis quando necessário, mantendo informação acessível. Limitar altura do modal à viewport e preservar foco/fechamento.

**O que preservar e critérios de aceitação:** Testar dado inicial, dois dados, avanço/retorno/escolha livre quando aplicáveis e consulta ao resultado; nenhum ajuste em RNG, probabilidades ou regras.

- [ ] Diagnóstico com captura original e medição da área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 77 — Jogadores

**Prioridade:** Média.

**Observação:** Título Guardiões aparece duas vezes; painel mostra dois jogadores, vez atual e contagens.

**Onde intervir:** LocalGame.tsx (arena-player-zone); arenaWorkspace.css; components/PhysicalBoards.tsx. Caminhos relativos a src/; confirmar seletor e versão na main.

**O que e como mudar:** Manter um título e cabeçalho de recolhimento; cartões compactos com avatar oficial, nome, vez atual por texto/ícone e domínios/reservas reais. Em 4 jogadores limitar altura e permitir rolagem interna, sem empurrar mapa ou doca. Preservar contraste e não depender só de cor.

**O que preservar e critérios de aceitação:** Testar 2–4 participantes, nomes longos, mudança de vez, proteção e reservas quando existentes, fechamento e ausência de duplicidade.

- [ ] Diagnóstico com captura original e medição da área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 78 — Progresso

**Prioridade:** Baixa.

**Observação:** Gaveta mostra dois participantes, abas Famílias/Histórico e oito grupos em duas colunas; início sem domínio, área inferior vazia normal.

**Onde intervir:** components/FamilyProgress.tsx; MatchLayers.tsx; domainAtlas.css. Caminhos relativos a src/; confirmar seletor e versão na main.

**O que e como mudar:** Preservar grade de famílias e seleção de consulta; destacar família iniciada e mais próxima da meta quando houver dados. Usar barras e frações reais, sem preencher espaço vazio com ornamentos ou inventar pontuação. Permitir rolagem interna em telas baixas e manter fechar acessível.

**O que preservar e critérios de aceitação:** Testar vazio, conquista, duelo, seleção de guardião, histórico e volta à Arena; contagens coerentes com Atlas e regras.

- [ ] Diagnóstico com captura original e medição da área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 79 — Painel do mestre

**Prioridade:** Alta.

**Observação:** Gaveta lateral com estado da rodada, breve descrição, histórico e Reiniciar logo abaixo; grande área livre.

**Onde intervir:** LocalGame.tsx (drawer master); components/MatchLayers.tsx; arenaWorkspace.css. Caminhos relativos a src/; confirmar seletor e versão na main.

**O que e como mudar:** Organizar em três seções: estado atual (rodada/vez), histórico recente em lista rolável e ações administrativas separadas. Evitar duplicar instruções já conhecidas. Propor confirmação explícita de Reiniciar com Cancelar em foco seguro, a ser aprovada antes de alterar o fluxo. Usar altura útil e fechar sempre alcançável.

**O que preservar e critérios de aceitação:** Testar abrir/recolher, histórico longo, foco, cancelar/reiniciar quando aprovado e retorno. Não introduzir novos privilégios nem alterar regras; painel local não equivale a autenticação do mestre online.

- [ ] Diagnóstico com captura original e medição da área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 80 — Movimentação

**Prioridade:** Alta.

**Observação:** Painel de destinos cobre parte significativa do mapa; lista oferece três casas e controle para selecionar no mapa.

**Onde intervir:** LocalGame.tsx (movementActive, destinos); Arena.tsx; PhysicalBoards.tsx; arenaWorkspace.css. Caminhos relativos a src/; confirmar seletor e versão na main.

**O que e como mudar:** Manter ação Selecionar no mapa claramente acessível e permitir recolhimento imediato. Exibir distância restante/sentido e casa atual em linha compacta; lista de destinos com scroll interno, nomes e estados sincronizados com alvos do mapa. Não ocultar destinos válidos nem trocar grafo. Propor realce visual não dependente só da cor.

**O que preservar e critérios de aceitação:** Testar bifurcações, seleção pela lista e mapa, retorno e livre escolha, movimento por efeito e chegada a santuário, sem duplo acionamento.

- [ ] Diagnóstico com captura original e medição da área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 81 — Ações em 320 px

**Prioridade:** Alta.

**Observação:** Painel inferior e doca em duas linhas deixam pequena parte da arte visível; instruções quebram em várias linhas.

**Onde intervir:** LocalGame.tsx; arenaWorkspace.css; localWorkspace.css. Caminhos relativos a src/; confirmar seletor e versão na main.

**O que e como mudar:** Usar regras responsivas específicas para viewport estreita/baixa: cabeçalho definitivo compacto, resumo do turno, CTA principal e expansão sob demanda. Limitar painel à área real e permitir rolagem interna sem sobreposição da doca; reservar safe-area. Não reduzir fonte ou alvo abaixo de critérios de acessibilidade apenas para caber.

**O que preservar e critérios de aceitação:** Validar 320×640 e 390×844, texto ampliado, botões 44px, mapa acessível com painel recolhido, ações de todos os estados e orientação.

- [ ] Diagnóstico com captura original e medição da área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 82 — Arena 3D em paisagem

**Prioridade:** Alta.

**Observação:** Superfície verde sem arte completa da árvore; painel de movimentação aberto à direita e destinos abaixo. A captura isolada não prova causa.

**Onde intervir:** LocalGame.tsx; components/Arena.tsx; GuardianBoardTokens.tsx; arenaWorkspace.css. Caminhos relativos a src/; confirmar seletor e versão na main.

**O que e como mudar:** Diagnosticar prontidão da imagem, dimensões do contêiner, projeção, erros e primeiro quadro após alteração de layout; verificar se a arte foi deslocada/recortada pela câmera ou ainda não renderizada. Recalcular fit pela área esquerda real, descontando painel e doca. Manter áreas independentes e painel com scroll interno. Não substituir motor 3D nem arte sem diagnóstico.

**O que preservar e critérios de aceitação:** Testar 667×375 e 844×390, arte pronta, guardiões, alvos, troca de modo e painel aberto/fechado, pan/órbita/pinça. Capturar após renderização estabilizada e em aparelho real quando possível.

- [ ] Diagnóstico com captura original e medição da área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 83 — Mapa plano em paisagem

**Prioridade:** Alta.

**Observação:** Apenas faixa da arte aparece próxima ao painel direito; possível recorte ou enquadramento incorreto após alternância.

**Onde intervir:** LocalGame.tsx; BoardViewport.tsx; boardViewport.css; arenaWorkspace.css. Caminhos relativos a src/; confirmar seletor e versão na main.

**O que e como mudar:** Medir caixa do mapa após abrir painel, conferir scrollLeft/scrollTop, zoom e dimensões do SVG. Recalcular fit proporcional ao alternar 3D→plano; centrar mapa integral no estado padrão, sem sobreposição; preservar zoom manual quando fizer sentido. Usar duas colunas minmax(0,1fr) e largura do painel limitada à área útil.

**O que preservar e critérios de aceitação:** Testar ida/volta 2D/3D com ações abertas, mapa inteiro e destinos válidos, redimensionamento e recolher; não alterar posição do guardião ou turno.

- [ ] Diagnóstico com captura original e medição da área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 84 — Arena após rotação

**Prioridade:** Alta.

**Observação:** Arte aparece centralizada na projeção horizontal, mas parte vertical fica fora da região visível; a captura pode refletir zoom/câmera já manipulados no cenário.

**Onde intervir:** LocalGame.tsx; Arena.tsx; BoardViewport.tsx; arenaWorkspace.css. Caminhos relativos a src/; confirmar seletor e versão na main.

**O que e como mudar:** Conferir estado de câmera antes e depois de girar; recalcular limites de pan/zoom com nova viewport sem recriar motor ou descartar estado. Se o usuário estiver em zoom manual, manter foco e escala relativa quando viável; oferecer restauração do mapa inteiro pelo controle/gesto existente. Separar recorte intencional de defeito de fit; usar ResizeObserver ou mecanismo existente com atualização após layout estabilizar.

**O que preservar e critérios de aceitação:** Testar retrato→paisagem→retrato durante turno, com zoom e painéis abertos, posição e dados preservados, seleção de destinos e reset. Não alegar falha de câmera apenas pela captura.

- [ ] Diagnóstico com captura original e medição da área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.


## Dependências e ordem
1. Concluir cabeçalho global (#41) antes de medir dimensões finais; preservar Arena Mobile V2 homologada.
2. Priorizar 82–84 e 81/80: investigar carregamento/projeção e geometria em paisagem/retrato, separando câmera intencional de defeito de posicionamento.
3. Refinar painéis 74–80 em conjunto com itens 25–29 e 34–35 do Grupo 03. Não duplicar remodelações. Manter doca, exclusividade dos painéis e fechamento.
4. Considerar reaproveitamento visual na mesa online (Grupo 04), mantendo motor e permissões independentes.
5. Testes arena-mobile.spec, visual.spec, domain-atlas e regressões de gestos em Chromium/Firefox/WebKit; capturas no mesmo cenário e viewport, após estabilização da mídia. Conferir 320×640, 390×844, 667×375 e 844×390; foco, contraste, 44 px nos controles principais e nenhuma sobreposição impeditiva. Homologação real em aparelho separado da simulação.
6. Fluxo: branch temporária da main, PR, testes, inspeção visual, aprovação explícita, merge e registro seletivo. Não mesclar este ramo documental diretamente.
