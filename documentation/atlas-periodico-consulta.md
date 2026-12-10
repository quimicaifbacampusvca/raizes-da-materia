# Atlas Periódico — consulta independente

Primeira implementação da estrutura aprovada. Atlas da partida, artes e regras não alterados.

Base textual: quimicaifbacampusvca/tabela-periodica, branch tabelaifbavca, assets/elementos-fichas.json, blob 32de9b1b6cc088d46001ce4d230394aa8c98ee8f. 118 registros, somente campos científicos selecionados. Sem versos, folhetos, ilustrações ou dependência de rede durante consulta. Valores nulos não são zero; estados indeterminados, configurações previstas e notas da fonte preservados. Revisão independente e extração de história, aplicações, ocorrência e referências específicas ainda pendentes; contexto provisório usa apenas descrições existentes das cartas jogáveis.

Desktop: tabela e ficha lateral recolhível a partir de 1100px; lista alternativa. Compacto: lista/tabela navegável e ficha individual, retorno preserva filtros e foco. Tabela tem rolagem interna e ampliação, sem overflow global. 50 jogáveis, 68 de consulta. Cartas A/B oficiais e vídeo em revisão somente onde disponíveis. Atlas físico permanece em diálogo. Comparação textual conserva limites de raio/temperatura da fonte.

Testar oito dimensões, três navegadores, pesquisa, filtros, seleção, retorno e recursos; inspecionar capturas antes de integrar. Completar contexto científico no mesmo PR antes da homologação final.

## Revisão visual — segunda rodada
- Visão geral enquadrada com 18 colunas, símbolos prioritários; ampliação com nomes completos e células de pelo menos 44px, rolagem interna. Marcadores das duas séries internas na posição do grupo 3.
- Filtros recolhíveis em compactos, cabeçalho único, ficha com duas colunas em tablet/paisagem (640–1099px). Desktop mantém ficha lateral recolhível.
- Testes verificam limites do viewport, 118 posições únicas, grupos/períodos, 50 jogáveis, ampliação, recolhimento e retorno. O teste de Regras → Atlas agora verifica a seleção dos sete gases nobres e abertura da ficha de Hélio, não um título removido.
- Workflow História usa Ubuntu 24.04 e novas tentativas de instalação após falha de dependências do WebKit; não ignora falhas.

## Terceira rodada — acessibilidade e evidências independentes
- Nomes acessíveis explícitos nos cinco seletores nativos, incluindo Família, Período e Acervo. Mantidas as verificações por rótulo e por função acessível; sem remover asserções nem aumentar o timeout do teste para mascarar falhas.
- Os cenários de geometria/ampliação, filtros e ficha/recursos são independentes em cada uma das oito dimensões. As quatro capturas previstas por dimensão permanecem; a falha em filtros não impede as demais.
- Matriz focalizada em três navegadores no workflow de responsividade, com artefatos próprios, mais regressão Regras → Atlas → Libras. A matriz geral mantém os demais testes e tempo suficiente para os três navegadores.
- Resultado e inspeção visual ainda pendentes; sem alteração de arte, dados científicos ou regras.

## Quarta rodada — prioridades altas AT01–AT04 e AT07
- Controles de tabela/lista com ícones nativos e nomes acessíveis; filtros e abas compactados em mobile, sem eliminar acesso aos rótulos por tecnologia assistiva.
- Mobile paisagem: trilho lateral de pesquisa/filtros e grade vertical reduzida, preservando a ampliação e a lista acessível.
- Ficha ganha largura ao consultar até três resultados em lista; propriedades em duas colunas, cartas maiores e coluna de Libras em telas largas. Artes e regras intactas.
- Evidências adicionais para filtros, comparação, referências e vídeo aberto, com verificação de carregamento de mídia. 5 cenários × 8 dimensões × 3 navegadores, 8 capturas por dimensão (192 previstas), além da regressão de navegação.
- AT08: conteúdo científico exige importação rastreável e revisão especializada, sem declarar homologação. AT05, AT06, AT09 ficam para a rodada média.

## AT08 — extração de candidatos para revisão
- Limite de consultas individuais impediu a importação direta das 118 páginas. O workflow `atlas-editorial.yml` usa checkout somente de dados em revisão imutável c20d5690fd095c461a7d4787687d6989feeeab2f, extrai as seções de contexto/aplicações, obtenção e referências e compara cada campo da base científica atual com a base de origem. Não executa scripts do Cordel e não publica conteúdo automaticamente.
- Artefatos candidatos e relatório de divergências precisam ser inspecionados antes de inclusão na interface. História sistemática e validação científica independente permanecem pendentes. Nenhum valor científico foi alterado.
- AT07: verificação de reprodução efetiva (currentTime > 0), captura de vídeo aberto antes da reprodução e captura após reprodução; 216 imagens previstas (9 × 8 × 3). Geometria de pesquisa/filtro compactos e trilho paisagem recebe asserções específicas. AT05, AT06, AT09 continuam reservados à próxima rodada.

