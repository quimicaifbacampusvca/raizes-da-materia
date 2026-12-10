# PR 57 — refinamento visual P11 e guardiões
Base de trabalho: PR 56, commit 1897174b12d9d03f09af55a1ce688a0de1dc558b. Dependência: integrar o PR 56 primeiro. Não mesclar este PR sem validação visual e recuperação das quatro gravuras oficiais.

- Redução de textos dos balões e retornos; preservação das regras essenciais e dos dez exercícios. Um aviso de demonstração isolada no cabeçalho.
- Seleção exibe a miniatura 3D do guardião selecionado. Layout mais compacto; tabuleiro maior no desktop; grade de família regular; Câmara centralizada.
- Acabamento compartilhado ouro envelhecido nos quatro GLBs em tempo de renderização, com material metálico e base/rim dourados. Preserva geometria, animações e IDs; marcadores 2D gerados do mesmo material. Cores de identificação em outras áreas não foram removidas.
- O círculo colorido do componente Guardian e do fallback do tabuleiro foi removido. Os quatro WebP em public/peoes ainda são antigos/coloridos. Não há confirmação de acesso aos quatro originais aprovados em ouro envelhecido; nenhum foi inventado, convertido ou substituído por arte nova. A integração definitiva permanece bloqueada por essa recuperação. O atributo legacy-pending-original permite localizar o fallback.
- Testar as oito resoluções e os três navegadores, seleção 3D, fallback, geometria, foco e legibilidade. Validar acabamento nas capturas reais, não apenas atributos DOM.

## Correções do Atlas solicitadas na inspeção anterior
- Modal do Atlas físico reutiliza PhysicalAtlas, com camada de regras atuais e domínio exclusivo; centralizado no viewport, com ampliação. O WebP físico original permanece fonte histórica, não é exibido isoladamente nesse modal. Não houve reedição da arte impressa.
- Removida comparação de propriedades da ficha; propriedades científicas preservadas.
- Referência de Libras usa o índice local vigente, cruzado pelo Z e nome do arquivo, com link de origem e intervalo registrado. Sem inferir autoria, sinal-termo ou autorização. Elementos sem clipe não exibem referência audiovisual.
- Teste substitui o cenário de comparação por centralização, 118 casas, regras atualizadas, retorno de foco e referência de H. Mantém o número de testes e capturas do Atlas.

## Refinamento de ocupação P11 — segunda intervenção
Base 2ad6cd9, referência visual: 360 capturas do PR 56 (1897174). A estrutura de dez exercícios continua intacta. Removida a introdução redundante do App apenas em Tutorial; cabeçalho em fluxo normal apenas nessa rota para não sobrepor conteúdo. Palco ocupa altura útil em desktop, navegação ao fim, painel de orientação mais estreito, mídias e dados dimensionados por tipo de exercício. Em mobile retrato: grade de progresso compacta com 44px, família em células regulares (sete colunas somente onde cabem), vídeo/carta lado a lado, scroll normal quando necessário. Em paisagem: tabuleiro e ação lateral, seleção do guardião lado a lado, Câmara centralizada com carta e controles em colunas quando possível; conteúdo interno rolável sem ocultar ações. Não forçar tudo a caber em 320×568.
- Dados do Tutorial: a captura anterior do WebKit mostrou faces divergentes apesar do resultado já em repouso; para a demonstração estática, exibir somente a face sorteada, sem composição 3D das faces traseiras. Não muda os dados animados das partidas. Teste verifica a face e o sentido visíveis.
- Matriz verifica posições relativas de cabeçalho, palco, orientação, rodapé e modal, além da ausência de overflow horizontal. Preserva 360 capturas completas e acrescenta 144 capturas de viewport (6 estados por dimensão/navegador: percurso, três da Câmara, Libras e Transformação). Validação visual e funcional pendentes. Gravuras WebP douradas originais continuam pendentes.

## Integração definitiva das gravuras oficiais — terceira intervenção
- Recuperação a partir de Guardioes_pecas_fisicas_A4.pdf, com transparência e resolução preservadas na conversão WebP sem perdas. Os quatro blobs foram conferidos byte a byte pelo SHA Git e SHA-256. Substituídos apenas os quatro caminhos ativos public/peoes/*.webp; docs/ permanece distribuição legada e não é publicado por Pages Actions.
- A representação plana utiliza diretamente as gravuras aprovadas: seleção, perfil, guardiões, mapa plano, Atlas de domínios e fallback sem WebGL. Sem moldura ou pedestal sintético. Cores de identificação do assento permanecem nos contornos da interface, não sobre as gravuras.
- Mesa tridimensional mantém geometria, esqueleto, animações e material dourado dos GLBs; removidos cilindro e aro adicionados pelo renderizador compartilhado. Atributo data-pedestal=none. As capturas reais devem confirmar o resultado.
- Corrigido também o seletor ambíguo do Atlas (seleção explícita do SVG de consulta pelo nome acessível, não dos ícones), preservando as asserções de regra, centralização e referências.
- Testes verificam SHA-256, dimensões, transparência, referências locais e utilização no mapa plano e fallback. A recuperação das quatro artes foi concluída; a homologação visual e funcional ainda é necessária. Não mesclar automaticamente.

## Correção da bateria a7cbba1
- Atlas e Tutorial: três navegadores aprovados. A regressão geral e Arena não iniciaram os cenários por string de expressão regular truncada em guardians.spec.ts (linha 83), causada pela expansão indevida do marcador de substituição do JavaScript. Reconstruído o arquivo a partir da versão válida 7896bdf, preservado o teste SHA-256 e transparência; asserções de caminhos usando [.]webp e fim de string, sem duplicação do restante do arquivo.
- A auditoria global exigia position:sticky inclusive no Tutorial, cuja correção de sobreposição usa position:relative intencionalmente. Exceção restrita ao Tutorial, com teste de ausência de sobreposição; demais rotas e mesas continuam exigindo sticky. Não altera o layout aprovado.
- A instalação do Chromium na Arena falhou com código 100; nova execução necessária. Sem alteração da aplicação ou das gravuras nesta rodada.

## Restauração das miniaturas volumétricas no mapa plano
- Decisão da inspeção do PR 57: o mapa plano volta a usar a renderização transparente dos mesmos GLBs dourados da mesa espacial, pelo cache compartilhado renderGuardianToken. O cenário permanece 2D; não há pedestal nem círculo de identificação. WebP oficiais continuam preservados nos retratos, no carregamento e no fallback sem WebGL. Sem alteração de regras, coordenadas ou modelos.
- Testes de guardiões conferem os quatro marcadores em 390 e 1440 px: origem GLB renderizada (PNG 384 × 384 com transparência e conteúdo), fallback WebP quando necessário, acabamento e ausência de círculo. Capturas do mapa plano, superior e em rotação permanecem obrigatórias para inspeção. Não mesclar automaticamente.

## Integração com PR 56
Preservados os 14 workflows em Ubuntu 24.04, documentação do backlog P11-G01–G04, alinhamento, ocupação do viewport, sincronização de diálogos e união das asserções/capturas dos dois PRs. Seleção mantém prévia 3D e grade 2×2 de retratos. Os refinamentos didáticos dos três santuários serão tratados isoladamente no PR seguinte; a conclusão do tutorial permanece fora desse escopo. Inspeção anterior: 48 capturas selecionadas Chromium, 11 workflows aprovados no c78a5a1; nova combinação exige validação.
