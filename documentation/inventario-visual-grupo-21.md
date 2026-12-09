# Inventário visual — Grupo 21 (interfaces 241–252)

Auditoria de referência: 07/12/2026. Variantes desktop e mobile da Arena, preparação, Atlas de consulta, Biblioteca, seleção regional e Manuário. Complementa os grupos 01–03, 05, 08, 10, 12, 17, 18 e 20. São registros de inspeção de capturas/estados, não rotas novas. Propostas sujeitas a aprovação.

## Evidências e limites
- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42) · [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491).
- R = inventario-chromium-rotas-e-mesas (16107436147), prefixo visual-results/; S = inventario-chromium-estados-e-subtelas (16106216954), prefixo inventory-results/. Caminhos exatos conferidos nos ZIPs.
- Grade 4×3 de PNGs originais inspecionada. 242, 247 e 248 recortados na primeira viewport para visualização; demais integrais. Originais inalterados. Viewports 1440×900 e 390×844.
- Cabeçalho anterior à PR #41. A captura 250 demonstra arte incompleta, não prova erro do motor ou de textura; 241 demonstra carregamento em outro cenário. Medir prontidão e geometria antes de concluir. Páginas de consulta podem ter rolagem natural. Artefatos com retenção limitada.
- Numeração cumulativa de registros de inspeção; conferir cobertura por caminho exato ao encerrar inventário, pois estados visualmente similares aparecem em suítes distintas.

## Referências e prioridades
| Nº | Interface | Prioridade | Artefato | Caminho PNG | Dimensões |
|---|---|---|---|---|---|
| 241 | Arena 3D desktop | Baixa | R | `visual-mesa-local-visual-·-desktop-1440-chromium/local-arena.png` | 1440×900 |
| 242 | Preparação local mobile | Alta | R | `visual-mesa-local-visual-·-celular-390-chromium/local-preparacao.png` | 390×2066 |
| 243 | Mapa integral mobile | Baixa | R | `visual-mesa-local-visual-·-celular-390-chromium/local-arvore-inteira.png` | 390×844 |
| 244 | Atlas durante a partida mobile | Média | R | `visual-mesa-local-visual-·-celular-390-chromium/local-atlas.png` | 390×844 |
| 245 | Progresso desktop | Média | R | `visual-mesa-local-visual-·-desktop-1440-chromium/local-progresso-selecao.png` | 1440×900 |
| 246 | Histórico desktop | Baixa | R | `visual-mesa-local-visual-·-desktop-1440-chromium/local-progresso-historico.png` | 1440×900 |
| 247 | Atlas de consulta desktop | Média | R | `visual-rota-Atlas-·-desktop-1440-chromium/rota-Atlas.png` | 1440×1454 |
| 248 | Catálogo Cartas desktop | Baixa | R | `visual-rota-Cartas-·-desktop-1440-chromium/rota-Cartas.png` | 1440×17048 |
| 249 | Carta aberta desktop | Baixa | R | `visual-menu-e-carta-aberta-·-desktop-1440-chromium/carta-aberta.png` | 1440×900 |
| 250 | Painel e ícones da Arena | Alta | S | `play-modes.audit.ts-Ícones-1c0aa-nu-acessibilidade-e-painéis-chromium/icones-painel-desktop.png` | 1440×900 |
| 251 | Seleção regional desktop | Expansão | S | `play-modes.audit.ts-Seleção-de-expedição-·-1440x900-chromium/expedicao-regional-1440.png` | 1440×900 |
| 252 | Consulta de Libras desktop | Baixa | S | `manual-layout.audit.ts-Tel-b685d-nsulta-e-prática-·-1440x900-chromium/tela8-consultar-1440.png` | 1440×900 |

## Especificações individuais
### 241 — Arena 3D desktop

**Prioridade:** Baixa.

**Observação:** Arte completa, baralhos verticais e ações à direita, regiões distintas.

**Onde intervir:** LocalGame.tsx; componente de renderização da mesa; estilos arenaWorkspace. Caminhos relativos a src/ quando informados; confirmar componentes/seletores e revisão vigente antes de editar.

**O que e como mudar:** Preservar composição desktop e proporção da arte. Medir caixa e projeção antes de refinar escala; não aplicar solução mobile indiscriminadamente. Comparar com 250, registrando prontidão de mídia.

**O que preservar e critérios de aceitação:** Testar 1366/1440, mapa/3D/Atlas, dados, seleção, câmera, painel e mídia carregada.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção e homologação.

### 242 — Preparação local mobile

**Prioridade:** Alta.

**Observação:** Primeira viewport dominada pela introdução e prévia do mapa, formulário de participantes abaixo; PNG tem 2,45 vezes a altura da viewport.

**Onde intervir:** LocalGame.tsx; preparation.css; PhysicalBoards.tsx (GuardianPicker). Caminhos relativos a src/ quando informados; confirmar componentes/seletores e revisão vigente antes de editar.

**O que e como mudar:** Reusar proposta 115–116: resumo de expedição, prévia recolhível e cartões compactos por participante, guardião sob demanda. Preservar 2–4 jogadores, opções existentes e CTA de início; rolagem acessível, sem esconder dados.

