# Inventário visual — Grupo 05 (interfaces 49–60)

Data: 07/12/2026. Continuação dos grupos [01](inventario-visual-grupo-01.md), [02](inventario-visual-grupo-02.md), [03](inventario-visual-grupo-03.md) e [04](inventario-visual-grupo-04.md). Estados das telas 07 e 08, não novas rotas. Propostas para discussão e aprovação, sem alteração funcional nesta etapa.

## Evidências
- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42), [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491), artefatos rotas-e-mesas (16107436147) e estados-e-subtelas (16106216954).
- Grade 4×3: quatro imagens 1440×900, sete 390×844 e uma 844×390. A captura 49 é recorte da primeira viewport de um PNG de 390×23311; demais imagens completas. As artes não foram modificadas.
- Cabeçalho anterior à PR #41. Indicador de carregamento na captura 60: causa não confirmada. A presença do primeiro quadro e aprovação automatizada não equivalem a verificação linguística dos sinais-termo.
- Identificadores são de inspeção, não IDs de rotas. Evidências com retenção limitada no GitHub Actions.

## Prioridades e evidências
| Nº | Interface | Prioridade | Captura |
|---|---|---|---|
| 49 | Galeria mobile | Média | rotas-e-mesas / celular-390 / rota-Baralhos.png |
| 50 | Carta aberta desktop | Média | estados-e-subtelas / biblioteca-detalhe-1440.png |
| 51 | Carta ampliada desktop | Alta | estados-e-subtelas / biblioteca-ampliada-1440.png |
| 52 | Informações da carta desktop | Média | estados-e-subtelas / biblioteca-informacoes-1440.png |
| 53 | Carta aberta mobile | Baixa | estados-e-subtelas / biblioteca-detalhe-390.png |
| 54 | Informações mobile | Média | estados-e-subtelas / biblioteca-informacoes-390.png |
| 55 | Consulta de Libras mobile | Média | estados-e-subtelas / tela8-consultar-390.png |
| 56 | Seletor de elementos | Baixa | estados-e-subtelas / icones-modal-libras.png |
| 57 | Prática de Libras desktop | Média | estados-e-subtelas / tela8-praticar-1440.png |
| 58 | Prática de Libras mobile | Média | estados-e-subtelas / tela8-praticar-390.png |
| 59 | Pista — Carta B | Baixa | estados-e-subtelas / tela8-pista-390.png |
| 60 | Consulta em paisagem | Média | estados-e-subtelas / tela8-geometria-paisagem.png |

## Especificações técnicas individuais
### 49 — Galeria mobile

**Prioridade:** Média.

**Observação:** A primeira viewport mostra busca, filtros horizontais, seletor de visualização e duas colunas de cartas; nomes abaixo das artes ficam pequenos. A captura original tem 23.311 px de altura; a grade mostra apenas o topo.

**Onde intervir:** App.tsx (rotas Baralhos/Cartas); components/cardLibrary.css; MediaCardArt.tsx. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Preservar duas colunas quando cada carta couber com legenda legível; usar grid com minmax e opção de coluna única nas larguras insuficientes. Manter busca e filtros em área compacta; indicar continuação horizontal dos filtros sem ocultar seleção. Dar até duas linhas aos nomes, sem códigos internos, com alinhamento consistente. Não fixar cabeçalho/filtros de modo a consumir excessivamente a viewport; manter carregamento progressivo das artes.

**O que preservar e critérios de aceitação:** Testar 320/390/667/1440, cinco baralhos, busca, zero resultados, troca de grade, rolagem até o fim e detalhe; verificar carregamento natural das imagens e ausência de overflow horizontal. Catálogo continua sendo consulta, não inventário pessoal.

- [ ] Diagnóstico/medição e verificação da captura original.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas antes/depois.
- [ ] Inspeção visual e homologação.

### 50 — Carta aberta desktop

**Prioridade:** Média.

**Observação:** Modal centralizado, carta integral e setas laterais; sobra largura ao redor da carta por causa da proporção vertical.

