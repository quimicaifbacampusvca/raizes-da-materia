# Inventário visual — Grupo 17 (interfaces 193–204)

Auditoria de referência: 07/12/2026. Variantes da Câmara de Revelação com vídeo, Atlas e painéis de progresso/histórico. Complementa os grupos 03, 07, 08, 14 e 15. São estados de inspeção, não novas rotas. Propostas sujeitas à aprovação, sem mudanças funcionais.

## Evidências e limites
- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42) · [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491).
- Artefatos inventario-chromium-estados-e-subtelas (16106216954), exceto 198, inventario-chromium-rotas-e-mesas (16107436147). Grade 4×3 montada diretamente dos 12 PNGs, redimensionados proporcionalmente e sem recortes.
- 193–194 em pastas encounter-chamber-Tela-4-c-*; 195–197/199–204 em domain-atlas-Atlas-interativo-·-{resolução}-chromium; 198 em visual-results/visual-mesa-local-visual-·-celular-320-chromium/local-atlas.png.
- Cabeçalho anterior à PR #41. A imagem 197 confirma visualmente escala reduzida no Atlas filtrado, mas causa precisa ser medida; não declarar falha de renderização sem diagnóstico. Estados de histórico vazio são esperados. Vídeo visível não significa sinal-termo homologado. Artefatos com retenção limitada.

## Prioridades e referências
| Nº | Interface | Prioridade | PNG | Dimensões |
|---|---|---|---|---|
| 193 | Câmara com vídeo — desktop | Baixa | `camara-compacta-1440x900.png` | 1440×900 |
| 194 | Câmara com vídeo — retrato | Baixa | `camara-compacta-390x844.png` | 390×844 |
| 195 | Atlas — desktop 1366 | Média | `atlas-tabuleiro-1366x768.png` | 1366×768 |
| 196 | Atlas filtrado — desktop 1366 | Média | `atlas-familia-1366x768.png` | 1366×768 |
| 197 | Atlas filtrado — paisagem | Alta | `atlas-familia-844x390.png` | 844×390 |
| 198 | Atlas local — 320 px | Baixa | `local-atlas.png` | 320×640 |
| 199 | Progresso — desktop 1366 | Média | `tela6-progresso-1366x768.png` | 1366×768 |
| 200 | Histórico — desktop 1366 | Baixa | `tela6-historico-1366x768.png` | 1366×768 |
| 201 | Progresso — retrato | Baixa | `tela6-progresso-390x844.png` | 390×844 |
| 202 | Histórico — retrato | Baixa | `tela6-historico-390x844.png` | 390×844 |
| 203 | Progresso — paisagem | Média | `tela6-progresso-844x390.png` | 844×390 |
| 204 | Histórico — paisagem | Baixa | `tela6-historico-844x390.png` | 844×390 |

## Especificações técnicas
### 193 — Câmara com vídeo — desktop

**Prioridade:** Baixa.

**Observação:** Carta B integral à esquerda, vídeo e controles à direita, Revelar abaixo. Composição equilibrada.

**Onde intervir:** components/EncounterChamber.tsx; LibrasVideo.tsx; MatchLayers.tsx. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar layout homologado, proporções e controles. Só ajustar altura útil após cabeçalho definitivo se houver regressão medida. Manter recurso de recolher vídeo, que devolve espaço à carta.

**O que preservar e critérios de aceitação:** Testar vídeo pronto, reprodução, repetir/velocidade, recolher/restaurar, ampliar e revelar; sigilo do elemento até a etapa correta.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 194 — Câmara com vídeo — retrato

**Prioridade:** Baixa.

**Observação:** Vídeo ocupa o painel central e carta não aparece enquanto mídia está aberta, coerente com modo compacto. Revelar visível.

**Onde intervir:** components/EncounterChamber.tsx; LibrasVideo.tsx; estilos associados. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar prioridade do vídeo e opção de recolher para restaurar a arte; manter aviso de revisão linguística e informações sob demanda. Usar fit proporcional e rolagem interna se conteúdo expandido exigir. Não cortar gestos nem inventar controles.

