# Li — matriz de incoerências e homologação experimental
Referência de regressão: BR V1.1, execução 47250672439, artefato 15803528613, 78 quadros. UFSM: vídeo 5fJk5y7ufbA, trecho 35–37,55 s. A análise visual é amostral; os contadores cobrem todos os quadros. A V1.2 continua independente.

| ID | Incoerência | Ação isolada | Critério de revisão |
|---|---|---|---|
| LI-01 | Repouso baixo e interseções entre mãos | BR-01: ângulo interno 115°, cotovelos parcialmente para fora, antebraços para dentro; calibrar contato/entrelaçamento | 110–120° nos quadros neutros, antebraços convergentes, nenhuma interseção detectada; conferir frontal, lateral e oblíqua |
| LI-02 | 58 quadros com interseção na mão de apontamento, sobretudo polegar/médio | Calibrar apontamento isolado: oposição do polegar, flexão de médio/anelar/mínimo, abertura lateral; sondar controles carpais e PalmCurl antes de usar | Configuração observada preservada e zero interseções detectadas |
| LI-03 | L e I apresentam interseções nos dedos recolhidos da direita | Calibrar L e I separadamente, preservar dedos distintivos e contato intencional | Zero interseções detectadas; revisão visual do L e I |
| LI-04 | Rotação frontal global não representa as duas mãos por fase | Usar orientação de palma e eixo longitudinal independentes por mão, anotados da fonte; não espelhar nem inverter globalmente outra vez | Comparação frontal/oblíqua e confirmação da lateralidade; erro do alvo do solver não comprova fidelidade à fonte |
| LI-05 | Apontamento estático e altura/tempo inconsistentes | Rastrear punhos, cotovelos e indicador de apoio com âncoras temporais; interpolar com continuidade, sem preencher oclusão como medida | Revisão de trajetória normalizada por largura de ombros, sincronização L→I e indicação |
| LI-06 | Retorno antecipado e colisões durante recolhimento | Separar recolhimento, aproximação e entrelaçamento; evitar contato antes do alinhamento | Sem interseções detectadas; pose inicial/final equivalente |
| LI-07 | Cabeça e olhar pouco responsivos | Anotar apenas gestos não manuais visíveis e calibrar controles de cabeça/olhar | Revisão visual, sem inventar expressões |

## Ordem de trabalho
1. Avaliar os três candidatos V1.2 antes de novas mudanças.
2. Isolar postura BR-01 e configurações POINT, L e I, com frente/lateral/oblíqua.
3. Corrigir orientação e coordenar indicação, depois transição e retorno.
4. Comparar relatório completo usando audit_br_li.py. Nenhuma aprovação automática em Libras.
5. Expandir somente após revisão do modelo com sinalizantes fluentes, preferencialmente pessoas surdas.

Metas numéricas são critérios experimentais; interseção BVH não equivale a profundidade de penetração. O teste parcial não detecta toda colisão, e contato natural deve ser distinguido de penetração. A V1.1 tem erro de normal de palma reportado como zero, mas isso mede fidelidade ao alvo programado, não à UFSM. Nenhum arquivo audiovisual da UFSM é redistribuído.
