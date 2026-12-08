# Inventário visual — Grupo 13 (interfaces 145–156)

Auditoria de referência: 07/12/2026. Variantes responsivas do Tutorial, seleção e História das expedições. Complementa Grupo 06 e itens 09, 10, 17 e 18. Numeração de inspeção, não novas rotas. Propostas sujeitas a aprovação.

## Evidências e limites

- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42), [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491), artefato inventario-chromium-estados-e-subtelas (16106216954).
- Grade 4×3 montada a partir de 12 PNGs originais, redimensionados proporcionalmente, sem recortes. Viewports 390×844 (145–148,154–155), 320×640 (149–150,153) e 844×390 (151–152,156). Alturas dos PNGs inteiros abaixo; rolagem de páginas de leitura não constitui por si só defeito.
- Cabeçalho anterior à #41; possível carregamento transitório de logo/avatar em 145, sem causa confirmada. Conteúdo regional depende de aprovação das artes e dados. Artefatos com retenção limitada.

## Prioridades e referências
| Nº | Interface | Prioridade | PNG | Dimensões originais |
|---|---|---|---|---|
| 145 | Tutorial — preparação | Alta | `tutorial-etapa-1-390.png` | 390×844 |
| 146 | Tutorial — dados | Alta | `tutorial-etapa-2-390.png` | 390×844 |
| 147 | Tutorial — encontros | Alta | `tutorial-etapa-3-390.png` | 390×844 |
| 148 | Tutorial — vitória | Alta | `tutorial-etapa-4-390.png` | 390×844 |
| 149 | Expedições — 320 px | Baixa | `expedicao-lista-320.png` | 320×672 |
| 150 | Yggdrasil — 320 px | Baixa | `expedicao-yggdrasil-320.png` | 320×640 |
| 151 | Expedições — paisagem | Média | `expedicao-lista-844.png` | 844×707 |
| 152 | Expedição regional — paisagem | Expansão | `expedicao-regional-844.png` | 844×390 |
| 153 | História — coleções 320 px | Concluída | `historia-colecoes-320.png` | 320×640 |
| 154 | História de Yggdrasil — retrato | Concluída | `historia-yggdrasil-390.png` | 390×1072 |
| 155 | História — capítulo aberto | Concluída | `historia-capitulo-aberto-390.png` | 390×1266 |
| 156 | História regional — paisagem | Expansão | `historia-regional-844.png` | 844×567 |

## Especificações técnicas
### 145 — Tutorial — preparação

**Prioridade:** Alta.

**Observação:** Texto curto no alto e área livre extensa; logo/avatar parecem ainda não carregados no primeiro quadro.

**Onde intervir:** App.tsx (Tutorial); components/PhysicalBoards.tsx; novo componente Tutorial proposto. Caminhos relativos a src/; confirmar arquivos/seletores na main.

**O que e como mudar:** Compartilhar proposta 61–64: indicador 1/4, quatro guardiões oficiais em grade 2×2, resumo da preparação local e online, navegação anterior/próxima. Em retrato empilhar painel visual e explicação; manter rolagem se necessário. Diagnosticar prontidão de mídia do cabeçalho antes de declarar falha.

**O que preservar e critérios de aceitação:** Testar quatro artes, 320/390, teclado, retorno e avanço. Demonstração não altera perfil, nem cria sala.

- [ ] Conferir captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 146 — Tutorial — dados

**Prioridade:** Alta.

**Observação:** Somente texto sobre distância e sentido.

**Onde intervir:** App.tsx; components/DiceTray.tsx; PhysicalBoards.tsx; motor vigente. Caminhos relativos a src/; confirmar arquivos/seletores na main.

**O que e como mudar:** Demonstrar dado numérico e dado de sentido quando aplicável, com trecho de mapa e destinos realçados; exemplo determinístico isolado. Utilizar arte oficial e instrução breve, sem duplicar título; manter ação Próximo acessível.

**O que preservar e critérios de aceitação:** Confrontar regras reais de avanço, retorno e livre escolha; não consumir turno nem RNG da partida; testar navegação e movimento reduzido.

- [ ] Conferir captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 147 — Tutorial — encontros

**Prioridade:** Alta.

