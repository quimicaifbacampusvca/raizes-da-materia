# Inventário visual — Grupo 20 (interfaces 229–240)

Auditoria de referência: 07/12/2026. Variantes da História e seleção de expedições; complementa grupos 06 e 13. São capturas/estados, não novas rotas. Preservar Tela 10 homologada; expansões e propostas sujeitas a aprovação.

## Evidências e limites
- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42) · [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491) · artefato inventario-chromium-estados-e-subtelas (16106216954).
- Grade 4×3 produzida e inspecionada com 12 PNGs originais, redimensionados sem recortes. Caminhos: inventory-results/history.audit.ts-História-das-expedições-·-{resolução}-chromium/ para 229–236; inventory-results/play-modes.audit.ts-Seleção-de-expedição-·-{resolução}-chromium/ para 237–240.
- Viewports 320×640, 390×844 e 844×390; dimensões de PNG completo abaixo. Cabeçalho anterior à #41. Status dos mapas descrevem a revisão auditada, não o estado atual de todas as artes produzidas. Rolagem de páginas de leitura e modais não constitui defeito por si só. Artefatos com retenção limitada.
- Captura 240 é estado rolado; a possibilidade de prévia fixa depende de medição e protótipo. Expansão de catálogos não implica habilitação de partidas.

## Referências e prioridades
| Nº | Interface | Prioridade | PNG | Dimensões |
|---|---|---|---|---|
| 229 | Raízes do Brasil — 320 | Expansão | `historia-brasil-320.png` | 320×643 |
| 230 | História da Samaúma — 320 | Expansão | `historia-regional-320.png` | 320×655 |
| 231 | História da Química — 320 | Expansão | `historia-quimica-320.png` | 320×640 |
| 232 | Yggdrasil — 320 | Preservar | `historia-yggdrasil-320.png` | 320×1022 |
| 233 | Capítulo aberto — 320 | Preservar | `historia-capitulo-aberto-320.png` | 320×1235 |
| 234 | Coleções mitológicas — 390 | Expansão | `historia-colecoes-390.png` | 390×844 |
| 235 | Raízes do Brasil — paisagem | Preservar | `historia-brasil-844.png` | 844×435 |
| 236 | História da Química — paisagem | Expansão | `historia-quimica-844.png` | 844×416 |
| 237 | Seleção da Samaúma — 320 | Expansão | `expedicao-regional-320.png` | 320×640 |
| 238 | Guardiões de Yggdrasil — 320 | Preservar | `expedicao-guardioes-320.png` | 320×640 |
| 239 | Yggdrasil — paisagem | Preservar | `expedicao-yggdrasil-844.png` | 844×390 |
| 240 | Guardiões — paisagem | Média | `expedicao-guardioes-844.png` | 844×390 |

## Especificações individuais
### 229 — Raízes do Brasil — 320

**Prioridade:** Expansão.

**Observação:** Cinco regiões em lista vertical, status Em preparo; nomes legíveis.

**Onde intervir:** pages/History.tsx e pages/history.css; catálogo compartilhado de expedições quando aplicável. Caminhos relativos a src/; confirmar na main antes de editar.

**O que e como mudar:** Preservar lista e ordem regional. Associar miniaturas das artes aprovadas e status de leitura/jogo provenientes de catálogo comum, sem aumentar altura desnecessariamente; não habilitar jogo por mera presença de arte.

**O que preservar e critérios de aceitação:** Testar cinco regiões, nomes longos, último item, status coerente e abertura de detalhes.

- [ ] Conferir captura e revisão vigente.
- [ ] Aprovar expansão/proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 230 — História da Samaúma — 320

**Prioridade:** Expansão.

**Observação:** Mapa em preparo, três destinos, narrativa e guardiões em desenvolvimento.

**Onde intervir:** pages/History.tsx e pages/history.css; catálogo compartilhado de expedições quando aplicável. Caminhos relativos a src/; confirmar na main antes de editar.

**O que e como mudar:** Substituir placeholders somente por mapa, narrativa e guardiões homologados. Preservar lista de destinos e validar nomes com catálogo final; inserir capítulos expansíveis seguindo Yggdrasil, sem texto fictício.

**O que preservar e critérios de aceitação:** Testar conteúdo aprovado, mídia pronta, capítulos, retorno e consistência com seleção regional.

- [ ] Conferir captura e revisão vigente.
- [ ] Aprovar expansão/proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 231 — História da Química — 320

**Prioridade:** Expansão.

**Observação:** Estado vazio com mensagem Novas crônicas em elaboração.

**Onde intervir:** pages/History.tsx e pages/history.css; catálogo compartilhado de expedições quando aplicável. Caminhos relativos a src/; confirmar na main antes de editar.

