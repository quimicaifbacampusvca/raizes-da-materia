# Homologação visual final — Grupo 04 (046–060)

10/12/2026. Base de produção `c3dbef075483038250c62d82ac0ea06233affa10`. [Workflow 48650436465](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/48650436465); artefato final-complementos (16458520854). Evidências desktop 1440×900 e mobile 390×844; prontidão ready nas 15 imagens. Parecer visual, não confirmação de resultado de RPC ou mecânica. Nenhum código de produção alterado.

## Quadro de revisão

| ID | Interface | Marcador | Caminho original | Observação |
|---|---|---|---|---|
| 046 | Biblioteca Cotidiano mobile | [ ] Microajuste | `final-extras.audit.ts-Comp-f032e-ecursos-e-filtros-·-390x844-chromium/biblioteca-Cotidiano.png` | Categoria vizinha cortada no trilho; incluir no VF-005. |
| 047 | Biblioteca Desafio desktop | [x] Preservar | `final-extras.audit.ts-Comp-a7806-cursos-e-filtros-·-1440x900-chromium/biblioteca-Desafio.png` | Grade de quatro colunas, 12 cartas e categoria ativa coerentes. |
| 048 | Biblioteca Desafio mobile | [ ] Microajuste | `final-extras.audit.ts-Comp-f032e-ecursos-e-filtros-·-390x844-chromium/biblioteca-Desafio.png` | Trilho com categorias vizinhas cortadas; VF-005. |
| 049 | Biblioteca sem resultados desktop | [ ] Microajuste | `final-extras.audit.ts-Comp-a7806-cursos-e-filtros-·-1440x900-chromium/biblioteca-vazia.png` | Dois controles X próximos (nativo do input e botão customizado); manter um controle de limpeza acessível no campo e o CTA do estado vazio. VF-005. |
| 050 | Biblioteca sem resultados mobile | [ ] Microajuste | `final-extras.audit.ts-Comp-f032e-ecursos-e-filtros-·-390x844-chromium/biblioteca-vazia.png` | Mesma duplicidade de X. Estado vazio claro; preservar CTA de recuperação. VF-005. |
| 051 | Convite inválido desktop | [ ] Microajuste | `final-extras.audit.ts-Comp-a7806-cursos-e-filtros-·-1440x900-chromium/convite-invalido.png` | Mensagem de validação aparece em estilo muito semelhante ao texto informativo; reforçar sinal visual do erro. VF-009. |
| 052 | Convite inválido mobile | [ ] Microajuste | `final-extras.audit.ts-Comp-f032e-ecursos-e-filtros-·-390x844-chromium/convite-invalido.png` | Mesma distinção insuficiente entre mensagem de erro e texto comum; preservar layout e fluxo. VF-009. |
| 053 | Cotidiano frente desktop | [x] Preservar | `final-extras.audit.ts-Comp-44edb--local-cotidiano-·-1440x900-chromium/cotidiano-frente.png` | Lata de conserva, símbolo Sn, arte inteira, instruções recolhidas e validação acessível. |
| 054 | Cotidiano frente mobile | [x] Preservar | `final-extras.audit.ts-Comp-41967-a-local-cotidiano-·-390x844-chromium/cotidiano-frente.png` | Carta integral, botões Acertou/Errou visíveis e sem sobreposição. |
| 055 | Cotidiano verso desktop | [x] Preservar | `final-extras.audit.ts-Comp-44edb--local-cotidiano-·-1440x900-chromium/cotidiano-verso.png` | Verso verde e ação Virar coerentes com fase de sorteio. |
| 056 | Cotidiano verso mobile | [x] Preservar | `final-extras.audit.ts-Comp-41967-a-local-cotidiano-·-390x844-chromium/cotidiano-verso.png` | Verso integral, ação inferior acessível. |
| 057 | Desafio frente desktop | [x] Preservar | `final-extras.audit.ts-Comp-e2c8d-ta-local-desafio-·-1440x900-chromium/desafio-frente.png` | Parentes na tabela: Na e K no grupo 1, pede outro metal do grupo, dois passos se acertar; arte e ações coerentes. |
| 058 | Desafio frente mobile | [x] Preservar | `final-extras.audit.ts-Comp-4a53c-rta-local-desafio-·-390x844-chromium/desafio-frente.png` | Arte inteira e ações acessíveis; preservar. |
| 059 | Desafio verso desktop | [x] Preservar | `final-extras.audit.ts-Comp-e2c8d-ta-local-desafio-·-1440x900-chromium/desafio-verso.png` | Verso bordô íntegro e CTA Virar. |
| 060 | Desafio verso mobile | [x] Preservar | `final-extras.audit.ts-Comp-4a53c-rta-local-desafio-·-390x844-chromium/desafio-verso.png` | Verso íntegro, sem sobreposição, ação clara. |

## Marcadores de implementação

- [ ] **VF-005 — Biblioteca, complemento (046, 048–050):** `src/App.tsx`, `src/components/cardLibrary.css`. Acrescentar evidências Cotidiano/Desafio do trilho móvel. Na busca preenchida, evitar dois ícones X concorrentes (suprimir o cancelamento nativo apenas quando houver botão customizado acessível ou consolidar no controle existente). Manter a ação Limpar busca no estado vazio, contagem 0, categoria selecionada e recuperação sem perder a navegação. Validar foco, teclado, leitores de tela e ambas as resoluções. Não duplicar a implementação do Grupo 02/03.
- [ ] **VF-009 — Validação visual de convite inválido (051–052), baixa:** `src/App.tsx` (invite-workspace, invite-error), `src/expedition.css`. Destacar a mensagem de validação com contraste adequado, ícone discreto ou rótulo de erro e associação visual ao campo; evitar depender exclusivamente de cor. Preservar texto de orientação, `role="alert"`, `aria-invalid`, `aria-describedby`, valor informado, regras do código de convite e CTA. Não modificar autenticação ou formato aceito. Capturar estado inicial, inválido e corrigido em desktop/mobile.

**Balanço:** 9 preservadas, 6 com microajustes, 0 críticas. Um novo marcador VF-009 e extensão de VF-005. Cotidiano e Desafio locais preservados frente/verso, sem alterar tamanho do modal ou cartas aprovadas. A captura da pergunta não comprova validação do mestre nem execução de efeitos. As observações anteriores de VF-006 permanecem encerradas.