**O que preservar e critérios de aceitação:** Testar nomes, quatro guardiões, 2–4 jogadores, prévia, teclado, início, rotação e redução mensurável da extensão.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção e homologação.

### 243 — Mapa integral mobile

**Prioridade:** Baixa.

**Observação:** Mapa plano integral, quase toda largura útil, doca inferior em duas linhas.

**Onde intervir:** LocalGame.tsx; components/PhysicalBoards.tsx; BoardViewport.tsx. Caminhos relativos a src/ quando informados; confirmar componentes/seletores e revisão vigente antes de editar.

**O que e como mudar:** Preservar fit proporcional, centralizar pela área útil e recalcular quando painel abrir/recolher conforme grupos 07 e 18. Não aumentar além da largura disponível; manter ampliar/reset.

**O que preservar e critérios de aceitação:** Testar extremos e raiz, alvos, guardiões, pan/zoom, alternância 3D/Atlas e foco.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção e homologação.

### 244 — Atlas durante a partida mobile

**Prioridade:** Média.

**Observação:** Tabela integral abaixo de filtros, com espaço vertical livre entre filtros e arte e doca inferior.

**Onde intervir:** LocalGame.tsx; PhysicalBoards.tsx; BoardViewport.tsx; estilos arenaWorkspace. Caminhos relativos a src/ quando informados; confirmar componentes/seletores e revisão vigente antes de editar.

**O que e como mudar:** Consolidar 92–94/197: medir área útil e centralização, aproximar filtros se houver margens redundantes, manter fit pela largura, zoom e doca reservada. Preservar marcas de domínio e estado de filtros.

**O que preservar e critérios de aceitação:** Testar 118 células/50 jogáveis, filtros, zoom, extremos, guardiões, troca de tabuleiro e turno.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção e homologação.

### 245 — Progresso desktop

**Prioridade:** Média.

**Observação:** Gaveta esquerda, jogador 2 selecionado, oito famílias em duas colunas; cobre parte da tabela.

**Onde intervir:** LocalGame.tsx; painel de progresso; estilos domainAtlas. Caminhos relativos a src/ quando informados; confirmar componentes/seletores e revisão vigente antes de editar.

**O que e como mudar:** Preservar consulta independente do turno, grade e contagens reais. Avaliar alternativa de região independente em desktop somente se comparação mostrar benefício; manter modalidade atual se consulta temporária for adequada.

**O que preservar e critérios de aceitação:** Testar 2–4 jogadores, seleção, progresso, abrir/fechar, Atlas acessível após fechar, foco e contagens.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção e homologação.

### 246 — Histórico desktop

**Prioridade:** Baixa.

**Observação:** Gaveta com Histórico selecionado e mensagem de ausência de conquistas/duelos.

**Onde intervir:** Painel de progresso/histórico; estilos domainAtlas. Caminhos relativos a src/ quando informados; confirmar componentes/seletores e revisão vigente antes de editar.

**O que e como mudar:** Preservar estado vazio e estrutura comum de 245. Quando houver eventos, lista cronológica rolável com dados reais; não criar pontuação nem registros fictícios.

**O que preservar e critérios de aceitação:** Testar vazio/preenchido, conquista, duelo, consulta, rolagem e retorno de foco.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção e homologação.

### 247 — Atlas de consulta desktop

**Prioridade:** Média.

**Observação:** Página independente da partida: introdução, aviso de 118 elementos/50 destacados, botão ampliar e tabela. Primeira viewport não contém toda a tabela.

**Onde intervir:** App.tsx (rota Atlas); components/PhysicalBoards.tsx (PhysicalAtlas); estilos de visualização. Caminhos relativos a src/ quando informados; confirmar componentes/seletores e revisão vigente antes de editar.

**O que e como mudar:** Preservar Atlas como consulta sem estado de domínio da partida. Medir dimensão da arte; oferecer fit integral inicial ou visualizador ampliável conforme espaço, mantendo leitura natural e zoom. Reusar arte e infraestrutura de pan/zoom sem misturar estado local/online.

**O que preservar e critérios de aceitação:** Testar acesso pelo menu/hash, 118/50, arte integral via fit ou scroll, zoom/reset, foco, retorno e resolução desktop/mobile.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção e homologação.

### 248 — Catálogo Cartas desktop

**Prioridade:** Baixa.

**Observação:** Grade de quatro cartas, filtros laterais, busca e seletor de visualização; recorte inicial de catálogo extenso.

**Onde intervir:** App.tsx (Cartas/Baralhos); components/cardLibrary.css. Caminhos relativos a src/ quando informados; confirmar componentes/seletores e revisão vigente antes de editar.

**O que e como mudar:** Preservar grade desktop e filtros; compartilhar implementação das duas rotas após verificar código. Não criar acervo paralelo. Avaliar desempenho e carregamento progressivo de imagens sem alterar contagem, busca ou navegação.