**Onde intervir:** components/CardDetail.tsx; cardLibrary.css; MediaCardArt.tsx. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Calcular tamanho máximo da carta pela altura útil do modal após cabeçalho/rodapé; centralizar arte e aproximar setas sem cobrir bordas. Reduzir largura do modal em estado sem painel somente se melhorar a composição; não forçar preenchimento horizontal nem esticar a arte. Manter Ampliar, Libras e Informações no rodapé, com foco claro.

**O que preservar e critérios de aceitação:** Carta A/B e efeitos integrais, proporção original, navegação anterior/próxima, fechamento por Esc, foco restaurado e contraste; comparar com captura de referência.

- [ ] Diagnóstico/medição e verificação da captura original.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas antes/depois.
- [ ] Inspeção visual e homologação.

### 51 — Carta ampliada desktop

**Prioridade:** Alta.

**Observação:** Zoom atual mostra apenas uma região da carta, com símbolo H ampliado e margens cortadas. Recorte é esperado em zoom, mas intensidade e ponto inicial merecem avaliação.

**Onde intervir:** components/CardDetail.tsx (estado zoom); cardLibrary.css (library-art-scroll). Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Propor zoom progressivo: ajuste integral inicial e níveis moderados de ampliação (por exemplo 1,25×, 1,5×, 2×, calibrados à resolução original). Centralizar no ponto de interesse ou centro da carta; permitir scroll/pan pelos eixos dentro do visualizador, sem bloquear navegação por teclado. Botão de restaurar visualização integral sempre acessível. Preservar gesto nativo de zoom da página e, se implementada pinça local, limitar ao visualizador; não desabilitar acessibilidade do navegador.

**O que preservar e critérios de aceitação:** Testar leitura de cabeçalho, símbolo, rodapé e cantos em todos os níveis, limites de pan, reset, mudança de carta com zoom reiniciado, teclado e toque. Não reamostrar arquivo original nem exigir ampliação que ultrapasse nitidez da arte.

- [ ] Diagnóstico/medição e verificação da captura original.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas antes/depois.
- [ ] Inspeção visual e homologação.

### 52 — Informações da carta desktop

**Prioridade:** Média.

**Observação:** Painel de informações aberto ocupa coluna larga para poucas linhas e reduz a carta.

**Onde intervir:** components/CardDetail.tsx (panel info); cardLibrary.css. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Usar grade responsiva apenas quando painel estiver aberto; dimensionar coluna de informação pela largura de leitura necessária (proposta 240–320 px, ajustada após medição), com limite para preservar carta integral. Remover redundância de nome/descrição já impressos apenas quando não prejudicar acessibilidade. Painel fecha pelo mesmo botão Informações; não inserir dados novos sem fonte.

**O que preservar e critérios de aceitação:** Testar textos longos, cartas dos cinco baralhos, abrir/fechar, alternar Libras/Informações, tamanho da arte e navegação. Não ocultar informação necessária nem expor resposta de partida (biblioteca é consulta).

- [ ] Diagnóstico/medição e verificação da captura original.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas antes/depois.
- [ ] Inspeção visual e homologação.

### 53 — Carta aberta mobile

**Prioridade:** Baixa.

**Observação:** Carta integral ocupa quase toda a largura, com rodapé de ícones e modal central; composição funcional.

**Onde intervir:** components/CardDetail.tsx; cardLibrary.css. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Preservar o visual atual. Conferir largura/altura de toque dos botões e espaço entre eles; manter ícones com nomes acessíveis e distinguir anterior/próxima, ampliar, Libras e informações. Reservar área de safe-area quando aplicável; usar max-height baseado em 100dvh e rolagem interna se viewport baixa.

**O que preservar e critérios de aceitação:** Testar 320/390/844 em retrato e paisagem, navegação, zoom, fechar, Esc e foco; não alterar arte, proporção ou estado de seleção.

- [ ] Diagnóstico/medição e verificação da captura original.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas antes/depois.
- [ ] Inspeção visual e homologação.

### 54 — Informações mobile

**Prioridade:** Média.

**Observação:** Informações surgem abaixo da carta, que fica menor para acomodá-las; rodapé continua presente.

