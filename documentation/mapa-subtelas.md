# Mapa das subtelas de Raízes da Matéria

| Área da referência | Fluxo observado | Correspondência no Raízes | Cobertura |
|---|---|---|---|
| Entrada e perfil | Entrar, recuperar acesso, cadastro, trocar ícone | Convite de sala, identidade anônima e escolha de guardião | Parcial |
| Baralhos | Meus baralhos, criar, usar um pronto, copiar e editar | Consulta aos cinco conjuntos oficiais e editor de conjuntos pessoais de estudo, com cópia e exclusão local | Parcial: conjuntos pessoais não alteram partidas |
| Coleção | Cartas, tapetes, versos, ícones, filtros, inspeção | Cartas pesquisáveis, árvore e Atlas, três versos e guardiões selecionáveis | Disponível com materiais do Raízes |
| Inventário | Pacotes e cartas | Favoritos locais com inspeção | Parcial |
| Descobertas | Achados revelados e posições ocultas | Cartas examinadas no aparelho | Parcial |
| Amigos | Enviar solicitação e listar amigos | Entrar por código | Sem lista persistente |
| Loja | Pacotes, tapetes, versos, ícones, moeda | Catálogo gratuito com quatro categorias | Sem economia |
| Missões | Diárias, semanais e conquistas | Progresso por baralho examinado | Parcial |
| Configurações | Conta, idioma e volumes de áudio | Preferência de vista da árvore | Parcial |
| Tutorial | Lições | Introdução em quatro passos | Parcial |
| Casual | Público, amigos ou link | Mesa local, criar sala, entrar por convite, espera e início pelo mestre | Sem lista pública |
| Contra bot e prática | Configurar baralhos, primeiro jogador, velocidade, mesa; praticar com painel | Modo de teste local; aprendizagem no Tutorial | Sem adversário automático |
| História | Sequência de adversários | Três capítulos e acesso à partida local | Sem campanha de adversários |
| Classificação | Fila competitiva e placar | Acesso à sala e contagem de domínios na partida | Sem fila ou ranking entre partidas |
| Preparação e mesa | Preparar, iniciar, mesa 2D ou 3D, inspecionar cartas, ações do turno e registro | Guardiões, Yggdrasil, Atlas, cartas, ações do mestre e vista em perspectiva compartilhada entre mesa local e online | Equivalência de ponta a ponta pendente |

O mapa cobre os caminhos identificados na navegação. Fluxos posteriores a compras, solicitações sociais ou partidas competitivas ainda precisam de verificação.

## Etapa de paridade — 04/12/2026

A navegação de modos ganhou descrições, e a mesa local passou a compartilhar o componente Arena, mantendo o mesmo estado de partida ao alternar entre perspectivas. Os conjuntos de estudo são locais e não substituem os baralhos oficiais. O acesso à referência nesta sessão retornou apenas o login; o restante do mapa é baseado no levantamento anterior, ainda sujeito a nova conferência autenticada. A arena é uma projeção CSS, não um motor 3D com modelos volumétricos.

## Remodelação do lobby e subtelas
- Menu inicial com navegação lateral agrupada, topo com perfil, herói de Yggdrasil e acessos rápidos aos modos e acervo.
- Em telas estreitas, menu expansível e painéis adaptáveis, mantendo acesso às mesmas rotas.
- Perfil e progresso de coleção locais; sem simulação de contas, moedas ou conquistas remotas.
- Cabeçalhos e linguagem visual compartilhados nas rotas externas à partida; coleção com busca, contagem e estado vazio.
- Testes em 320, 390, 768 e 1440 px, com capturas do lobby e persistência do perfil.
- A referência externa não pôde ser aberta nesta sessão: a composição é uma interpretação do mapa anterior e não uma reprodução autenticada conferida pixel a pixel. A interface interna das partidas local e online ainda utiliza os respectivos componentes anteriores.

## Menu V3 — revisão de composição
A estrutura de dashboard da etapa anterior foi substituída: duas entradas ilustradas dominantes (Baralhos e Jogar), atalhos de Coleção, Inventário, Descobertas e Amigos, perfil no topo e menu expansível em vez de barra lateral permanente. Jogar e Casual usam uma seleção visual de modalidades. Contra bot aparece somente como indisponível; não há simulação de funcionalidade.
A referência externa não abriu nesta sessão, inclusive a URL de login. O relato público do autor confirma tutorial, bot, história, ranked, casual e mesas 2D/3D, mas não comprova a composição da tela inicial. A V3 é uma proposta baseada no mapa registrado e na rejeição do dashboard anterior, ainda sujeita à comparação com captura autenticada do original. Não houve mudanças nas regras nem no backend.

