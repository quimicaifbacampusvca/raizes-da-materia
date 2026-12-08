# Plano geral de implementação da interface — Raízes da Matéria

Data: 07/12/2026. Consolidação dos 25 grupos e suplemento 296–302. Documento de execução, não homologação automática. Main consultada: 48befff23c7e51c14f8d10399f314d5e4f467994, igual à revisão da auditoria. PR #41 aberta (cabeçalho) e PR #42 aberta (auditoria Chromium); ambas verificadas nesta conferência. Não mesclar sem aprovação.

## Direção e escopo
- 295 PNGs, 288 conteúdos SHA-256 distintos, 302 registros de inspeção. A reconciliação cobre todos os caminhos com associações reconstruídas nos grupos iniciais; ver suplemento e manifesto. Não são 302 telas nem 302 correções.
- 15 pacotes, dos quais P00/P01 transversais. Cada registro tem pacote principal único, com dependências cruzadas; não implementar por resolução. Prioridades críticas são proposta de ordem, não classificação de incidente de produção.
- Preservar arte Yggdrasil, cinco baralhos, quatro guardiões, grafo/posições, Arena Mobile V2 e Câmara local aprovadas, Tela 10 integrada e três modalidades. Vitória por família; regras de Origem, Transformação e Conhecimento, dados/turnos e chegada por movimento/efeito ao santuário conforme motor vigente. Não modificar regra sem tarefa separada. 118 elementos de consulta/50 jogáveis. Supabase e permissões online preservados. Revisão linguística de sinais-termo independente.

## Pacotes e rastreabilidade
| Pacote | Área | Prioridade | Estado inicial | Depende de | Registros principais |
|---|---|---|---|---|---|
| P00 | Cabeçalho global | Crítica | Em conferência | — | transversal |
| P01 | Diagnóstico transversal de mídia e renderização | Crítica | Diagnóstico inicial iniciado | P00 para baseline final; investigação em paralelo | 250 |
| P02 | Tela 03 — Arena local, dados, ações e movimento | Alta | A planejar PR após P00/P01 | P00, P01 | 3,25-29,73-77,79-84,157-166,169-178,205-216,241,243,256-262,265-270,277,296 |
| P03 | Tela 05 — Atlas de domínios e de consulta | Alta | Planejado | P00, P01, P02 (layout de partida) | 5,33,92-94,195-198,244,247,253-255,273,278-279 |
| P04 | Mesa online — Arena e sincronização | Alta | Planejado | P00, P01, P02, P03, P06 | 22,37-42,47-48,121-130,182-187,274-275 |
| P05 | Tela 04 — Câmara de Revelação local e compartilhada | Alta | Planejado; preservar homologação local | P00, P01; P04 para adaptação online | 4,30-32,43-46,85-91,131-132,189-190,193-194 |
| P06 | Preparação local, entrada, convite, Amigos e lobby | Alta | Planejado | P00, P01 | 14,19-21,103,115-120,181,188,191-192,242 |
| P07 | Tela 06 — Progresso, histórico, resultado | Média | Planejado | P02, P03; P04 para online | 6,34-36,78,95-96,167-168,179-180,199-204,245-246,263-264,271-272,280-281 |
| P08 | Início, Jogar, menu e rota legada | Média | Planejado | P00, P01 | 1-2,13,24,97-98,109-114,217,224-226,282,290,295,297 |
| P09 | Tela 07 — Biblioteca | Média | Planejado | P00, P01 | 7,49-54,133-139,248-249,276,289 |
| P10 | Tela 08 — Manuário de Libras | Média | Planejado; preservar composição | P00, P01 | 8,55-60,140-144,252,291,294 |
| P11 | Tela 09 — Tutorial e Regras | Alta | A prototipar | P00, P01; regras vigentes confirmadas | 9,16,61-64,105,145-148,222-223,227-228,292 |
| P12 | Perfil, configurações e acessibilidade | Alta | A prototipar | P00 | 11-12,23,99-102,106-108,218-219 |
| P13 | Materiais | Média | Planejado | P01, P09 (se compartilhar visualizador) | 15,104,220-221 |
| P14 | Tela 10 — História e catálogo de expedições | Expansão | Preservar; expansão condicionada | P00, P01; artes, narrativas, guardiões e rotas homologados | 10,17-18,65-72,149-156,229-240,251,283-288,293,298-302 |

