# Inventário visual — Grupo 15 (interfaces 169–180)

Auditoria de referência: 07/12/2026. Mesa local em paisagem (667×375). Comparação dos mesmos estados do Grupo 14 em outra resolução. São capturas de estados, não novas rotas. Propostas técnicas sujeitas à aprovação.

## Evidências e limites
- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42) · [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491) · artefato inventario-chromium-rotas-e-mesas (16107436147).
- 12 PNGs originais de 667×375, montados em grade 4×3 sem recorte. Pasta `visual-results/visual-mesa-local-visual-·-paisagem-667-chromium/`, exceto 173 em `visual-results/visual-dados-durante-lançamento-·-paisagem-667-chromium/`. Retenção limitada.
- Cabeçalho anterior à PR #41. Arte 3D carregada em 169; causa de mídia aparentemente ausente em outros estados ainda não confirmada. Recorte em 171 é esperado em zoom. Legendas e cartões parcialmente visíveis não provam inacessibilidade sem teste de rolagem.
- A proporção vertical da árvore e altura útil limitam ampliação integral em paisagem; não prometer preencher toda a largura sem recorte.

## Prioridades e referências
| Nº | Interface | Prioridade | PNG |
|---|---|---|---|
| 169 | Arena 3D | Média | `local-arena.png` |
| 170 | Mapa integral | Alta | `local-arvore-inteira.png` |
| 171 | Mapa ampliado | Média | `local-arvore-ampliada.png` |
| 172 | Painel recolhido | Alta | `local-arvore-painel-recolhido.png` |
| 173 | Lançamento dos dados | Média | `local-dados-animacao.png` |
| 174 | Resultado dos dados | Alta | `local-dados-resultado.png` |
| 175 | Movimentação | Alta | `local-movimentacao.png` |
| 176 | Seleção de destinos | Alta | `local-mobile-movimentacao-acoes.png` |
| 177 | Baralhos | Alta | `local-mobile-cartas.png` |
| 178 | Guardiões | Média | `local-mobile-jogadores.png` |
| 179 | Progresso por jogador | Baixa | `local-progresso-selecao.png` |
| 180 | Histórico | Baixa | `local-progresso-historico.png` |

## Especificações técnicas
### 169 — Arena 3D

**Prioridade:** Média.

**Observação:** Arte completa carregada, com margens amplas nas laterais e controles superiores em duas faixas.

**Onde intervir:** LocalGame.tsx; components/Arena.tsx; arenaWorkspace.css. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Medir altura útil e projeção da mesa; compactar informações repetidas após cabeçalho #41. Ajustar enquadramento proporcional pela caixa disponível, mantendo gestos, inclinação e zoom manual. Não preencher largura à custa de cortar a árvore.

**O que preservar e critérios de aceitação:** Testar 667×375/844×390, imagem pronta, mapa integral, pan/órbita, alvos e estado preservado.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 170 — Mapa integral

**Prioridade:** Alta.

**Observação:** Arte pequena e posicionada na metade inferior da janela, com bastante espaço acima e nas laterais.

**Onde intervir:** LocalGame.tsx; components/PhysicalBoards.tsx; BoardViewport.tsx; boardViewport.css. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Inspecionar bounding boxes da janela e do SVG, scroll, padding e escala. Recalcular fit proporcional e centralizar dentro da área útil, removendo margens redundantes se confirmadas. Preservar botão Ampliar árvore; largura livre não justifica distorcer arte vertical.

**O que preservar e critérios de aceitação:** Comparar dimensões antes/depois, quatro extremidades, casas e guardiões visíveis; sem recorte no estado integral.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 171 — Mapa ampliado

**Prioridade:** Média.

**Observação:** Detalhe do tronco e casas 61–64 em escala elevada; recorte é esperado no modo ampliado.

**Onde intervir:** components/BoardViewport.tsx; boardViewport.css; PhysicalBoards.tsx. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Avaliar nível inicial de zoom e ponto de foco em paisagem; manter pan nos dois eixos, limites adequados e ação Ver mapa inteiro. Se necessário, calibrar zoom inicial para preservar contexto das casas próximas. Não alterar coordenadas.

**O que preservar e critérios de aceitação:** Testar acesso aos extremos, zoom/restauração, toque, seleção de destinos e rotação.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 172 — Painel recolhido

**Prioridade:** Alta.

**Observação:** Mapa integral com escala e posição semelhantes a 170; margem superior livre.

**Onde intervir:** LocalGame.tsx; arenaWorkspace.css; components/BoardViewport.tsx. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Recalcular fit após fechar painel, usando dimensões reais e atualização após layout estabilizado. Se altura for limitante, aceitar escala máxima proporcional; manter foco/zoom manual quando possível e centralização.

**O que preservar e critérios de aceitação:** Medir caixa e imagem com painel aberto/fechado, testar alternância e estado da câmera sem reiniciar turno.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 173 — Lançamento dos dados

**Prioridade:** Média.

**Observação:** Modal com dado numérico e sentido obrigatório, cartões de legenda parcialmente abaixo do limite visível.

**Onde intervir:** components/DiceTray.tsx; MatchLayers.tsx; LocalGame.tsx. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Priorizar dado e resultado, usar layout horizontal com legenda compacta ou expansível; manter conteúdo rolável e fechamento acessível quando aplicável. Distinguir sentido obrigatório na raiz de dado efetivamente lançado. Não alterar sorteio.

**O que preservar e critérios de aceitação:** Testar acesso ao fim das legendas, lançamento inicial e posterior com dois dados, redução de movimento e bloqueio durante animação.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 174 — Resultado dos dados

**Prioridade:** Alta.