## Revisão V4 — objetivos do Raízes, não propriedade de cartas
O objetivo normativo é completar uma família de elementos jogáveis durante a partida (grupos 1, 2 e 13–18). O Atlas tem 118 elementos, dos quais 50 estão em disputa. A biblioteca atual contém 136 cartas: 50 A, 50 B e 12 de cada conjunto de Cotidiano, Desafio e Acontecimento. O catálogo é exclusivamente de consulta; não há criação, cópia, favoritos, compra, inventário de cartas nem progresso de propriedade. Dados locais antigos de conjuntos não são apagados, mas não são usados na interface. A reserva de A04 durante a partida é mantida pelas regras existentes.
- Início: Jogar e Baralhos, com objetivo explícito; atalhos Atlas, Libras, Materiais e Regras.
- Jogar: mesa local, sala online e tutorial. Bot e classificação competitiva não aparecem como modos disponíveis.
- Baralhos: cinco categorias oficiais, consulta individual, busca e leitura das artes. Antigas rotas de baralho pessoal apontam para consulta.
- Atlas: tabela de referência sem domínios persistentes; oito famílias jogáveis listadas.
- Libras: consulta da carta B e prática de identificação com revelação da carta A correspondente. Sinais-termo independentes ainda não integrados.
- Materiais: tabuleiros e guardiões para consulta. Perfil local e configuração permanecem separados.
- Regras: condição de vitória, preparação, movimento, identificação, efeitos, santuários e encerramento.
As telas internas da partida e o backend não foram modificados nesta etapa; os testes de consulta, Atlas, Libras e navegação substituem os testes de criação de baralhos pessoais.

## Preparação e sala de espera — etapa posterior à V4 aprovada
A mesa local ganhou nomes de participantes, seleção exclusiva dos guardiões, prévia do tabuleiro e opções de teste separadas da configuração normal. A vitória rápida permanece desativada por padrão. O ingresso online mantém as RPCs existentes e distingue mestre e jogador; a sala de espera apresenta as quatro vagas, código de convite e início autorizado pelo mestre. O tabuleiro e sua doca aparecem quando a partida começa. O perfil local sugere o apelido para ingresso online. Não há confirmação individual de prontidão nem nova regra de quantidade mínima: o comportamento do servidor foi preservado. Foram adicionados testes em 320, 390 e 1440 px, com backend mockado no fluxo online. A arena 3D volumétrica continua pendente.

## Arena espacial — etapa posterior à preparação
- Mesa com faces geométricas CSS 3D, baralhos compartilhados, peões com bases e retratos oficiais, transição de posição e destinos autorizados destacados.
- Câmera orbital com rotação, inclinação, zoom, deslocamento, vista superior e reset. O modo plano permanece disponível.
- Painel de famílias em ambos os modos, derivado dos domínios reais da partida, sem persistência de propriedade; consulta por guardião com estados livre, conquistado e ocupado.
- Revelação de cartas de efeito local reutiliza a animação já presente na modalidade online; validação e efeitos continuam autoritativos.
- Testes Playwright em 320, 390 e 1440 px; redução de movimento respeitada. CSS 3D não é WebGL nem modelagem volumétrica dos animais. Ainda não há homologação visual nem teste multiplayer em aparelhos reais.

### Identidade oficial e correção de movimento
Arte transparente aprovada em 04/12/2026, derivada do arquivo emblema_dourado_raízes_da_matéria.png; versão PNG otimizada de 128 px incorporada ao repositório e usada no cabeçalho, início, mesa local, ingresso e sala online e favicon. A lista de destinos da arena permanece visível também em desktop, sobrepondo a regra global que a ocultava. Os modelos 3D externos ainda são candidatos de pesquisa e não estão integrados; a arena continua CSS 3D com retratos. Não houve mudança nas regras nem nas RPCs.

## Workspace da mesa local
Tabuleiros Yggdrasil e Atlas alternáveis na área central sem reiniciar turno. Lateral direita ajustável em largura e altura por arraste ou teclado, recolhível, com jogadores, dados, ações e progresso. Mobile usa fluxo vertical. Contraste de fundo e texto corrigido. Cinco pilhas compartilhadas no mapa plano e arena espacial: A (elementos), B (Libras), C, D e Acontecimento. Capas A/B digitais provisórias com logo oficial, pois não há arquivos de verso específicos no repositório. As pilhas são indicadores, não permitem sorteios arbitrários. A validação de identificação continua pelo mestre com cartas físicas. Modelos 3D reais continuam pendentes.

## Dados animados compartilhados
Duas geometrias CSS 3D com seis faces, pips numéricos e setas de avanço (3), retorno (2), escolha (1). A animação apresenta giro, salto, sombra, desaceleração e leitura final, com redução de movimento respeitada. Na raiz ou fim de caminho, o sentido é obrigatório e o dado direcional não é apresentado como sorteado. Local: resultado gerado pelo motor e ações liberadas após a animação, efeitos preservados; online: apenas a RPC decide, observadores animam transição ready → moving quando recebem atualização; não há sincronização quadro a quadro nem reconstrução de uma face física aleatória não fornecida pelo servidor. Tabuleiro legado mantém apenas distância.

