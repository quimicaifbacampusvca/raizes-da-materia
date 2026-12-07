# Clipes de Libras — escopo vigente

O Manuário, as cartas e a Câmara oferecem vídeo para os 50 elementos elegíveis. O Atlas mantém os 118 elementos químicos como referência. Os recortes continuam em revisão linguística, sem homologação de sinal-termo ou autorização de redistribuição confirmada.

- `public/libras/videos/`: 50 MP4 originais, sem recodificação.
- `public/libras/indice_recortes.json`: índice temporal dos 50 recortes.
- `src/game/librasClips.json`: correspondência em uso pelo jogo.
- `documentation/libras-video-blobs.json`: hashes Git dos arquivos ativos.

`python3 scripts/validate_libras.py` verifica a correspondência com os elementos jogáveis, o índice, os cabeçalhos, os hashes e a quantidade exata de arquivos. `--dist` verifica a distribuição compilada.

## Acervo de pesquisa separado

A branch [arquivo/pesquisa-libras-118](https://github.com/quimicaifbacampusvca/raizes-da-materia/tree/arquivo/pesquisa-libras-118), preservada no commit `2f2e817ba21c81158cd101563d91eee330bc62cd`, contém o acervo original: 68 MP4 não jogáveis, inventários de 118 elementos, prévias e ferramentas de importação. A branch principal não precisa carregar esses arquivos. Para conferir o acervo junto ao jogo, use `--archive-root /caminho/do/checkout-de-pesquisa`. O checkout histórico também mantém seu validador original. Essa separação não apaga histórico Git nem torna o material privado.

O código neutro dos vídeos não constitui controle de segurança contra inspeção do código-fonte.