Verificação da partição: 302 registros numerados 1–302 atribuídos exatamente uma vez; P00/P01 aplicam critérios transversais, P01 também possui o registro 250. Os sete pares de PNGs idênticos e referências repetidas não geram novas tarefas.

## Especificações de execução
### P00 — Cabeçalho global

**Prioridade / estado:** Crítica · Em conferência.

**Dependências:** —.

**Pontos de intervenção:** PR #41; componentes e estilos de cabeçalho existentes. Confirmar seletores e caminhos na main vigente; nomes propostos não significam arquivos existentes.

**O que e como implementar:** Confirmar PR #41 aberta, revisão e checks; comparar capturas por navegador em 320×568/640,390×844,844×390,1440×900. Conferir convite, código integral, título, foco, 44px e Tela 10. Só integrar após aprovação explícita.

**Critérios de aceitação:** Cabeçalho aprovado, sem truncamento, sem regressão da História/Início; registrar commit e recapturar a base.

- [ ] Diagnóstico e referência.
- [ ] Proposta/protótipo aprovado ou preservação.
- [ ] PR isolada.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e aprovação explícita.
- [ ] Merge na main e registro do resultado neste arquivo.

### P01 — Diagnóstico transversal de mídia e renderização

**Prioridade / estado:** Crítica · Diagnóstico inicial iniciado.

**Dependências:** P00 para baseline final; investigação em paralelo.

**Pontos de intervenção:** src/components/Arena.tsx; src/components/PhysicalBoards.tsx; src/components/BoardViewport.tsx; src/components/boardViewport.css; src/arenaWorkspace.css; App.tsx; testes de auditoria PR #42. Confirmar seletores e caminhos na main vigente; nomes propostos não significam arquivos existentes.

**O que e como implementar:** Reproduzir 15/19/22/37/82/216/250/297/300/301; comparar com 241/266, 298/299. Registrar HTTP, BASE_URL, decode/naturalWidth/naturalHeight de img e href de SVG image, imagem pronta e caixa CSS (rect/overflow/clipping). Capturar antes/depois de prontidão, console e falhas de rede; distinguir falha visual, carregamento e seleção incorreta. A Arena usa img em .arena-map e transform CSS 3D de .arena-world: investigar CSS, SVG e câmera, não presumir textura WebGL. Medir canvas somente se existir no componente investigado. Conferir os dois estados de expedição 17/18 com assert de estado distinto.

**Critérios de aceitação:** Diagnóstico reproduzível com evidência e causa classificada. Teste não mascara falha com espera arbitrária, imagens esperadas prontas ou erro explícito; corrigir mínima causa, sem substituir motor.

- [ ] Diagnóstico e referência.
- [ ] Proposta/protótipo aprovado ou preservação.
- [ ] PR isolada.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e aprovação explícita.
- [ ] Merge na main e registro do resultado neste arquivo.

### P02 — Tela 03 — Arena local, dados, ações e movimento

**Prioridade / estado:** Alta · A planejar PR após P00/P01.

**Dependências:** P00, P01.

**Pontos de intervenção:** LocalGame.tsx; arenaWorkspace.css; BoardViewport.tsx; Arena.tsx; PhysicalBoards.tsx. Confirmar seletores e caminhos na main vigente; nomes propostos não significam arquivos existentes.

**O que e como implementar:** Preservar desktop 277 e retrato integral. Painéis abertos atualmente são position:absolute em .arena-deck-rail/.lg-turn-sidebar, em paisagem width:min(58%,480px). Prototipar regiões independentes em paisagem e área reservada compacta em retrato; medir mapa antes/depois, altura de navegação/doca e escala real. Reutilizar seleção no mapa e lista acessível de destinos; preservar zoom, pan, pinça, rotação, posição, guardiões, baralhos e dado de sentido. Compactar painel do mestre, separar Reiniciar e confirmar proposta de confirmação antes de mudar comportamento.

**Critérios de aceitação:** Mapa e controles alcançáveis; destinos válidos via mapa/lista, sem ação dupla; orientar/rodar sem recriar partida; 320/360/390/428/768/667/844/1366/1440; dados, santuários e alternância de turno preservados.