**Observação:** Texto sobre resolver encontro e validação pelo mestre; sem exemplos.

**Onde intervir:** App.tsx; components/EncounterChamber.tsx; MediaCardArt.tsx; catálogo de cartas. Caminhos relativos a src/; confirmar arquivos/seletores na main.

**O que e como mudar:** Mostrar cinco baralhos com nomes e artes oficiais, detalhe curto sob demanda e exemplo de investigação B e conquista A. Explicar santuários com ícones oficiais e regras vigentes; não reproduzir gabarito de uma partida. Em mobile usar grade/linha rolável legível e corpo vertical.

**O que preservar e critérios de aceitação:** Testar exemplos coerentes com motor, foco, seleção e navegação; nenhum consumo de carta.

- [ ] Conferir captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 148 — Tutorial — vitória

**Prioridade:** Alta.

**Observação:** Texto de vitória por família e CTA Escolher partida.

**Onde intervir:** App.tsx; components/FamilyProgress.tsx; PhysicalBoards.tsx; motor vigente. Caminhos relativos a src/; confirmar arquivos/seletores na main.

**O que e como mudar:** Ilustrar família elegível completa com símbolos reais e guardião, progresso e explicação curta da condição de vitória. Preservar CTA Escolher partida para Jogar, retorno às etapas e indicador 4/4. Não inventar pontuação nem vitória por período.

**O que preservar e critérios de aceitação:** Testar contagem real da família demonstrada, conclusão/retorno, 320/390 e texto ampliado; nenhum domínio criado.

- [ ] Conferir captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 149 — Expedições — 320 px

**Prioridade:** Baixa.

**Observação:** Lista compacta de Yggdrasil e cinco regiões, página ligeiramente maior que viewport.

**Onde intervir:** components/ExpeditionPicker.tsx; expeditionPicker.css; game/expeditions.ts. Caminhos relativos a src/; confirmar arquivos/seletores na main.

**O que e como mudar:** Preservar composição e rolagem natural, nomes/status legíveis e indicação de disponibilidade. Quando catálogo crescer, avaliar seções expansíveis/filtros apenas se necessário. Não habilitar mapas em desenvolvimento.

**O que preservar e critérios de aceitação:** Testar seis expedições, nomes longos, último item, modal e retorno de foco; sem overflow horizontal.

- [ ] Conferir captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 150 — Yggdrasil — 320 px

**Prioridade:** Baixa.

**Observação:** Mapa integral e início da descrição; CTA fixo embaixo, restantes informações abaixo da área visível.

**Onde intervir:** components/ExpeditionPicker.tsx; expeditionPicker.css. Caminhos relativos a src/; confirmar arquivos/seletores na main.

**O que e como mudar:** Preservar modal com corpo rolável, mapa proporcional e rodapé reservado, sem cobrir texto. Verificar scroll até guardiões e santuários. Compactar padding apenas se necessário; manter fechar e CTA alcançáveis.

**O que preservar e critérios de aceitação:** Testar scroll até fim, continuar local/online, fechar, teclado e foco. Captura isolada não prova controles inacessíveis.

- [ ] Conferir captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 151 — Expedições — paisagem

**Prioridade:** Média.

**Observação:** Lista de largura ampla e 707px de altura em viewport 390px; conteúdo se estende abaixo da dobra.

**Onde intervir:** components/ExpeditionPicker.tsx; expeditionPicker.css. Caminhos relativos a src/; confirmar arquivos/seletores na main.

**O que e como mudar:** Avaliar composição de duas áreas em paisagem: coleção/seleção e lista/detalhe, mantendo agrupamento e navegação simples. Alternativamente reduzir altura redundante dos itens sem diminuir alvo de toque. Preservar lista atual se comparação não demonstrar benefício. Não criar uma segunda implementação.

**O que preservar e critérios de aceitação:** Comparar altura e acesso às seis expedições em 667×375/844×390; todos itens e status visíveis por scroll, foco e retorno.

- [ ] Conferir captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 152 — Expedição regional — paisagem

**Prioridade:** Expansão.

**Observação:** Modal de Samaúma dividido em placeholder de mapa e informações, CTA indisponível.

