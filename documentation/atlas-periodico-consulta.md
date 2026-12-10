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
