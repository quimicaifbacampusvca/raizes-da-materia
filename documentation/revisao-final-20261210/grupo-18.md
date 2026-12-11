# Homologação visual final — Grupo 18 (256–270)

10/12/2026. Base `c3dbef075483038250c62d82ac0ea06233affa10`. [Workflow 48650436465](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/48650436465), artefato final-tutorial (16458985680). 15 capturas ready, desktop 1440×900 e mobile 390×844, salvo 258 full-page 1440×947. Revisão visual, não homologação funcional ou linguística. Nenhuma alteração na main.

| ID | Interface | Marcador | Caminho original | Observação |
|---|---|---|---|---|
| 256 | Tutorial — dois dados desktop | [x] Preservar | `guided-tutorial-Tutorial-g-106e5-ercurso-completo-·-1440x900-chromium/p11-03-dois-dados-1440.png` | Distância 3 e sentido avanço; resultado e navegação legíveis. Preservar. |
| 257 | Tutorial — dois dados mobile | [x] Preservar | `guided-tutorial-Tutorial-g-69dfb-percurso-completo-·-390x844-chromium/p11-03-dois-dados-390.png` | Resultado, exemplo e navegação acessíveis. Preservar. |
| 258 | Tutorial — percurso desktop | [ ] Microajuste | `guided-tutorial-Tutorial-g-106e5-ercurso-completo-·-1440x900-chromium/p11-04-percurso-1440.png` | Full-page 1440×947; a navegação inferior ultrapassa a altura de referência. Ajustar altura útil, conforme evidência 260. VF-008. |
| 259 | Tutorial — percurso mobile | [x] Preservar | `guided-tutorial-Tutorial-g-69dfb-percurso-completo-·-390x844-chromium/p11-04-percurso-390.png` | Mapa integral, casa de identificação e navegação visíveis. Preservar. |
| 260 | Tutorial — percurso desktop viewport | [ ] Microajuste | `guided-tutorial-Tutorial-g-106e5-ercurso-completo-·-1440x900-chromium/p11-04-percurso-1440-viewport.png` | Rodapé de navegação parcialmente cortado no viewport 1440×900. VF-008. |
| 261 | Tutorial — percurso mobile viewport | [x] Preservar | `guided-tutorial-Tutorial-g-69dfb-percurso-completo-·-390x844-chromium/p11-04-percurso-390-viewport.png` | Idêntico a 259 por SHA-256. Preservar. |
| 262 | Tutorial — reconhecimento das casas desktop | [x] Preservar | `guided-tutorial-Tutorial-g-106e5-ercurso-completo-·-1440x900-chromium/p11-05-casas-1440.png` | Carta, descrição e quatro alternativas legíveis; preservar. |
| 263 | Tutorial — reconhecimento das casas mobile | [ ] Microajuste | `guided-tutorial-Tutorial-g-69dfb-percurso-completo-·-390x844-chromium/p11-05-casas-390.png` | Rótulo Identificação parcialmente cortado e grade 3+1 desequilibrada; reorganizar em 2×2, preservando cores e áreas de toque. VF-008. |
| 264 | Tutorial — Câmara A desktop | [x] Preservar | `guided-tutorial-Tutorial-g-106e5-ercurso-completo-·-1440x900-chromium/p11-06-camara-a-1440.png` | Conferência do hidrogênio, arte integral, recursos e validação disponíveis. |
| 265 | Tutorial — Câmara A mobile | [x] Preservar | `guided-tutorial-Tutorial-g-69dfb-percurso-completo-·-390x844-chromium/p11-06-camara-a-390.png` | Arte legível e botão Acertou acessível. Preservar. |
| 266 | Tutorial — Câmara A desktop viewport | [x] Preservar | `guided-tutorial-Tutorial-g-106e5-ercurso-completo-·-1440x900-chromium/p11-06-camara-a-1440-viewport.png` | Idêntico a 264 por SHA-256. |
| 267 | Tutorial — Câmara A mobile viewport | [x] Preservar | `guided-tutorial-Tutorial-g-69dfb-percurso-completo-·-390x844-chromium/p11-06-camara-a-390-viewport.png` | Idêntico a 265 por SHA-256. |
| 268 | Tutorial — Câmara B desktop | [x] Preservar | `guided-tutorial-Tutorial-g-106e5-ercurso-completo-·-1440x900-chromium/p11-06-camara-b-1440.png` | Investigação com carta integral, pistas, Libras recolhida e ação Revelar. Preservar. |
| 269 | Tutorial — Câmara B mobile | [x] Preservar | `guided-tutorial-Tutorial-g-69dfb-percurso-completo-·-390x844-chromium/p11-06-camara-b-390.png` | Carta integral, Libras e ação Revelar visíveis; preservar. |
| 270 | Tutorial — Câmara B desktop viewport | [x] Preservar | `guided-tutorial-Tutorial-g-106e5-ercurso-completo-·-1440x900-chromium/p11-06-camara-b-1440-viewport.png` | Idêntico a 268 por SHA-256. |

## Complemento de VF-008 — Tutorial

- [ ] **Etapa 4 — Percorra as raízes (258,260):** ajustar o dimensionamento do painel de atividade à altura útil após cabeçalho, passos e rodapé; usar limite responsivo para a arte em contain, reduzir margens excessivas quando necessário e assegurar navegação inferior visível ou alcançável sem sobreposição. A evidência 258 full-page mede 947 px; 260 comprova o corte do rodapé no viewport 900 px. Não modificar geometria do mapa, trajetos, marcadores, casa de identificação, lógica de movimentação nem requisitos para habilitar Continuar. Preservar composição mobile 259/261. Conferir viewport 1440×900, 1280×720, 390×844 e altura reduzida.
- [ ] **Etapa 5 — Reconheça as casas (263):** no mobile, avaliar grade 2×2 em vez de 3+1 para os quatro tipos de encontro; assegurar texto Identificação integral, indicadores de cor, áreas de toque, espaçamento e seleção. Permitir quebra de texto quando necessário sem cortar rótulos. Preservar carta, descrição e quatro alternativas; não alterar o exercício ou as regras. Desktop 262 permanece referência.
- Arquivos de referência: `src/pages/GuidedTutorial.tsx`, `src/pages/guidedTutorial.css`, `src/pages/tutorialAlignment.css`. Confirmar seletores efetivos antes de implementar; manter os ajustes anteriores de objetivo e prévia do guardião (Grupos 03 e 17).
- **Preservar:** 256–257 (dados numérico e de sentido, resultado 3 casas/avanço); 264–270 (Câmara A/B do tutorial, arte, pistas, recursos Libras recolhidos, validação, revelação e fechamento). Não confundir a Câmara do tutorial com VF-019 da partida online. Dados e estados demonstrativos não comprovam execução integral de regras.
- **Duplicatas SHA-256 confirmadas:** 259=261 (`4c39faaf1ec5088cfb40db9b3e7eb7b85d7f553eb162b3d8908292a34a3ac59c`); 264=266 (`74faba75b419ea94b22b9c7a3e0e5a1a6be1df163bb5fa1c16191e0f76578db8`); 265=267 (`9d62f5ce82ce6437dca9802b20c920abed8a7ce1742a33056508df64b3a2c908`); 268=270 (`b9f8c179cac2699b5f0a7a985af3188c60ecb8640172de3d31af2a08518acef9`). Manter numeração sem duplicar intervenções.

**Balanço:** 12 preservadas, 3 com microajustes, 0 novas correções conceituais. Nenhum marcador novo. Grupo 17 já registrado.