## Encaixe da área útil do tabuleiro
O workspace local passa a preencher a altura disponível após o cabeçalho; o mapa inteiro usa a área efetivamente livre, preservando proporções. Em mesas largas, a doca dos cinco baralhos ocupa uma coluna lateral interna, em vez de consumir altura abaixo da árvore. A ampliação continua acessível. Telas estreitas/baixas usam fluxo vertical, sem cortar casas. Contraste do tema escuro e texto dos jogadores reforçado. A auditoria visual automatizada separada gera capturas e resultados de contraste por navegador e resolução; imagens das cartas e mapas exigem revisão visual adicional.

## Revisão editorial e capas oficiais
Versos de A (Conquista) e B (Investigação) extraídos da segunda página dos PDFs oficiais Baralho_A_A4_frente_e_verso.pdf e Baralho_B_A4_frente_e_verso.pdf, na pasta 01 - Baralhos A e B do Drive. Miniaturas WebP de 128 × 219 px para a bancada e catálogo; a arte permanece a mesma, inclusive a identidade impressa. Substituem as capas provisórias em ambas as visualizações da mesa. Textos de abertura, consulta, perfil, tutorial, instruções dos dados, encontros, identificação, santuários e ingresso online foram revisados para distinguir a ação do guardião da validação pelo mestre. Não foram modificadas regras ou cartas oficiais.

## Simplificação da navegação
A modalidade Treino foi removida; Jogar oferece somente Mesa local, Mesa online e Tutorial. O Tutorial existente permanece, e o endereço legado #Treino redireciona para #Tutorial. Uma futura partida guiada será avaliada separadamente.

## Seleção de expedições (primeira etapa)
Jogar → Mesa local ou Mesa online → Escolha a expedição. Yggdrasil é a única expedição habilitada; as cinco regionais do Brasil estão catalogadas para consulta, sem reutilizar os guardiões mitológicos. História da Química permanece em elaboração. Na mesa online, entrada por convite pula a escolha; por enquanto o servidor só opera Yggdrasil. A expansão futura exige ID e versão do mapa autoritativos na sala, grafo, validação das casas, guardiões próprios e sincronização. A seleção inicial não modifica o motor nem grava uma escolha inexistente no servidor.

### Refinamento visual do seletor
Em telas compactas, a lista de mapas é a única vista inicial. Cada opção abre um diálogo nativo acessível com mapa, destinos, guardiões e ação de continuar fixa; fechamento por botão ou Escape restaura o foco. Desktop mantém catálogo e prévia lado a lado. Paisagem curta utiliza o mesmo diálogo. A arte regional continua pendente de importação.

### Convenção de ícones funcionais
Todos os controles de fechamento de diálogos usam X (UiIcon x). Recolhimento lateral usa chevron na direção do recolhimento; reabertura usa a direção inversa. Painéis inferiores usam chevron-down; expansão de conteúdo inline usa chevron-down e recolhimento chevron-up. Ampliar/reduzir usa os cantos convencionais maximize/minimize. Manter aria-label, title quando útil, foco e comportamento; não substituir ícones funcionais por runas, emblemas ou ornamentos. A decoração permanece reservada às artes e à narrativa.

### Organização visual — seletor de expedições
Lista com status curto e legível, prévia de mapa sem sobreposição, informações agrupadas em Sobre, Guardiões e Santuários/Destinos. Modal com cabeçalho e ação fixos e corpo rolável; em paisagem, imagem inteira e informações lado a lado. Teste geométrico verifica limites da imagem, separação entre mapa e informações, status e alcance do último destino.

## Tela 10 — História das expedições
A rota História usa um componente independente, `src/pages/History.tsx`, com as coleções Mitológica, Raízes do Brasil e História da Química. Consulta narrativa separada da escolha de partida; os dados de territórios, destinos, disponibilidade e guardiões vêm do catálogo compartilhado. Os três capítulos originais foram adaptados como narrativa ficcional de Yggdrasil. Os cinco territórios brasileiros exibem os destinos já cadastrados, sem inventar guardiões, fatos históricos ou artes ausentes. Mapas históricos em desenvolvimento aparecem como coleção, sem inventar títulos. A Tela 1, Tutorial, motor e servidor permanecem inalterados. Testes dedicados em 320×640, 390×844, 844×390 e 1440×900, três navegadores, contraste, geometria e navegação.

## P11 — Tutorial interativo
Substituição das quatro lições por dez exercícios guiados e isolados. Orientação contextual exclusiva da rota Tutorial, componentes e artes compartilhados, progresso e reinício, sem partidas reais nem persistência de resultados. Ver `documentation/tutorial-p11.md`. Homologação em oito dimensões e três navegadores pendente.
