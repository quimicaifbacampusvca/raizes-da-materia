# Inventário visual — Grupo 02 (interfaces 13–24)

Data: 07/12/2026. Continuação do [Grupo 01](inventario-visual-grupo-01.md). As instruções são sugestões de implementação, não alterações executadas. A numeração é de trabalho e não substitui identificadores históricos. A grade anterior propunha numeração diferente para áreas auxiliares; adotar a identificação 13–24 desta inspeção para o acompanhamento, sem renomear rotas.

## Evidências

- main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42) e [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491).
- Grade auxiliar 4×3, desktop 1440×900. Capturas online com backend simulado. Cabeçalho anterior à #41.
- Imagens aparentemente ausentes são hipóteses de carregamento/renderização, não defeitos confirmados. Diagnosticar antes de redesenhar.

## Prioridades e plano de ação

| Interface | Prioridade | Observação |
|---|---|---|
| 13 — Menu global | Média | Menu anterior à PR #41; conferir coerência com o cabeçalho. |
| 14 — Amigos e convites | Alta | Formulário de código isolado; área ainda básica. |
| 15 — Materiais | Alta | Arte aparentemente ausente e pouca organização; causa não confirmada. |
| 16 — Regras | Alta | Apresentação textual extensa. |
| 17 — Seleção de expedição | Baixa | Estrutura atual funcional; novos mapas ainda não integrados. |
| 18 — Detalhes da expedição | Média | Hierarquia e densidade de texto podem melhorar. |
| 19 — Preparação local | Alta | Prévia aparentemente ausente; organização dos participantes e guardiões a revisar. |
| 20 — Entrada online | Alta | Criação e ingresso ainda sem identidade visual comum com preparação local. |
| 21 — Sala de espera | Média | Melhorar participantes, vagas e hierarquia de convite. |
| 22 — Mesa online | Alta | Estrutura e apresentação divergentes da Arena local; possível mídia ausente a diagnosticar. |
| 23 — Acessibilidade | Baixa | Funcionalidade global existente; revisão de integração visual. |
| 24 — Casual (rota legada) | Média | Página intermediária antiga aponta para Jogar; remoção visual proposta. |

## Especificações por interface

### 13 — Menu global

**Prioridade:** Média. **Problema observado:** Menu anterior à PR #41; conferir coerência com o cabeçalho.

**Onde intervir:** `src/App.tsx; components/navigationDrawer.css; GameHeader.tsx/gameHeaderUnified.css na PR #41`.

**O que e como mudar:** Reutilizar gaveta global já implementada; após integração da #41, confirmar posição à direita fora da home, fechar no topo, agrupamentos Partidas / Exploração e aprendizagem / Recursos e preferências. Ícone e nome em cada item; destacar rota ativa, limitar texto decorativo. Mobile: painel com altura da viewport e rolagem interna, sem tapar botão de fechar. Não redesenhar menu duas vezes.

**O que preservar e critérios de aprovação:** Preservar todas as rotas, menu da home até decisão própria, foco modal, Esc, clique fora e retorno do foco. Testar abertura, seleção de cada destino, fechamento e navegação por teclado.

- [ ] Diagnóstico da captura e revisão da main.
- [ ] Proposta visual aprovada (ou decisão de preservar).
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 14 — Amigos e convites

**Prioridade:** Alta. **Problema observado:** Formulário de código isolado; área ainda básica.

**Onde intervir:** `src/App.tsx (Amigos); src/OnlineRoom.tsx; preparation.css; proposta: componente e CSS próprios`.

**O que e como mudar:** Renomear visualmente a seção para convites sem mudar rota. Desktop: bloco de entrada com código e ação principal, acompanhado de explicação curta do fluxo e arte oficial; mobile: formulário central, código com autocapitalização e estado de erro junto ao campo. Reutilizar entrada existente do OnlineRoom e o diálogo de convite da #41 para copiar código/link quando houver sala. Evitar dois formulários divergentes; validar formato conforme backend.

**O que preservar e critérios de aprovação:** Não inventar lista de amigos, presença, pedidos ou convites enviados. Testar código válido/inválido, link direto, navegação e tratamento de sala inexistente; usar backend simulado e validar ambiente real separadamente.

