# Inventário visual — Grupo 08 (interfaces 85–96)

Data: 07/12/2026. Continuação dos grupos anteriores. Variantes responsivas das telas 04, 05 e 06; não são novas rotas. Propostas de refinamento, não remodelação automática de telas homologadas.

## Evidências e limites
- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42), [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491), artefato inventario-chromium-estados-e-subtelas (16106216954).
- Grade 4×3 montada com 12 PNGs originais, preservados integralmente (redimensionados apenas para a montagem). Resoluções: 85/86/91/92/93/95 = 390×844; 87/88/90 = 667×375; 89 = 320×568; 94/96 = 844×390. Os nomes abaixo são exatos dentro do artefato. Retenção limitada.
- Cabeçalho anterior à PR #41. Estados 85/86/91 são variantes de cenários da Câmara; 92–94 e 95–96 são variantes do Atlas e resultado. Contagem do inventário significa capturas/estados documentados, não quantidade de telas independentes.
- Espaço livre e barras de vídeo podem resultar da proporção original. Não inferir causa de erro geométrico nem falha de vídeo de imagem isolada. Na captura 94, tamanho reduzido do Atlas é observável; causa requer medição.

## Prioridades e evidências
| Nº | Interface | Prioridade | Captura |
|---|---|---|---|
| 85 | Investigação B — retrato | Baixa | `camara-B-390.png` |
| 86 | Conquista A — retrato | Baixa | `camara-A-390.png` |
| 87 | Investigação B — paisagem | Média | `camara-B-667.png` |
| 88 | Conquista A — paisagem | Média | `camara-A-667.png` |
| 89 | Câmara compacta com Libras — 320 px | Baixa | `camara-compacta-320x568.png` |
| 90 | Câmara compacta com Libras — paisagem | Média | `camara-compacta-667x375.png` |
| 91 | Resolução do encontro — mobile | Baixa | `mobile-v2-carta-resolucao.png` |
| 92 | Atlas — retrato | Alta | `atlas-tabuleiro-390x844.png` |
| 93 | Atlas filtrado — retrato | Média | `atlas-familia-390x844.png` |
| 94 | Atlas — paisagem | Alta | `atlas-tabuleiro-844x390.png` |
| 95 | Resultado final — retrato | Baixa | `tela6-resultado-390x844.png` |
| 96 | Resultado final — paisagem | Média | `tela6-resultado-844x390.png` |

## Especificações técnicas
### 85 — Investigação B — retrato

**Prioridade:** Baixa.

**Observação:** Carta B integral, controles de ampliar e Libras recolhida; ação Revelar visível.

**Onde intervir:** components/EncounterChamber.tsx; MatchLayers.tsx; estilos associados da Câmara. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Preservar composição homologada. Garantir arte central proporcional, ampliar sob demanda, painel Libras recolhível e ação Revelar sempre alcançável. Ajustar apenas espaçamentos que se comprovarem excessivos após integração do cabeçalho.

**O que preservar e critérios de aceitação:** Testar arte carregada, zoom, abrir/fechar vídeo, pausa e retomada, revelação e foco. Não duplicar pistas nem revelar nome do elemento antecipadamente.

- [ ] Diagnóstico e medição da captura de referência.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 86 — Conquista A — retrato

**Prioridade:** Baixa.

**Observação:** Carta de magnésio integral, dados do elemento e Libras recolhidos, Acertou/Errou no rodapé.

**Onde intervir:** components/EncounterChamber.tsx; MatchLayers.tsx; LocalGame.tsx. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Preservar carta e hierarquia. Manter dados complementares sob demanda, com informações acessíveis sem reduzir permanentemente a carta. Ajustar distribuição vertical de painéis conforme abertura, com rolagem interna em viewport baixa.

**O que preservar e critérios de aceitação:** Testar acerto/erro e conquista, dados do elemento, zoom, mídia e fechamento. Não modificar regra de validação ou atribuição de domínio.

- [ ] Diagnóstico e medição da captura de referência.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 87 — Investigação B — paisagem

**Prioridade:** Média.

**Observação:** Em 667×375 a carta aparece pequena na coluna esquerda e Libras recolhida ocupa coluna direita; rodapé de Revelar visível.

**Onde intervir:** components/EncounterChamber.tsx; MatchLayers.tsx; estilos associados da Câmara. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Medir altura livre após cabeçalho, indicadores de etapa e rodapé. Compactar apenas elementos auxiliares redundantes, manter alvos de toque; dimensionar arte por contain e centralizar quando painel lateral fechado, sem esticar ou recortar. Quando Libras abrir, redistribuir colunas ou permitir scroll interno.

**O que preservar e critérios de aceitação:** Testar em 667×375 e 844×390, arte integral, ampliação, Libras, Revelar e foco. Preservar etapas, sigilo e controles essenciais.

