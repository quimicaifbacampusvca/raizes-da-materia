# Inventário visual — Grupo 01 (12 interfaces)

Data: 07/12/2026. Registro da discussão com o autor; propostas de melhoria, não autorização para alterar interfaces aprovadas.

## Referência da inspeção

- Código de referência: main `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42 — inventário visual Chromium](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42).
- [Execução 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491): os dois jobs concluíram com sucesso. Evidências de rotas/mesas e estados/subtelas disponíveis nos artefatos dessa execução (retenção limitada).
- Grade de referência: 4 colunas × 3 linhas, desktop 1440 × 900.
- A versão em análise ainda usa o cabeçalho anterior; a PR #41 é uma validação independente.
- As observações são triagem visual: espaços vazios em painéis podem ser intencionais; imagens aparentemente ausentes precisam de diagnóstico de carregamento e renderização antes de qualquer alteração.
- Numeração de trabalho deste grupo, conforme a conversa de revisão. Os números 11 e 12 são provisórios; não renomear documentos históricos ou rotas. A Tela 02 aqui identifica Jogar; documentos antigos também usam esse número para o menu lateral.

## Quadro de acompanhamento

| Tela | Estado da revisão | Prioridade | Direção |
|---|---|---|---|
| 01 — Início | Integrada; refinamento proposto | Média | Preservar estrutura; harmonizar identidade |
| 02 — Jogar | Integrada; boa composição | Baixa | Preservar os três portais |
| 03 — Arena | Integrada; avaliar ocupação | Média | Melhorar enquadramento sem afetar mecânica |
| 04 — Câmara de Revelação | Remodelação aprovada; diagnóstico pontual | Média | Preservar interface; conferir mídia e espaço útil |
| 05 — Atlas | Integrado; refinamento proposto | Média | Melhorar escala e legibilidade |
| 06 — Progresso | Integrado; revisão visual pendente | Média | Aproveitar largura e hierarquia |
| 07 — Biblioteca | Integrada; boa composição | Baixa | Preservar e conferir responsividade |
| 08 — Manuário | Integrado; boa hierarquia | Baixa | Preservar vídeo; validar cabeçalho e mídia |
| 09 — Tutorial | Funcional; remodelação proposta | Alta | Quatro etapas visuais e didáticas |
| 10 — História | Homologada; integrada | Concluída | Preservar versão aprovada |
| 11 — Perfil (provisória) | Funcional; remodelação proposta | Alta | Dar protagonismo ao guardião |
| 12 — Configurações (provisória) | Funcional; remodelação proposta | Alta | Organizar preferências existentes |

## Pendências e critérios por tela

### 01 — Início
- [ ] Comparar composição e identidade com o cabeçalho definitivo após integração da PR #41.
- [ ] Preservar leque das cinco cartas, acesso à biblioteca, botão Jogar e atalhos; evitar duplicação de marca/textos.
- [ ] Verificar ocupação útil sem recortes em desktop, retrato e paisagem.

### 02 — Jogar
- [ ] Manter Mesa local, Mesa online e Tutorial; não reintroduzir Treino.
- [ ] Verificar portais e seleção de expedições em resoluções estreitas e horizontais; manter navegação por modal onde aplicável.
- [ ] Preservar composição atual; não remodelar sem necessidade demonstrada.

### 03 — Arena de Yggdrasil
- [ ] Medir área útil do mapa e revisar escala/enquadramento, sem alterar arte oficial, posições de casas, guardiões ou regras.
- [ ] Validar alternância mapa plano/3D/Atlas, gestos, painéis e doca em desktop e mobile.
- [ ] Comparar mesa local e online; registrar diferenças reais. Verificar imagens e prévia antes de propor alteração.

### 04 — Câmara de Revelação
- [ ] Preservar layout homologado; diagnosticar espaço ocioso ao lado da carta conforme etapa do encontro e disponibilidade do vídeo.
- [ ] Confirmar carregamento de arte e mídia, ampliação e ações do mestre; manter resposta oculta até a etapa correta.
- [ ] Capturar os cinco baralhos e resolução sem duplicar pistas ou textos da carta. Revisão linguística de Libras é trilha separada.

### 05 — Atlas de Domínios
- [ ] Conferir ocupação da área disponível, escala e legibilidade das células; manter a arte original e sobreposições de guardiões.
- [ ] Validar filtros e seleção de família/elemento, domínio exclusivo e alternância com a Arena.
- [ ] Verificar consistência local/online; não alterar as regras de santuários ou vitória durante revisão visual.

### 06 — Progresso e resultados
- [ ] Avaliar painel estreito e espaço inferior; redimensionar apenas se melhorar a leitura e não encobrir a Arena.
- [ ] Priorizar guardião, famílias, progresso, histórico e resultado final; evitar informações duplicadas do Atlas.
- [ ] Conferir os estados vazio, conquista, duelo e vitória, com diferentes jogadores e resoluções.

### 07 — Biblioteca de cartas
- [ ] Manter catálogo de consulta (não inventário pessoal), cinco baralhos, busca, filtros e nomenclatura química.
- [ ] Confirmar grade, ampliação, informações e vídeo da carta em desktop/mobile.
- [ ] Preservar composição atual se a nova inspeção não demonstrar problema.

### 08 — Manuário de Libras
- [ ] Manter os modos Consultar e Praticar, vídeo prioritário, catálogo de 50 elementos jogáveis e pista B.
- [ ] Verificar player carregado, controles e alvo de toque em paisagem; acompanhar correção da PR #41 (cabeçalho de 48 px, limite de 50 px).
- [ ] Separar homologação visual da validação linguística dos sinais-termo; não considerar os clipes homologados apenas por reproduzirem.

### 09 — Tutorial
- [ ] Idealizar composição ilustrada para as quatro etapas existentes: preparação, dados, encontros e vitória por família.
- [ ] Reduzir texto corrido, organizar progressão, manter controles acessíveis e usar recursos oficiais do jogo.
- [ ] Discutir e aprovar protótipo antes de implementar; eventual partida guiada é proposta, não funcionalidade existente.
- [ ] Capturar as quatro etapas em desktop e mobile; testar conclusão e retorno a Jogar.

### 10 — História das expedições
- [x] Versão compacta aprovada pelo autor e integrada à main (PRs #37/#39; PR #40 redundante encerrada).
- [x] Validação focalizada: 12 testes e 72 capturas na rodada de homologação.
- [ ] Somente regressão após mudanças globais ou expansão de conteúdo; não reabrir remodelação aprovada.
- [ ] Futuras coleções e mapas dependem de artes, guardiões e narrativas aprovadas.

### 11 — Perfil (identificador provisório)
- [ ] Idealizar painel com guardião em destaque, nome de exibição e seleção de avatar, aproveitando o espaço útil.
- [ ] Preservar preferência local existente; não apresentar conta, inventário ou estatísticas inexistentes como funcionalidades prontas.
- [ ] Validar troca de guardião e persistência após recarregar; testar desktop/mobile.

### 12 — Configurações (identificador provisório)
- [ ] Inventariar preferências realmente implementadas; organizar visualização da mesa, acessibilidade e comportamento do jogo em seções coerentes.
- [ ] Integrar acesso ao painel global de acessibilidade sem duplicar controles.
- [ ] Validar persistência e aplicação das opções existentes; novas funções somente após definição e aprovação.
- [ ] Elaborar protótipo responsivo antes de implementar.

## Critérios gerais

1. Cada tela ou subtela deve ter identificação, cenário, resolução e revisão de código registrados.
2. Preservar a identidade de Yggdrasil, arte oficial, informações e mecânicas vigentes; priorizar ícones claros com nomes acessíveis.
3. Capturas reais, sem mascarar falhas; distinguir falhas de selector, dimensionamento, contraste, mídia e carregamento.
4. Verificar legibilidade, contraste, ausência de sobreposição/overflow indevido, foco, navegação e alvos de toque de pelo menos 44 px nos controles principais.
5. Fluxo: proposta → implementação isolada → testes e capturas → inspeção visual → aprovação explícita → merge. Não mesclar a PR #41 por causa deste registro.
6. Continuar o inventário em grupos de 12 imagens; este documento contempla somente o primeiro grupo. Áreas como Amigos, Materiais, Regras, preparação e estados online serão detalhadas nos próximos grupos. Registrar cada grupo separadamente e atualizar o índice, sem modificar decisões anteriores sem revisão.

## Ordem sugerida de trabalho

- Concluir homologação do cabeçalho global (#41).
- Prioridade alta: Tutorial, Perfil e Configurações.
- Prioridade média: Início, Arena, Câmara, Atlas e Progresso, com alterações pontuais.
- Prioridade baixa: Jogar, Biblioteca, Manuário, com preservação do que está funcionando.
- História: manter homologação.

## Especificações de implementação propostas — o que e como mudar

Estas instruções complementam os checklists acima; são propostas para prototipação e validação, não código já alterado. Caminhos abreviados `components/` são relativos a `src/`. Confirmar seletores e arquivos na main antes de implementar.

### 01 — Início
- **Ponto de intervenção:** src/App.tsx; components/homeLayout.css, livingCards.css, DeckCarousel.tsx.
- **Como mudar:** Manter o leque fixo e remover duplicidades de títulos/contexto somente se ainda existirem após a #41. Em desktop, usar grade de duas áreas: cartas e identidade à esquerda, Jogar e atalhos à direita; preservar os limites de ocupação já testados. Em mobile, empilhar identidade, cartas, Jogar e atalhos, sem carrossel automático. Reutilizar a paleta e componentes existentes, sem recriar o logo.
- **Preservar e validar:** Não alterar arte, ordem A/B, interação individual ou rotas. Comparar antes/depois em 320, 390, paisagem e 1440; manter testes home-redesign e ausência de overflow.

### 02 — Jogar
- **Ponto de intervenção:** src/App.tsx; components/playModes.css; ExpeditionPicker.tsx.
- **Como mudar:** Preservar os três portais e suas artes. Só ajustar se a inspeção revelar corte: grid de três colunas no desktop e linhas horizontais compactas em retrato; usar minmax(0,1fr) e textos com quebra natural. Evitar títulos e descrições repetidos.
- **Preservar e validar:** Testar os três destinos, retorno, foco, ausência de Treino e seleção de expedição. Não introduzir novos modos.

### 03 — Arena
- **Ponto de intervenção:** src/LocalGame.tsx; localWorkspace.css; arenaWorkspace.css; components/Arena.tsx, BoardViewport.tsx, boardViewport.css.
- **Como mudar:** Medir a caixa real do tabuleiro após descontar cabeçalho, trilho e painéis; calcular enquadramento com base nessa área, mantendo proporção e margem dos guardiões. No desktop, manter o painel redimensionável e usar a área liberada quando recolhido; no mobile, mapa como área principal e doca/painéis sob demanda. Investigar carregamento do SVG/GLB e distinguir mapa 2D de projeção 3D.
- **Preservar e validar:** Não mover casas ou alvos, alterar dados/regras nem esticar a arte. Validar pan, órbita, pinça, alternância Atlas, seleção de casas e turno preservado.

### 04 — Câmara
- **Ponto de intervenção:** src/components/EncounterChamber.tsx; MatchLayers.tsx; cardMotion.css; src/LocalGame.tsx.
- **Como mudar:** Inspecionar primeiro o estado da carta e do vídeo. Quando não houver mídia lateral legítima, usar uma coluna central com a carta ampliada dentro do espaço disponível; quando houver vídeo, usar duas colunas com proporções flexíveis. Em mobile empilhar com ações sempre alcançáveis; utilizar estados loading/ready/error em vez de caixa vazia. Informações adicionais sob demanda.
- **Preservar e validar:** Preservar verso e frente originais, etapas sorteio/revelação/resolução, pistas ocultas e validação do mestre. Testar 5 baralhos e fechar/retomar; não reabrir toda a interface aprovada.

### 05 — Atlas
- **Ponto de intervenção:** src/components/PhysicalBoards.tsx; BoardViewport.tsx; domainAtlas.css; src/LocalGame.tsx e OnlineRoom.tsx.
- **Como mudar:** Ajustar o container ao espaço disponível com escala proporcional ao viewBox 1888×1335. Manter legenda e filtros compactos acima ou ao lado, sem cobrir células. Em mobile, permitir ampliar e navegar pelo tabuleiro; detalhe do elemento em fluxo vertical ou painel sob demanda. Não rasterizar novamente a arte.
- **Preservar e validar:** Conferir 118 elementos, 50 jogáveis, estados livres/ocupados, guardiões, filtros e retorno à Arena; nenhuma mudança de regras.

### 06 — Progresso
- **Ponto de intervenção:** src/components/FamilyProgress.tsx; MatchLayers.tsx; DomainAtlas.tsx; domainAtlas.css.
- **Como mudar:** Reorganizar cabeçalho com guardião e progresso total; preservar abas Famílias/Histórico. Usar grade de famílias com colunas adaptáveis conforme largura do painel, barras proporcionais e resumo da família mais próxima. No mobile, painel rolável sem ocultar ações de fechar; ajustar largura no desktop apenas após medir impacto na Arena. Resultado final mantém modal próprio.
- **Preservar e validar:** Não replicar Atlas nem inventar métricas. Testar seleção de jogadores, histórico vazio/preenchido, duelo, vitória e reabertura do painel.

### 07 — Biblioteca
- **Ponto de intervenção:** src/App.tsx; components/cardLibrary.css; CardDetail.tsx; MediaCardArt.tsx.
- **Como mudar:** Manter rail de filtros e grade adaptável, com dimensões mínimas das cartas e proporção original. Em largura pequena, manter filtros acessíveis sem ocupar a área de leitura. No detalhe, preservar arte central, ampliar/reduzir e painéis Libras/Informações sob demanda. Se houver mídia não carregada, corrigir lazy loading e fallback antes de mudar layout.
- **Preservar e validar:** Consulta pública, não coleção pessoal. Testar nomes químicos, cinco baralhos, busca vazia, navegação anterior/próxima, zoom, vídeo e foco de retorno.

### 08 — Manuário
- **Ponto de intervenção:** src/components/LibrasManual.tsx; librasManual.css; gameHeaderUnified.css (PR #41).
- **Como mudar:** Preservar modos Consultar/Praticar. Em desktop, catálogo à esquerda e player na área principal; em retrato, seleção de elemento em diálogo e vídeo prioritário; em paisagem, respeitar cabeçalho de até 50 px, vídeo de pelo menos 180 px e controles na área visível. Exibir feedback de carregamento/erro e repetir vídeo sem perder seleção.
- **Preservar e validar:** Preservar 50 clipes e associações. Manter alvos 44 px, pista B e identificação sem vazamento de resposta. A revisão linguística é independente.

### 09 — Tutorial
- **Ponto de intervenção:** src/App.tsx (rota Tutorial, estado step); proposta: extrair componente Tutorial e CSS próprio.
- **Como mudar:** Criar quatro painéis com indicador de etapa 1–4, ilustração oficial e mensagem curta. Etapa 1: guardiões e preparação; 2: dados e percurso; 3: encontro e carta; 4: família completa e vitória. Desktop com demonstração visual à esquerda e explicação/ações à direita; mobile empilhado com navegação anterior/próximo e conclusão para Jogar. Usar componentes reais em demonstrações não mutáveis; partida guiada é projeto posterior sujeito a aprovação.
- **Preservar e validar:** Preservar regras atuais. Não iniciar partida real nem consumir carta durante tutorial. Testar todas as etapas, voltar e concluir; protótipo visual aprovado antes do desenvolvimento.

### 10 — História
- **Ponto de intervenção:** src/pages/History.tsx; history.css; src/game/expeditions.ts.
- **Como mudar:** Não remodelar. Somente verificar integração do cabeçalho, focos e regressões. Adicionar futuras narrativas e artes ao catálogo após aprovação específica, sem alterar a composição compacta, nem abrir todos os capítulos por padrão.
- **Preservar e validar:** 12 testes/72 capturas na homologação; manter arte, três coleções e capítulos exclusivos. Sem nova remodelação por este inventário.

### 11 — Perfil
- **Ponto de intervenção:** src/App.tsx (rota Perfil); components/PhysicalBoards.tsx (Guardian e GuardianPicker); proposta: CSS/componente próprio.
- **Como mudar:** Desktop: painel principal com gravura ampliada do guardião escolhido, nome e formulário; painel secundário com quatro opções oficiais selecionáveis. Mobile: guardião em destaque, nome editável e opções em grade 2×2. Usar seleção clara por borda/ícone e rótulo acessível; reutilizar armazenamento local já existente. Explicitar que é perfil deste aparelho.
- **Preservar e validar:** Não criar conta, inventário ou estatística fictícia. Testar nome até 32 caracteres, troca de guardião, persistência, foco e reflexão no cabeçalho.

### 12 — Configurações
- **Ponto de intervenção:** src/App.tsx (rota Configurações); components/Accessibility.tsx; proposta: CSS/componente próprio.
- **Como mudar:** Organizar preferências em seções: Visualização da mesa (opção de perspectiva existente) e Acessibilidade (atalho ao painel global). Usar linhas com título, breve descrição e controle à direita; mobile em coluna, controles de toque amplos. Não duplicar switches do painel global nem criar opções sem implementação. Seções adicionais apenas após inventário e aprovação.
- **Preservar e validar:** Testar armazenamento local e efeito da perspectiva na mesa online, abertura/fechamento do painel de acessibilidade, contraste e responsividade.
