# Conferência final de cobertura — suplemento 296–302

07/12/2026. Referência main 48befff23c7e51c14f8d10399f314d5e4f467994; PR #42, workflow 47923432491, artefatos R 16107436147 (171 PNGs) e S 16106216954 (124 PNGs). Comparação dos arquivos descompactados com SHA-256: 295 caminhos, 288 hashes distintos, sete pares byte a byte idênticos (ver Grupo 25).

## Reconciliação
- 295 registros iniciais, 288 caminhos associados na reconstrução. Repetições de caminho: 2/295, 3/277, 4/30, 5/278, 6/245, 10/293, 22/37. Grupos 01–02 não listavam caminhos completos: associação reconstruída por título, viewport e comparação visual das grades com os PNGs; 2 e 10 correspondem mais fortemente às suítes específicas que às rotas genéricas. Alguns estados visualmente quase iguais não permitem atribuição inequívoca da origem da miniatura; não afirmar prova exata da procedência original.
- Inspecionados os sete caminhos ainda não associados, listados abaixo, mantendo a numeração original e adicionando suplemento. Resultado: 302 registros associados aos 295 caminhos do inventário, 288 conteúdos distintos, sem lacuna de associação na reconstrução. Não equivale a 295 telas ou homologação. Os 7 pares SHA-256 são independentes das 7 referências repetidas.
- CSV integral de 295 linhas de dados (artefato, caminho, SHA-256, registros, método, aliases, dimensões) entregue na conversa: raizes-inventario-cobertura.csv; hash SHA-256 208a63fa67f698ea1aeb9de51e860935967104d7ea138ae7ffc594e77fdcf1a4. O manifesto compacto no repositório permite localizar registros por caminho; o CSV é a evidência de hashes individuais.
- As sete imagens foram visualizadas em grade 4×2, sem recortes. Cabeçalho anterior à #41; hipótese de mídia incompleta exige investigação, não reabertura automática da Tela 10.

| Nº | Artefato / caminho | Dimensões | Observação / intervenção | Pacote |
|---|---|---|---|---|
| 296 | R: visual-results/visual-dados-durante-lançamento-·-celular-390-chromium/local-dados-animacao.png | 390×844 | Modal de lançamento visível; preservar, testar dados sem antecipar movimento. | P02 |
| 297 | R: visual-results/visual-rota-Jogar-·-desktop-1440-chromium/rota-Jogar.png | 1440×900 | Arte dos portais local/Tutorial aparece só em faixa superior; comparar 295, verificar mídia e caixa antes de layout. | P08/P01 |
| 298 | R: visual-results/visual-rota-História-·-celular-320-chromium/rota-História.png | 320×640 | Coleção com arte integral; preservar. | P14 |
| 299 | R: visual-results/visual-rota-História-·-celular-390-chromium/rota-História.png | 390×844 | Arte integral; preservar. | P14 |
| 300 | R: visual-results/visual-rota-História-·-desktop-1440-chromium/rota-História.png | 1440×900 | Arte parcialmente ausente; comparar 293, diagnosticar prontidão e geometria. | P14/P01 |
| 301 | R: visual-results/visual-rota-História-·-paisagem-667-chromium/rota-História.png | 667×488 | Faixa de arte, cabeçalho comprimido; conferir P00 e P01, preservar layout homologado. | P14/P01 |
| 302 | S: inventory-results/history.audit.ts-História-das-expedições-·-1440x900-chromium/historia-regional-1440.png | 1440×900 | Placeholder de Samaúma, destinos e guardiões em desenvolvimento; integrar conteúdo aprovado, não liberar partida antes de grafo homologado. | P14 |

Ver também [plano de implementação](plano-geral-implementacao-interface.md) e [Grupo 25](inventario-visual-grupo-25.md).
