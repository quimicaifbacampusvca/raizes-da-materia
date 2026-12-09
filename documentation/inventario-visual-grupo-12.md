# Inventário visual — Grupo 12 (interfaces 133–144)

Auditoria de referência: 07/12/2026. Variantes da Biblioteca e Manuário, relacionadas aos Grupos 01 e 05. São capturas/estados, não novas rotas. Propostas técnicas sujeitas a aprovação.

## Evidências e limites

- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42), [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491).
- Artefatos inventario-chromium-rotas-e-mesas (16107436147) e inventario-chromium-estados-e-subtelas (16106216954). Grade 4×3 de 12 PNGs existentes; 133–136 e 138 recortados na primeira viewport para legibilidade, demais integrais, redimensionados proporcionalmente. Os originais permanecem inalterados.
- Viewports 320×640, 390×844, 667×375, 844×390 e 1440×900. Dimensões abaixo são as dos PNGs completos, não necessariamente da viewport.
- Cabeçalho anterior à #41. Rotas Baralhos/Cartas visualmente equivalentes; confirmar compartilhamento de código antes de alterar. Buffering na imagem 141 e acesso aos controles em 138 ainda não diagnosticados. Artefatos com retenção limitada.

## Prioridades e referências
| Nº | Interface | Prioridade | Captura | PNG original |
|---|---|---|---|---|
| 133 | Galeria — 320 px | Média | rotas / visual-rota-Baralhos-·-celular-320-chromium/rota-Baralhos.png | 320×19239 |
| 134 | Galeria — paisagem | Média | rotas / visual-rota-Baralhos-·-paisagem-667-chromium/rota-Baralhos.png | 667×18020 |
| 135 | Cartas — retrato | Baixa | rotas / visual-rota-Cartas-·-celular-390-chromium/rota-Cartas.png | 390×23311 |
| 136 | Cartas — paisagem | Baixa | rotas / visual-rota-Cartas-·-paisagem-667-chromium/rota-Cartas.png | 667×18020 |
| 137 | Carta aberta — 320 px | Baixa | rotas / visual-menu-e-carta-aberta-·-celular-320-chromium/carta-aberta.png | 320×640 |
| 138 | Carta aberta — paisagem | Alta | rotas / visual-menu-e-carta-aberta-·-paisagem-667-chromium/carta-aberta.png | 667×654 |
| 139 | Carta ampliada — retrato | Alta | subtelas / biblioteca-ampliada-390.png | 390×844 |
| 140 | Manuário — 320 px | Média | rotas / visual-rota-Libras-·-celular-320-chromium/rota-Libras.png | 320×640 |
| 141 | Manuário — paisagem | Média | rotas / visual-rota-Libras-·-paisagem-667-chromium/rota-Libras.png | 667×406 |
| 142 | Pista B — desktop | Baixa | subtelas / tela8-pista-1440.png | 1440×900 |
| 143 | Prática de Libras — paisagem | Média | subtelas / tela8-praticar-844.png | 844×390 |
| 144 | Pista B — paisagem | Média | subtelas / tela8-pista-844.png | 844×390 |

## Especificações técnicas
### 133 — Galeria — 320 px

**Prioridade:** Média.

**Observação:** Duas colunas, filtros horizontais e legendas pequenas; 136 cartas.

**Onde intervir:** App.tsx; components/cardLibrary.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Manter grade adaptável com minmax; permitir coluna única, manter duas linhas de legenda e rótulos legíveis. Filtros com rolagem horizontal e indicação de continuação; não reduzir alvos. Manter busca e quantidade reais.

**O que preservar e critérios de aceitação:** Testar cinco baralhos, busca, zero resultados, rolagem até fim, troca de modo de grade e detalhe; sem overflow.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 134 — Galeria — paisagem

**Prioridade:** Média.

**Observação:** Cabeçalho, busca, filtros e seletor ocupam boa parte da primeira viewport.

**Onde intervir:** App.tsx; components/cardLibrary.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Após cabeçalho definitivo, compactar busca e seletor em linha se couber; filtros em faixa rolável independente. Preservar área de três colunas quando legíveis. Não fixar todos os controles se reduzirem excessivamente a altura; rolagem natural.