**Onde intervir:** components/CardDetail.tsx; cardLibrary.css. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Preservar fluxo vertical, mas limitar altura do painel de texto conforme conteúdo e oferecer rolagem interna, sem cortar a carta ou rodapé. Alternativamente usar painel expansível sob demanda (validar protótipo antes). Garantir que fechar informações devolva tamanho original da arte e não perca a carta atual. Em paisagem, adotar colunas somente se houver espaço real.

**O que preservar e critérios de aceitação:** Testar cartas com descrições curtas/longas, troca de painel, zoom e posição do scroll; arte visível e ações alcançáveis com texto ampliado.

- [ ] Diagnóstico/medição e verificação da captura original.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas antes/depois.
- [ ] Inspeção visual e homologação.

### 55 — Consulta de Libras mobile

**Prioridade:** Média.

**Observação:** Vídeo e controles concentrados na metade superior, com área inferior livre; o player respeita proporção horizontal do clipe.

**Onde intervir:** components/LibrasManual.tsx (ManualVideo, consultar); librasManual.css. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Manter vídeo na maior largura útil respeitando proporção; não esticar nem cortar mãos/rosto para preencher altura. Compactar cabeçalho do elemento e organizar controles Repetir/Velocidade e anterior/próximo em linhas coerentes com alvos 44px; carta B e fonte/classificação sob demanda. Aproveitar espaço inferior apenas quando houver conteúdo útil (por exemplo informação existente aberta), não criar ornamentos ou repetir identificação.

**O que preservar e critérios de aceitação:** Testar os 50 elementos, troca anterior/próximo, velocidade/repetição, carta B, erro/tentar novamente, 390/320 e acessibilidade. Distinguir reprodução de homologação linguística.

- [ ] Diagnóstico/medição e verificação da captura original.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas antes/depois.
- [ ] Inspeção visual e homologação.

### 56 — Seletor de elementos

**Prioridade:** Baixa.

**Observação:** Diálogo inferior com busca, filtro de família e lista rolável, elemento selecionado em destaque.

**Onde intervir:** components/LibrasManual.tsx (manual-picker-dialog, filters); librasManual.css. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Preservar composição e seleção. Manter cabeçalho/fechar e filtros acessíveis enquanto a lista rola; realçar seleção com texto/estado, não apenas cor. Ajustar altura ao teclado virtual e viewport, com foco inicial coerente e scroll para elemento selecionado quando apropriado. Não substituir por lista de 118 itens, pois o Manuário ativo possui 50.

**O que preservar e critérios de aceitação:** Testar busca por nome/símbolo/Z, filtros, resultados vazios, seleção, fechar e retorno de foco, teclado virtual e ausência de overflow.

- [ ] Diagnóstico/medição e verificação da captura original.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas antes/depois.
- [ ] Inspeção visual e homologação.

### 57 — Prática de Libras desktop

**Prioridade:** Média.

**Observação:** Player amplo à esquerda, questionário estreito à direita; sobra espaço abaixo. O tamanho atual do vídeo favorece a leitura do sinal.

**Onde intervir:** components/LibrasManual.tsx (praticar, ManualVideo); librasManual.css. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Usar grid de duas colunas com vídeo prioritário e largura mínima legível para questionário; calibrar razão de colunas pela área útil. Alinhar título da questão e do questionário, organizar quatro alternativas em linhas de toque confortável e ações agrupadas; feedback junto à resposta. Não ampliar artificialmente altura do vídeo além da proporção nem repetir instruções.

**O que preservar e critérios de aceitação:** Testar seleção/confirmar, alternativa correta/incorreta, revelar resposta, próxima questão e pista B, com teclado e contraste. Antes de confirmar, não expor a resposta no rótulo do vídeo ou conteúdo auxiliar.

- [ ] Diagnóstico/medição e verificação da captura original.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas antes/depois.
- [ ] Inspeção visual e homologação.

### 58 — Prática de Libras mobile

**Prioridade:** Média.

**Observação:** Vídeo, controles e quatro alternativas empilhados; sobra área inferior nesta captura.