**O que preservar e critérios de aceitação:** Testar 136 cartas na referência, cinco baralhos, busca, último item, detalhe, teclado, imagem pronta e retorno.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção e homologação.

### 249 — Carta aberta desktop

**Prioridade:** Baixa.

**Observação:** Carta A integral no diálogo com controles de ampliar, Libras, informações e navegação lateral.

**Onde intervir:** App.tsx; visualizador de cartas; components/cardLibrary.css. Caminhos relativos a src/ quando informados; confirmar componentes/seletores e revisão vigente antes de editar.

**O que e como mudar:** Preservar proporção, apresentação e fechamento. Integrar zoom progressivo sob demanda conforme 139 se aprovado, sem degradar estado integral. Manter rótulos acessíveis, foco e ações existentes.

**O que preservar e critérios de aceitação:** Testar anterior/próxima, zoom/reset, informações, Libras, Esc, arte carregada e foco restaurado.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção e homologação.

### 250 — Painel e ícones da Arena

**Prioridade:** Alta.

**Observação:** Fundo verde com casas e apenas faixa superior da arte de Yggdrasil; miniaturas de baralho também parecem incompletas. A captura não identifica causa nem confirma falha exclusiva da mesa 3D.

**Onde intervir:** LocalGame.tsx; components/PhysicalBoards.tsx; BoardViewport.tsx; componentes de baralhos e renderização. Caminhos relativos a src/ quando informados; confirmar componentes/seletores e revisão vigente antes de editar.

**O que e como mudar:** Reproduzir o cenário e registrar URLs, status HTTP, naturalWidth/naturalHeight, decode, readyState quando aplicável, caixas SVG/imagens, clipping/overflow, momento do screenshot e console. Comparar primeiro quadro e estado estabilizado com 241 e capturas planas. Se canvas 3D estiver ativo, medir drawing buffer, textura e projeção. Corrigir causa mínima e adicionar assert de prontidão das artes antes de captura, com timeout e erro explícito; não mascarar defeito nem substituir motor sem diagnóstico.

**O que preservar e critérios de aceitação:** Testar mídia de mapa e cinco baralhos, 2D/3D, desktop/mobile, abertura de painel, rotação, renderização estabilizada, coordenadas e seleção. Registrar evidência antes/depois.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção e homologação.

### 251 — Seleção regional desktop

**Prioridade:** Expansão.

**Observação:** Samaúma com placeholder, dados de destinos e guardiões em desenvolvimento, ação de jogo bloqueada.

**Onde intervir:** Componente de seleção de expedições e catálogo compartilhado; expedition.css. Caminhos relativos a src/ quando informados; confirmar componentes/seletores e revisão vigente antes de editar.

**O que e como mudar:** Preservar duas áreas, lista de expedições e status. Integrar arte, guardiões, destinos e narrativa aprovados a partir de catálogo comum. Distinguir consulta disponível de partida habilitada; validar grafo e santuários antes de desbloquear.

**O que preservar e critérios de aceitação:** Testar placeholder e arte integrada, proporção, status, navegação e entrada local/online somente após homologação.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção e homologação.

### 252 — Consulta de Libras desktop

**Prioridade:** Baixa.

**Observação:** Lista lateral, Hidrogênio selecionado e vídeo integral em destaque, controles inferiores.

**Onde intervir:** Componente do Manuário de Libras e estilos associados. Caminhos relativos a src/ quando informados; confirmar componentes/seletores e revisão vigente antes de editar.

**O que e como mudar:** Preservar composição homologada; manter lista rolável e busca/filtros, vídeo em contain, controles de repetição/velocidade e indicação de fonte/revisão. Ajustar somente regressões verificadas; não tratar reprodução como homologação linguística.

**O que preservar e critérios de aceitação:** Testar 50 elementos, troca, vídeo pronto, currentTime, repetir, velocidade, pista, erro de mídia, foco e contraste.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção e homologação.


## Dependências e sequência
1. Priorizar diagnóstico de mídia (250) em conjunto com grupos 07, 11, 16 e 18. Não atribuir causa ao motor 3D com base no screenshot.
2. Consolidar 242 com 115–116; 243–244 com 92–94 e Arena Mobile V2; 245–246 com Tela 06 e grupos 03/17.
3. Distinguir Atlas de consulta (247) do Atlas durante a partida, compartilhando arte/zoom sem compartilhar estado indevidamente.
4. Preservar 248–249/252 e agrupar refinamentos com grupos 05/12. Expansão 251 depende de catálogo e homologação dos mapas conforme grupos 13/20.
5. Conferir cabeçalho definitivo, rodar auditorias visual, domain-atlas, inventory, play-modes, manual-layout, arena-mobile e acessibilidade em Chromium/Firefox/WebKit. Comparar mesmo cenário e viewport, 1366/1440 e 320/390/667/844, imagens prontas, foco, contraste, alvos de 44 px, rolagem e ausência de sobreposição impeditiva.
6. Branch temporária da main, PR, testes, inspeção, aprovação explícita e merge; registro seletivo no arquivo. Não mesclar ramo documental diretamente.
