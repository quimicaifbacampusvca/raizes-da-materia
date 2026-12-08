# Inventário visual — Grupo 10 (interfaces 109–120)

Data da auditoria: 07/12/2026. Variantes de Início, Jogar e preparação local/online, não novas rotas. Continuar os grupos 01, 02 e 09; propostas para aprovação, sem mudança funcional.

## Evidências e limites
- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42), [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491).
- Artefatos inventario-chromium-rotas-e-mesas (16107436147) e inventario-chromium-estados-e-subtelas (16106216954). Grade de 12 imagens originais, reduzidas proporcionalmente para comparação; páginas longas não foram recortadas.
- Cabeçalho anterior à #41. Backend online simulado. Extensão vertical em captura de página inteira indica necessidade de rolagem, mas não comprova controle inacessível. Prévia de Yggdrasil aparece carregada nos cenários 115 e 116; hipótese de ausência permanente não confirmada.
- Numeração de inspeção. Os 120 registros até aqui incluem estados e variantes de resolução, não 120 rotas distintas.

## Prioridades e referências

| Nº | Interface | Prioridade | Captura | Dimensões PNG |
|---|---|---|---|---|
| 109 | Início — 320 px | Baixa | rotas / celular-320 / rota-Início.png | 320×640 |
| 110 | Início — 390 px | Baixa | rotas / celular-390 / rota-Início.png | 390×844 |
| 111 | Início — paisagem | Média | rotas / paisagem-667 / rota-Início.png | 667×582 (viewport 667×375) |
| 112 | Jogar — 320 px | Baixa | rotas / celular-320 / rota-Jogar.png | 320×640 |
| 113 | Jogar — 390 px | Baixa | subtelas / jogar-tres-modalidades-390.png | 390×844 |
| 114 | Jogar — paisagem | Baixa | subtelas / jogar-tres-modalidades-844.png | 844×390 |
| 115 | Preparação local — retrato | Alta | rotas / celular-320 / local-preparacao.png | 320×2368 (viewport 320×640) |
| 116 | Preparação local — paisagem | Alta | rotas / paisagem-667 / local-preparacao.png | 667×2217 (viewport 667×375) |
| 117 | Entrada online — retrato | Alta | rotas / celular-320 / online-entrada.png | 320×1731 (viewport 320×640) |
| 118 | Entrada online — paisagem | Alta | rotas / paisagem-667 / online-entrada.png | 667×1205 (viewport 667×375) |
| 119 | Sala de espera — retrato | Média | rotas / celular-390 / online-espera.png | 390×1256 (viewport 390×844) |
| 120 | Sala de espera — paisagem | Alta | rotas / paisagem-667 / online-espera.png | 667×1067 (viewport 667×375) |

## Especificações técnicas individuais

### 109 — Início — 320 px

**Prioridade:** Baixa.

**Observação:** Atalhos compactos, todos visíveis; cabeçalho anterior ao #41 e prévia recolhida.

**Onde intervir:** App.tsx; CSS da home e componentes de cartas. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Preservar ordem Jogar, Baralhos, Atlas, Libras, Materiais e Regras. Manter textos legíveis, ícones com rótulos e CTA Jogar destacado. Conferir 320px após integração do cabeçalho; não reintroduzir textos decorativos que reduzam área útil.

**O que preservar e critérios de aceitação:** Testar todos os atalhos, abrir/fechar prévia, foco, nomes longos, 44px nos controles principais e ausência de overflow.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 110 — Início — 390 px

**Prioridade:** Baixa.

**Observação:** Identidade, portal Jogar, consulta de cartas e quatro atalhos ocupam área superior; espaço livre abaixo.

**Onde intervir:** App.tsx; CSS da home, DeckCarousel.tsx. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Preservar composição atual, com marca proporcional e ação principal clara. Não preencher espaço livre artificialmente. Quando prévia aberta, manter cinco baralhos e navegação acessível sem encobrir atalhos. Ajustar espaçamentos somente se medição mostrar necessidade.

**O que preservar e critérios de aceitação:** Testar prévia aberta/recolhida, cinco baralhos e rotas, texto ampliado e persistência das preferências locais.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 111 — Início — paisagem

**Prioridade:** Média.

