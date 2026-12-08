# Inventário visual — Grupo 24 (registros 277–288)

Auditoria de referência: 07/12/2026. Variantes desktop da Arena/Atlas, Jogar em paisagem e História. Propostas para aprovação, sem alterações funcionais.

## Evidências e limites
- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42), [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491).
- R = artefato inventario-chromium-rotas-e-mesas (16107436147), prefixo visual-results/; S = inventario-chromium-estados-e-subtelas (16106216954), prefixo inventory-results/. 171 + 124 PNGs nos ZIPs. Caminhos e dimensões abaixo conferidos diretamente nos arquivos. Montagem 4×3 inspecionada, imagens integrais redimensionadas sem recorte.
- Viewports 1440×900 (277–281), 667×375 (282), 390×844 (283–285), 844×390 (286–288); dimensões da página inteira podem ser maiores.
- Cabeçalho anterior à #41. 278/279 são cenários visualmente equivalentes de suítes distintas; não contar como telas diferentes. Sobreposição em gaveta de consulta não comprova defeito. Status de mapas referem-se à revisão auditada. Rolagem natural de páginas de leitura não é defeito.
- A numeração cumulativa representa registros de inspeção. A cobertura de 295 arquivos originais ainda requer cruzamento exato dos caminhos dos grupos anteriores; não afirmar ausência de duplicidades. Retenção limitada dos artefatos.

## Referências e prioridades
| Nº | Interface | Prioridade | Artefato | Caminho PNG | Dimensões |
|---|---|---|---|---|---|
| 277 | Mapa integral desktop | Baixa | R | `visual-mesa-local-visual-·-desktop-1440-chromium/local-arvore-inteira.png` | 1440×900 |
| 278 | Atlas local desktop | Média | R | `visual-mesa-local-visual-·-desktop-1440-chromium/local-atlas.png` | 1440×900 |
| 279 | Atlas interativo desktop | Média | S | `domain-atlas-Atlas-interativo-·-1440x900-chromium/atlas-tabuleiro-1440x900.png` | 1440×900 |
| 280 | Progresso desktop | Média | S | `domain-atlas-Atlas-interativo-·-1440x900-chromium/tela6-progresso-1440x900.png` | 1440×900 |
| 281 | Histórico desktop | Baixa | S | `domain-atlas-Atlas-interativo-·-1440x900-chromium/tela6-historico-1440x900.png` | 1440×900 |
| 282 | Jogar em paisagem | Média | R | `visual-rota-Jogar-·-paisagem-667-chromium/rota-Jogar.png` | 667×566 |
| 283 | Raízes do Brasil — retrato | Expansão | S | `history.audit.ts-História-das-expedições-·-390x844-chromium/historia-brasil-390.png` | 390×844 |
| 284 | História da Samaúma | Expansão | S | `history.audit.ts-História-das-expedições-·-390x844-chromium/historia-regional-390.png` | 390×844 |
| 285 | História da Química | Expansão | S | `history.audit.ts-História-das-expedições-·-390x844-chromium/historia-quimica-390.png` | 390×844 |
| 286 | Coleções em paisagem | Preservar | S | `history.audit.ts-História-das-expedições-·-844x390-chromium/historia-colecoes-844.png` | 844×434 |
| 287 | Yggdrasil em paisagem | Preservar | S | `history.audit.ts-História-das-expedições-·-844x390-chromium/historia-yggdrasil-844.png` | 844×722 |
| 288 | Capítulo aberto em paisagem | Preservar | S | `history.audit.ts-História-das-expedições-·-844x390-chromium/historia-capitulo-aberto-844.png` | 844×877 |

## Especificações individuais
### 277 — Mapa integral desktop

**Prioridade:** Baixa.

**Observação:** Mapa vertical inteiro na área esquerda, baralhos em coluna e ações/guardiões à direita.

**Onde intervir:** LocalGame.tsx; components/PhysicalBoards.tsx; BoardViewport.tsx; estilos arenaWorkspace. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar regiões independentes e fit proporcional. Usar composição como referência para paisagem e online, sem aplicar escala fixa de desktop às outras viewports.

**O que preservar e critérios de aceitação:** Testar extremos da árvore, zoom, seleção de casas, cinco baralhos, abertura/recolhimento de painéis e alternância Atlas.

