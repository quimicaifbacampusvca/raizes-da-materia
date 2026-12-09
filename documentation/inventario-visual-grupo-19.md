# Inventário visual — Grupo 19 (interfaces 217–228)

Auditoria de referência: 07/12/2026. Variantes das áreas auxiliares e Tutorial. Complementa grupos 01, 02, 09, 10 e 13. Capturas/estados, não novas rotas. Propostas técnicas sujeitas à aprovação.

## Evidências e limites
- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42), [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491), artefato inventario-chromium-rotas-e-mesas (16107436147).
- Grade 4×3 produzida a partir dos 12 PNGs reais. Imagens 218, 220–223, 226 e 228 recortadas na primeira viewport para legibilidade; originais inalterados. Demais imagens integrais. Viewports 320×640, 390×844 e 667×375; dimensões de PNG completo abaixo. Todos caminhos sob visual-results/ no ZIP.
- Código de App.tsx conferido na revisão de referência: Casual é página intermediária com botão, não redirecionamento automático; pages/legacy, navegação, Perfil, Configurações, Materiais, Regras e Tutorial são ramos existentes. Classes .exp-materials, .exp-family-grid e .exp-rule-grid confirmadas. Redirecionamento automático, componente Tutorial e reorganização são propostas.
- Cabeçalho anterior à PR #41. Menu parcialmente visível não prova ausência de rolagem. Artes de Materiais carregadas nos dois cenários, sem garantia de ausência de falhas em outros. Páginas de leitura podem ter rolagem natural. Artefatos com retenção limitada.

## Prioridades e referências
| Nº | Interface | Prioridade | Caminho original | PNG completo |
|---|---|---|---|---|
| 217 | Menu compacto | Alta | `visual-menu-e-carta-aberta-·-celular-320-chromium/menu-aberto.png` | 320×640 |
| 218 | Perfil compacto | Alta | `visual-rota-Perfil-·-celular-320-chromium/rota-Perfil.png` | 320×752 |
| 219 | Configurações compactas | Média | `visual-rota-Configurações-·-celular-320-chromium/rota-Configurações.png` | 320×640 |
| 220 | Materiais compacto | Média | `visual-rota-Materiais-·-celular-320-chromium/rota-Materiais.png` | 320×1347 |
| 221 | Materiais paisagem | Média | `visual-rota-Materiais-·-paisagem-667-chromium/rota-Materiais.png` | 667×859 |
| 222 | Regras compacto | Alta | `visual-rota-Regras-·-celular-320-chromium/rota-Regras.png` | 320×1866 |
| 223 | Regras paisagem | Alta | `visual-rota-Regras-·-paisagem-667-chromium/rota-Regras.png` | 667×1325 |
| 224 | Casual compacto | Média | `visual-rota-Casual-·-celular-320-chromium/rota-Casual.png` | 320×640 |
| 225 | Casual retrato | Média | `visual-rota-Casual-·-celular-390-chromium/rota-Casual.png` | 390×844 |
| 226 | Casual paisagem | Média | `visual-rota-Casual-·-paisagem-667-chromium/rota-Casual.png` | 667×474 |
| 227 | Tutorial compacto | Alta | `visual-rota-Tutorial-·-celular-320-chromium/rota-Tutorial.png` | 320×640 |
| 228 | Tutorial paisagem | Alta | `visual-rota-Tutorial-·-paisagem-667-chromium/rota-Tutorial.png` | 667×397 |

## Especificações técnicas
### 217 — Menu compacto

**Prioridade:** Alta.

**Observação:** Gaveta mostra Partidas, Exploração e aprendizagem e início de Recursos e preferências; Amigos, Perfil e Configurações não aparecem no quadro.

**Onde intervir:** App.tsx; components/navigationDrawer.css. Caminhos relativos a src/; conferir mudanças na main vigente antes de editar.

**O que e como mudar:** Medir scrollHeight/clientHeight e acesso por Tab/toque antes de declarar defeito. Usar corpo de navegação flex:1, min-height:0 e overflow-y:auto, cabeçalho/rodapé reservados, altura 100dvh e safe-area. Preservar itens e agrupamentos.

**O que preservar e critérios de aceitação:** Testar rolagem até Configurações, todos destinos, 320×640/568, foco, Esc e fechar; nenhum item inacessível.

- [ ] Diagnóstico e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 218 — Perfil compacto

**Prioridade:** Alta.

**Observação:** Quatro opções empilhadas e nome de exibição no topo; texto sobre persistência local abaixo da primeira viewport.

**Onde intervir:** App.tsx (Perfil); components/PhysicalBoards.tsx (GuardianPicker); expedition.css. Caminhos relativos a src/; conferir mudanças na main vigente antes de editar.