**Observação:** Página mais alta que a viewport, quatro atalhos empilhados apesar da largura disponível.

**Onde intervir:** App.tsx; CSS da home; cabeçalho #41. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Avaliar grid de duas colunas de atalhos em paisagem e portal Jogar em linha com arte e texto; manter Baralhos e prévia juntos. Usar minmax(0,1fr), quebra de texto e rolagem natural se necessária. Não forçar caber tudo abaixo de 375px à custa da legibilidade.

**O que preservar e critérios de aceitação:** Comparar 667×375 e 844×390; todos os atalhos alcançáveis, marca e CTA visíveis, sem recortes, foco e alvos preservados.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 112 — Jogar — 320 px

**Prioridade:** Baixa.

**Observação:** Três cards compactos verticais com ilustrações à esquerda e textos/ações à direita.

**Onde intervir:** App.tsx (Jogar); CSS dos portais. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Preservar três modalidades. Ajustar somente quebra de nomes e descrição se necessário. Manter ilustrações proporcionais, cartão inteiro acionável de forma acessível e retorno; não adicionar Treino.

**O que preservar e critérios de aceitação:** Testar Mesa local, Mesa online e Tutorial, retorno e seleção de expedição; sem corte ou rolagem horizontal.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 113 — Jogar — 390 px

**Prioridade:** Baixa.

**Observação:** Três cards legíveis, com arte e ação em cada um.

**Onde intervir:** App.tsx; CSS dos portais; ExpeditionPicker.tsx. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Manter composição, cores e arte oficiais; evitar títulos repetidos após #41. Preservar ordem e fluxo de seleção, sem novas modalidades.

**O que preservar e critérios de aceitação:** Rodar play-modes.audit, abrir cada destino e voltar, testar foco e estados selecionados.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 114 — Jogar — paisagem

**Prioridade:** Baixa.

**Observação:** Três portais lado a lado, arte horizontal e descrição breve.

**Onde intervir:** App.tsx; CSS dos portais. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Preservar layout em três colunas quando largura comportar conteúdo; ajustar espaçamento e quebra natural em paisagem menor. Em 667px medir altura dos portais, permitir scroll se necessário sem encolher botões.

**O que preservar e critérios de aceitação:** Testar 844×390, 667×375, três destinos, arte proporcional, foco e sem recortes de textos.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 115 — Preparação local — retrato

**Prioridade:** Alta.

**Observação:** Página inteira com mapa e seleção repetida dos guardiões para participantes; extensão de 3,7 viewports aproximadamente. Arte carregada neste cenário.

**Onde intervir:** LocalGame.tsx (pré-partida); preparation.css; components/PhysicalBoards.tsx (GuardianPicker). Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Organizar preparação em etapas visuais compactas: resumo da expedição com prévia recolhível, quantidade 2–4, cartões de participante com nome e avatar escolhido. Propor abrir seletor de guardião sob demanda por cartão, reaproveitando opções e regras atuais. Manter ação Iniciar acessível no final ou rodapé sem cobrir formulário/teclado; manter opção de teste existente sob demanda, não excluir silenciosamente. Não alterar mapa ou regras.

**O que preservar e critérios de aceitação:** Testar 2/3/4 participantes, nomes, escolhas válidas de guardiões, prévia integral, iniciar, voltar e teclado virtual; medir redução de altura sem esconder funções.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 116 — Preparação local — paisagem

**Prioridade:** Alta.

**Observação:** Composição permanece em coluna, com mapa grande acima do formulário; extensão próxima de seis viewports.

**Onde intervir:** LocalGame.tsx; preparation.css; GuardianPicker; PhysicalBoards.tsx. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Reutilizar cartões compactos de 115. Propor grid com mapa proporcional à esquerda e configuração à direita, dentro de altura útil após cabeçalho. Permitir rolagem do formulário com 4 participantes; não fixar mapa se causar recorte/rolagem impeditiva. Manter CTA e retorno alcançáveis, controles 44px e foco ao abrir seletor. Alternar para coluna em viewport insuficiente.

**O que preservar e critérios de aceitação:** Testar 667×375/844×390, rotação com dados preenchidos, 4 participantes, mapa carregado, escolha de guardião e início; comparar altura e ações visíveis.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 117 — Entrada online — retrato

**Prioridade:** Alta.