**Onde intervir:** components/LibrasManual.tsx; librasManual.css. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Manter sequência vídeo → resposta → ações. Dar espaço suficiente às alternativas sem aumentar densidade textual; usar feedback localizado e ação principal alcançável. Distribuir controles em linhas adaptáveis, manter pista B e repetição sem perder seleção. Em telas menores permitir scroll natural e evitar rodapé fixo sobre o questionário.

**O que preservar e critérios de aceitação:** Testar 320/390 e paisagem, texto ampliado, quatro alternativas, feedback, pista, troca de questão e navegação por teclado; nenhuma opção cortada ou inacessível.

- [ ] Diagnóstico/medição e verificação da captura original.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas antes/depois.
- [ ] Inspeção visual e homologação.

### 59 — Pista — Carta B

**Prioridade:** Baixa.

**Observação:** Carta B em modal com arte original integral e botão de fechar; texto impresso pequeno devido à escala mobile.

**Onde intervir:** components/LibrasManual.tsx (manual-hint-dialog); MediaCardArt.tsx; librasManual.css. Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Preservar arte original e sigilo da resposta. Ajustar o fit pela viewport; propor ampliação sob demanda somente se necessária para leitura, reutilizando solução aprovada da Biblioteca e mantendo fechar visível. Não transcrever pistas repetidas ao lado nem acrescentar nome do elemento antes da resposta. Exibir fallback de mídia somente se a arte falhar, sem revelar gabarito.

**O que preservar e critérios de aceitação:** Testar abrir/fechar, foco restaurado, resposta selecionada preservada, legibilidade e ausência de vazamento do elemento; verificar arte carregada e proporção.

- [ ] Diagnóstico/medição e verificação da captura original.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas antes/depois.
- [ ] Inspeção visual e homologação.

### 60 — Consulta em paisagem

**Prioridade:** Média.

**Observação:** Catálogo lateral e player visível com controles. Indicador circular de carregamento sobre vídeo; uma imagem isolada não prova falha de reprodução.

**Onde intervir:** components/LibrasManual.tsx; librasManual.css; gameHeaderUnified.css (PR #41). Caminhos relativos a src/; confirmar seletores e estilos na main.

**O que e como mudar:** Antes de editar, registrar readyState, videoWidth, eventos loadeddata/waiting/playing, buffered e progressão de currentTime; capturar primeiro quadro decodificado e reprodução estabilizada, inclusive após trocar clipe. Manter sidebar com scroll interno, cabeçalho até 50px (48px propostos na #41), player de pelo menos 180px e controles dentro da altura útil de 390px. Ajustar grid somente se a medição confirmar problema.

**O que preservar e critérios de aceitação:** Testar 844×390 e outras paisagens, reprodução/pausa/repetição, 44px nos botões, player e controles acessíveis. Preservar geometria anterior aprovada; comparar com cabeçalho integrado e não confundir buffering transitório com erro.

- [ ] Diagnóstico/medição e verificação da captura original.
- [ ] Aprovação de proposta ou decisão de preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas antes/depois.
- [ ] Inspeção visual e homologação.


## Dependências e sequência
1. Agrupar 49–54 com Tela 07 (Grupo 01). Prioridade inicial: especificar e prototipar zoom (51), compartilhando solução com a pista 59 apenas se aprovada.
2. Tratar 55–60 com Tela 08 (Grupo 01), preservando os modos, os 50 elementos e o conteúdo já aprovado. Não esticar vídeo para preencher espaços vazios.
3. Aguardar cabeçalho #41 antes de medir definitivamente a altura em paisagem. Diagnosticar reprodução real antes de modificar player; clipes e validação linguística são trilha separada.
4. Rodar regressões inventory.audit, manual-layout.audit, encounter-chamber, visual e navegação da biblioteca; verificar Chromium, Firefox, WebKit, viewport estreita, paisagem e texto ampliado. Não enfraquecer testes; preservar alvos principais de 44px, foco e contraste.
5. Registrar equivalências sem duplicar tarefas de remodelação das telas principais. Fluxo: branch temporária da main, PR, testes/capturas, inspeção, aprovação explícita, merge e registro seletivo. Não mesclar o ramo de arquivo diretamente.
