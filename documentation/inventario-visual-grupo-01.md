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