**O que e como mudar:** Preservar estado vazio enquanto não houver expedições aprovadas. Quando houver conteúdo, reutilizar cartões da coleção mitológica/regional, ordenados por contexto histórico validado. Não inventar períodos, guardiões ou datas.

**O que preservar e critérios de aceitação:** Testar estado vazio e catálogo futuro, nomes extensos, navegação e status de jogo independente da leitura.

- [ ] Conferir captura e revisão vigente.
- [ ] Aprovar expansão/proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 232 — Yggdrasil — 320

**Prioridade:** Preservar.

**Observação:** Mapa integral, três santuários, capítulos, guardiões 2×2 e CTA final.

**Onde intervir:** pages/History.tsx e pages/history.css; catálogo compartilhado de expedições quando aplicável. Caminhos relativos a src/; confirmar na main antes de editar.

**O que e como mudar:** Preservar Tela 10 homologada, ordem, arte e rolagem natural. Ajustar somente regressões comprovadas após cabeçalho definitivo.

**O que preservar e critérios de aceitação:** Testar leitura, acesso ao CTA, capítulos, imagens, nomes dos guardiões, foco e texto ampliado.

- [ ] Conferir captura e revisão vigente.
- [ ] Aprovar expansão/proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 233 — Capítulo aberto — 320

**Prioridade:** Preservar.

**Observação:** Capítulo A raiz expandido acrescenta 213px à página; fluxo natural de leitura.

**Onde intervir:** pages/History.tsx e pages/history.css; catálogo compartilhado de expedições quando aplicável. Caminhos relativos a src/; confirmar na main antes de editar.

**O que e como mudar:** Manter expansão exclusiva e retorno de foco, texto integral e ordem de capítulos. Não limitar altura artificialmente nem cortar texto para caber na viewport.

**O que preservar e critérios de aceitação:** Testar abrir/alternar/recolher, posição de leitura, teclado, texto ampliado e CTA.

- [ ] Conferir captura e revisão vigente.
- [ ] Aprovar expansão/proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 234 — Coleções mitológicas — 390

**Prioridade:** Expansão.

**Observação:** Três seletores de coleção e um cartão de Yggdrasil; região inferior livre.

**Onde intervir:** pages/History.tsx e pages/history.css; catálogo compartilhado de expedições quando aplicável. Caminhos relativos a src/; confirmar na main antes de editar.

**O que e como mudar:** Preservar identidade e cartão atual. À chegada de novas expedições aprovadas, usar grade/lista responsiva com miniatura proporcional, título, status e leitura; manter abas e acesso direto. Sem preencher espaço com mapas não homologados.

**O que preservar e critérios de aceitação:** Testar um e múltiplos cartões, rolagem, imagens, navegação e persistência de coleção conforme comportamento atual.

- [ ] Conferir captura e revisão vigente.
- [ ] Aprovar expansão/proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 235 — Raízes do Brasil — paisagem

**Prioridade:** Preservar.

**Observação:** Cinco regiões distribuídas em três cartões na primeira linha e dois na segunda.

**Onde intervir:** pages/History.tsx e pages/history.css; catálogo compartilhado de expedições quando aplicável. Caminhos relativos a src/; confirmar na main antes de editar.

**O que e como mudar:** Preservar grid responsivo, permitir quebra de nomes e altura natural. Integrar miniaturas somente quando disponíveis e sem reduzir legibilidade; reutilizar catálogo de 229.

**O que preservar e critérios de aceitação:** Testar 667×375/844×390, cinco itens, foco, acesso ao último, status e retorno.

- [ ] Conferir captura e revisão vigente.
- [ ] Aprovar expansão/proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 236 — História da Química — paisagem

**Prioridade:** Expansão.

**Observação:** Estado vazio horizontal com abas legíveis.

**Onde intervir:** pages/History.tsx e pages/history.css; catálogo compartilhado de expedições quando aplicável. Caminhos relativos a src/; confirmar na main antes de editar.

**O que e como mudar:** Reusar proposta 231; grade adaptável em paisagem quando houver mapas aprovados, mantendo mensagem honesta quando vazia. Ordenar por períodos realmente definidos no catálogo.

**O que preservar e critérios de aceitação:** Testar estado vazio, múltiplos cartões, mudança de orientação, navegação e leitura.

- [ ] Conferir captura e revisão vigente.
- [ ] Aprovar expansão/proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 237 — Seleção da Samaúma — 320

**Prioridade:** Expansão.

**Observação:** Modal com indicação de arte no acervo, tabuleiro não integrado, descrição e guardiões pendentes; CTA desabilitado.

