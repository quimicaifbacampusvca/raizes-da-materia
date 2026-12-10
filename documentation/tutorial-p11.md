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

## Segunda rodada — consistência dos testes históricos
- O primeiro commit passou nos três jobs específicos do P11. A conferência global falhou porque inventory.audit.ts, play-modes.audit.ts e screen-review.audit.ts ainda esperavam quatro páginas estáticas; a galeria perdeu oito pares.
- Centralizado o percurso real dos dez exercícios em tests/fixtures/guided-tutorial.ts, usado na matriz focalizada e nas três auditorias. Mantidos os caminhos históricos do manifesto por tema: 1 preparação → guardiões (nova etapa 2); 2 dados/movimento → dois dados (etapa 3); 3 identificação → resposta A na Câmara (etapa 6); 4 família → conclusão (etapa 10). São equivalências temáticas, não estados idênticos. As 15 capturas focalizadas por resolução preservam os estados adicionais.
- Inventário mantém os títulos antigos somente para conservar o caminho relativo dos 295 pares. A duração do cenário de inventário foi ajustada para percorrer dez exercícios e quatro capturas instrumentadas; as asserções e os limites individuais de interação permanecem. Não alterado o código do jogo. A nova rodada deve confirmar todos os workflows e a galeria antes de mesclar.

## Microajustes de centralização — PR 56
- Inspeção de 1897174: Câmara ancorada no canto esquerdo (1440 × 900), título e botão de fechar agrupados no centro; cabeçalho sobreposto a conteúdo em capturas longas. Corrigida exclusivamente a rota Tutorial, com CSS separado tutorialAlignment.css: modal nativo centralizado em ambos os eixos, título central e fechamento à direita, título da etapa e navegação alinhados, cabeçalho em fluxo normal, grupo de carta e explicação da etapa de casas com largura controlada. Em telas estreitas, status ocupa o espaço entre os botões sem sobreposição.
- O roteiro compartilhado verifica alinhamento do cabeçalho, título e rodapé, ausência de colisão da navegação e posição da Câmara em todas as capturas dos três estados. Mantém 48 testes focais e 360 capturas previstas, além das regressões. Não modifica regras, textos, gravuras ou animações. Os refinamentos mais amplos e a arte dourada permanecem no PR 57. A integração entre as branches será conferida após homologação.

## Homologação c98cd5d — ajuste das auditorias
- 9 workflows aprovados, 1 ignorado, 1 reprovado. Matriz responsiva completa, Atlas e Tutorial aprovados nos três navegadores; inventário e galeria comparativa também aprovados.
- Conferência tela a tela: 12 falhas por exigir sticky no cabeçalho do Tutorial, que agora usa relative para impedir sobreposição; corrigido com a mesma exceção e verificação geométrica do PR 57. Demais rotas mantêm sticky obrigatório.
- Uma falha isolada Chromium 390×844 na segunda abertura da confirmação de saída de sala. Causa não comprovada. A auditoria passa a aguardar desmontagem da primeira confirmação e fechamento do menu antes de verificar a nova confirmação. Não elimina asserções nem altera aplicação. Se persistir, investigar transição dos diálogos nativos e evidências do cenário. Sem merge automático.

## Ocupação do viewport — revisão visual do PR 56
- A inspeção de 60d5887 mostrou palco comprimido no topo, mapa pequeno e carta cortada na Câmara em paisagem. O Tutorial passa a preencher a altura útil por flex/grid, com rodapé no fim quando há espaço, orientação lateral mais estreita, mapa ampliado e controles próximos, quatro guardiões em linha no desktop e dois por linha no retrato, família em grade regular. Remove-se visualmente apenas a introdução redundante desta rota; a orientação contextual e as regras continuam intactas.
- Câmara do Tutorial em paisagem usa altura do viewport e área interna para dimensionar a carta inteira; controles e detalhes fechados lado a lado. Zoom, mídia expandida e telas pequenas mantêm rolagem acessível. Nenhuma alteração na Câmara das partidas, nos GLBs ou nas gravuras (PR 57).
- Testes focalizados verificam ocupação do palco e rodapé em desktop, altura do mapa e carta inteira no modo paisagem. Acrescentadas capturas de viewport nos estados objetivo, guardião, percurso e três fases da Câmara; permanecem as capturas completas e o percurso real. Validação pendente; não mesclar automaticamente.

## Estabilização dos runners de CI
- Logs dos PRs 56 e 57 registram erros APT (código 100) na instalação Playwright em ubuntu-latest (26.04), antes da execução dos testes. Fixado ubuntu-24.04 nos workflows que instalam Playwright; Histórico já utilizava a versão 24.04. Preservados cenários, asserções, navegadores e artefatos. Não é correção da falha de reprodução de Libras; a nova bateria deve confirmar esse cenário separadamente.

## Homologação visual — b2e010d (10/12/2026)
- Bateria encerrada: 13 workflows aprovados, 2 ignorados, nenhum reprovado. Tutorial P11, responsividade, Atlas, conferência de telas e reprodução de Libras aprovados em Chromium, Firefox e WebKit.
- Revisão manual de 36 capturas selecionadas do Chromium, cobrindo as dez etapas e três formatos de tela. A ocupação do espaço melhorou; a centralização e a exibição integral da carta em paisagem foram observadas.
- Decisão do responsável pelo projeto: os refinamentos geométricos abaixo não são impeditivos para a etapa atual. Registrar no backlog, sem implementar agora e sem exigir nova rodada de layout para o PR 56.

| ID | Refinamento futuro | Critério de verificação |
| --- | --- | --- |
| P11-G01 | Ajustar a altura/enquadramento do mapa Yggdrasil | Melhorar a coexistência do mapa e da navegação no desktop e em paisagem, preservando rolagem natural em telas pequenas. |
| P11-G02 | Ampliar a carta na Câmara de Revelação em paisagem | Melhorar legibilidade sem cortar a arte, ocultar controles ou alterar a proporção original. |
| P11-G03 | Redimensionar os dados no desktop | Aproveitar a área disponível sem interferir na leitura das faces nem nas ações. |
| P11-G04 | Refinar proporção entre carta e descrição nos exercícios de encontros | Equilibrar a distribuição visual sem perder legibilidade nem acesso às respostas. |

- Estado dos quatro itens: pendentes, prioridade futura/não bloqueante, sem prazo definido. Ao retomá-los, comparar capturas antes/depois e manter a matriz de oito resoluções por três navegadores.
- Refinamentos didáticos e identidade visual dos guardiões/santuários permanecem separados no escopo do PR 57; não são considerados concluídos por este registro.
- Este registro não altera a implementação, não dispensa as verificações funcionais e não autoriza merge automático.
