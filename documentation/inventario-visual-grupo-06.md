# Inventário visual — Grupo 06 (interfaces 61–72)

Data: 07/12/2026. Continuação dos grupos [01](inventario-visual-grupo-01.md), [02](inventario-visual-grupo-02.md), [03](inventario-visual-grupo-03.md), [04](inventario-visual-grupo-04.md) e [05](inventario-visual-grupo-05.md). São capturas e estados de interfaces existentes; a numeração é de inspeção, não novas rotas. Propostas técnicas sujeitas à aprovação.

## Evidências e limitações
- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42), [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491), artefato estados-e-subtelas (16106216954).
- Grade 4×3: quatro etapas do Tutorial (1440×900), quatro capturas de seleção/detalhes mobile (390×844) e quatro estados da História (viewport 1440×900; os PNGs 69–70 têm altura de página inteira de 1042 px). Capturas originais preservadas; a grade apenas redimensiona para comparação.
- Cabeçalho anterior à PR #41. Os itens 66–67 são posições de rolagem do mesmo modal. As coleções regionais e químicas ainda dependem de conteúdo e mapas aprovados. As imagens desta grade não comprovam falha técnica.
- Artefatos do Actions têm retenção limitada.

## Prioridades
| Nº | Interface | Prioridade | Captura |
|---|---|---|---|
| 61 | Tutorial — preparação | Alta | tutorial-etapa-1-1440.png |
| 62 | Tutorial — dados e percurso | Alta | tutorial-etapa-2-1440.png |
| 63 | Tutorial — encontros | Alta | tutorial-etapa-3-1440.png |
| 64 | Tutorial — vitória | Alta | tutorial-etapa-4-1440.png |
| 65 | Seleção de expedições — mobile | Baixa | expedicao-lista-390.png |
| 66 | Detalhes de Yggdrasil — mobile | Baixa | expedicao-yggdrasil-390.png |
| 67 | Guardiões da expedição — mobile | Baixa | expedicao-guardioes-390.png |
| 68 | Detalhes de expedição regional — mobile | Média | expedicao-regional-390.png |
| 69 | História de Yggdrasil | Concluída | historia-yggdrasil-1440.png |
| 70 | História — capítulo aberto | Concluída | historia-capitulo-aberto-1440.png |
| 71 | História — Raízes do Brasil | Expansão | historia-brasil-1440.png |
| 72 | História — História da Química | Expansão | historia-quimica-1440.png |

## Especificações técnicas individuais
### 61 — Tutorial — preparação

**Prioridade:** Alta.

**Observação:** Texto breve sobre escolha do guardião e entrada em sala, sem ilustração nem indicador de etapa. Grande área livre no desktop.

**Onde intervir:** App.tsx (rota Tutorial, estado step); PhysicalBoards.tsx (Guardian, GuardianPicker); proposta de componente Tutorial e CSS próprio. Caminhos relativos a src/; conferir seletores e estilos na main.

**O que e como mudar:** Criar estrutura comum para as quatro etapas, com cabeçalho compacto, indicador 1–4, painel ilustrado e controles anterior/próximo. Na primeira, usar as quatro artes oficiais de guardiões e demonstrar a preparação local (2–4 participantes) e online (convite do mestre). Diferenciar modalidades sem exigir criação de sala. Desktop: demonstração à esquerda, explicação breve à direita; mobile: empilhamento com controles alcançáveis. Não duplicar a tela Jogar.

**O que preservar e critérios de aceitação:** Testar navegação, progresso, retorno e conclusão. Não alterar avatar persistido, criar sala ou começar partida real ao interagir com demonstração.

- [ ] Diagnóstico/validação da captura de referência.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 62 — Tutorial — dados e percurso

**Prioridade:** Alta.

**Observação:** Descrição textual de dado numérico e dado de sentido, sem representação visual.

**Onde intervir:** App.tsx (Tutorial); components/DiceTray.tsx; PhysicalBoards.tsx; game/yggdrasilV2.ts. Caminhos relativos a src/; conferir seletores e estilos na main.