- [ ] Diagnóstico da captura e revisão da main.
- [ ] Proposta visual aprovada (ou decisão de preservar).
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 15 — Materiais

**Prioridade:** Alta. **Problema observado:** Arte aparentemente ausente e pouca organização; causa não confirmada.

**Onde intervir:** `src/App.tsx (Materiais); components/PhysicalBoards.tsx; src/expedition.css; assets e public`.

**O que e como mudar:** Antes de remodelar, conferir URL BASE_URL, resposta HTTP, naturalWidth/decode e dimensões das imagens; capturar após prontidão. Organizar acervo em categorias: tabuleiro Yggdrasil, Atlas, guardiões, baralhos (atalho à biblioteca). Desktop: duas colunas para tabuleiros e grade de guardiões; mobile: cards empilhados com imagem proporcional. Propor visualizador ampliável reutilizando infraestrutura de zoom existente, se aprovado; exibir erro/estado de carregamento, nunca painel vazio.

**O que preservar e critérios de aprovação:** Manter arte oficial e nomes. Não apresentar mapas regionais não integrados como jogáveis. Testar imagens carregadas, proporção, acesso à biblioteca, eventual ampliar/fechar e sem overflow.

- [ ] Diagnóstico da captura e revisão da main.
- [ ] Proposta visual aprovada (ou decisão de preservar).
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 16 — Regras

**Prioridade:** Alta. **Problema observado:** Apresentação textual extensa.

**Onde intervir:** `src/App.tsx (Regras); src/expedition.css; proposta: componente Rules e CSS próprio`.

**O que e como mudar:** Separar regra de vitória em destaque e organizar conteúdo em etapas ilustradas: preparar, lançar dados, percorrer, resolver cartas, conquistar, santuários e encerrar. Desktop: navegação por tópicos e conteúdo principal; mobile: acordeões compactos com ícones e título. Utilizar exemplos oficiais de casas, cartas e dados, sem duplicar textos ou ocultar condições essenciais. Link contextual ao Atlas e Tutorial.

**O que preservar e critérios de aprovação:** Conferir cada texto com o motor vigente (família, nunca período; santuários e retorno à raiz). Não inventar nova regra. Testar tópicos, teclado, leitura e links.

- [ ] Diagnóstico da captura e revisão da main.
- [ ] Proposta visual aprovada (ou decisão de preservar).
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 17 — Seleção de expedição

**Prioridade:** Baixa. **Problema observado:** Estrutura atual funcional; novos mapas ainda não integrados.

**Onde intervir:** `src/components/ExpeditionPicker.tsx; expeditionPicker.css; src/game/expeditions.ts`.

**O que e como mudar:** Manter catálogo agrupado por coleção, linhas compactas com miniatura, nome, região e estado. Desktop: lista lateral e detalhe à direita; mobile: lista e modal de detalhes. Expandir catálogo só quando existirem mapas/guardiões aprovados; não habilitar expedição sem motor correspondente. Ajustar quebra de nomes e status sem sobreposição.

**O que preservar e critérios de aprovação:** Preservar seleção Yggdrasil e fluxo local/online. Testar 320/390/paisagem/1440, seis expedições existentes, indisponíveis bloqueadas, modal e retorno do foco.

- [ ] Diagnóstico da captura e revisão da main.
- [ ] Proposta visual aprovada (ou decisão de preservar).
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 18 — Detalhes da expedição

**Prioridade:** Média. **Problema observado:** Hierarquia e densidade de texto podem melhorar.

**Onde intervir:** `src/components/ExpeditionPicker.tsx (ExpeditionDetails); expeditionPicker.css`.

**O que e como mudar:** Manter mapa como elemento visual dominante. Desktop: mapa à esquerda, descrição breve, guardiões e santuários à direita; mobile: cabeçalho compacto e área central rolável com mapa seguido de informações. Ação Continuar fixa no rodapé do modal e fechar acessível. Eliminar repetição de coleção/status, não repetir narrativa da tela História. Para mapas indisponíveis, exibir estado explícito, não ilustração inventada.

