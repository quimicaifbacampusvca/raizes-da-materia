# Inventário visual — Grupo 03 (interfaces 25–36)

Data: 07/12/2026. Continuação dos [Grupos 01](inventario-visual-grupo-01.md) e [02](inventario-visual-grupo-02.md). Identificadores de inspeção, não novas rotas: são estados/subtelas das telas 03, 04, 05 e 06. Propostas técnicas para discussão, sem homologação automática.

## Evidências

- Referência main: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42), [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491).
- Grade 4×3 montada com 12 capturas originais de 1440×900. Arquivos abaixo identificam as imagens dentro dos artefatos. A retenção dos artefatos é limitada. Cabeçalho anterior à PR #41.
- Estados controlados em testes, não evidência de homologação em aparelho real. Espaço vazio não constitui defeito por si só; medir área útil, proporção e estado do conteúdo antes de modificar.

## Quadro de prioridades

| Interface | Prioridade | Captura original |
|---|---|---|
| 25 — Mapa ampliado | Média | `local-arvore-ampliada.png` |
| 26 — Painel recolhido | Alta | `local-arvore-painel-recolhido.png` |
| 27 — Lançamento dos dados | Média | `local-dados-animacao.png` |
| 28 — Resultado dos dados | Média | `local-dados-resultado.png` |
| 29 — Seleção de percurso | Média | `local-movimentacao.png` |
| 30 — Investigação (B) | Média | `camara-B-1440.png` |
| 31 — Conquista (A) | Média | `camara-A-1440.png` |
| 32 — Santuário do Conhecimento | Baixa | `conhecimento-versos-oficiais.png` |
| 33 — Atlas: filtro por família | Média | `atlas-familia-1440x900.png` |
| 34 — Progresso com conquista | Média | `tela6-progresso-conquista.png` |
| 35 — Histórico de conquistas | Média | `tela6-historico-conquista.png` |
| 36 — Resultado final | Média | `tela6-resultado-1440x900.png` |

## Especificações de implementação

### 25 — Mapa ampliado

**Prioridade:** Média. **Observação visual:** A captura mostra o detalhe ampliado preenchendo a área central, com partes da árvore fora da janela como esperado pelo zoom.

**Onde intervir:** src/LocalGame.tsx; components/BoardViewport.tsx; boardViewport.css. Caminhos de components/ são relativos a src/; conferir estilos e seletores na main vigente.

**Como mudar:** Preservar escala proporcional; ajustar limites de pan e zoom conforme viewport e manter referência da casa atual. Em desktop permitir arraste/rolagem conforme controles existentes; em mobile garantir pinça e deslocamento sem interferir na seleção de casas. Reutilizar o controle de restaurar enquadramento já existente, sem criar barra adicional de câmera.

**Preservar e validar:** Testar ida às quatro extremidades e retorno ao mapa inteiro; nenhuma casa inacessível por limites de câmera, alvos preservados, turno intacto.

- [ ] Diagnóstico e medição da área útil.
- [ ] Aprovação da proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas desktop/mobile.
- [ ] Inspeção visual e homologação.

### 26 — Painel recolhido

**Prioridade:** Alta. **Observação visual:** Após recolher o painel, a imagem inteira continua pequena e sobra largura; a altura disponível pode também limitar a escala.

**Onde intervir:** src/LocalGame.tsx; arenaWorkspace.css; localWorkspace.css; components/BoardViewport.tsx, Arena.tsx. Caminhos de components/ são relativos a src/; conferir estilos e seletores na main vigente.

**Como mudar:** Medir a caixa útil real, descontando cabeçalho, trilho e controles. Recalcular fit ao alterar painel ou viewport via ResizeObserver ou mecanismo já existente; usar escala uniforme limitada por largura e altura (contain), centralizar, manter zoom manual quando aplicável. Não forçar preenchimento horizontal nem distorcer o mapa vertical. Em mobile, recalcular após recolher doca/painel e mudança de orientação.

**Preservar e validar:** Comparar painel aberto/fechado e rotação; maximizar a maior escala que mantém mapa integral; preservar seleção, pan, pinça e posições.