- [ ] Diagnóstico e referência.
- [ ] Proposta/protótipo aprovado ou preservação.
- [ ] PR isolada.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e aprovação explícita.
- [ ] Merge na main e registro do resultado neste arquivo.

### P03 — Tela 05 — Atlas de domínios e de consulta

**Prioridade / estado:** Alta · Planejado.

**Dependências:** P00, P01, P02 (layout de partida).

**Pontos de intervenção:** PhysicalBoards.tsx (PhysicalAtlas); BoardViewport.tsx; boardViewport.css; arenaWorkspace.css; App.tsx. Confirmar seletores e caminhos na main vigente; nomes propostos não significam arquivos existentes.

**O que e como implementar:** Medir viewBox 1888×1335 e região útil, compactar filtros e propor painel lateral em paisagem; calcular fit proporcional, preservar zoom/reset e células. No Atlas de consulta, indicadores 118/50 provenientes de catálogo, informação adicional sob demanda, famílias legíveis e arte prioritária. Compartilhar visual e zoom, não estado de domínios.

**Critérios de aceitação:** 118 células, 50 jogáveis, oito grupos; filtros ativos/inativos, domínio exclusivo, guardiões, extremos, foco e leitura; área renderizada comparada em 667/844; nenhuma regra alterada.

- [ ] Diagnóstico e referência.
- [ ] Proposta/protótipo aprovado ou preservação.
- [ ] PR isolada.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e aprovação explícita.
- [ ] Merge na main e registro do resultado neste arquivo.

### P04 — Mesa online — Arena e sincronização

**Prioridade / estado:** Alta · Planejado.

**Dependências:** P00, P01, P02, P03, P06.

**Pontos de intervenção:** OnlineRoom.tsx; componentes de apresentação da Arena local; estilos. Confirmar seletores e caminhos na main vigente; nomes propostos não significam arquivos existentes.

**O que e como implementar:** Mapear fases e permissões; adaptar componentes puramente visuais de mapa/doca/dados/baralhos/ações/participantes, com callbacks e estado online próprios. Reduzir rolagem de documento durante partida; manter scroll interno de painéis. Não copiar motor local. Preservar saída/cancelamento e distinguir encerramento global por papel. Integrar P05.

**Critérios de aceitação:** Mestre, participantes e observadores autorizados; 1–4 participantes conforme fluxo vigente, dois dados, movimento, cartas, turno, reconexão e saída; mock e homologação real em dispositivos distintos, sem RPC/schema novos ou vazamento de resposta.

- [ ] Diagnóstico e referência.
- [ ] Proposta/protótipo aprovado ou preservação.
- [ ] PR isolada.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e aprovação explícita.
- [ ] Merge na main e registro do resultado neste arquivo.

### P05 — Tela 04 — Câmara de Revelação local e compartilhada

**Prioridade / estado:** Alta · Planejado; preservar homologação local.

**Dependências:** P00, P01; P04 para adaptação online.

**Pontos de intervenção:** EncounterChamber/MatchLayers/ChallengeCard.tsx (confirmar caminhos); estilos associados. Confirmar seletores e caminhos na main vigente; nomes propostos não significam arquivos existentes.

**O que e como implementar:** Preservar Câmara aprovada. Arte original proporcional, uma coluna se não houver mídia lateral legítima, vídeo prioritário em mobile, alternância/recolher, ações acessíveis; evitar repetir pistas. Unificar estrutura de mestre/participante somente na apresentação: validador restrito, alternativa e envio único, diálogo compartilhado. Capturar cinco baralhos, B→A, três cartas ocultas do Conhecimento e resolução.

**Critérios de aceitação:** Arte, verso, revelação, validação, acerto/erro e fechamento; 320×568 e paisagem, vídeo pronto/fallback, gabarito não acessível a clientes sem autorização; revisão linguística separada.

- [ ] Diagnóstico e referência.
- [ ] Proposta/protótipo aprovado ou preservação.
- [ ] PR isolada.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e aprovação explícita.
- [ ] Merge na main e registro do resultado neste arquivo.

### P06 — Preparação local, entrada, convite, Amigos e lobby

**Prioridade / estado:** Alta · Planejado.

**Dependências:** P00, P01.

**Pontos de intervenção:** LocalGame.tsx; OnlineRoom.tsx; App.tsx; preparation.css; GuardianPicker. Confirmar seletores e caminhos na main vigente; nomes propostos não significam arquivos existentes.