**O que preservar e critérios de aprovação:** Preservar a arte, disponibilidade e regras de navegação. Testar contenção do mapa, ausência de sobreposição, rolagem interna, botão fixo, fechar/Esc e foco.

- [ ] Diagnóstico da captura e revisão da main.
- [ ] Proposta visual aprovada (ou decisão de preservar).
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 19 — Preparação local

**Prioridade:** Alta. **Problema observado:** Prévia aparentemente ausente; organização dos participantes e guardiões a revisar.

**Onde intervir:** `src/LocalGame.tsx (estado !started); preparation.css; components/PhysicalBoards.tsx, BoardViewport.tsx`.

**O que e como mudar:** Primeiro diagnosticar a prévia: verificar imagem SVG e dimensões do container após carregamento. Desktop: dividir prévia proporcional à esquerda e formulário à direita; número de participantes no topo, cartões de participantes com nome e escolha de guardião, CTA Iniciar partida ao final. Mobile: configuração em sequência com prévia recolhível sob demanda; ação principal alcançável. Reutilizar GuardianPicker e arte oficial.

**O que preservar e critérios de aprovação:** Preservar 2–4 jogadores, papéis locais, regras de escolha e modo de teste existente. Testar alteração de quantidade, nomes, guardiões, prévia carregada, início e ausência de alterações nas regras.

- [ ] Diagnóstico da captura e revisão da main.
- [ ] Proposta visual aprovada (ou decisão de preservar).
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 20 — Entrada online

**Prioridade:** Alta. **Problema observado:** Criação e ingresso ainda sem identidade visual comum com preparação local.

**Onde intervir:** `src/OnlineRoom.tsx (estado !room); preparation.css; src/components/PhysicalBoards.tsx`.

**O que e como mudar:** Criar composição compartilhada de preparação: escolha explícita Criar expedição ou Entrar por convite, cada fluxo com formulário específico. Desktop: dois painéis ou seleção de fluxo e área central; mobile: seletor de modo e um formulário por vez, mantendo valores ao alternar quando apropriado. Guardião e nome comuns sem repetição. Mostrar conexão, carregamento e erros de forma localizada; link de convite deve preencher código.

**O que preservar e critérios de aprovação:** Manter funções de autenticação/sala e permissões existentes; não substituir Supabase. Testar criar/entrar, código inválido, falha de conexão, carregamento e retorno; simular chamadas sem usar sala real.

- [ ] Diagnóstico da captura e revisão da main.
- [ ] Proposta visual aprovada (ou decisão de preservar).
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 21 — Sala de espera

**Prioridade:** Média. **Problema observado:** Melhorar participantes, vagas e hierarquia de convite.

**Onde intervir:** `src/OnlineRoom.tsx (phase lobby); preparation.css`.

**O que e como mudar:** Desktop: cabeçalho da expedição, código/convite e grade de quatro cartões de guardiões; mobile: grade 2×2 ou lista compacta, convite acessível. Diferenciar ocupado/vazio, mestre e próprio jogador com texto/ícone, não só cor. Exibir ação Iniciar somente ao mestre conforme regra vigente; participante vê estado de espera. Usar convite do cabeçalho #41 depois do merge, evitando duplicações desnecessárias.

**O que preservar e critérios de aprovação:** Não mudar capacidade, critérios de início ou RPC. Testar 1–4 jogadores simulados, vaga livre, mestre/participante, copiar convite, sair e início da partida.

- [ ] Diagnóstico da captura e revisão da main.
- [ ] Proposta visual aprovada (ou decisão de preservar).
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 22 — Mesa online

**Prioridade:** Alta. **Problema observado:** Estrutura e apresentação divergentes da Arena local; possível mídia ausente a diagnosticar.

**Onde intervir:** `src/OnlineRoom.tsx; src/LocalGame.tsx como referência; arenaWorkspace.css; localWorkspace.css; components/Arena.tsx, PhysicalBoards.tsx, ChallengeCard.tsx`.