## Quinta rodada — correção das nove falhas e prioridades médias
- A matriz 892f79e registrou 114/123 testes do Atlas aprovados, nove falhas reais da proporção desktop (1280/1440/1920 nos três navegadores), e um teste intermitente de Jogar no Firefox 1649×854. A auditoria editorial extraiu 118/118 com zero divergências e zero erros de extração; conteúdo ainda não integrado e revisão especializada pendente.
- AT03: regra única de grid desktop com variável de trilhas (70/30 na tabela, 25/75 na consulta focalizada, 40/60 em recursos); corrigida especificidade sem relaxar asserções. Teste exige ficha com pelo menos 65% da largura conjunta e duas colunas de propriedades.
- AT04: cartas e Libras em colunas adjacentes em desktop/tablet, vídeo maior em paisagem e ícone de ampliação com letra A/B na ação, não na arte. Testes exigem ausência de sobreposição lateral.
- AT05: ampliação desktop recolhe temporariamente a ficha, restaura o estado anterior ao voltar e permite selecionar um elemento para abrir a ficha. Testes verificam recolhimento/restauração.
- AT06: aparência fechada padronizada para selects nativos, mantendo opções, foco e nomes acessíveis. Menus abertos continuam nativos do navegador.
- AT09: transição de entrada de Jogar em desktop sem deslocamento vertical (somente opacidade); preservada a tolerância de 2px e espera de fontes, teste verifica transform none. Resultado ainda não homologado.
- Sem alteração de regras de jogo, artes oficiais ou dados físico-químicos. Nova inspeção visual e integração dos textos editoriais necessárias antes do merge.

## Sexta rodada — integração das gravuras originais do Cordel
- Coleção de 118 WebP em `assets/colecao/arte-NNN.webp`, revisão c20d5690fd095c461a7d4787687d6989feeeab2f. Não são capas ou cenas dos versos. Ferro: panela de ferro fundido; H: copo de água; Og: conjunto de detectores.
- Importação reproduzível na branch do PR 55, sem recompressão: cada imagem é conferida contra a ficha HTML e número atômico, copiada para `public/atlas-cordel/` e registrada com descrição e SHA-256. O contexto, obtenção e referências também são importados da auditoria editorial. Não altera `atlasScience.json` nem declara validação científica independente.
- O cabeçalho exibe a gravura original e sua descrição, nome, número atômico e símbolo junto à classificação/grupo/período. A representação é contextual, não necessariamente amostra pura. Fallback neutro caso uma imagem falhe. Ícones das demais ações mantidos.
- Matriz visual mantém as 216 capturas anteriores e acrescenta H, Fe e Og em oito resoluções e três navegadores, para ficha com gravura e contexto (+144 capturas = 360 previstas). Teste adicional verifica integridade SHA-256, correspondência dos 118 registros e decodificação no navegador de todos os WebP.
- O primeiro commit prepara código e importador; workflow restrito ao PR 55 materializa os arquivos em um segundo commit e solicita a matriz visual desse commit. O merge fica condicionado à homologação, não é automático. Revisão científica especializada e histórico sistemático continuam pendentes.

### Importação efetivada e verificação de bytes
- Commit 82552057acc52cf42de0e784834ecbab62c491e8: 118/118 gravuras e 118/118 fichas editoriais materializadas. Todos os blobs WebP conferidos contra a árvore original, com SHA Git idêntico; 8.093.336 bytes no total.
- A importação automática foi concluída. As verificações do commit automatizado ficaram em action_required; substituída a etapa de escrita por auditoria somente leitura e nova execução de PR via commit regular. A matriz visual precisa ser homologada antes do merge.

### Correção do cenário de homologação
- Commit 661a71c: 126/150 testes focalizados aprovados, 24 falhas idênticas na expectativa de que Og não fosse jogável. A lista oficial `playableElements` inclui Og (grupo 18, período 7), com carta B42 e clipe preliminar S021.mp4. Fe é de consulta. A nova asserção verifica a presença dos recursos de H/Og e ausência em Fe, além da ressalva científica sobre o estado de Og. Sem alterações ao produto, à coleção ou às regras. As capturas de contexto de Og que ficaram interrompidas serão geradas após a correção.

### Sincronização de retorno à consulta
- Commit 99ffdff: 149/150 cenários focalizados passaram. WebKit 844×390 falhou também na tentativa automática. Os snapshots mostram o campo mantendo a busca anterior (1 ou 26) após voltar da ficha; não é possível atribuir o problema somente ao limite de tempo. A hipótese de disputa de foco é tratada movendo a restauração de foco de requestAnimationFrame para useLayoutEffect, durante o commit da interface. O teste verifica foco restaurado, valor da busca e visibilidade do resultado antes de clicar. Limite de 30s preservado. Nova execução necessária antes do merge.