**O que e como implementar:** Prévia proporcional/recolhível no mobile; selecionar 2–4 jogadores local, nomes e guardiões, CTA alcançável. Criar/Entrar como fluxos explícitos com um formulário por vez no mobile, manter campos e erros reais; reutilizar ingresso por código/link, lobby 4 vagas, convidar/copiar, início permitido apenas ao mestre.

**Critérios de aceitação:** Quantidade, nomes, guardiões, convite válido/inválido, erro de conexão, iniciar/esperar/sair; 320/390/667/844/1440; preservar Supabase e limites.

- [ ] Diagnóstico e referência.
- [ ] Proposta/protótipo aprovado ou preservação.
- [ ] PR isolada.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e aprovação explícita.
- [ ] Merge na main e registro do resultado neste arquivo.

### P07 — Tela 06 — Progresso, histórico, resultado

**Prioridade / estado:** Média · Planejado.

**Dependências:** P02, P03; P04 para online.

**Pontos de intervenção:** Painel de progresso/resultado e estilos domainAtlas; FamilyProgress/MatchLayers (confirmar). Confirmar seletores e caminhos na main vigente; nomes propostos não significam arquivos existentes.

**O que e como implementar:** Preservar 2 colunas retrato/4 paisagem quando legíveis, consulta independente da vez e dados reais. Avaliar área independente no desktop somente se legibilidade do Atlas melhorar; senão manter gaveta. Histórico vazio legítimo, lista cronológica rolável quando preenchido; resultado final modal próprio.

**Critérios de aceitação:** 2–4 jogadores, domínio, duelo, histórico vazio/preenchido, contagens coerentes, vitória por família, foco, retorno à arena.

- [ ] Diagnóstico e referência.
- [ ] Proposta/protótipo aprovado ou preservação.
- [ ] PR isolada.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e aprovação explícita.
- [ ] Merge na main e registro do resultado neste arquivo.

### P08 — Início, Jogar, menu e rota legada

**Prioridade / estado:** Média · Planejado.

**Dependências:** P00, P01.

**Pontos de intervenção:** App.tsx; components/homeLayout.css, livingCards.css, navigationDrawer.css, playModes.css. Confirmar seletores e caminhos na main vigente; nomes propostos não significam arquivos existentes.

**O que e como implementar:** Preservar leque cinco cartas e três portais. Ajustar somente redundâncias e breakpoints após cabeçalho. Menu com scroll interno, foco e destinos acessíveis. Propor alias #Casual→#Jogar sem loop, preservando links e #Treino→#Tutorial; não remover página sem aprovação.

**Critérios de aceitação:** Todos destinos, 320/390/667/844/1440, último item do menu, foco/Esc, links legados, reload, histórico, artes carregadas.

- [ ] Diagnóstico e referência.
- [ ] Proposta/protótipo aprovado ou preservação.
- [ ] PR isolada.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e aprovação explícita.
- [ ] Merge na main e registro do resultado neste arquivo.

### P09 — Tela 07 — Biblioteca

**Prioridade / estado:** Média · Planejado.

**Dependências:** P00, P01.

**Pontos de intervenção:** App.tsx; components/cardLibrary.css; visualizador existente. Confirmar seletores e caminhos na main vigente; nomes propostos não significam arquivos existentes.

**O que e como implementar:** Um catálogo de consulta para Cartas e Baralhos, não inventário pessoal. Preservar grade desktop, filtros e busca; em 320px filtros acessíveis e cards com largura mínima; ampliar progressivamente sob demanda, pan/reset, informações e Libras sem repetir conteúdo.

**Critérios de aceitação:** Cinco baralhos, 136 cartas da referência (conferir catálogo vigente), busca, estados vazios, primeiro/último item, anterior/próxima, zoom, vídeo, foco.

- [ ] Diagnóstico e referência.
- [ ] Proposta/protótipo aprovado ou preservação.
- [ ] PR isolada.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e aprovação explícita.
- [ ] Merge na main e registro do resultado neste arquivo.

### P10 — Tela 08 — Manuário de Libras

**Prioridade / estado:** Média · Planejado; preservar composição.

**Dependências:** P00, P01.

**Pontos de intervenção:** LibrasManual e estilos associados (confirmar caminho). Confirmar seletores e caminhos na main vigente; nomes propostos não significam arquivos existentes.

