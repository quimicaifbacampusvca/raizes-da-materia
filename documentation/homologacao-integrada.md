# Homologação integrada — 295 capturas / 302 registros
Base main: 715fede991e2dc78870208b3b2de548f55532f47 (PR 44 e 45 incorporados). Candidato integra as alterações P00–P14 de PR 43 (eabc467a96d7c5fd71297d72bb2c3f666d638967) e refinamentos compatíveis 46–49. Não é aprovação visual. Nenhum merge automático.
Fonte: plano-geral-implementacao-interface.md, manifesto e 25 grupos. A unidade de implementação é componente compartilhado, não PNG.

| Pacote | Arquivos principais | Escopo do candidato |
|---|---|---|
| P00 | GameHeader.tsx, gameHeaderUnified.css, App, LocalGame, OnlineRoom | Cabeçalho aprovado, convite e exceção Início preservados |
| P01 | Arena, PhysicalBoards, BoardViewport, visual-media, inventário | Proporção, prontidão, diagnósticos e correção da prévia |
| P02 | LocalGame, arenaWorkspace | Área independente, zoom e painéis |
| P03 | PhysicalBoards, BoardViewport, domainAtlas | Atlas de consulta e partida; barra local e filtro em paisagem |
| P04 | OnlineRoom, onlineWorkspace | Painéis/doca, arte 3D e área do Atlas |
| P05 | EncounterChamber, LibrasVideo, ChallengeCard | Carta central, mídia, rodapé, permissões preservadas |
| P06 | LocalGame, OnlineRoom, App | Prévia, entrada, convite, lobby; correção de geometria desktop |
| P07 | domainAtlas, FamilyProgress existente | Largura coerente, histórico, resultado preservado |
| P08 | homeLayout, playModes, App, header | Main 44/45 preservada, aliases e menu |
| P09 | MediaCardArt, CardDetail, cardLibrary, visual.spec | Catálogo, carregamento e imagens completas |
| P10 | LibrasManual, librasManual.css | Composição e player preservados; título e prontidão |
| P11 | FieldGuide, fieldGuide.css | Quatro etapas e regras |
| P12 | App, Accessibility, GameHeader | Perfil, preferências reais, foco |
| P13 | App, PhysicalBoards | Materiais e arte |
| P14 | History, ExpeditionPicker | História e catálogo; mapas sem homologação continuam indisponíveis |

## Regressões conhecidas do PR 43
- Prévia local desktop 1440×900: cadeia de contêineres herdava dimensões da partida; explicitada altura intrínseca e flex fora da partida.
- Teste partida local sem Supabase: mobile inicia recolhido por intenção, teste agora abre, verifica e segue jogando.
- Reconciliação: PR45 altura dos portais ajustada com correção do PR43; PR48 slot incorporado sem perder consultation; filtros não ocupam duas colunas concorrentes; largura do painel P07 usa mesma variável da área reservada.
- O workflow tela a tela mantém nomes e referência PR42 para 295 pares, extras e medições em 3 navegadores. Não confundir cobertura de arquivos com aprovação. Verificar após execução.
- Teste real multiplayer em dispositivos distintos, revisão linguística de sinais e mapas regionais/químicos homologados são pendências separadas.


## P0 obrigatório — paridade funcional local/online (09/12/2026)
A versão local é referência de regras, arte e fluxo. A online compartilha apresentação e catálogo sem duplicar o motor de regras do servidor. PR 50 não deve ser mesclado apenas por passar a galeria.

| Fluxo | Critério de fechamento |
|---|---|
| Preparação e lobby | Mesmo padrão visual; criar/entrar e mestre são diferenças intencionais. |
| Arena e Atlas | 4:3 800×600 e 1024×768, 16:9 1280×720 e 1920×1080, mapa livre e CTA acessível; controles 44px. |
| Cinco baralhos | Mesmos versos e artes; contagens reais do servidor, sem inventar números. |
| Investigação B | Carta oficial, pistas e vídeo em todas as telas; apenas jogador da vez responde; gabarito reservado ao mestre. |
| Conquista A | Arte oficial após confirmação do domínio pelo servidor, inclusive para outros participantes; Atlas atualizado e sem duplicação. |
| Efeitos | Cotidiano, Desafio, Acontecimento, reserva e movimento encadeado; mesma regra e resultado para todos. |
| Santuários | Conhecimento: família e uma carta oculta; Transformação: duelo e transferência; chegada/retorno conforme regra local. |
| Turno e vitória | Sem pular resolução pendente; vitória por família, reconexão e persistência. |