**O que preservar e critérios de aceitação:** Testar 667×375/844×390, acesso ao último filtro, texto ampliado, arte proporcional, foco.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 135 — Cartas — retrato

**Prioridade:** Baixa.

**Observação:** Mesma apresentação visual do catálogo Baralhos, 136 cartas, duas colunas.

**Onde intervir:** App.tsx (Cartas/Baralhos); components/cardLibrary.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Confirmar no código se ambas rotas usam mesmo componente. Preservar implementação única, parâmetros de busca/filtro e acessos existentes; não criar tela ou catálogo paralelo. Aplicar melhorias 133–134 uma única vez.

**O que preservar e critérios de aceitação:** Testar acesso direto às duas rotas, busca, seleção, retorno e consistência de quantidade e arte.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 136 — Cartas — paisagem

**Prioridade:** Baixa.

**Observação:** Mesma geometria da captura 134.

**Onde intervir:** App.tsx; components/cardLibrary.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Aplicar o mesmo layout adaptativo de 134; manter hash/links antigos, sem redirecionamento desnecessário. Se houver duplicação real de código, extrair componente comum sem alterar navegação.

**O que preservar e critérios de aceitação:** Testar acesso por menu, link direto, voltar, reload e mesmos filtros e visualizador em ambas rotas.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 137 — Carta aberta — 320 px

**Prioridade:** Baixa.

**Observação:** Carta A inteira no visualizador, título e rodapé de ícones acessíveis na imagem.

**Onde intervir:** components/CardDetail.tsx; cardLibrary.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar composição homologada e proporção da arte; conferir rótulos acessíveis, alvos 44 px e navegação. Ajustar somente se texto ampliado ou viewport menor cortar controles; manter foco.

**O que preservar e critérios de aceitação:** Testar anterior/próxima, abrir informações/Libras, zoom e reset, fechar e restaurar foco.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 138 — Carta aberta — paisagem

**Prioridade:** Alta.

**Observação:** Na primeira viewport, filtros e busca permanecem visíveis e visualizador começa próximo ao limite inferior. Recorte não prova que ações sejam inacessíveis.

**Onde intervir:** components/CardDetail.tsx; cardLibrary.css; App.tsx. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Inspecionar PNG integral, scrollY, bounding boxes e posicionamento do visualizador. Propor diálogo delimitado pela altura útil (100dvh menos safe-area), com header/rodapé compactos, corpo rolável e arte proporcional. Se apresentação inline for intencional, avaliar abertura com foco/scroll até início; escolher solução com protótipo aprovado. Não ocultar botões.

**O que preservar e critérios de aceitação:** Testar 667×375 e 844×390, abertura com foco, imagem integral, todos controles acessíveis, rolagem interna, teclado e fechar.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 139 — Carta ampliada — retrato

**Prioridade:** Alta.

**Observação:** Zoom mostra região central da carta, com partes superiores/laterais/inferiores recortadas.

**Onde intervir:** components/CardDetail.tsx; cardLibrary.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Consolidar com item 51: proposta de níveis 100% (fit), 125%, 150%, 200% relativos ao fit, calibrados à resolução da arte. Permitir pan/scroll nos dois eixos e reset sempre acessível, preservar zoom do navegador. Centralizar no ponto de interesse ou centro; evitar interpolação desnecessária. Não adicionar controles redundantes.

**O que preservar e critérios de aceitação:** Testar todos cantos e textos, limites de pan, níveis, reset, troca de carta, teclado e toque; preservar arte original.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 140 — Manuário — 320 px

**Prioridade:** Média.

**Observação:** Hidrogênio quebra no meio da palavra ao lado de Escolher elemento; vídeo pausado no primeiro quadro.

**Onde intervir:** components/LibrasManual.tsx; librasManual.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Reorganizar cabeçalho do elemento: símbolo e nome com largura suficiente; em 320 px mover seletor para linha própria se necessário. Usar quebra em espaços, min-width:0 e largura adaptável; não truncar nomes químicos. Preservar proporção do vídeo e controles.