- [ ] Conferir revisão e diagnóstico.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementar isoladamente, se necessário.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 278 — Atlas local desktop

**Prioridade:** Média.

**Observação:** Tabela integral bem mais ampla que nas versões mobile, filtros superiores e painéis independentes.

**Onde intervir:** LocalGame.tsx; PhysicalBoards.tsx (PhysicalAtlas); BoardViewport.tsx. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar proporção e organização. Medir caixa útil e margens; ajustar somente se demonstrado ganho de área sem corte. Compartilhar fit responsivo com 273 e 197.

**O que preservar e critérios de aceitação:** Testar filtros, 118 elementos e 50 jogáveis, zoom/reset, marcas de guardiões e mudança de tabuleiro.

- [ ] Conferir revisão e diagnóstico.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementar isoladamente, se necessário.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 279 — Atlas interativo desktop

**Prioridade:** Média.

**Observação:** Estado visual equivalente a 278, capturado por suíte distinta.

**Onde intervir:** PhysicalBoards.tsx; BoardViewport.tsx; estilos do Atlas. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Tratar como evidência cruzada, não nova tela. Aplicar a mesma melhoria de fit e filtros somente uma vez. Manter arte e regras de domínio.

**O que preservar e critérios de aceitação:** Testar seleção, filtros, contagens, zoom, arte pronta e equivalência entre cenários.

- [ ] Conferir revisão e diagnóstico.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementar isoladamente, se necessário.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 280 — Progresso desktop

**Prioridade:** Média.

**Observação:** Gaveta à esquerda cobre parte do Atlas; duas colunas de grupos e seleção de jogador.

**Onde intervir:** Painel de progresso; estilos domainAtlas; LocalGame.tsx. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Avaliar protótipo de área independente com fit recalculado do Atlas, sem sacrificar tamanho mínimo legível dos símbolos ou ocultar ações. Preservar gaveta atual se alternativa não demonstrar ganho. Uma única implementação com grupos 17 e 21.

**O que preservar e critérios de aceitação:** Testar 2–4 jogadores, famílias e contagens reais, seleção, foco, fechamento, rolagem e comparação de área legível antes/depois.

- [ ] Conferir revisão e diagnóstico.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementar isoladamente, se necessário.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 281 — Histórico desktop

**Prioridade:** Baixa.

**Observação:** Histórico vazio e seleção de jogador visíveis; gaveta cobre parte da tabela.

**Onde intervir:** Painel de progresso/histórico; estilos domainAtlas. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar estado vazio e abas. Compartilhar decisão de geometria de 280. Exibir eventos reais em lista cronológica rolável quando houver; não inventar dados.

**O que preservar e critérios de aceitação:** Testar vazio, conquista/duelo, troca de jogador, foco, fechar e retorno ao Atlas.

- [ ] Conferir revisão e diagnóstico.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementar isoladamente, se necessário.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 282 — Jogar em paisagem

**Prioridade:** Média.

**Observação:** Três portais empilhados, página maior que viewport 667×375; não é falha por si só.

**Onde intervir:** App.tsx (Jogar); components/playModes.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Comparar com 114 em 844×390. Avaliar breakpoint por espaço disponível, cartões mais compactos ou grade horizontal se textos e alvos couberem. Preservar três modalidades e arte oficial; permitir rolagem natural se alternativa for menos legível.

**O que preservar e critérios de aceitação:** Testar todos destinos, voltar, 667/844, foco, texto ampliado e ausência de recorte.

- [ ] Conferir revisão e diagnóstico.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementar isoladamente, se necessário.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 283 — Raízes do Brasil — retrato

**Prioridade:** Expansão.

**Observação:** Cinco regiões em lista, status Em preparo.

**Onde intervir:** pages/History.tsx; pages/history.css; catálogo de expedições. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar ordem, lista e status. Integrar miniaturas e informações aprovadas a partir de catálogo compartilhado, distinguindo leitura de partida disponível.

**O que preservar e critérios de aceitação:** Testar cinco regiões, detalhes, arte carregada, status coerente e acesso por teclado.

- [ ] Conferir revisão e diagnóstico.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementar isoladamente, se necessário.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 284 — História da Samaúma

**Prioridade:** Expansão.