**O que e como implementar:** Manter Consultar/Praticar, 50 elementos jogáveis, pista B, lista/seletor e player integral. Medir área em paisagem (cabeçalho até 50px na proposta #41), player alvo ≥180px quando couber, sem cortar gestos; controles e fallback. Não confundir mídia pronta com validação linguística.

**Critérios de aceitação:** Seleção dos 50 elementos, troca, playback/currentTime, repetir, velocidade, pista, foco, rede/erro e rotação; revisão linguística em trilha própria.

- [ ] Diagnóstico e referência.
- [ ] Proposta/protótipo aprovado ou preservação.
- [ ] PR isolada.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e aprovação explícita.
- [ ] Merge na main e registro do resultado neste arquivo.

### P11 — Tela 09 — Tutorial e Regras

**Prioridade / estado:** Alta · A prototipar.

**Dependências:** P00, P01; regras vigentes confirmadas.

**Pontos de intervenção:** App.tsx (step, Regras); componentes didáticos novos propostos; expedition.css. Confirmar seletores e caminhos na main vigente; nomes propostos não significam arquivos existentes.

**O que e como implementar:** Quatro etapas visuais (preparação, dados e percurso, encontros, vitória). Indicador, anterior/próxima, demonstrações não mutáveis com artes reais, CTA Jogar. Regras como consulta ilustrada por tópico: objetivo por família, preparar, percorrer, identificar, encontros, santuários e encerrar. Compartilhar dados e recursos; não criar motor duplicado. Protótipo antes de implementar.

**Critérios de aceitação:** Quatro etapas em desktop/mobile, todos tópicos, foco, texto ampliado, links Atlas/Tutorial, coerência com regras atuais, sem consumir cartas/domínios.

- [ ] Diagnóstico e referência.
- [ ] Proposta/protótipo aprovado ou preservação.
- [ ] PR isolada.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e aprovação explícita.
- [ ] Merge na main e registro do resultado neste arquivo.

### P12 — Perfil, configurações e acessibilidade

**Prioridade / estado:** Alta · A prototipar.

**Dependências:** P00.

**Pontos de intervenção:** App.tsx; GuardianPicker; componente global de acessibilidade. Confirmar seletores e caminhos na main vigente; nomes propostos não significam arquivos existentes.

**O que e como implementar:** Guardião em destaque, nome até 32 caracteres e opções 2×2 quando legíveis; manter perfil local. Preferências reais em seções: perspectiva e atalho ao painel único de acessibilidade; não inventar conta ou switches. Preservar contraste, movimento reduzido, escala, visão de cores e VLibras opt-in; rolagem interna.

**Critérios de aceitação:** Troca de guardião e atualização do cabeçalho, persistência local, opção de perspectiva na mesa online, teclado/foco, texto ampliado, erro de rede, axe.

- [ ] Diagnóstico e referência.
- [ ] Proposta/protótipo aprovado ou preservação.
- [ ] PR isolada.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e aprovação explícita.
- [ ] Merge na main e registro do resultado neste arquivo.

### P13 — Materiais

**Prioridade / estado:** Média · Planejado.

**Dependências:** P01, P09 (se compartilhar visualizador).

**Pontos de intervenção:** App.tsx; expedition.css; PhysicalBoards.tsx. Confirmar seletores e caminhos na main vigente; nomes propostos não significam arquivos existentes.

**O que e como implementar:** Acervo com tabuleiros em proporção, duas colunas desktop/paisagem e uma retrato estreito, quatro guardiões e link Biblioteca. Diagnosticar arte ausente antes de layout; visualizador ampliável opcional compartilhado, após aprovação.

**Critérios de aceitação:** Imagem pronta/fallback, proporção, guardiões, CTA, scroll, foco; nenhum mapa indisponível apresentado como jogável.

- [ ] Diagnóstico e referência.
- [ ] Proposta/protótipo aprovado ou preservação.
- [ ] PR isolada.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e aprovação explícita.
- [ ] Merge na main e registro do resultado neste arquivo.

### P14 — Tela 10 — História e catálogo de expedições

**Prioridade / estado:** Expansão · Preservar; expansão condicionada.

**Dependências:** P00, P01; artes, narrativas, guardiões e rotas homologados.

**Pontos de intervenção:** pages/History.tsx; history.css; ExpeditionPicker.tsx; game/expeditions.ts (confirmar revisão). Confirmar seletores e caminhos na main vigente; nomes propostos não significam arquivos existentes.

**O que e como implementar:** Preservar Tela 10 aprovada, capítulos exclusivos, três coleções e Yggdrasil. Catálogo comum com IDs, arte, região/período, destinos, santuários, guardiões e narrativa; status leitura e jogo separados. Avaliar sticky da prévia no modal paisagem só se ganho demonstrado. Capturar estados desktop 17/18 separadamente. Não habilitar novos mapas até validação de grafo e regras.

**Critérios de aceitação:** História regressão, três coleções, capítulos, modal, status e CTA, novas expedições somente homologadas; teste de caminhos, bifurcações, santuários e motor separado da interface.

- [ ] Diagnóstico e referência.
- [ ] Proposta/protótipo aprovado ou preservação.
- [ ] PR isolada.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e aprovação explícita.
- [ ] Merge na main e registro do resultado neste arquivo.


## Ordem inicial
1. P00: inspeção/checks da PR #41 e captura baseline definitiva; P01: diagnóstico de mídia em paralelo, sem confundir defeito da aplicação com captura prematura.
2. P02: layout Arena local; P03: Atlas. P06 preparação pode avançar em paralelo após baseline e diagnóstico.
3. P04: adaptar estrutura online após P02/P03/P06; P05: refinamentos locais isolados, depois adaptação compartilhada; P07: consulta e resultado.
4. P08–P13: protótipos e ajustes auxiliares podem avançar em paralelo após seus pré-requisitos, com prioridade didática P11/P12. P14: somente expansão homologada e regressão, não remodelação geral.
5. Homologação final e auditoria comparativa: mesmas viewports, navegador, cenário, estado e revisão.

## Estratégia de validação
- npm run typecheck e npm run build (scripts confirmados no package.json); npm run test:e2e, suítes focalizadas por PR e regressão completa antes do release. playwright.config.ts aponta para ./tests; conferir nomes/testIDs reais antes de escrever testes.
- Chromium, Firefox, WebKit. Viewports: 320×568, 320×640, 360×800, 390×844, 428×926, 768×1024, 667×375, 844×390, 1366×768, 1440×900. Matriz focalizada por tela, não multiplicar indiscriminadamente todos os cenários.
- Capturas estáveis e também diagnósticas, registrando screenshot de viewport e página inteira quando útil, scrollY, boundingClientRect, estado e revisão. Aguardar mídia esperada, fontes e estado visível com asserções; não esconder falhas usando timeout fixo. Medir tamanho do conteúdo renderizado, não só caixa SVG. Testar foco, contraste WCAG AA, alvos principais 44px, rolagem e texto ampliado.
- 2D/3D/Atlas, dados e deslocamento, cinco baralhos, santuários, domínio, vitória, orientação e acessibilidade; multiplayer simulado + sala real autorizada com dispositivos separados. Não declarar homologação de backend com mock.
- Fluxo: branch temporária baseada na main vigente → PR isolada → CI → corrigir falhas reais/seletores → capturas → inspeção e aprovação do autor → merge → registro seletivo. Nunca mesclar ramo de arquivo diretamente. Sem merge automático nem mudança funcional neste planejamento.

## Primeira rodada já iniciada
- [x] Revisão main consultada e comparação com commit da auditoria.
- [x] 25 grupos + suplemento reconciliados.
- [x] P00: estado aberto da PR #41 e escopo confirmados; PR #42 aberta, auditoria apenas.
- [x] P01: leitura inicial de package.json, playwright.config.ts, Arena.tsx, PhysicalBoards.tsx, BoardViewport.tsx, boardViewport.css e arenaWorkspace.css na main.
- [x] P02: mecanismo de sobreposição confirmado no código: position:absolute em painéis mobile, largura até 58% em paisagem. Isso explica sobreposição estrutural, não todas as falhas de renderização ou acessibilidade.
- [ ] Conferir checks e inspeção visual da PR #41 antes de propor merge.
- [ ] Rodada diagnóstica P01 com métricas e screenshots; determinar causa antes de alterar mídia ou CSS.
- [ ] Aprovar primeira mudança visual e criar PR específica. Nenhum teste novo executado nesta rodada documental.