**O que e como mudar:** Aplicar proposta 99–100, com guardião oficial em destaque, seletor compacto adaptável; duas colunas somente se nomes couberem, caso contrário uma coluna. Preservar limite de 32 caracteres e chaves locais existentes; manter informação de perfil local.

**O que preservar e critérios de aceitação:** Testar quatro guardiões, nome longo, persistência após reload, teclado e cabeçalho atualizado; sem conta online fictícia.

- [ ] Diagnóstico e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 219 — Configurações compactas

**Prioridade:** Média.

**Observação:** Uma opção de perspectiva, com rótulo quebrado naturalmente em duas linhas.

**Onde intervir:** App.tsx (Configurações, AccessibilityButton); expedition.css. Caminhos relativos a src/; conferir mudanças na main vigente antes de editar.

**O que e como mudar:** Organizar seção Visualização, controle associado ao rótulo, e atalho para painel global de acessibilidade conforme 101–102. Reutilizar estado atual de arena/flat e persistência; não acrescentar opções sem efeito real.

**O que preservar e critérios de aceitação:** Testar persistência raizes-arena e aplicação na entrada online, rótulo acionável, foco, texto ampliado e acessibilidade.

- [ ] Diagnóstico e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 220 — Materiais compacto

**Prioridade:** Média.

**Observação:** Yggdrasil e Atlas carregados em cartões empilhados; restante do acervo abaixo da dobra.

**Onde intervir:** App.tsx (.exp-materials, .exp-family-grid); expedition.css; components/PhysicalBoards.tsx. Caminhos relativos a src/; conferir mudanças na main vigente antes de editar.

**O que e como mudar:** Preservar coluna única dos tabuleiros e aspect ratio. Avaliar miniaturas maiores dentro da largura útil e visualizador sob demanda, compartilhando solução aprovada da Biblioteca; organizar quatro guardiões em 2×2 se nomes couberem, senão uma coluna. Manter CTA Baralhos.

**O que preservar e critérios de aceitação:** Testar imagem pronta, proporções, guardiões, rolagem até CTA, fallback e largura 320 sem overflow.

- [ ] Diagnóstico e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 221 — Materiais paisagem

**Prioridade:** Média.

**Observação:** Tabuleiros carregados lado a lado; primeira viewport mostra início das artes.

**Onde intervir:** App.tsx (.exp-materials, .exp-family-grid); expedition.css. Caminhos relativos a src/; conferir mudanças na main vigente antes de editar.

**O que e como mudar:** Preservar duas colunas com minmax(0,1fr) quando legíveis e rolagem natural do acervo. Compactar título/introdução apenas se redundantes após #41; avaliar ampliação sob demanda sem cortar arte. Reusar layout e dados de 220.

**O que preservar e critérios de aceitação:** Testar 667×375/844×390, ambas artes, quatro guardiões e CTA alcançáveis, rotação e foco.

- [ ] Diagnóstico e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 222 — Regras compacto

**Prioridade:** Alta.

**Observação:** Condição de vitória em destaque seguida de seis tópicos; página quase três viewports.

**Onde intervir:** App.tsx (.exp-objective-panel, .exp-rule-grid); expedition.css. Caminhos relativos a src/; conferir mudanças na main vigente antes de editar.

**O que e como mudar:** Preservar condição de vitória por família e botão Atlas. Transformar tópicos em seções expansíveis com ícones/arte oficial e explicação curta, detalhes obrigatórios acessíveis. Validar texto contra motor, inclusive Origem, Transformação, Conhecimento e retorno à raiz; não inventar regras.

**O que preservar e critérios de aceitação:** Testar todos tópicos, teclado, scroll até Tutorial, fonte ampliada, coerência com motor e catálogo.

- [ ] Diagnóstico e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 223 — Regras paisagem

**Prioridade:** Alta.

**Observação:** Primeira viewport apresenta introdução e parte do cartão de vitória; seis tópicos abaixo.

**Onde intervir:** App.tsx (.exp-rule-grid); expedition.css; componente de regras proposto. Caminhos relativos a src/; conferir mudanças na main vigente antes de editar.

**O que e como mudar:** Propor navegação lateral por tópicos e conteúdo à direita quando largura útil permitir. Compartilhar dados de 222; em largura insuficiente usar acordeões verticais. Manter objetivo de vitória visível no tópico inicial, links Atlas/Tutorial, rolagem e foco. Não criar duas fontes de regras.

**O que preservar e critérios de aceitação:** Testar 667/844, acesso a seis tópicos, navegação e foco, conteúdo integral, retorno e texto ampliado.

- [ ] Diagnóstico e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 224 — Casual compacto

**Prioridade:** Média.

**Observação:** Página intermediária contém apenas aviso e botão Ir para Jogar; cabeçalho indica Jogar.

