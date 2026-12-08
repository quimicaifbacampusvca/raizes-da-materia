# PR 43 — correções da inspeção visual
Referência inspecionada: 5cc5579111af7d9689265a62d914b6d9663e0bd6. Workflow 48102446574, 295 pares / 302 registros. Esta revisão documenta as mudanças propostas, não uma aprovação visual.

| Área | Registros de exemplo | Implementação e verificação |
|---|---|---|
| P04 | 22, 37, 47, 48, 124, 125, 127, 130, 182, 185, 186, 274 | Geometria da arte 3D reservada antes da decodificação. Painéis em trilhas independentes, estado compacto e Atlas com área útil. Auditoria do tamanho renderizado e da não sobreposição em seis resoluções, três navegadores. |
| P03/P02 | 94, 197, 273; 82–83, 169–178, 212–216 | Filtros em grade explícita, seletores com alvos de 44 px; compactação do chrome em paisagem, preservando zoom e proporções. |
| P06 | 19, 115, 116, 242 | Prévia com dimensões próprias; opção recolhida por padrão em telas compactas e seleção de guardiões menos extensa. Testes aberto/recolhido. |
| P05 | 45, 46, 131, 132, 189, 190 | Ações do mestre e participante em rodapé permanente, atalhos para carta, gabarito reservado e diálogo; conteúdo interno rolável. Testes de acesso aos controles. |
| P09 | 7, 49, 133–136, 248, 289 | Recortes nativos confirmam áreas de cartas em branco no inventário anterior. Aplicação continua usando lazy loading; captura integral decodifica e verifica todas as artes. Nova auditoria de rolagem real em início, meio e fim. |
| P10 | 55, 60, 140, 141 | Título em coluna própria a 320 px, seletor em linha separada, evidências após prontidão do vídeo. |
| P08/P14 | 111, 287 | Perfil compacto em paisagem sem texto recortado. Captura de História a partir do topo e verificação adicional do cabeçalho sticky em viewport após rolagem. |
| P11 | 61, 63, 145, 147 | Dimensões declaradas na arte do tutorial e espera por decodificação em cada etapa. |

Preservar: regras de movimento e famílias, reserva de efeitos, permissões de mestre, identidade visual, arte original, acessibilidade, navegação e conteúdo de todas as cartas. Mapas regionais/químicos em desenvolvimento permanecem fora do escopo desta correção.

Homologação: executar nova conferência tela a tela, comparar a revisão atual tanto com a proposta original quanto com o artefato anterior, verificar estados críticos em tamanho nativo e não integrar à main antes da aprovação. Testes online com backend simulado não substituem uma partida real.