**O que e como mudar:** Mapear primeiro estados e ações por papel e fase do servidor. Extrair componentes puramente visuais compartilháveis (estrutura da Arena, doca, zonas de mapa/Atlas, baralhos, dados e guardiões); adaptar OnlineRoom a essa estrutura com props e callbacks próprios, sem copiar o motor local. Desktop: mapa/Atlas à esquerda, baralhos e painel lateral de ações/participantes; mobile: mapa prioritário e doca de painéis exclusivos. Reutilizar apresentação da Câmara quando compatível com permissões; manter carta compartilhada e validação do mestre. Diagnosticar SVG/GLB, dimensões e carregamento antes de ajustar enquadramento.

**O que preservar e critérios de aprovação:** Não mover validação para cliente, expor gabarito, modificar RPC/schema ou alterar regras sem tarefa separada. Testar mestre/jogador/outros observadores, dados, movimentação, encontros, Atlas, reconexão, sair, sincronização e responsividade; mock não comprova multiplayer real.

- [ ] Diagnóstico da captura e revisão da main.
- [ ] Proposta visual aprovada (ou decisão de preservar).
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 23 — Acessibilidade

**Prioridade:** Baixa. **Problema observado:** Funcionalidade global existente; revisão de integração visual.

**Onde intervir:** `src/components/Accessibility.tsx; CSS associado; cabeçalho e menu`.

**O que e como mudar:** Preservar painel único. Harmonizar ícones, cabeçalho, seções e controles com o padrão global; garantir rolagem interna em viewport baixa e fechamento disponível. Usar atalho em Configurações sem duplicar estado ou lógica; VLibras permanece opt-in, com feedback de erro e nova tentativa.

**O que preservar e critérios de aprovação:** Manter preferências persistentes, contraste, escala, espaçamento, movimento reduzido, visão de cores e demais recursos existentes. Rodar accessibility.spec, teclado, foco, escalas e falha de rede.

- [ ] Diagnóstico da captura e revisão da main.
- [ ] Proposta visual aprovada (ou decisão de preservar).
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 24 — Casual (rota legada)

**Prioridade:** Média. **Problema observado:** Página intermediária antiga aponta para Jogar; remoção visual proposta.

**Onde intervir:** `src/App.tsx (rota Casual e resolução de hash)`.

**O que e como mudar:** Confirmar referências e links históricos. Se aprovada retirada da página, resolver #Casual para #Jogar na lógica central de rotas, com normalização do hash e sem loop, preservando histórico de navegação e links externos. Remover somente JSX/CSS exclusivo sem uso; não apagar alias de compatibilidade. Não criar uma nova tela de Casual.

**O que preservar e critérios de aprovação:** Testar acesso direto #Casual, retorno, reload e ausência de menu duplicado. Manter #Treino → #Tutorial e três modalidades. Aprovação prévia antes de retirar interface legada.

- [ ] Diagnóstico da captura e revisão da main.
- [ ] Proposta visual aprovada (ou decisão de preservar).
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.


## Dependências e ordem recomendada

1. Concluir cabeçalho #41 antes de finalizar os itens 13, 14, 21 e 23.
2. Definir componentes compartilhados de preparação (19–21) antes de remodelar a mesa online (22), sem acoplar motores.
3. Tratar Materiais e Regras (15–16) em paralelo com Tutorial, Perfil e Configurações do Grupo 01, usando artes oficiais.
4. Investigar problemas de imagem antes de reformular qualquer layout.
5. Preservar seleção de expedições e acessibilidade já desenvolvidas; retirar a tela Casual só com aprovação e compatibilidade.
6. Usar branches temporárias a partir da main, PR e testes. Após aprovação, registrar no arquivo de interface; não mesclar este ramo de documentação diretamente na main.

## Padrão para os próximos grupos

Registrar identificação/estado, evidência e resolução, problema observado, prioridade, arquivos/componentes de intervenção, composição desktop/mobile, ação concreta de implementação, funcionalidades que não podem mudar, dependências e testes de aceitação. Marcar incertezas e separar propostas novas de regressões. Capturar antes/depois com o mesmo cenário e viewport; conferir imagens carregadas, foco, contraste WCAG AA, alvos principais de 44 px e ausência de sobreposição. Nenhuma proposta é automaticamente homologada.
