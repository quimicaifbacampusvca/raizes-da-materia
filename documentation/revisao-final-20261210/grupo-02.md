# Homologação visual final — Grupo 02 (016–030)

10/12/2026. Base de produção: `c3dbef075483038250c62d82ac0ea06233affa10`. [Workflow de capturas 48650436465](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/48650436465), artefato final-rotas (16457202199). Numeração de evidências, não de rotas. Desktop 1440×900 e mobile 390×844; PNGs full-page podem exceder a altura do viewport. Marcadores: [x] revisão visual inicial sem alteração proposta; [ ] pendência de implementação/verificação. Não equivalem à homologação funcional. Nenhum código de produção alterado. Preservar identidade aprovada, regras e acessibilidade.

## Quadro de revisão

| ID | Interface | Marcador | Arquivo original | Observação e encaminhamento |
|---|---|---|---|---|
| 016 | Regras mobile | [x] Preservar | `visual-rota-Regras-·-celular-390-chromium/rota-Regras.png` | Tópicos recolhidos, objetivo e CTA disponíveis. Preservar; estados expandidos ainda precisam de cobertura. |
| 017 | Casual desktop | [x] Preservar | `visual-rota-Casual-·-desktop-1440-chromium/rota-Casual.png` | Alias de Jogar; portais íntegros. Não criar tela nova. |
| 018 | Casual mobile | [x] Preservar | `visual-rota-Casual-·-celular-390-chromium/rota-Casual.png` | Alias de Jogar; três modalidades legíveis. |
| 019 | Baralhos desktop | [ ] Microajuste / verificar | `visual-rota-Baralhos-·-desktop-1440-chromium/rota-Baralhos.png` | Galeria 136 cartas; página de 17044 px. Avaliar acesso persistente a busca/filtros sem reduzir legibilidade. |
| 020 | Baralhos mobile | [ ] Microajuste / verificar | `visual-rota-Baralhos-·-celular-390-chromium/rota-Baralhos.png` | Página de 23309 px, trilho de filtros horizontal; facilitar retorno e seleção sem aumentar ocupação permanente. |
| 021 | Cartas desktop | [ ] Microajuste / verificar | `visual-rota-Cartas-·-desktop-1440-chromium/rota-Cartas.png` | PNG idêntico ao 019 (SHA-256); mesma pendência, não duplicar implementação. |
| 022 | Cartas mobile | [ ] Microajuste / verificar | `visual-rota-Cartas-·-celular-390-chromium/rota-Cartas.png` | PNG idêntico ao 020 (SHA-256); mesma pendência. |
| 023 | Carta aberta desktop | [x] Preservar | `visual-menu-e-carta-aberta-·-desktop-1440-chromium/carta-aberta.png` | Arte integral, navegação e ações presentes; preservar proporção e ampliação. |
| 024 | Carta aberta mobile | [x] Preservar | `visual-menu-e-carta-aberta-·-celular-390-chromium/carta-aberta.png` | Arte integral e controles compactos; preservar. |
| 025 | Atlas desktop | [x] Preservar | `visual-rota-Atlas-·-desktop-1440-chromium/rota-Atlas.png` | Tabela e ficha lado a lado; conferir demais abas no lote correspondente. |
| 026 | Atlas mobile | [x] Preservar | `visual-rota-Atlas-·-celular-390-chromium/rota-Atlas.png` | Visão geral compacta com 118 elementos, lista e ampliação; preservar e conferir leitura ampliada depois. |
| 027 | Manuário desktop | [x] Aprovada pelo responsável | `visual-rota-Libras-·-desktop-1440-chromium/rota-Libras.png` | Captura durante carregamento normal do vídeo; interface conferida visualmente e aprovada pelo responsável em 10/12/2026. Preservar. |
| 028 | Manuário mobile | [x] Aprovada pelo responsável | `visual-rota-Libras-·-celular-390-chromium/rota-Libras.png` | Captura durante carregamento normal do vídeo; interface conferida visualmente e aprovada pelo responsável em 10/12/2026. Preservar. |
| 029 | História desktop | [ ] Microajuste / verificar | `visual-rota-História-·-desktop-1440-chromium/rota-História.png` | Cartão Yggdrasil horizontal com arte relativamente pequena e área inferior livre; valorizar arte e ação de leitura, sem preencher por decoração. |
| 030 | História mobile | [ ] Microajuste / verificar | `visual-rota-História-·-celular-390-chromium/rota-História.png` | Cartão único e espaço inferior livre; avaliar proporção do mapa e CTA, preservando três coleções e evitando conteúdo fictício. |

## Marcadores de implementação

- [ ] **VF-005 — Biblioteca e filtros (019–022), média:** `src/App.tsx`, `src/components/cardLibrary.css`. Avaliar tornar busca e categorias acessíveis durante rolagem longa (sticky limitado ou retorno ao topo); em mobile manter trilho deslizável com indicação clara de mais categorias. Preservar as 136 cartas, ordem, proporções, opções de colunas/lista e visualizador. Conferir início/meio/fim, busca e filtros em ambas as resoluções. As duplicatas Cartas/Baralhos representam a mesma implementação. Não paginar/remover conteúdo sem aprovação.
- [x] **VF-006 — Manuário (027–028), encerrado sem alteração:** em 10/12/2026, o responsável confirmou que o indicador circular corresponde exclusivamente ao estado de carregamento capturado e que as duas interfaces foram conferidas e aprovadas visualmente. Não há pendência de implementação ou diagnóstico neste marcador; preservar o comportamento existente. Identificador mantido para rastreabilidade.
- [ ] **VF-007 — História, composição inicial (029–030), baixa:** `src/pages/History.tsx`, `src/pages/history.css`. Valorizar a arte de Yggdrasil e hierarquia de título/ação Ler história; adaptar proporção e distribuição horizontal/vertical. Preservar coleções Mitológica, Raízes do Brasil e História da Química, sem criar conteúdo ou esticar imagem para ocupar vazio. Conferir as demais coleções antes de decidir ajuste.

**Balanço atualizado após aprovação do responsável:** 9 preservadas, 6 capturas marcadas para microajuste, 2 ações agrupadas pendentes (VF-005 e VF-007), 1 marcador encerrado sem intervenção (VF-006), 0 correções críticas observadas. 019=021 e 020=022: igualdade SHA-256 confirmada; as galerias completas foram examinadas em segmentos reduzidos (avaliação da composição, não revisão científica de cada carta). A primeira grade mostra somente o topo das quatro páginas longas. Não alterar regras, artes ou backend.
