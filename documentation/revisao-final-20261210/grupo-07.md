# Homologação visual final — Grupo 07 (091–105)

10/12/2026. Base `c3dbef075483038250c62d82ac0ea06233affa10`. [Workflow 48650436465](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/48650436465), artefato final-arena-local (16457741218). 15 capturas com prontidão ready. Inspeção visual, não regressão funcional. Nenhum código de produção alterado.

| ID | Interface | Marcador | Caminho original | Observação |
|---|---|---|---|---|
| 091 | Atlas local — filtro de família desktop | [x] Preservar | `domain-atlas-Atlas-interativo-·-1440x900-chromium/atlas-familia-1440x900.png` | Grupo 1 selecionado, elementos restantes atenuados e trilhos disponíveis. Instruções atualizadas: domínio exclusivo e completar família. Preservar. |
| 092 | Atlas local — filtro de família mobile | [ ] Microajuste | `domain-atlas-Atlas-interativo-·-390x844-chromium/atlas-familia-390x844.png` | Atlas inteiro encaixado na largura, células pequenas e espaço vertical disponível. Facilitar acesso à leitura ampliada; não distorcer. |
| 093 | Atlas local — tabuleiro desktop | [x] Preservar | `domain-atlas-Atlas-interativo-·-1440x900-chromium/atlas-tabuleiro-1440x900.png` | Tabela inteira, filtros e painel de turno coerentes; preservar. |
| 094 | Atlas local — tabuleiro mobile | [ ] Microajuste | `domain-atlas-Atlas-interativo-·-390x844-chromium/atlas-tabuleiro-390x844.png` | Mesma limitação de leitura de células na visão integral. VF-015. |
| 095 | Câmara A — conferência desktop | [x] Preservar | `encounter-chamber-B-→-A-re-7466d-mar-e-conquistar-·-1440x900-chromium/camara-A-1440.png` | Mg, Z=12, grupo 2 e período 3 coerentes; carta integral e validação visível. |
| 096 | Câmara A — conferência mobile | [x] Preservar | `encounter-chamber-B-→-A-re-e0e77-omar-e-conquistar-·-390x844-chromium/camara-A-390.png` | Carta, dados recolhidos, vídeo e ações de validação acessíveis. |
| 097 | Câmara B — investigação desktop | [x] Preservar | `encounter-chamber-B-→-A-re-7466d-mar-e-conquistar-·-1440x900-chromium/camara-B-1440.png` | Arte B inteira, pistas impressas, vídeo recolhido e botão Revelar; não expõe resposta. |
| 098 | Câmara B — investigação mobile | [x] Preservar | `encounter-chamber-B-→-A-re-e0e77-omar-e-conquistar-·-390x844-chromium/camara-B-390.png` | Carta e ação integralmente visíveis; preservar. |
| 099 | Câmara B — vídeo aberto desktop | [x] Preservar | `encounter-chamber-Tela-4-c-8bf4f-ações-acessíveis-·-1440x900-chromium/camara-compacta-1440x900.png` | Carta e vídeo lado a lado, controles e ação Revelar disponíveis. |
| 100 | Câmara B — vídeo aberto mobile | [x] Preservar | `encounter-chamber-Tela-4-c-a8b82--ações-acessíveis-·-390x844-chromium/camara-compacta-390x844.png` | Carta oculta intencionalmente pelo layout compacto enquanto vídeo aberto; teste de origem prevê retorno ao recolher vídeo. Preservar; aviso de sinal em revisão permanece. |
| 101 | Conhecimento — cartas ocultas em percurso local | [ ] Microajuste | `domain-atlas-partida-real--5c5af--seleção-e-confirma-retorno-chromium/conhecimento-versos-oficiais.png` | Cenário por navegação de partida local, não fixture isolada: três versos oficiais, uma tentativa. Recorte antigo do santuário confirma VF-014 também no fluxo de partida. |
| 102 | Arena 3D local desktop | [x] Preservar | `visual-mesa-local-visual-·-desktop-1440-chromium/local-arena.png` | Mapa enquadrado, perspectiva e controles disponíveis, painéis legíveis. |
| 103 | Arena 3D local mobile | [x] Preservar | `visual-mesa-local-visual-·-celular-390-chromium/local-arena.png` | Mapa integral centralizado na largura disponível; área acima/abaixo decorre de proporção e perspectiva. Preservar fit e gestos; sem ampliação forçada. |
| 104 | Yggdrasil ampliado desktop | [x] Preservar | `visual-mesa-local-visual-·-desktop-1440-chromium/local-arvore-ampliada.png` | Zoom deliberado, recorte esperado; preservar pan e retorno. |
| 105 | Yggdrasil ampliado mobile | [x] Preservar | `visual-mesa-local-visual-·-celular-390-chromium/local-arvore-ampliada.png` | Zoom deliberado mostra detalhes de casas; recorte não é falha. Preservar retorno à visão integral. |

## Marcadores

- [ ] **VF-015 — Leitura do Atlas na partida mobile (092, 094), baixa:** `src/LocalGame.tsx`, `src/components/PhysicalBoards.tsx`, `src/components/BoardViewport.tsx`, estilos associados. A vista integral é limitada pela largura de um tabuleiro horizontal em retrato; não preencher altura por distorção. Verificar se controle de ampliar e gestos oferecem leitura confortável, se o enquadramento de família selecionada pode facilitar consulta sem perder visão geral, e se retorno ao mapa inteiro permanece acessível. Usar somente controles existentes sempre que possível. Conferir zoom/pan, filtros, seleção de família e marcadores de domínio. Não mudar arte ou motor.
- [ ] **VF-014 — Complemento (101):** a chegada ao Conhecimento por fluxo de partida local confirma o recorte antigo do mapa. Reutilizar as gravuras WebP aprovadas. Preservar os três versos B e a regra de uma identificação. Complementa [Grupo 05](grupo-05.md) e [Grupo 06](grupo-06.md).
- **VF-012 — Evidência de referência (091–094):** o Atlas digital da partida já apresenta as instruções corretas de domínio exclusivo e objetivo por família. A inconsistência apontada em 063–064 está no visualizador de material físico legado, não neste tabuleiro digital; preservar o digital.

**Balanço:** 12 preservadas, 3 com microajustes, 0 novas correções conceituais. Um novo marcador VF-015. O vídeo em mobile (100) substitui intencionalmente a carta na composição compacta, conforme roteiro original; não registrar ocultação como defeito. O enquadramento integral e zoom da arena (102–105) são estados diferentes e não constituem defeito por sobra vertical ou recorte esperados.