**Observação:** Placeholder Mapa em preparo, destinos e guardiões em desenvolvimento.

**Onde intervir:** pages/History.tsx; pages/history.css; catálogo. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Substituir placeholders por conteúdo aprovado; validar destinos e narrativa com mapa final, reutilizar capítulos e gravuras oficiais. Não habilitar jogo sem homologação de rotas/motor.

**O que preservar e critérios de aceitação:** Testar leitura, imagens, capítulos, guardiões, navegação e coerência com seleção de expedição.

- [ ] Conferir revisão e diagnóstico.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementar isoladamente, se necessário.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 285 — História da Química

**Prioridade:** Expansão.

**Observação:** Mensagem Novas crônicas em elaboração.

**Onde intervir:** pages/History.tsx; pages/history.css; catálogo. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar estado vazio até aprovação de conteúdo. Reutilizar estrutura de coleção e cartões, ordenando expedições por contexto histórico confirmado. Não inventar períodos nem liberar partidas antecipadamente.

**O que preservar e critérios de aceitação:** Testar vazio e catálogo preenchido, nomes longos, imagens, status e retorno.

- [ ] Conferir revisão e diagnóstico.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementar isoladamente, se necessário.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 286 — Coleções em paisagem

**Prioridade:** Preservar.

**Observação:** Três abas e cartão horizontal de Yggdrasil; página ligeiramente maior que viewport.

**Onde intervir:** pages/History.tsx; pages/history.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar Tela 10 homologada. Só adaptar grade para novas expedições aprovadas; rolagem natural e rótulos legíveis.

**O que preservar e critérios de aceitação:** Testar três coleções, navegação, último cartão, foco e regressões após cabeçalho.

- [ ] Conferir revisão e diagnóstico.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementar isoladamente, se necessário.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 287 — Yggdrasil em paisagem

**Prioridade:** Preservar.

**Observação:** Mapa e capítulos lado a lado, quatro guardiões e CTA inferior.

**Onde intervir:** pages/History.tsx; pages/history.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar composição de leitura, mapa proporcional, santuários, capítulos, guardiões e rolagem natural. Não remodelar Tela 10.

**O que preservar e critérios de aceitação:** Testar arte pronta, capítulos, quatro guardiões, CTA, foco e orientação.

- [ ] Conferir revisão e diagnóstico.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementar isoladamente, se necessário.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 288 — Capítulo aberto em paisagem

**Prioridade:** Preservar.

**Observação:** Capítulo A raiz aberto; página aumenta 155px em relação a 287.

**Onde intervir:** pages/History.tsx; pages/history.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar expansão exclusiva, texto integral e fluxo de leitura. Não limitar altura para encaixar tudo na viewport; manter foco e posição de leitura.

**O que preservar e critérios de aceitação:** Testar abrir/alternar/recolher, teclado, texto ampliado, rolagem e CTA.

- [ ] Conferir revisão e diagnóstico.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementar isoladamente, se necessário.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.


## Dependências e sequência
1. Preservar Arena desktop (277) e consolidar 278–279 com 94, 197 e 273. Fit proporcional compartilhado; não alterar grafo, arte ou motor.
2. Consolidar 280–281 com 199–204 e 245–246; não remodelar a gaveta sem comparação de legibilidade.
3. Consolidar 282 com 112–114; preservar três modalidades e ajustar breakpoint somente se necessário.
4. Consolidar 283–285 com grupos 06/13/20. Integrar catálogo e conteúdo aprovados, mantendo leitura independente de disponibilidade de jogo. Preservar 286–288 e Tela 10 homologada.
5. Conferir cabeçalho definitivo. Rodar auditorias visual, domain-atlas, play-modes e history, com Chromium/Firefox/WebKit, 320/390/667/844/1366/1440, foco, contraste, mídia pronta, alvos principais 44px, rolagem e estado preservado. Comparar mesmo cenário e viewport.
6. Branch temporária da main, PR, testes, inspeção e aprovação explícita antes de merge. Registro seletivo neste ramo documental; sem alteração funcional.
7. Antes de declarar inventário completo, reconciliar os 295 caminhos originais com os registros, identificar lacunas e duplicidades, revisar as prioridades e consolidar plano por tela, dependência e componente.