**Observação:** Página mostra criação e ingresso em sequência, além de apelido e quatro guardiões; longa rolagem.

**Onde intervir:** OnlineRoom.tsx (estado !room); preparation.css. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Propor seletor Criar / Entrar por convite e um formulário ativo por vez. Campos específicos de cada modo; compartilhar nome/guardião apenas quando aplicável, preservar valores ao alternar. Exibir código pré-preenchido em links, erros junto ao campo, status de conexão e ação principal. Não modificar RPC, autenticação ou configuração do Supabase.

**O que preservar e critérios de aceitação:** Testar criar, entrar, código inválido, convite direto, falha de rede, teclado, alternância de modo e permissões; mock e sala real autorizada separadamente.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 118 — Entrada online — paisagem

**Prioridade:** Alta.

**Observação:** Formulário de ingresso ocupa largura central e página extensa; estado capturado não mostra necessariamente os dois fluxos simultâneos.

**Onde intervir:** OnlineRoom.tsx; preparation.css; GuardianPicker. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Compartilhar componente proposto em 117. Em paisagem, modo/explicação compactos à esquerda e formulário ativo à direita; guardiões em grade 2×2 ou seletor sob demanda, com campos e ação alcançáveis. Se não houver espaço, permitir scroll interno/natural sem sobrepor teclado. Preservar vínculo por código.

**O que preservar e critérios de aceitação:** Testar ambos os modos e erros, 667×375/844×390, foco, teclado virtual, campos longos e acesso aos controles; não inventar funções.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 119 — Sala de espera — retrato

**Prioridade:** Média.

**Observação:** Código, copiar convite e iniciar acima de quatro vagas em grid 2×2. Código aparece também no cabeçalho; cenário com um participante.

**Onde intervir:** OnlineRoom.tsx (phase lobby); preparation.css; cabeçalho #41. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Manter 4 vagas e estados ocupado/vazio, mestre e próprio jogador. Consolidar ações de convite com cabeçalho #41, mantendo código visível sob demanda e botão copiar acessível; reduzir duplicação de instruções e código. Grid compacto de participantes; CTA Iniciar só para mestre conforme regras. Não ocultar estado de espera do participante.

**O que preservar e critérios de aceitação:** Testar 1–4 jogadores, copiar código/link, entrar/sair, início autorizado, nomes longos, foco e rolagem.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 120 — Sala de espera — paisagem

**Prioridade:** Alta.

**Observação:** Informações da sala e grade de vagas aparecem empilhadas, exigindo rolagem mesmo em paisagem.

**Onde intervir:** OnlineRoom.tsx; preparation.css; cabeçalho #41. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Propor duas áreas: código/convite e controles de mestre à esquerda; quatro vagas à direita em grid 2×2. Preservar status de conexão e instruções essenciais, com rolagem se altura insuficiente; não reduzir avatares ou alvos a ponto de prejudicar leitura. Reusar componente do retrato, sem duplicar estado.

**O que preservar e critérios de aceitação:** Testar 667×375/844×390, 1–4 jogadores, mestre/participante, copiar convite, sair/iniciar e sincronização; conferir áreas independentes, foco e acesso a todas as vagas.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.


## Dependências e sequência
1. Concluir cabeçalho #41 e reavaliar altura disponível; agrupar 109–111 com Tela 01 e 112–114 com Jogar, sem refazer interfaces aprovadas.
2. Priorizar preparação local/online 115–120, junto aos itens 19–21. Compartilhar apresentação de participantes e guardiões, não motores nem estado de sala. Manter 2–4 participantes locais e regras online vigentes.
3. Medir scrollHeight/clientHeight, acesso a ações, mapa e controles em capturas antes/depois. Validar abertura de prévia, teclado virtual, preenchimento, rotação e persistência; preservar contraste e alvos de 44 px.
4. Rodar play-modes.audit, visual e navegação multiplayer, com Chromium/Firefox/WebKit e viewports 320×640, 390×844, 667×375 e 844×390. Testes com mock não homologam multiplayer real; testar sala autorizada separadamente.
5. Fluxo: branch temporária da main, PR, testes, inspeção, aprovação explícita, merge e registro seletivo. Este ramo de arquivo não deve ser mesclado diretamente.
