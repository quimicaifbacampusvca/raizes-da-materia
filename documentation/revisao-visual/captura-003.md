# Captura 003/295 — Arena de Yggdrasil (P02)
Registros 3 e 277, mapa plano da mesa local em 1440 × 900. Referência: visual-results/visual-mesa-local-visual-·-desktop-1440-chromium/local-arvore-inteira.png.
[Proposta original](https://github.com/quimicaifbacampusvca/raizes-da-materia/blob/0e0250e4f536b7af5b1d14cbecebc2e580079af4/documentation/inventario-visual-grupo-01.md).
Base: main 48befff23c7e51c14f8d10399f314d5e4f467994; sem incorporar PR 43.

## Análise
A composição já reserva colunas para mapa, baralhos e jogadores/ações. O mapa plano depende da altura intrínseca do SVG e de múltiplas regras de flex/grid, embora o painel tenha altura definida. A alteração torna o viewport do mapa a autoridade do dimensionamento, com SVG de proporção original e sem corte. A versão ampliada conserva rolagem independente. Ajuste complementar: compactar apenas espaçamentos em paisagem e fazer a área 3D local ocupar a altura útil. Nenhum controle de toque perde a altura mínima de 44 px.

A mesa online usa o mesmo componente Arena para Yggdrasil v2, mas uma composição diferente; sua geometria será revisada nos registros online próprios. Não alterar o componente compartilhado, motor da câmera, regras, posições das casas, guardiões, arte, Atlas ou a prévia de preparação nesta captura.

## Homologação futura
Conferir área útil efetiva do SVG em 1440 × 900, sem cortes ou sobreposições; abrir/recolher painéis e baralhos, ampliar/restaurar mapa, alternar 2D/3D/Atlas, gestos e doca. Regressão em retrato e paisagem e comparação posterior com a mesa online. Sem testes ou capturas nesta etapa, conforme orientação do autor. Não mesclar antes da consolidação e homologação das 295 capturas.
