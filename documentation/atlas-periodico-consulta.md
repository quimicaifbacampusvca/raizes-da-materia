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