**Onde intervir:** components/ExpeditionPicker.tsx; expeditionPicker.css; game/expeditions.ts. Caminhos relativos a src/; confirmar arquivos/seletores na main.

**O que e como mudar:** Preservar divisão horizontal, rolagem interna das informações e rodapé. Substituir placeholder somente por arte aprovada; preencher destinos e guardiões do catálogo compartilhado. Manter bloqueio de partida até homologação do mapa e motor.

**O que preservar e critérios de aceitação:** Testar scroll de destinos, fechamento, status e CTA bloqueado; depois da integração, mídia pronta e navegação real.

- [ ] Conferir captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 153 — História — coleções 320 px

**Prioridade:** Concluída.

**Observação:** Três abas de coleção e card de Yggdrasil integral; composição homologada.

**Onde intervir:** pages/History.tsx; pages/history.css. Caminhos relativos a src/; confirmar arquivos/seletores na main.

**O que e como mudar:** Preservar, sem remodelação. Conferir quebra de rótulos e foco após cabeçalho definitivo; somente correções de regressão comprovada.

**O que preservar e critérios de aceitação:** Testar três coleções, leitor, retorno, contraste e 320px; manter homologação.

- [ ] Conferir captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 154 — História de Yggdrasil — retrato

**Prioridade:** Concluída.

**Observação:** Mapa, santuários, capítulos, quatro guardiões e CTA em fluxo vertical.

**Onde intervir:** pages/History.tsx; pages/history.css. Caminhos relativos a src/; confirmar arquivos/seletores na main.

**O que e como mudar:** Preservar ordem, arte original e capítulos recolhidos. A rolagem natural é adequada a uma página de leitura; não forçar conteúdo a caber na viewport.

**O que preservar e critérios de aceitação:** Testar acesso ao CTA, capítulos e guardiões, imagens prontas, rolagem e voltar.

- [ ] Conferir captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 155 — História — capítulo aberto

**Prioridade:** Concluída.

**Observação:** Capítulo expandido adiciona 194px à página em relação a 154; comportamento natural de leitura.

**Onde intervir:** pages/History.tsx; pages/history.css. Caminhos relativos a src/; confirmar arquivos/seletores na main.

**O que e como mudar:** Preservar expansão exclusiva, texto existente e ordem. Manter foco na seção acionada e permitir rolagem sem saltos inesperados; corrigir somente regressão comprovada.

**O que preservar e critérios de aceitação:** Testar abrir/alternar/recolher capítulos, leitura ampliada, teclado e continuidade para Jogar.

- [ ] Conferir captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 156 — História regional — paisagem

**Prioridade:** Expansão.

**Observação:** Samaúma com mapa em preparo, destinos identificados e narrativa/guardiões em desenvolvimento.

**Onde intervir:** pages/History.tsx; pages/history.css; game/expeditions.ts. Caminhos relativos a src/; confirmar arquivos/seletores na main.

**O que e como mudar:** Manter composição homologada. Integrar arte, narrativa, destinos e guardiões somente após aprovação; catálogo comum com seleção de expedições. Distinguir disponibilidade de consulta e de jogo, sem inventar conteúdo.

**O que preservar e critérios de aceitação:** Testar placeholder atual e catálogo integrado quando aprovado, proporção de arte, texto, navegação e consistência com modal regional.

- [ ] Conferir captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.


## Dependências e ordem
1. Unificar 145–148 com 61–64, uma única remodelação responsiva do Tutorial. Não duplicar lógica de partida. Validar conteúdo e exemplos com regras vigentes.
2. Preservar 149–150 e 152; avaliar layout em paisagem (151) junto dos itens 17–18. Não habilitar mapas sem motor homologado.
3. Preservar Tela 10 (153–155); expansão regional 156 depende de conteúdo aprovado. Agrupar com 68 e 71.
4. Conferir cabeçalho #41 antes de medidas finais. Rodar inventory.audit, play-modes.audit, history.audit e testes de navegação; verificar 320×640, 390×844, 667×375, 844×390 e desktop, contraste, foco, alvos principais de 44px, mídia carregada e acesso até fim de painéis.
5. Fluxo: branch temporária da main, PR, testes, inspeção, aprovação explícita e merge; registro seletivo no arquivo de interface. Não mesclar ramo documental diretamente.