- [ ] Diagnóstico e medição da captura de referência.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 88 — Conquista A — paisagem

**Prioridade:** Média.

**Observação:** Carta A pequena à esquerda; Dados do elemento e Libras recolhidos na área direita. Ações de acerto/erro dividem rodapé.

**Onde intervir:** components/EncounterChamber.tsx; MatchLayers.tsx; estilos associados da Câmara. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Aplicar solução compartilhada com 87: ajustar altura útil, coluna de arte proporcional e coluna de recursos sob demanda. Quando ambos fechados, avaliar maior destaque central para carta e acesso compacto aos recursos. Manter rodapé visível ou alcançável por scroll interno, nunca sobrepor carta.

**O que preservar e critérios de aceitação:** Testar acerto/erro, retorno ao turno, abrir dados/vídeo, zoom e layout com texto ampliado. Sem alterar arte, respostas ou regras.

- [ ] Diagnóstico e medição da captura de referência.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 89 — Câmara compacta com Libras — 320 px

**Prioridade:** Baixa.

**Observação:** Vídeo aberto em primeiro plano, indicação de revisão linguística, controles e Revelar visíveis; a carta não aparece neste estado compacto.

**Onde intervir:** components/EncounterChamber.tsx; LibrasVideo.tsx; MatchLayers.tsx; estilos associados. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Preservar estado de vídeo prioritário já implementado. Manter proporção do clipe e enquadramento de mãos/rosto, aviso de revisão e fonte sob demanda. Garantir que recolher mídia restaure carta sem perder etapa. Usar rolagem interna se texto ampliado exigir.

**O que preservar e critérios de aceitação:** Testar 320×568, 320×640 e 390×844, play/repetir/velocidade, recolher vídeo, arte restaurada, fallback e Revelar; não homologar sinal só por reprodução.

- [ ] Diagnóstico e medição da captura de referência.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 90 — Câmara compacta com Libras — paisagem

**Prioridade:** Média.

**Observação:** Player horizontal no centro, controles agrupados à direita; área preta lateral e largura restante podem refletir proporção do clipe.

**Onde intervir:** components/EncounterChamber.tsx; LibrasVideo.tsx; estilos associados da Câmara. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Medir dimensões reais do vídeo e container. Usar altura útil máxima respeitando aspect-ratio e object-fit:contain; distribuir controles compactos à direita ou abaixo conforme espaço. Não usar cover para preencher barras nem deformar sinalização. Manter aviso de revisão e ação Revelar acessíveis.

**O que preservar e critérios de aceitação:** Testar primeiro quadro e progressão de currentTime, controles com 44px, 667×375/844×390, abrir/recolher e orientação; verificar se ganho de escala é real sem cortar gestos.

- [ ] Diagnóstico e medição da captura de referência.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 91 — Resolução do encontro — mobile

**Prioridade:** Baixa.

**Observação:** Modal Conferência com carta A integral e botões Acertou/Errou, semelhante ao estado 86. É outro cenário de teste da mesma interface.

**Onde intervir:** components/EncounterChamber.tsx; LocalGame.tsx; MatchLayers.tsx. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Não criar tela nova. Preservar apresentação e sincronizar refinamentos com 86/88. Ações devem refletir etapa atual e impedir duplo acionamento, com feedback claro e fechamento seguro.

**O que preservar e critérios de aceitação:** Validar sequência lançar→mover→revelar→resolver→alternar turno, domínio e carta exibidos corretos, sem dupla validação.

- [ ] Diagnóstico e medição da captura de referência.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 92 — Atlas — retrato

**Prioridade:** Alta.

**Observação:** Atlas aparece integral quase na largura disponível, porém muito abaixo dos filtros, com faixa vazia acima/abaixo. Proporção da arte limita aumento de escala em retrato.

**Onde intervir:** components/PhysicalBoards.tsx (PhysicalAtlas); BoardViewport.tsx; boardViewport.css; LocalGame.tsx; arenaWorkspace.css. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Medir container, SVG viewBox 1888×1335, padding, zoom e alinhamento; aproximar tabela dos filtros ou centrar na área útil de forma intencional, eliminando lacunas indevidas. Em retrato não forçar aumento além da largura; manter botão Ampliar Atlas e pan/scroll acessíveis. Preservar arte original.

**O que preservar e critérios de aceitação:** Testar 320/390, mapa integral, zoom, acesso a células e extremos, filtros, doca, contraste e alternância de tabuleiro sem perder turno.

- [ ] Diagnóstico e medição da captura de referência.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 93 — Atlas filtrado — retrato

**Prioridade:** Média.

**Observação:** Grupo 1 selecionado; células de interesse pequenas e outras atenuadas. A arte está integral.