**O que preservar e critérios de aceitação:** Testar alternância carta/vídeo, estado do encontro preservado, foco, 320/390 e paisagem, erro/repetição de mídia e revelar.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 195 — Atlas — desktop 1366

**Prioridade:** Média.

**Observação:** Atlas integral abaixo dos filtros, com margem lateral e área de ações/baralhos à direita.

**Onde intervir:** components/PhysicalBoards.tsx; BoardViewport.tsx; boardViewport.css; LocalGame.tsx; arenaWorkspace.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Medir caixa útil, padding e escala, respeitar viewBox original 1888×1335 e menor razão largura/altura. Ajustar filtros e alinhamento se houver ganho real, sem aumentar à custa de recortar a tabela. Preservar ampliação e alternância com mapa.

**O que preservar e critérios de aceitação:** Testar 1366×768/1440×900, integralidade, zoom, extremos, símbolos, guardiões e mudança de painel; sem distorção.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 196 — Atlas filtrado — desktop 1366

**Prioridade:** Média.

**Observação:** Grupo 1 selecionado, demais elementos fortemente atenuados; arte integral.

**Onde intervir:** components/PhysicalBoards.tsx; domainAtlas.css; BoardViewport.tsx. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Manter arte e filtro de família, conferir contraste das células atenuadas e distinguir elegibilidade/seleção por contorno e rótulo, não só cor. Reusar correção de geometria de 195. Não alterar famílias, células ou regras.

**O que preservar e critérios de aceitação:** Testar filtros das oito famílias jogáveis e de domínios, limpar filtro, legibilidade, seleção e contagens coerentes.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 197 — Atlas filtrado — paisagem

**Prioridade:** Alta.

**Observação:** Tabela extremamente reduzida abaixo dos filtros; confirma observação visual do item 94 no estado filtrado.

**Onde intervir:** components/PhysicalBoards.tsx; BoardViewport.tsx; boardViewport.css; arenaWorkspace.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Unificar diagnóstico com 94: medir board-window, SVG, escala, padding, min-height e altura restante. Propor filtros em coluna lateral compacta ou painel recolhível, Atlas em área independente com fit proporcional e doca reservada. Preservar seleção e zoom ao alternar filtros. Não fixar escala arbitrária nem prometer largura total.

**O que preservar e critérios de aceitação:** Comparar área renderizada antes/depois em 844×390 e 667×375, filtros ativos/inativos, zoom e acesso a células; ausência de sobreposição e arte integral. Causa ainda não confirmada.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 198 — Atlas local — 320 px

**Prioridade:** Baixa.

**Observação:** Arte integral quase na largura disponível, filtros em duas colunas, doca abaixo. Proporção limita ganho de escala.

**Onde intervir:** LocalGame.tsx; components/PhysicalBoards.tsx; BoardViewport.tsx; arenaWorkspace.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar estrutura e opção Ampliar Atlas. Compactar apenas padding e rótulos redundantes se houver benefício medido; permitir pan/scroll dentro do visualizador e restaurar fit. Não aumentar além da largura no estado integral.

**O que preservar e critérios de aceitação:** Testar 320×640/568, acesso a filtros, zoom, extremos, alternância mapa/Atlas e turno preservado.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 199 — Progresso — desktop 1366

**Prioridade:** Média.

**Observação:** Gaveta à esquerda cobre parte do Atlas; duas colunas de famílias, jogador selecionado e zero domínios.

**Onde intervir:** components/FamilyProgress.tsx; MatchLayers.tsx; domainAtlas.css; LocalGame.tsx. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar seleção e grade. Medir se gaveta deve permanecer modal ou se área independente é mais adequada ao desktop; propor painel lateral redimensionando tabuleiro apenas após protótipo e sem prejudicar fit. Destacar famílias iniciadas somente quando existirem dados.

**O que preservar e critérios de aceitação:** Testar 2–4 jogadores, consulta independente da vez, domínio, abrir/fechar, acesso ao Atlas após fechar, foco e contagens.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 200 — Histórico — desktop 1366

**Prioridade:** Baixa.

**Observação:** Gaveta de histórico vazia, mensagem informa ausência de conquistas e duelos.