- [ ] Diagnóstico e medição da área útil.
- [ ] Aprovação da proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas desktop/mobile.
- [ ] Inspeção visual e homologação.

### 27 — Lançamento dos dados

**Prioridade:** Média. **Observação visual:** Modal centralizado; dado visual e legendas compartilham espaço. A captura mostra lançamento numérico inicial; não comprova problema no segundo dado.

**Onde intervir:** src/components/DiceTray.tsx (DiceRollOverlay, DiceLegend); LocalGame.tsx. Caminhos de components/ são relativos a src/; conferir estilos e seletores na main vigente.

**Como mudar:** Priorizar dado(s) no centro e indicação curta do guardião; legendas compactas ou sob demanda após lançamento. Mostrar dado de sentido somente quando aplicável pelas regras. Desktop: disposição lado a lado se houver dois dados; retrato: empilhamento compacto. Manter redução de movimento, duração e bloqueio de ação enquanto rola.

**Preservar e validar:** Capturar lançamento inicial e dois dados, resultados e animação reduzida. Conferir que ação não dispara duas vezes e resultado coincide com estado do motor.

- [ ] Diagnóstico e medição da área útil.
- [ ] Aprovação da proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas desktop/mobile.
- [ ] Inspeção visual e homologação.

### 28 — Resultado dos dados

**Prioridade:** Média. **Observação visual:** Resultado apresentado no painel e mapa em estado de movimento; informações se repetem entre áreas.

**Onde intervir:** src/LocalGame.tsx (arena-dice-zone, arena-action-zone); components/DiceTray.tsx. Caminhos de components/ são relativos a src/; conferir estilos e seletores na main vigente.

**Como mudar:** Exibir valor e sentido em representação compacta com ícones e rótulos; destacar próximo passo (escolher destino), evitando repetir instruções na zona de dados e ações. Manter consulta ao modal Dados do turno. No mobile, resultado na doca/ações sem encobrir mapa.

**Preservar e validar:** Testar avance, retorno, escolha livre quando aplicáveis; distância remanescente, consulta e passagem de turno; não mudar RNG ou regras.

- [ ] Diagnóstico e medição da área útil.
- [ ] Aprovação da proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas desktop/mobile.
- [ ] Inspeção visual e homologação.

### 29 — Seleção de percurso

**Prioridade:** Média. **Observação visual:** Mapa plano e lista de destinos coexistem; em captura reduzida a diferença visual das casas elegíveis é pouco perceptível.

**Onde intervir:** src/LocalGame.tsx; components/PhysicalBoards.tsx; Arena.tsx; arenaWorkspace.css. Caminhos de components/ são relativos a src/; conferir estilos e seletores na main vigente.

**Como mudar:** Aumentar diferenciação dos destinos válidos por contorno/contraste e estado acessível, sem cobrir arte ou guardiões. Destacar casa atual e caminho possível quando o motor fornecer dados. Manter lista alternativa sincronizada; reduzir texto repetido e destacar ação selecionada. Em mobile, painel recolhível para seleção direta no mapa.

**Preservar e validar:** Testar bifurcações, avanço/retorno, escolha livre, movimento após carta de efeito e chegada a santuário. Não modificar grafo, alvos ou distâncias.

- [ ] Diagnóstico e medição da área útil.
- [ ] Aprovação da proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas desktop/mobile.
- [ ] Inspeção visual e homologação.

### 30 — Investigação (B)

**Prioridade:** Média. **Observação visual:** Carta ocupa lado esquerdo e área lateral fica vazia com Libras recolhida. Interface já aprovada; refinamento condicionado à inspeção.

**Onde intervir:** src/components/EncounterChamber.tsx; MatchLayers.tsx; estilos da Câmara; LibrasVideo.tsx. Caminhos de components/ são relativos a src/; conferir estilos e seletores na main vigente.

**Como mudar:** Quando mídia/detalhes estiverem fechados, usar área central de arte com tamanho limitado por viewport e CTA de revelação; quando abertos, redistribuir para duas colunas em desktop e empilhar em mobile, mantendo scroll interno. Usar estado de mídia real (loading/ready/error), sem revelar nome ou resposta antecipadamente. Evitar repetir pistas impressas.

