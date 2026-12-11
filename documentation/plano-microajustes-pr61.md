# Plano de microajustes por famílias de telas — PR 61 e etapas seguintes

Base atual: `8a9ecf072ff1806c6332768c60d6e40d88bafe68` (PR 60 mesclado após aprovação do responsável). Fonte: [registro dos 20 lotes](https://github.com/quimicaifbacampusvca/raizes-da-materia/tree/review/registro-final-20261210/documentation/revisao-final-20261210). VF-006 encerrado anteriormente; VF-012 encerrado com aprovação e merge do PR60. Restam 19 marcadores, 111 evidências originais de microajustes. As imagens 063–064 deixam de ser defeitos conceituais, mas permanecem referências de layout do VF-011. Duplicatas são evidências, não intervenções novas. Os grupos abaixo são por interface/componente e não equivalem aos lotes cronológicos de 15 PNGs.

| Ordem | Família de interfaces | VF | Capturas de referência com microajuste | Nº histórico |
|---|---|---|---|---:|
| A — PR61 | Materiais e visualizadores de tabuleiro (Atlas/Mapa/consulta) | 004, 011 | 014, 065–066, 195–196; complementar 063–064 e 12 PNGs do PR60 | 5 |
| B | Início, perfil e preferências | 001, 002, 003 | 002, 007–010 | 5 |
| C | Biblioteca, filtros e detalhe de cartas | 005, 021 | 019–022, 040, 042, 044, 046, 048–050, 218 | 12 |
| D | História e seletor de expedições | 007, 010 | 029–030, 061, 220, 224, 228, 230–231, 236, 238 | 10 |
| E | Tutorial guiado | 008 | 031–032, 246–253, 258, 260, 263, 277, 279–280, 283, 286–289 | 21 |
| F | Convites, preparação local/online e espera | 009, 013 | 051–052, 067–068, 070, 125–126, 145, 175–176, 178 | 11 |
| G | Atlas de partida e filtros de consulta | 015, 020 | 092, 094, 111, 160, 193 | 5 |
| H | Santuários da partida local/online | 014 | 071–090, 101 | 21 |
| I | Docas, painéis, baralhos e efeitos da arena | 016, 017, 018 | 116–117, 119–121, 128, 132, 148, 150, 152, 154, 180 | 12 |
| J | Câmara de Revelação online | 019 | 161–163, 165–166, 168–169, 171–172 | 9 |
| | **Total** | **19 VF** | | **111** |

## Grupo A — escopo exclusivo do PR61
- [ ] VF-004: guardiões de Materiais em 2×2 no mobile, quatro gravuras douradas legíveis. Não modificar o seletor compartilhado da partida.
- [ ] VF-011: centralização do diálogo Atlas e Yggdrasil de Materiais e do Atlas físico da consulta; Fechar e Ampliar na mesma linha quando couber, alvos de toque 44 px; zoom/rolagem e retorno, foco após fechar, proporções preservadas; miniaturas ocupam melhor a largura. Cobrir resíduos do título observados no PR60 ampliando apenas a máscara existente, sem tocar no WebP, na tabela, regras ou coordenadas.
- [ ] Testar 1440×900, 1280×720, 390×844, 320×568, 667×375. Capturas de Materiais completo + três visualizadores em vista integral/ampliada (7 por dimensão = 35 por navegador). Verificar os testes de VF-012 também. Inspecionar imagens reais antes do merge.
- [ ] Não encerrar VF-004/011 antes da aprovação. Os demais grupos não serão implementados neste PR.

## Critérios para os grupos seguintes
- B: melhorar destaque dos baralhos quando couber sem remover prévia recolhível; valorizar retrato/seleção de perfil mantendo armazenamento; preferências de acessibilidade integradas sem duplicar modal/estado.
- C: busca/filtros disponíveis na rolagem, trilho legível, apenas um X no campo e CTA no vazio, 136 cartas; margem final do painel de informações com zoom e navegação intactos.
- D: arte e CTA do catálogo, espaçamento dos capítulos Yggdrasil, prévia e continuidade do seletor; preservar mapas em preparo, narrativa e proporções.
- E: dez etapas, exercício e prévia 3D, percurso e rodapé, grade 2×2, vídeo em foco, domínio e Conhecimento, dados de duelo sem unidades de movimento e feedback contextual; preservar etapas aprovadas e regras.
- F: erro de convite distinto e acessível; diminuir redundância, priorizar campos e guardiões, CTA e sala de espera, sem mudanças de RPC/validação.
- G: leitura ampliada com zoom/pan sem geometria nova; sinalizar seleção anterior fora do filtro sem trocar elemento silenciosamente.
- H: usar WebPs aprovados no PR58 nas fases reais de todos os santuários, equilibrar famílias, arte e cabeçalho, validar sorteio/uma identificação, até duas na Origem, duelo/empate e retorno; não alterar motor.
- I: altura adaptativa dos painéis local/online, preservar rolagem quando cheios, cinco baralhos em 3+2 com legendas alinhadas, estados de efeito pendente/concluído e controles.
- J: Câmara B online em papéis mestre/jogador; melhor área rolável, vídeo com foco reversível, alternativas/chat acessíveis e sigilo do gabarito; preservar Desafio de resposta livre (PR59).

## Procedimento de aprovação
Para cada família: comparar estado equivalente e resolução com o baseline, testar o estado afetado e adjacentes, capturar novos PNGs, inspecionar visualmente em pares e aprovar com o responsável; merge só depois dos testes e da aprovação. Não exigir que páginas de consulta extensas caibam num viewport, nem tratar corte deliberado por zoom, loading aprovado ou expansão em preparo como defeito. Sem redesign geral, sem alterar motor/RPCs, cartas, sinais, mapas ou avatares aprovados. Manter contagem original de 291 evidências; reconciliar cobertura funcional separadamente.

### Refinamento aprovado pelo responsável — controles por ícones
Nos três visualizadores do Grupo A (Atlas de Materiais, Yggdrasil e Atlas físico da consulta), eliminar textos visíveis de Fechar/Ampliar/Ver mapa inteiro; manter X, lupas +/− para zoom e setas diagonais opostas para expansão de área, nomes acessíveis, títulos e áreas mínimas de 44×44 px. Não modificar controles dos tabuleiros das partidas. Validar os cinco cenários direcionados, pois a nova alteração vale para todas as resoluções. A solução anterior de duas colunas para o texto foi aprovada pelos testes mas substituída por esta simplificação.

### Padrão de ícones definido pelo responsável
- Recolher/expandir painéis: setas simples direcionais (chevrons), conforme o lado do painel.
- Ampliar/reduzir imagem: lupas com + e −; não confundir com expandir/restaurar a área.
- Expandir/restaurar área: setas diagonais opostas para fora/dentro. O acesso à área do visualizador nas miniaturas de Materiais usa expandir; dentro do visualizador, o zoom usa lupa +/−. O ícone de fechar continua X.
- Este PR aplica somente o Grupo A; registra o padrão para migração gradual dos outros grupos. Não altera os controles das partidas ou a geometria. A versão anterior sem texto passou nos 15 casos direcionados da execução 48761780354; a revisão com novas lupas precisa de evidências próprias.