**O que e como mudar:** Usar dados e trecho de rota oficiais em demonstração independente do estado real. Mostrar exemplo determinístico de distância e sentido permitido; indicar casa inicial e destinos possíveis por contorno e rótulo acessível. Explicar quando o segundo dado é aplicável conforme motor vigente, sem inventar regra. Desktop: dados e mapa em painel ilustrado; mobile: dados compactos e mapa proporcional, com exemplo repetível. Reutilizar componentes visuais sem acionar RNG ou callbacks reais.

**O que preservar e critérios de aceitação:** Validar exemplos contra regras atuais, avanço/retorno/escolha livre quando aplicáveis, acessibilidade e redução de movimento. Demonstração não consome turno.

- [ ] Diagnóstico/validação da captura de referência.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 63 — Tutorial — encontros

**Prioridade:** Alta.

**Observação:** Texto sobre encontros e conferência pelo mestre, sem cartas ou representação de santuários.

**Onde intervir:** App.tsx (Tutorial); components/EncounterChamber.tsx e MediaCardArt.tsx como referências; game/effectCards.ts; sanctuaryRules.ts. Caminhos relativos a src/; conferir seletores e estilos na main.

**O que e como mudar:** Apresentar os cinco baralhos por suas artes e nomes oficiais, com interação de consulta que alterna um exemplo e explicação objetiva. Demonstrar B→A (investigação/conquista), efeitos de Cotidiano, Desafio e Acontecimento conforme regras reais; apresentar os três santuários em seção compacta, com detalhes sob demanda. Não nomear baralhos por letras fictícias; usar nomenclatura do catálogo. Desktop: leque/grade e painel de explicação; mobile: lista compacta de cartas, detalhe selecionado e rolagem natural. Sem sorteio de partida real.

**O que preservar e critérios de aceitação:** Verificar cada descrição contra motor e catálogo. Não confundir cartas de efeito com conquista; preservar sigilo na partida real. Testar troca de exemplo, foco e navegação.

- [ ] Diagnóstico/validação da captura de referência.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 64 — Tutorial — vitória

**Prioridade:** Alta.

**Observação:** Frase sobre completar família e botão Escolher partida; não há exemplo visual.

**Onde intervir:** App.tsx (Tutorial); components/PhysicalBoards.tsx (PhysicalAtlas); FamilyProgress.tsx; game/sanctuaryRules.ts. Caminhos relativos a src/; conferir seletores e estilos na main.

**O que e como mudar:** Exibir exemplo estático de família elegível completa, com símbolos corretos do catálogo e domínios de um guardião, mostrando relação Atlas → progresso → vitória. Diferenciar domínios conquistados de livres e usar fração real da família demonstrada. Explicar que a vitória depende da família e é verificada no encerramento conforme motor vigente. Usar CTA final Escolher partida e botão anterior. Desktop: Atlas/detalhe e resumo; mobile: exemplo legível sem miniaturizar tabela inteira.

**O que preservar e critérios de aceitação:** Testar correspondência de família e contagem, conclusão para Jogar, retorno a etapas anteriores e ausência de alterações no estado de partida.

- [ ] Diagnóstico/validação da captura de referência.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 65 — Seleção de expedições — mobile

**Prioridade:** Baixa.

**Observação:** Lista compacta organizada por coleção, com estado disponível/em projeto. Estrutura atual funcional.

**Onde intervir:** components/ExpeditionPicker.tsx; expeditionPicker.css; game/expeditions.ts. Caminhos relativos a src/; conferir seletores e estilos na main.

**O que e como mudar:** Preservar lista e ordenação por coleção, ícones oficiais, nome e disponibilidade. Quando o catálogo crescer, permitir seções expansíveis ou filtros de coleção apenas se necessário após medir densidade. Evitar longas descrições na lista; abrir detalhes ao selecionar. Integrar mapas aprovados por identificadores estáveis, sem habilitar partida enquanto dados e motor não estiverem prontos.

**O que preservar e critérios de aceitação:** Testar lista atual e expansão, textos longos, estados indisponíveis, abertura de modal e retorno do foco em 320/390 e paisagem. Não alterar rotas ou disponibilidade sem autorização.