Primeira entrega: aviso online de conquista usa a arte A do catálogo oficial após mudança em game_claims; fallback para símbolo. Teste novo de cinco contextos independentes com backend simulado: el_H, B08, S108, papéis, chat, veredito e confirmação da arte A. Cobertura adicionada de 800×600 e 1280×720 à suíte online. Não comprova RLS, Realtime, persistência ou funcionamento ao vivo. Próximas etapas: contagem de baralhos, paridade da Câmara e efeitos/santuários, ajustes de layout e partida real em ambiente controlado com quatro guardiões + mestre. Não alterar produção nem habilitar expansões nesta etapa.


## Rodada visual cf0469f — prioridade P0
Conferência 48333407910: 295/295 pares, 302 registros e 465 complementares. Chromium e Firefox: 175 testes multiplayer aprovados cada, incluindo cinco contextos simulados; WebKit ainda em execução na consulta inicial. Amostra real: Arena 800×600 reprovada (painel ocupa altura e corta CTA); 1024×768 e 1280×720 aprovadas com ressalvas; 1920×1080 aprovada na amostra. Câmara 800×600 e 1280×720 requer acesso mais visível aos dados e vídeo; preparação 667×375 exige formulário antes da dobra. Galeria anterior vs atual: três capturas locais iguais, 800×600 apenas 0,011% dos pixels alterados; commit anterior era de testes.
Implementação nesta rodada: painel lateral local em paisagem 4:3 600–899px; trilho online também em 1024px; componente AtlasFilters compartilhado com filtro da vez para mestre; preparação em duas colunas nas paisagens baixas; ajuste da altura da carta e paleta verde da Câmara online. Novas evidências de 800×600, 1024×768, 1280×720, 1920×1080 no online, teste do CTA local e capturas dos cinco papéis. Não confundir implementação com aprovação visual. Chat recolhível, contagens reais de baralho, experiência completa A/B e equivalência de regras e partida real ainda pendentes. Nenhuma alteração ao banco de produção.


## Configuração aprovada pelo responsável — próxima rodada PR50
- Mobile prioritário 9:16: doca superior de mapa/Atlas/visualização, doca inferior de funções, seleção substitui integralmente a área central em retrato. O modo paisagem compacto continua como compatibilidade. Ações devolvem ao mapa na fase de movimento; progresso e mestre ocupam a área central local em retrato.
- Desktop 16:9: barra esquerda fixa de mapa, barra direita de ícones e alça incorporada; painel recolhível, trilho oficial de baralhos preservado; zoom plano em faixa à esquerda, filtros Atlas contextuais. Online inclui navegação de progresso e mestre.
- Câmara: indicador compartilhado e compacto de três fases; chat remoto recolhível, gabarito e RPCs restritos ao mestre, carta A após veredito correto; sorteio remoto continua determinado pelo servidor (sem nova fase de banco), nunca sorteado independentemente no cliente. Sem alteração às migrações.
- Rodada anterior 4a341a7: multiplayer aprovado; conferência falhou em geometria da preparação 667×375 porque teste ainda esperava empilhamento, alterado para verificar colunas reais; WebKit Libras S068.mp4 decodificou mas excedeu prazo de reprodução (49/50), manter auditoria e investigar se repetir. Não declarar homologação até inspecionar as capturas e verificar todos os workflows. Contagens reais de efeitos, integração completa das regras e teste ao vivo ainda pendentes.


### Correção da rodada f3fa1b5
Chromium da conferência 48343381883: 53 aprovados, 7 falhas na seleção Tabela, por dois controles acessíveis simultâneos. Montar apenas a navegação apropriada à media query; manter compatibilidade em paisagem compacta. Testes exigem unicidade dos dois controles e alternância após redimensionamento. Sem redução de critérios nem alteração de regras/RPCs.


### Auditoria de seletores e fluxo — f3977b1
Logs Firefox: 14 falhas na Câmara e 14 na validação integrada (13 casos da Câmara repetidos e um percurso por toque). A maioria interrompia o percurso antes de abrir a carta porque o teste esperava Movimentação na aba Ações quando a interface já havia retornado ao mapa central. Criado helper de navegação que exige o mapa visível e Ações oculto no retrato, com clique nos destinos reais; paisagem/desktop mantêm verificação das ações. Atualizadas referências de diálogo no cabeçalho e progresso online em aba própria, com testes de expansão e alcance. Não mascarar falhas de geometria, mídias, permissões ou efeitos; validar novamente todos os navegadores.