**Onde intervir:** components/FamilyProgress.tsx; MatchLayers.tsx; domainAtlas.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar estado vazio; não preencher espaço artificialmente. Aplicar decisão de geometria de 199 à mesma gaveta. Para histórico preenchido, lista cronológica rolável com dados reais, sem inventar eventos.

**O que preservar e critérios de aceitação:** Testar vazio/preenchido, troca de consulta, Famílias/Histórico, foco, rolagem até último evento e fechar.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 201 — Progresso — retrato

**Prioridade:** Baixa.

**Observação:** Gaveta quase integral com dois jogadores e oito famílias em duas colunas; estado inicial sem conquista.

**Onde intervir:** components/FamilyProgress.tsx; MatchLayers.tsx; domainAtlas.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar grade 2×4 quando legível, seleção clara e contagens reais. Ajustar scroll para nomes longos/quatro participantes e texto ampliado. Não adicionar pontos ou preencher área inferior sem conteúdo.

**O que preservar e critérios de aceitação:** Testar consulta de 2–4 jogadores, nomes longos, conquista, contagens e alternância de abas.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 202 — Histórico — retrato

**Prioridade:** Baixa.

**Observação:** Estado vazio com mensagem curta; seleção e abas visíveis.

**Onde intervir:** components/FamilyProgress.tsx; MatchLayers.tsx; domainAtlas.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar mensagem, cabeçalho e fechamento; lista rolável ao receber eventos. Manter foco na aba e posição adequada após troca de jogador, sem inventar histórico.

**O que preservar e critérios de aceitação:** Testar vazio, conquista/duelo, troca de jogador, scroll e retorno ao tabuleiro.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 203 — Progresso — paisagem

**Prioridade:** Média.

**Observação:** Gaveta larga com oito famílias em quatro colunas, cobrindo grande parte da área de jogo.

**Onde intervir:** components/FamilyProgress.tsx; MatchLayers.tsx; domainAtlas.css; arenaWorkspace.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar grade horizontal. Avaliar largura máxima e rolagem interna; permitir fechar/recolher prontamente. Se consulta simultânea for necessária, testar painel independente com área útil recalculada, sem transformar modal em alteração permanente de arena. Não comprimir rótulos ou alvos.

**O que preservar e critérios de aceitação:** Testar 667/844 paisagem, 2–4 jogadores, scroll, consulta e fechamento; avaliar mapa visível, contagens e foco.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 204 — Histórico — paisagem

**Prioridade:** Baixa.

**Observação:** Mesmo painel amplo do progresso, com histórico vazio e fechamento superior.

**Onde intervir:** components/FamilyProgress.tsx; MatchLayers.tsx; domainAtlas.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar estado vazio e estrutura comum de 203. Ao exibir eventos, usar corpo rolável com cabeçalho/abas acessíveis; não ampliar painel por falta de conteúdo.

**O que preservar e critérios de aceitação:** Testar histórico preenchido e vazio, rolagem, consulta, fechar, teclado e retorno à arena.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.


## Dependências e sequência
1. Preservar 193–194 e consolidar com 85–91 e 30–31; a Câmara homologada não requer nova remodelação. Revisão linguística de Libras é independente.
2. Priorizar 197 com item 94; unificar geometria 195–198 com itens 33, 92–94. Medir caixa útil antes/depois da integração do cabeçalho #41, preservar viewBox, filtros, zoom e regras.
3. Consolidar 199–204 com Tela 06 e itens 34–35, 78, 167–168 e 179–180. Preservar grades responsivas e estados vazios; avaliar sobreposição sem presumir defeito de gaveta modal. Não inventar pontuações, histórico ou domínio.
4. Rodar encounter-chamber, domain-atlas e auditoria visual em Chromium/Firefox/WebKit. Conferir 1366×768, 1440×900, 320×640, 390×844, 667×375 e 844×390, foco, contraste, texto ampliado, alvos principais 44px e acesso ao último controle. Testes reais de aparelho e mídia separados.
5. Branch temporária da main, PR, testes, inspeção, aprovação explícita e merge; registro seletivo neste arquivo. Não mesclar diretamente ramo documental.