- [ ] Diagnóstico/validação da captura de referência.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 66 — Detalhes de Yggdrasil — mobile

**Prioridade:** Baixa.

**Observação:** Modal mostra mapa oficial, descrição, guardiões parcialmente abaixo e CTA Continuar com Yggdrasil fixo.

**Onde intervir:** components/ExpeditionPicker.tsx; expeditionPicker.css. Caminhos relativos a src/; conferir seletores e estilos na main.

**O que e como mudar:** Preservar layout. Manter arte proporcional e integral na abertura, cabeçalho compacto e corpo com rolagem interna; reservar espaço do CTA e safe-area sem cobrir guardiões ou santuários. Ajustar apenas se teste demonstrar corte, excesso de altura ou contraste insuficiente. Não duplicar narrativa da Tela 10.

**O que preservar e critérios de aceitação:** Testar scroll até fim, fechar/Esc, retorno de foco, CTA habilitado apenas quando disponível e continuação local/online correspondente.

- [ ] Diagnóstico/validação da captura de referência.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 67 — Guardiões da expedição — mobile

**Prioridade:** Baixa.

**Observação:** É o mesmo modal de Yggdrasil em posição de rolagem inferior, com quatro guardiões e santuários visíveis; não é uma tela independente.

**Onde intervir:** components/ExpeditionPicker.tsx; expeditionPicker.css; components/PhysicalBoards.tsx. Caminhos relativos a src/; conferir seletores e estilos na main.

**O que e como mudar:** Preservar grid 2×2 com avatares originais, nomes legíveis e alinhamento dos cartões. Em larguras menores, permitir quebra natural ou uma coluna se necessário. Manter seção de santuários abaixo e CTA acessível; não transformar consulta de guardiões em escolha de avatar, que pertence à preparação.

**O que preservar e critérios de aceitação:** Testar rolagem, visibilidade das quatro gravuras e nomes, três santuários e CTA sem sobreposição; nenhuma alteração de personagem ou seleção de jogador.

- [ ] Diagnóstico/validação da captura de referência.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 68 — Detalhes de expedição regional — mobile

**Prioridade:** Média.

**Observação:** Samaúma mostra placeholder explícito, descrição, destinos e estado em desenvolvimento; ação indisponível.

**Onde intervir:** components/ExpeditionPicker.tsx; expeditionPicker.css; game/expeditions.ts; assets oficiais. Caminhos relativos a src/; conferir seletores e estilos na main.

**O que e como mudar:** Preservar estado indisponível e informação de desenvolvimento. Quando mapa, guardiões, destinos e rotas forem aprovados, substituir placeholder por arte correspondente e completar metadados do catálogo compartilhado. Reutilizar o mesmo modal de Yggdrasil, sem inventar gravuras ou dados. Separar disponibilidade de consulta da disponibilidade de partida.

**O que preservar e critérios de aceitação:** Testar placeholder atual, arte carregada após integração e correspondência de dados; só habilitar CTA quando motor e mapa estiverem homologados. Validar destino e regras de cada expedição separadamente.

- [ ] Diagnóstico/validação da captura de referência.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 69 — História de Yggdrasil

**Prioridade:** Concluída.

**Observação:** Tela homologada: mapa à esquerda, santuários e capítulos à direita, guardiões abaixo. PNG de página inteira 1440×1042.

**Onde intervir:** pages/History.tsx; pages/history.css; game/expeditions.ts. Caminhos relativos a src/; conferir seletores e estilos na main.

**O que e como mudar:** Não remodelar. Preservar composição, proporção da arte, capítulos inicialmente recolhidos e CTA. Somente regressão após integração de cabeçalho e mudanças no catálogo; garantir que altura adicional continue navegável.

**O que preservar e critérios de aceitação:** Conferir fidelidade à Tela 10 homologada e arte original, capítulos, guardiões e retorno/Jogar. Não tratar rolagem natural da página inteira como defeito sem medição.