**Observação:** Painel à direita encobre a região central da mesa 3D; parte dos botões de destino aparece na área inferior.

**Onde intervir:** LocalGame.tsx (arena-action-zone); arenaWorkspace.css; components/Arena.tsx. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Propor grid com área de tabuleiro e painel independente, doca reservada. Mostrar distância restante e sentido no cabeçalho compacto do painel, com lista alternativa rolável e ação Selecionar no mapa. Recalcular projeção pela área esquerda real; verificar mídia antes de presumir falha.

**O que preservar e critérios de aceitação:** Testar resultado, todos caminhos, ações por etapa, mídia pronta, painel aberto/recolhido, movimento único e câmera.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 175 — Movimentação

**Prioridade:** Alta.

**Observação:** Mapa integral pequeno na área inferior; guardiões e destinos pouco legíveis nesta escala.

**Onde intervir:** LocalGame.tsx; PhysicalBoards.tsx; BoardViewport.tsx. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Aplicar correção geométrica de 170; destacar destinos válidos por contorno e texto acessível, manter zoom e lista alternativa. Se necessário focar região da casa atual sem perder opção de mapa inteiro. Não aumentar marcadores a ponto de esconder arte.

**O que preservar e critérios de aceitação:** Testar bifurcações, seleção por toque/teclado, caminhos válidos, avanço/retorno e chegada a santuário.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 176 — Seleção de destinos

**Prioridade:** Alta.

**Observação:** Painel direito sobrepõe quase toda a pequena arte central; resumo e botão de caminhos visíveis.

**Onde intervir:** LocalGame.tsx; arenaWorkspace.css; BoardViewport.tsx. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Propor duas colunas independentes quando painel ativo; painel compacto com distância/sentido, lista rolável e ação selecionar no mapa. Em largura insuficiente, permitir recolher imediatamente. Reservar doca fora das áreas e recalcular fit do mapa; preservar alvos 44px.

**O que preservar e critérios de aceitação:** Testar acesso às três opções, scroll, seleção no mapa/lista, fechamento, rotação e ausência de dupla ação.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 177 — Baralhos

**Prioridade:** Alta.

**Observação:** Cinco miniaturas e rótulos comprimidos no painel, parte da árvore encoberta.

**Onde intervir:** LocalGame.tsx; components/SharedDecks.tsx; arenaWorkspace.css. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Usar mesma estrutura independente de 176; trilho horizontal rolável com largura mínima das miniaturas, nomes oficiais e quantidades legíveis, indicação de continuação. Quando recolhido, devolver área útil ao mapa; não transformar baralho em inventário pessoal.

**O que preservar e critérios de aceitação:** Testar acesso aos cinco baralhos, contagens antes/depois de encontro, foco, rolagem e fechamento.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 178 — Guardiões

**Prioridade:** Média.

**Observação:** Título Guardiões duplicado; segundo cartão parcialmente visível abaixo do primeiro, painel cobre mapa.

**Onde intervir:** LocalGame.tsx (arena-player-zone); PhysicalBoards.tsx; arenaWorkspace.css. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Manter um título e cartões compactos com avatar oficial, nome, vez e contagens reais. Área própria em paisagem, rolagem interna e fechar acessível; preservar legibilidade para 2–4 jogadores.

**O que preservar e critérios de aceitação:** Testar rolar ao último guardião, nomes longos, vez ativa, reservas/domínios e alternar painéis.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 179 — Progresso por jogador

**Prioridade:** Baixa.

**Observação:** Gaveta apresenta dois jogadores, abas e oito famílias em quatro colunas, composição satisfatória.

**Onde intervir:** components/FamilyProgress.tsx; MatchLayers.tsx; domainAtlas.css. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Preservar grade horizontal quando largura comportar rótulos; adaptar para menos colunas em tela estreita ou texto ampliado. Distinguir jogador consultado da vez ativa, destacar progresso real e manter fechar acessível.

**O que preservar e critérios de aceitação:** Testar contagens com Atlas, troca de consulta, 2–4 jogadores, estados vazio/conquista e retorno.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 180 — Histórico

**Prioridade:** Baixa.

**Observação:** Estado vazio coerente, com mensagem de nenhuma conquista ou duelo registrado.

**Onde intervir:** components/FamilyProgress.tsx; MatchLayers.tsx; domainAtlas.css. Caminhos relativos a src/; conferir arquivos e seletores na main vigente.

**O que e como mudar:** Preservar composição, alternância de abas e estado vazio. Com eventos, usar lista cronológica rolável com tipo, símbolo e guardião quando dados existirem; não preencher espaço artificialmente.

**O que preservar e critérios de aceitação:** Testar histórico vazio e preenchido, conquista/duelo, troca de jogador, foco e fechamento.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.


## Dependências e ordem
1. Consolidar 169–172/175 com itens 157–160/163, 25–26 e 82–84. Priorizar enquadramento após cabeçalho e medição de área útil; preservar motor, arte e grafo.
2. Consolidar 173–178 com 161–166 e Grupo 07. Prioridade: painéis independentes em paisagem e acesso aos destinos, preservando ação principal e doca.
3. Preservar 179–180 e relacionar ao Grupo 03/Tela 06; estados vazios normais não exigem remodelação.
4. Rodar auditoria visual, arena-mobile, encounter-chamber e domain-atlas em Chromium/Firefox/WebKit; 667×375, 844×390 e retrato 320×640/390×844. Medir caixa do mapa, scroll de painéis, arte carregada, foco, contraste, alvos 44px, mudança de orientação e estado preservado. Homologar aparelho real separadamente.
5. Branch temporária da main, PR, testes, inspeção e aprovação explícita antes do merge. Registro seletivo no arquivo; não mesclar diretamente este ramo documental.
