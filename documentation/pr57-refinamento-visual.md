# PR 57 — refinamento visual P11 e guardiões
Base de trabalho: PR 56, commit 1897174b12d9d03f09af55a1ce688a0de1dc558b. Dependência: integrar o PR 56 primeiro. Não mesclar este PR sem validação visual e recuperação das quatro gravuras oficiais.

- Redução de textos dos balões e retornos; preservação das regras essenciais e dos dez exercícios. Um aviso de demonstração isolada no cabeçalho.
- Seleção exibe a miniatura 3D do guardião selecionado. Layout mais compacto; tabuleiro maior no desktop; grade de família regular; Câmara centralizada.
- Acabamento compartilhado ouro envelhecido nos quatro GLBs em tempo de renderização, com material metálico e base/rim dourados. Preserva geometria, animações e IDs; marcadores 2D gerados do mesmo material. Cores de identificação em outras áreas não foram removidas.
- O círculo colorido do componente Guardian e do fallback do tabuleiro foi removido. Os quatro WebP em public/peoes ainda são antigos/coloridos. Não há confirmação de acesso aos quatro originais aprovados em ouro envelhecido; nenhum foi inventado, convertido ou substituído por arte nova. A integração definitiva permanece bloqueada por essa recuperação. O atributo legacy-pending-original permite localizar o fallback.
- Testar as oito resoluções e os três navegadores, seleção 3D, fallback, geometria, foco e legibilidade. Validar acabamento nas capturas reais, não apenas atributos DOM.