**Onde intervir:** App.tsx (pages, legacy, resolução de hash, bloco page==='Casual'). Caminhos relativos a src/; conferir mudanças na main vigente antes de editar.

**O que e como mudar:** Propor migração da rota Casual para alias legado de Jogar, preservando endereços antigos. Conferir decodificação de hash e estado de navegação; normalizar com replaceState ou mecanismo existente para evitar entrada intermediária no histórico. Remover ramo visual somente após aprovação e testes; preservar modalidades.

**O que preservar e critérios de aceitação:** Testar #Casual, acesso antigo, refresh, voltar/avançar, rota Jogar e três modalidades.

- [ ] Diagnóstico e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 225 — Casual retrato

**Prioridade:** Média.

**Observação:** Mesmo aviso e CTA em 390px, espaço vazio esperado de página transitória.

**Onde intervir:** App.tsx (resolução de rota e renderização Casual). Caminhos relativos a src/; conferir mudanças na main vigente antes de editar.

**O que e como mudar:** Aplicar alias compartilhado de 224; não remodelar página provisória. Se redirecionamento não for aprovado, preservar aviso e CTA legível. Não remover acesso direto de usuários antigos.

**O que preservar e critérios de aceitação:** Testar hash legado e navegação sem loop em 390×844; nenhuma mudança de motor.

- [ ] Diagnóstico e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 226 — Casual paisagem

**Prioridade:** Média.

**Observação:** Página 474px em viewport 375px; CTA abaixo da área inicialmente visível no recorte.

**Onde intervir:** App.tsx (resolução de rota e renderização Casual). Caminhos relativos a src/; conferir mudanças na main vigente antes de editar.

**O que e como mudar:** Aplicar alias único de 224–225 independente de resolução; manter fallback atual até aprovação. Se preservada a página, garantir rolagem até CTA. Não tratar recorte da montagem como prova de inacessibilidade.

**O que preservar e critérios de aceitação:** Testar hash antigo, refresh, histórico e seleção de modalidade em 667/844.

- [ ] Diagnóstico e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 227 — Tutorial compacto

**Prioridade:** Alta.

**Observação:** Primeira etapa textual, CTA Continuar e ampla área vazia.

**Onde intervir:** App.tsx (step, ramo Tutorial); componente Tutorial proposto; PhysicalBoards.tsx. Caminhos relativos a src/; conferir mudanças na main vigente antes de editar.

**O que e como mudar:** Unificar com 61–64 e 145–148. Propor quatro etapas com indicador, ilustrações dos guardiões, dados e rotas, cinco baralhos e vitória por família. Em 320px empilhar visual/instrução; navegação anterior/próxima e retorno acessíveis. Demonstração isolada do motor real.

**O que preservar e critérios de aceitação:** Testar quatro etapas, 320px, mídia pronta, foco, texto ampliado e CTA final Jogar; sem consumir cartas/domínios.

- [ ] Diagnóstico e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 228 — Tutorial paisagem

**Prioridade:** Alta.

**Observação:** Primeira etapa textual e CTA ocupam região pequena no topo.

**Onde intervir:** App.tsx (Tutorial); componente e CSS propostos; componentes de apresentação existentes. Caminhos relativos a src/; conferir mudanças na main vigente antes de editar.

**O que e como mudar:** Compartilhar Tutorial de 227 e usar duas áreas (demonstração e instrução) em paisagem quando couberem. Indicador e anterior/próxima em regiões reservadas; permitir scroll sem reduzir arte ou alvos. Validar exemplos com motor e reutilizar recursos de Regras sem duplicar conteúdo.

**O que preservar e critérios de aceitação:** Testar 667×375/844×390, quatro etapas, rotação mantendo etapa, teclado, movimento reduzido, conclusão e navegação.

- [ ] Diagnóstico e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.


## Dependências e sequência
1. Consolidar 217–223 com 13, 15–16 e 97–105. Conferir cabeçalho #41. Não duplicar componentes por resolução.
2. Consolidar 224–226 com item 24; propor alias retrocompatível somente após aprovação. Preservar três modalidades, testar histórico de navegação.
3. Consolidar 227–228 com 61–64 e 145–148; uma remodelação única do Tutorial. Compartilhar recursos didáticos com Regras e preservar as regras atuais, sem duplicar motor.
4. Rodar auditoria visual, navegação, play-modes e acessibilidade em Chromium/Firefox/WebKit; 320×640/568, 390×844, 667×375 e 844×390, desktop. Conferir foco, alvos principais de 44px, contraste, scroll até fim, mídias prontas e texto ampliado. Comparar mesmo cenário e viewport antes/depois.
5. Branch temporária a partir da main, PR, testes, inspeção e aprovação explícita antes de merge; registro seletivo neste ramo documental, sem mesclá-lo diretamente.
