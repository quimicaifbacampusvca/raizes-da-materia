# Homologação visual final — Grupo 01 (001–015)

10/12/2026. Base de produção: `c3dbef075483038250c62d82ac0ea06233affa10`. [Workflow de capturas 48650436465](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/48650436465), artefato final-rotas (16457202199). Numeração de evidências, não de rotas. Desktop 1440×900 e mobile 390×844; PNGs full-page podem exceder a altura do viewport. Marcadores: [x] revisão visual inicial sem alteração proposta; [ ] pendência de implementação/verificação. Não equivalem à homologação funcional. Nenhum código de produção alterado. Preservar identidade aprovada, regras e acessibilidade.

## Quadro de revisão

| ID | Interface | Marcador | Arquivo original | Observação e encaminhamento |
|---|---|---|---|---|
| 001 | Início desktop | [x] Preservar | `visual-rota-Início-·-desktop-1440-chromium/rota-Início.png` | Preservar composição e atalhos. |
| 002 | Início mobile | [ ] Microajuste / verificar | `visual-rota-Início-·-celular-390-chromium/rota-Início.png` | Área inferior ociosa; avaliar destaque dos baralhos sem aumentar texto ou cortar arte. |
| 003 | Menu desktop | [x] Preservar | `visual-menu-e-carta-aberta-·-desktop-1440-chromium/menu-aberto.png` | Preservar organização e fechamento. |
| 004 | Menu mobile | [x] Preservar | `visual-menu-e-carta-aberta-·-celular-390-chromium/menu-aberto.png` | Preservar navegação e controles. |
| 005 | Jogar desktop | [x] Preservar | `visual-rota-Jogar-·-desktop-1440-chromium/rota-Jogar.png` | Preservar os três portais. |
| 006 | Jogar mobile | [x] Preservar | `visual-rota-Jogar-·-celular-390-chromium/rota-Jogar.png` | Preservar disposição vertical. |
| 007 | Perfil desktop | [ ] Microajuste / verificar | `visual-rota-Perfil-·-desktop-1440-chromium/rota-Perfil.png` | Conteúdo concentrado no topo; ampliar guardião e equilibrar seletor. |
| 008 | Perfil mobile | [ ] Microajuste / verificar | `visual-rota-Perfil-·-celular-390-chromium/rota-Perfil.png` | Dar destaque às gravuras douradas e equilibrar imagem e texto. |
| 009 | Configurações desktop | [ ] Microajuste / verificar | `visual-rota-Configurações-·-desktop-1440-chromium/rota-Configurações.png` | Avaliar integração de preferências de acessibilidade na composição. |
| 010 | Configurações mobile | [ ] Microajuste / verificar | `visual-rota-Configurações-·-celular-390-chromium/rota-Configurações.png` | Mesmo refinamento, com fluxo compacto. |
| 011 | Convites desktop | [x] Preservar | `visual-rota-Amigos-·-desktop-1440-chromium/rota-Amigos.png` | Preservar formulário e arte. |
| 012 | Convites mobile | [x] Preservar | `visual-rota-Amigos-·-celular-390-chromium/rota-Amigos.png` | Preservar fluxo e campo. |
| 013 | Materiais desktop | [x] Preservar | `visual-rota-Materiais-·-desktop-1440-chromium/rota-Materiais.png` | Preservar composição e visualizadores. |
| 014 | Materiais mobile | [ ] Microajuste / verificar | `visual-rota-Materiais-·-celular-390-chromium/rota-Materiais.png` | Organizar guardiões em grade 2×2 para reduzir rolagem. |
| 015 | Regras desktop | [x] Preservar | `visual-rota-Regras-·-desktop-1440-chromium/rota-Regras.png` | Preservar os tópicos e objetivo. |

## Marcadores de implementação

- [ ] **VF-001 — Início mobile (002), baixa:** `src/App.tsx`, `src/components/homeLayout.css`, `DeckCarousel.tsx`. Medir área útil e aumentar destaque da prévia dos baralhos quando couber; manter os atalhos, sem preenchimento artificial ou distorção.
- [ ] **VF-002 — Perfil (007–008), média:** `src/App.tsx`, `src/expedition.css`, `src/components/PhysicalBoards.tsx`. Reorganizar retrato e seleção de guardiões, ampliar arte proporcionalmente; desktop distribuir colunas e mobile adaptar grade. Preservar nome e preferências locais e gravuras ouro envelhecido.
- [ ] **VF-003 — Configurações (009–010), baixa:** `src/App.tsx`, `src/components/Accessibility.tsx`, estilos associados. Avaliar opções de leitura/acessibilidade na página sem duplicar o modal global; preservar preferências e acesso por teclado. Não inventar opções para ocupar vazio.
- [ ] **VF-004 — Materiais mobile (014), baixa:** `src/App.tsx`, `src/expedition.css`. Aplicar grade de duas colunas aos quatro guardiões em retrato, mantendo proporções e nomes legíveis; preservar modais dos tabuleiros.

**Balanço:** 9 preservadas, 6 capturas com microajustes, 4 ações agrupadas. Propostas registradas a partir da revisão anterior desta sessão, ainda sem implementação. Para cada marcador: medir → ajustar isoladamente → capturar desktop/mobile → aprovar visualmente.

## Decisão posterior do responsável

VF-003 adiado para a [etapa final de acessibilidade](acessibilidade-final.md), após concluir e homologar os demais microajustes. As capturas 009–010 continuam referência; Configurações e preferências existentes permanecem sem remodelação neste lote. Grupo B: apenas VF-001/VF-002. Não fechar VF-003.