**Onde intervir:** components/PhysicalBoards.tsx; BoardViewport.tsx; domainAtlas.css; LocalGame.tsx. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Reusar correção geométrica de 92; distinguir família ativa por borda/realce e rótulo do filtro, não só cor. Manter símbolos legíveis e estados de domínio/guardião visíveis. Permitir limpar filtro e ampliar mantendo contexto da família, se compatível com controles existentes.

**O que preservar e critérios de aceitação:** Testar famílias elegíveis, filtro de domínios combinado, células selecionáveis quando aplicável, 118 elementos/50 jogáveis, domínio exclusivo e zoom.

- [ ] Diagnóstico e medição da captura de referência.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 94 — Atlas — paisagem

**Prioridade:** Alta.

**Observação:** Tabela aparece extremamente pequena no centro inferior; filtros ocupam linhas acima, apesar da largura disponível. É a maior discrepância geométrica da grade.

**Onde intervir:** components/PhysicalBoards.tsx; BoardViewport.tsx; boardViewport.css; LocalGame.tsx; arenaWorkspace.css. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Medir bounding boxes dos filtros, board-window, SVG e doca; verificar restrições de altura/min-height, escala e estado de expansão. Propor grid horizontal com filtros compactos à esquerda e área do Atlas independente à direita, minmax(0,1fr), fit por menor razão largura/altura e preservação do viewBox. Reservar espaço da doca, evitar escala arbitrária e manter ampliação. Se filtros em coluna não couberem, oferecer painel recolhível sem ocultar seleção.

**O que preservar e critérios de aceitação:** Comparar área renderizada antes/depois, 844×390 e 667×375, com filtros e doca abertos/fechados. Atlas proporcional e maior quando houver área livre; acesso a células, zoom, retorno à árvore e sem sobreposição. Diagnóstico antes de definir causa.

- [ ] Diagnóstico e medição da captura de referência.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 95 — Resultado final — retrato

**Prioridade:** Baixa.

**Observação:** Guardião vencedor em destaque, grupo completo e símbolos, participantes e ações inferiores. Composição coerente.

**Onde intervir:** components/DomainAtlas.tsx (VictoryDialog); domainAtlas.css; MatchLayers.tsx. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Preservar layout vertical e contagens reais. Garantir nome e símbolos legíveis, lista de participantes com rolagem interna quando necessário e ações Consultar progresso/Voltar à mesa alcançáveis. Evitar duplicar nome do vencedor desnecessariamente somente se não prejudicar resumo.

**O que preservar e critérios de aceitação:** Testar 2–4 jogadores, famílias de diferentes tamanhos, vitória de teste identificada quando aplicável, foco, fechamento e consulta de progresso.

- [ ] Diagnóstico e medição da captura de referência.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 96 — Resultado final — paisagem

**Prioridade:** Média.

**Observação:** Modal em duas colunas, guardião vencedor e família à esquerda, participantes à direita; avatar menor que em retrato.

**Onde intervir:** components/DomainAtlas.tsx; domainAtlas.css; MatchLayers.tsx. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Preservar duas colunas em paisagem. Avaliar aumento moderado do avatar e hierarquia da família dentro da altura real, equilibrar colunas sem criar espaço artificial. Manter rodapé com ações acessíveis e scroll interno para nomes/participantes longos.

**O que preservar e critérios de aceitação:** Testar 667×375 e 844×390, até quatro jogadores, família completa e contagens coerentes, fechamento e progresso. Sem criar pontuações, recompensas ou rankings não previstos.

- [ ] Diagnóstico e medição da captura de referência.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.


## Dependências e ordem
1. Priorizar Atlas em paisagem (94) e retrato (92); tratar 92–94 junto da Tela 05 e itens 33/39, sem duplicar tarefas.
2. Agrupar 85–91 com a Câmara homologada (Tela 04, itens 30–31). Preservar arte, proporções, visibilidade de ações e sigilo. Refinar paisagem sem alterar mecânicas; vídeo e revisão linguística são trilhas distintas.
3. Tratar 95–96 junto da Tela 06 e item 36, mantendo condição de vitória exclusivamente por família.
4. Conferir cabeçalho integrado antes de definir altura útil; não mudar a interface por mera sobra de espaço.
5. Rodar encounter-chamber.spec.ts, arena-mobile.spec.ts, domain-atlas.spec.ts e auditoria visual; testar Chromium, Firefox, WebKit, 320×568, 390×844, 667×375 e 844×390. Comparar capturas do mesmo cenário e viewport. Conferir foco, contraste, alvos principais 44px, mídia pronta e ausência de sobreposição impeditiva.
6. Fluxo: branch temporária a partir da main, PR, testes, inspeção, aprovação explícita, merge e registro seletivo. Não mesclar diretamente este ramo documental.