**Preservar e validar:** Preservar arte B, ampliação, sorteio e sigilo da identificação. Testar abertura/fechamento do vídeo, fallback e revelar/retomar, sem reformular todo modal.

- [ ] Diagnóstico e medição da área útil.
- [ ] Aprovação da proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas desktop/mobile.
- [ ] Inspeção visual e homologação.

### 31 — Conquista (A)

**Prioridade:** Média. **Observação visual:** Conferência de magnésio mostra carta à esquerda, detalhes e Libras recolhidos à direita; sobra espaço.

**Onde intervir:** src/components/EncounterChamber.tsx; MatchLayers.tsx; estilos da Câmara. Caminhos de components/ são relativos a src/; conferir estilos e seletores na main vigente.

**Como mudar:** Aplicar o mesmo layout adaptativo do item 30. Carta A maior quando detalhes fechados; dados do elemento e vídeo sob demanda, sem duplicação. Rodapé com ações Acertou/Errou claramente diferenciadas por ícone e rótulo, alvos de 44 px, acessíveis mesmo em viewport baixa. Manter confirmação na etapa correta.

**Preservar e validar:** Testar acerto/erro, conquista exclusiva, reserva e sequência B→A, foco, zoom e retorno. Nenhuma mudança no conteúdo, versos ou mecanismo de validação.

- [ ] Diagnóstico e medição da área útil.
- [ ] Aprovação da proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas desktop/mobile.
- [ ] Inspeção visual e homologação.

### 32 — Santuário do Conhecimento

**Prioridade:** Baixa. **Observação visual:** Três versos em linha, identificação da visita e arte do santuário; composição funcional.

**Onde intervir:** src/components/DomainAtlas.tsx (SanctuaryDialog); domainAtlas.css; LocalGame.tsx; game/sanctuaryRules.ts. Caminhos de components/ são relativos a src/; conferir estilos e seletores na main vigente.

**Como mudar:** Preservar os versos oficiais. Usar cards de proporção original e foco/hover com borda e ícone discreto; bloquear seleção dupla enquanto ação processa. Em retrato, grade responsiva que mantém até três opções inteiramente acessíveis, sem miniaturizar demais; resumo do contexto compacto. Não expor identidade antes de selecionar.

**Preservar e validar:** Testar primeira família, família iniciada, até três cartas ocultas, apenas uma tentativa e retorno à raiz após resolução. Validar foco, seleção única e arte.

- [ ] Diagnóstico e medição da área útil.
- [ ] Aprovação da proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas desktop/mobile.
- [ ] Inspeção visual e homologação.

### 33 — Atlas: filtro por família

**Prioridade:** Média. **Observação visual:** O filtro reduz o destaque de outras células; elementos selecionados precisam ser legíveis na escala disponível.

**Onde intervir:** src/components/PhysicalBoards.tsx (PhysicalAtlas); BoardViewport.tsx; domainAtlas.css; LocalGame.tsx. Caminhos de components/ são relativos a src/; conferir estilos e seletores na main vigente.

**Como mudar:** Manter PNG/WebP original e proporção; usar contorno e contraste não exclusivamente por cor para família ativa. Indicar filtro selecionado de forma compacta e permitir limpar. Não escurecer símbolos a ponto de ficarem ilegíveis. Em mobile, zoom/rolagem e filtros acessíveis fora da imagem.

**Preservar e validar:** Testar todas as famílias elegíveis, filtros combinados com domínio, 118 elementos/50 jogáveis, guardiões e retorno sem reiniciar turno.

- [ ] Diagnóstico e medição da área útil.
- [ ] Aprovação da proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas desktop/mobile.
- [ ] Inspeção visual e homologação.

### 34 — Progresso com conquista

**Prioridade:** Média. **Observação visual:** Painel lateral mostra progresso por família, com grande área inferior livre; não precisa preenchê-la artificialmente.