### Rodada 566953d — sincronização da captura visual
Câmara e Telas 3/4/5 aprovadas. Auditoria visual: WebKit 187/190 e Firefox 185/190, inventário depois/rotas Chromium 83/85. Todos os dez erros registrados nesses três jobs ocorreram na expectativa de Movimentação após lançamento, quando o teste reabria Ações antes de a transição automática finalizar. Usar helper compartilhado que aguarda o fim do modal e confirma o workspace correto, inclusive mesa 3D com destino acessível. Capturar o mapa após resultado e só então consultar Ações; preservar checagem de alcance e geometria. Jogar — três modalidades cancelado no WebKit, não classificar como falha funcional. Sem modificação no jogo.


### Rodada 5984044 — correções finais de contraste e geometria
9/12 workflows aprovados. Câmara, multiplayer, Arena, Telas 3/4/5 e vídeos passaram nos três navegadores. Auditoria visual: 190 testes de navegação aprovados por navegador, mas alternativas da Câmara online com contraste 2,4:1 (mínimo 4,5:1); corrigido fundo opaco verde e texto creme, seleção dourada com texto escuro, estado somente leitura sem redução de opacidade, textos escuros nos avisos claros. Acrescentada verificação de contraste no estado selecionado. Conferência: Firefox 59/61, altura 43,999984741 px nas entradas 667×375 e 801×500; controles agora min-height 45px e box-sizing border-box, preservado limite de teste 44px. Tela 8 Chromium cancelado; nova execução necessária. Galeria 295/295 pares, 302 registros, 584 complementares. Sem alteração de regras/RPCs; não concluir homologação até verificar resultados e inspeção visual.


### Microajustes após inspeção 36ebd06
Conferência aprovada 8/8 jobs, 295/295 pares, 588 complementares. Auditoria de contraste e Tela 8 aprovadas; Arena 3D cancelada. Preservar layouts: ordem da doca online Ações/Cartas/Jogadores/Progresso/Mestre e mesmo ícone de ações local (Dados local permanece específico); preparação online com ícones; cartas maiores na área central em retrato; nomes sem truncamento; Câmara online com Libras recolhida por padrão e opções ao lado da carta no desktop quando disponível, sem mudar fluxo remoto. Testes abrem e recolhem a mídia por controle acessível, preservam validação dos clipes e contraste e capturam estado padrão. Nenhuma mudança no servidor ou nas regras. Nova rodada requer inspeção visual antes de integrar.


### Simplificação da Câmara — pistas sem menu redundante
A pedido do responsável, remover o menu visual Três pistas na investigação online, tanto no retrato quanto na paisagem. A carta B permanece como fonte principal, com ampliação e Libras recolhível. Vincular a descrição original da carta à imagem com aria-describedby e manter o texto apenas visualmente oculto; se a imagem falhar, exibir automaticamente a mesma descrição, sem revelar gabarito. Local já não possui o menu; manter sua contingência e disponibilizar a descrição aos leitores de tela. Testes verificam ausência do menu, descrição acessível, media, contraste, permissões e falha de arte em 360×640 e 1280×720. Nenhuma alteração nas regras nem nas permissões do mestre. Nova rodada sobre o commit atualizado.


### Correção de regressões — rodada a172a29
Arena mobile: seis dimensões em retrato falharam repetidamente nos três motores porque o microajuste 68e3b48 aplicava display:grid às ações mesmo com Jogadores selecionado; limitar a regra ao estado data-mobile-panel=actions e manter a assertiva de exclusividade, acrescentando verificação CSS. Arena espacial: teste Chromium 390 tentava localizar o marcador enquanto a Câmara aberta tornava o fundo inacessível; pausar e retornar ao tabuleiro visível antes de verificar posição, sem relaxar o critério. Contingência online: fixture usava el_Cu (não oficial) ao interceptar B08.webp; usar el_H oficial e confirmar que a requisição foi interceptada antes de validar descrição, ausência de gabarito e resposta acessível. Remoção de Três pistas preservada. As baterias ainda em execução podem revelar outras ocorrências; nova rodada necessária antes da aprovação.