- [ ] Diagnóstico/validação da captura de referência.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 70 — História — capítulo aberto

**Prioridade:** Concluída.

**Observação:** Mesmo leitor com primeiro capítulo expandido, demais recolhidos; captura de página inteira 1440×1042.

**Onde intervir:** pages/History.tsx; pages/history.css. Caminhos relativos a src/; conferir seletores e estilos na main.

**O que e como mudar:** Preservar interação exclusiva dos capítulos (details/summary) e estrutura compacta. Não acrescentar título, descrição ou narrativa duplicada. Se regressão global afetar altura, ajustar somente quebra de texto e rolagem, mantendo foco e ação de fechar.

**O que preservar e critérios de aceitação:** Testar abrir um capítulo, alternar, recolher, teclado, textos longos e mobile. Manter homologação visual da Tela 10.

- [ ] Diagnóstico/validação da captura de referência.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 71 — História — Raízes do Brasil

**Prioridade:** Expansão.

**Observação:** Coleção apresenta cinco expedições regionais em grade 3+2, estados em projeto, sem artes integradas.

**Onde intervir:** pages/History.tsx; pages/history.css; game/expeditions.ts; assets oficiais. Caminhos relativos a src/; conferir seletores e estilos na main.

**O que e como mudar:** Preservar estrutura homologada e inserir miniaturas, narrativas, destinos e guardiões conforme aprovados. Usar o mesmo catálogo de expedições da seleção (evitar divergências). Para expansão, manter grid responsivo existente, sem forçar preenchimento de espaços vazios. Estado de consulta pode existir antes de disponibilidade de partida, identificado claramente.

**O que preservar e critérios de aceitação:** Testar cinco regiões, detalhe regional, imagens carregadas, estados e responsividade. Não anunciar mapas jogáveis antes de homologar rotas e mecânicas.

- [ ] Diagnóstico/validação da captura de referência.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 72 — História — História da Química

**Prioridade:** Expansão.

**Observação:** Coleção exibe mensagem explícita de novas coleções em elaboração, sem mapas ou narrativas.

**Onde intervir:** pages/History.tsx; pages/history.css; game/expeditions.ts; assets oficiais. Caminhos relativos a src/; conferir seletores e estilos na main.

**O que e como mudar:** Manter estado vazio enquanto conteúdo não for aprovado. Depois, cadastrar expedições históricas por período/tema com arte, narrativa, destinos e disponibilidade reais; usar padrão de cards e leitor já homologado. Período histórico descreve coleção, nunca condição de vitória por período químico. Evitar criar mapas fictícios ou habilitar jogo só pela presença de arte.

**O que preservar e critérios de aceitação:** Testar estado vazio e catálogo populado, ordenação histórica validada, navegação e consistência com seleção de expedições. Regras químicas e mapas dependem de revisão própria.

- [ ] Diagnóstico/validação da captura de referência.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.


## Sequência e dependências
1. Agrupar 61–64 em uma única remodelação da Tela 09; construir demonstrações ilustradas com estado isolado, sem consumir recursos da partida real. Partida guiada interativa completa permanece proposta separada.
2. Preservar seleção de expedições (65–67) e integrar conteúdo regional (68) apenas após aprovação das artes, dados e rotas; manter compatibilidade local/online.
3. Preservar homologação da Tela 10 (69–70). Tratar 71–72 como expansão de conteúdo, não refazer layout aprovado.
4. Compartilhar catálogo entre seleção e História. Diferenciar disponibilidade de consulta e jogo, sem inventar mapas, guardiões, narrativas ou regras.
5. Rodar inventory.audit.ts, play-modes.audit.ts e history.audit.ts, além de regressões de navegação e mecânicas relevantes. Comparar desktop, 320/390 e paisagem, com foco, contraste, alvos principais de 44 px, rolagem e ausência de sobreposição. Confirmar regras e arte oficial.
6. Aguardar integração do cabeçalho global para dimensões finais; trabalhar em branch temporária da main, PR, testes, inspeção, aprovação explícita e merge. Este ramo documental não deve ser mesclado diretamente.