**O que preservar e critérios de aceitação:** Testar os 50 nomes, 320/390, fonte ampliada, seleção, repetir, velocidade, anterior/próximo e pista.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 141 — Manuário — paisagem

**Prioridade:** Média.

**Observação:** Lista lateral e vídeo com indicador circular de carregamento; altura de página ligeiramente maior que viewport.

**Onde intervir:** components/LibrasManual.tsx; librasManual.css; cabeçalho #41. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Diagnosticar loadeddata, waiting, playing, videoWidth, readyState e progressão de currentTime. Após integração do cabeçalho medir altura; manter vídeo prioritário e proporção original, lista com scroll interno e controles alcançáveis. Não usar object-fit:cover nem inferir erro de buffering pela captura isolada.

**O que preservar e critérios de aceitação:** Testar 667×375 e 844×390 com clipes prontos, troca, repetir, velocidade, erro/fallback e acesso aos controles. Revisão linguística separada.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 142 — Pista B — desktop

**Prioridade:** Baixa.

**Observação:** Carta B integral em modal, fundo da prática escurecido.

**Onde intervir:** components/LibrasManual.tsx (manual-hint-dialog); MediaCardArt.tsx; librasManual.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar arte, foco e sigilo da resposta. Ajustar apenas se medição demonstrar legibilidade insuficiente; compartilhar ampliação de 139 após aprovação, sem inserir nome do elemento ou pistas repetidas.

**O que preservar e critérios de aceitação:** Testar abrir/fechar, Esc, arte carregada, foco restaurado e resposta anterior preservada.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 143 — Prática de Libras — paisagem

**Prioridade:** Média.

**Observação:** Vídeo à esquerda, quatro alternativas em grade à direita; ações compactas.

**Onde intervir:** components/LibrasManual.tsx; librasManual.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar divisão em duas colunas. Medir altura do player e questionário, ajustar razão de colunas sem cortar sinalização; alternativas e ações com alvos acessíveis, feedback localizado. Permitir rolagem interna/natural em viewport menor sem esconder controles. Não revelar gabarito antecipadamente.

**O que preservar e critérios de aceitação:** Testar 667/844, seleção, confirmar, revelar, próxima questão, pista, teclado, redução de movimento e contraste.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 144 — Pista B — paisagem

**Prioridade:** Média.

**Observação:** Carta integral, relativamente pequena no modal horizontal; largura livre resulta em parte da proporção vertical.

**Onde intervir:** components/LibrasManual.tsx; MediaCardArt.tsx; librasManual.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Dimensionar a arte pela altura útil após cabeçalho e fechamento, reduzir padding redundante sem comprometer foco. Propor zoom sob demanda para leitura, compartilhando solução de 139 após aprovação; não esticar a arte para ocupar largura.

**O que preservar e critérios de aceitação:** Testar 667/844 paisagem, imagem integral, ampliação/restauração se implementada, fechar e retorno à prática, sem revelar resposta.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.


## Dependências e ordem
1. Agrupar 133–139 com Tela 07 e itens 49–54. Priorizar diálogo em paisagem e zoom progressivo (138–139), preservando rotas e artes. Não duplicar Biblioteca.
2. Agrupar 140–144 com Tela 08 e itens 55–60; preservar 50 elementos, sigilo de resposta e revisão linguística separada. Diagnosticar mídia antes de editar player.
3. Aguardar integração do cabeçalho #41 para dimensões finais; respeitar proporção de cartas e vídeos e alvos de 44 px.
4. Rodar inventory.audit, manual-layout.audit, visual e testes de navegação em Chromium/Firefox/WebKit; verificar 320×640/568, 390×844, 667×375, 844×390 e desktop. Comparar capturas do mesmo cenário e viewport, verificar foco, scroll, ausência de sobreposição, vídeo pronto e texto ampliado.
5. Fluxo: branch temporária da main, PR, testes, inspeção, aprovação explícita, merge e registro seletivo. Não mesclar ramo documental diretamente.