**Onde intervir:** componente de seleção de expedição e seus estilos; catálogo compartilhado de expedições quando aplicável. Caminhos relativos a src/; confirmar na main antes de editar.

**O que e como mudar:** Preservar status e bloqueio da partida. Exibir arte aprovada quando integrada, dados reais de destinos e guardiões e corpo rolável. Diferenciar consulta disponível de jogo habilitado; jogo só após grafo, casas, santuários e motor homologados.

**O que preservar e critérios de aceitação:** Testar corpo até fim, fechamento, CTA bloqueado e, após aprovação, entrada local/online com mapa correto.

- [ ] Conferir captura e revisão vigente.
- [ ] Aprovar expansão/proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 238 — Guardiões de Yggdrasil — 320

**Prioridade:** Preservar.

**Observação:** Estado rolado mostra quatro guardiões em 2×2, santuários e CTA fixo.

**Onde intervir:** componente de seleção de expedição e seus estilos; catálogo compartilhado de expedições quando aplicável. Caminhos relativos a src/; confirmar na main antes de editar.

**O que e como mudar:** Preservar grade, nomes, gravuras e rodapé reservado; não exigir mapa visível simultaneamente em retrato. Garantir rolagem de volta ao mapa e descrição.

**O que preservar e critérios de aceitação:** Testar scroll nos dois sentidos, quatro guardiões, três santuários, CTA continuar e fechar/foco.

- [ ] Conferir captura e revisão vigente.
- [ ] Aprovar expansão/proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 239 — Yggdrasil — paisagem

**Prioridade:** Preservar.

**Observação:** Modal em duas colunas com mapa à esquerda e descrição/guardiões à direita; CTA inferior.

**Onde intervir:** componente de seleção de expedição e seus estilos; catálogo compartilhado de expedições quando aplicável. Caminhos relativos a src/; confirmar na main antes de editar.

**O que e como mudar:** Preservar divisão e fit da arte. Medir altura útil do corpo, reservar cabeçalho e CTA, verificar rolagem até santuários. Compartilhar com 240.

**O que preservar e critérios de aceitação:** Testar 667/844, arte integral quando no topo, scroll, continuar local/online, fechar e foco.

- [ ] Conferir captura e revisão vigente.
- [ ] Aprovar expansão/proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.

### 240 — Guardiões — paisagem

**Prioridade:** Média.

**Observação:** Estado rolado mostra dois guardiões inferiores e santuários; coluna esquerda fica vazia, CTA permanece.

**Onde intervir:** componente de seleção de expedição e seus estilos; catálogo compartilhado de expedições quando aplicável. Caminhos relativos a src/; confirmar na main antes de editar.

**O que e como mudar:** Investigar estrutura de scroll e caixas; propor prévia fixa/sticky dentro da coluna esquerda e rolagem independente da coluna direita quando altura comportar arte inteira. Manter fallback de scroll único se impedir acesso/legibilidade. Não mudar composição homologada sem comparação.

**O que preservar e critérios de aceitação:** Comparar topo/fim, imagem proporcional, quatro guardiões, três santuários, rolagem, teclado, fechar e continuar. Não tratar rolagem intencional como falha.

- [ ] Conferir captura e revisão vigente.
- [ ] Aprovar expansão/proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e comparação visual.
- [ ] Inspeção e homologação.


## Dependências e ordem
1. Preservar 232–233, 235, 238–239 e Tela 10 homologada; corrigir somente regressões demonstradas.
2. Consolidar expansões 229–231, 234, 236–237 com grupos 06 e 13. Catálogo comum entre História e seleção: identificador estável, coleção, nome, arte aprovada, destinos, guardiões, narrativa e disponibilidade de leitura/jogo. Não duplicar dados nem inventar conteúdo.
3. Integrar novos mapas somente após aprovação individual de arte e rotas; validar grafo, casas e regras de santuário antes de habilitar partida. Manter status atual enquanto integração não concluída.
4. Avaliar 240 junto de 150/152: medir caixas, scroll e altura útil em 667×375/844×390; comparar solução de prévia fixa com scroll atual, preservar foco e rodapé. Não refazer modal se não houver ganho.
5. Rodar history.audit.ts e play-modes.audit.ts, regressões de navegação e acessibilidade em Chromium/Firefox/WebKit, 320×640, 390×844, 667×375, 844×390 e desktop; mídia pronta, contraste, alvos principais de 44px, foco e acesso até fim de conteúdo.
6. Branch temporária da main, PR, testes, inspeção e aprovação explícita antes de merge; registro seletivo neste ramo documental. Sem alteração funcional neste grupo.