**Onde intervir:** src/components/FamilyProgress.tsx; MatchLayers.tsx; DomainAtlas.tsx; domainAtlas.css. Caminhos de components/ são relativos a src/; conferir estilos e seletores na main vigente.

**Como mudar:** Ordenar ou destacar visualmente famílias iniciadas e mais próximas da vitória sem apagar as outras; exibir fração conquistados/total e símbolos pertinentes de maneira compacta, reutilizando estado existente. Desktop: ajustar largura apenas se necessário; mobile: painel rolável, cabeçalho/abas e fechamento acessíveis.

**Preservar e validar:** Conferir contagens com Atlas, seleção de jogadores, estado vazio e família próxima da meta. Não introduzir pontos ou classificação inexistente.

- [ ] Diagnóstico e medição da área útil.
- [ ] Aprovação da proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas desktop/mobile.
- [ ] Inspeção visual e homologação.

### 35 — Histórico de conquistas

**Prioridade:** Média. **Observação visual:** Histórico com um evento e área livre, natural em início de partida.

**Onde intervir:** src/components/FamilyProgress.tsx (aba history); domainAtlas.css; LocalGame.tsx. Caminhos de components/ são relativos a src/; conferir estilos e seletores na main vigente.

**Como mudar:** Manter eventos mais recentes primeiro, agrupando por rodada quando esse dado existir no evento. Mostrar símbolo, tipo (conquista, transferência, defesa, empate), guardião e contexto já disponível com ícones e rótulos; estado vazio curto. Usar lista rolável e preservar a alternância Famílias/Histórico. Não fabricar timestamps nem eventos.

**Preservar e validar:** Testar histórico vazio, conquista e duelo; conferir ordem e conteúdo com estado real; leitura e foco em desktop/mobile.

- [ ] Diagnóstico e medição da área útil.
- [ ] Aprovação da proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas desktop/mobile.
- [ ] Inspeção visual e homologação.

### 36 — Resultado final

**Prioridade:** Média. **Observação visual:** Modal apresenta guardião vencedor, símbolos da família e resumo dos participantes; captura em cenário controlado.

**Onde intervir:** src/components/DomainAtlas.tsx (VictoryDialog); domainAtlas.css; MatchLayers.tsx. Caminhos de components/ são relativos a src/; conferir estilos e seletores na main vigente.

**Como mudar:** Priorizar avatar oficial, nome, família completa e elementos conquistados. Manter resumo de participantes em linhas compactas e botões Consultar progresso/Voltar à mesa em área acessível. Em retrato, empilhar conteúdo e permitir rolagem; não adicionar placar de pontos, ranking fictício ou prêmio. Preservar indicação de vitória de teste quando aplicável.

**Preservar e validar:** Testar vitória real por família e cenário de teste, valores consistentes com domínios, fechamento e consulta do progresso; foco e ausência de corte.

- [ ] Diagnóstico e medição da área útil.
- [ ] Aprovação da proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas desktop/mobile.
- [ ] Inspeção visual e homologação.


## Dependências e sequência

1. Concluir cabeçalho global antes de definir medidas finais da área útil.
2. Tratar itens 25–29 conjuntamente com Tela 03; não duplicar tarefas nem tocar no grafo ou RNG.
3. Tratar 30–31 como refinamento da Tela 04 homologada; nenhuma remodelação integral. Investigar vídeo recolhido, não presumir mídia defeituosa.
4. Preservar regras dos santuários e identidade do Atlas (32–33); verificar se mudanças são realmente necessárias.
5. Tratar 34–36 com Tela 06; evitar espaço artificial e indicadores não previstos.
6. Executar regressões arena-mobile, encounter-chamber, domain-atlas e auditoria visual com resoluções de referência, incluindo retrato e paisagem. Manter alvos principais de 44 px, contraste, foco e ausência de sobreposição.
7. Continuar grupos de 12 capturas, documentar variantes de mesa online separadamente. Fluxo de trabalho: branch temporária a partir da main, PR, testes, inspeção, aprovação explícita e merge. Este ramo de arquivo não deve ser mesclado diretamente.
