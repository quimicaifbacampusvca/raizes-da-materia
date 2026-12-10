# P11 — Tutorial interativo (PR 56)
Base: main 7392beab, após PR 55. O P11 passa de quatro páginas estáticas a dez exercícios guiados, com progresso, reinício e retorno. P00–P14 não são declaradas integralmente homologadas por esta mudança.

## Comportamento
- Orientação contextual em balão adjacente à ação, progressão bloqueada até cumprir cada exercício; revisão das etapas anteriores permitida.
- Componentes e artes oficiais: Yggdrasil, grafo yggdrasilV2, Guardian e GuardianBoardTokens, DiceTray, cartas A/B e de efeito, EncounterChamber e LibrasVideo.
- Demonstração determinística, independente do motor de partidas, sem Supabase, persistência, alteração do perfil ou concessão de domínios reais. Não é uma partida completa nem um bot. Santuários ilustram os benefícios em cenários preparados e aplicam as funções compartilhadas de seleção e duelo. Não afirma homologação de sinal-termo.
- Dez etapas: objetivo, guardião, dados (raiz e fora dela), movimento conectado, tipos de encontro, Câmara, Libras, domínio, santuários, encerramento e vitória. Mantém regra de família, não período, e ressalva de empate do defensor.
- Mobile retrato empilha orientação e exercício; paisagem usa colunas; ícones nativos, nomes acessíveis, foco visível e alvos de 44 px (células e progresso compactos); rolagem natural sem ocultar conteúdo.
- O componente de Câmara recebe uma orientação opcional apenas no Tutorial. Partidas local/online não passam essa propriedade.

## Homologação
O workflow responsivo executa matriz específica em 8 dimensões × 3 navegadores, com dois cenários por dimensão (percurso completo e isolamento/reinício), 48 testes e 360 capturas previstas (15 por dimensão/navegador). Preserva regressões gerais e Atlas. Inspeção visual pendente. Não mesclar sem inspeção e aprovação do P11.
