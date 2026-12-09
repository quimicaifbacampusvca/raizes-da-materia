# Inventário visual — Grupo 18 (interfaces 205–216)

Auditoria de referência: 07/12/2026. Variantes da Arena Mobile V2 em seis resoluções, incluindo tablet e regressão 3D em paisagem. Complementa grupos 07, 14 e 15. Propostas técnicas sujeitas a aprovação.

## Evidências e limites
- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42) · [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491) · artefato inventario-chromium-estados-e-subtelas (16106216954).
- Grade 4×3 produzida com 12 PNGs originais, sem recortes. 205–215 em cenários arena-mobile-Arena-Mobile-*·-{resolução}-chromium; 216 em arena-mobile-Arena-Mobile--eed15-m-painel-aberto-em-paisagem-chromium. Retenção limitada.
- Cabeçalho anterior à #41. A sobreposição é observável nas capturas com painel; verificar interação e rolagem antes de declarar destinos inacessíveis. A imagem 216 não comprova causa da ausência da textura. A proporção vertical da árvore limita a escala integral em paisagem.
- Numeração de inspeção, não novas rotas.

## Prioridades e referências
| Nº | Interface | Prioridade | PNG |
|---|---|---|---|
| 205 | Mapa — 320×640 | Baixa | `mobile-v2-320x640-mapa.png` |
| 206 | Mapa — 360×800 | Baixa | `mobile-v2-360x800-mapa.png` |
| 207 | Ações — 360×800 | Alta | `mobile-v2-360x800-acoes.png` |
| 208 | Mapa — 428×926 | Baixa | `mobile-v2-428x926-mapa.png` |
| 209 | Ações — 428×926 | Alta | `mobile-v2-428x926-acoes.png` |
| 210 | Mapa — tablet 768×1024 | Baixa | `mobile-v2-768x1024-mapa.png` |
| 211 | Ações — tablet 768×1024 | Média | `mobile-v2-768x1024-acoes.png` |
| 212 | Mapa — 667×375 | Alta | `mobile-v2-667x375-mapa.png` |
| 213 | Ações — 667×375 | Alta | `mobile-v2-667x375-acoes.png` |
| 214 | Mapa — 844×390 | Alta | `mobile-v2-844x390-mapa.png` |
| 215 | Ações — 844×390 | Alta | `mobile-v2-844x390-acoes.png` |
| 216 | Regressão 3D — 667×375 | Alta | `regressao-paisagem-667-acoes-3d.png` |

## Especificações técnicas
### 205 — Mapa — 320×640

**Prioridade:** Baixa.

**Observação:** Mapa inteiro quase na largura útil, doca em duas linhas.

**Onde intervir:** LocalGame.tsx; components/BoardViewport.tsx; components/PhysicalBoards.tsx; estilos arenaWorkspace e boardViewport; confirmar arquivos e seletores na main.

**O que e como mudar:** Preservar fit proporcional, doca e botão Ampliar. Conferir altura após cabeçalho definitivo; evitar aumento que corte extremidades.

**O que preservar e critérios de aceitação:** Testar quatro extremos, guardiões, zoom/reset, alternância Atlas e ações, sem overflow.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 206 — Mapa — 360×800

**Prioridade:** Baixa.

**Observação:** Mapa integral centralizado, margens verticais naturais por proporção.

**Onde intervir:** LocalGame.tsx; components/BoardViewport.tsx; components/PhysicalBoards.tsx; estilos arenaWorkspace e boardViewport; confirmar arquivos e seletores na main.

**O que e como mudar:** Preservar proporção; avaliar alinhamento apenas se área útil real indicar desperdício. Não preencher margem artificialmente.

**O que preservar e critérios de aceitação:** Testar fit integral, pan, seleção válida, doca e rotação.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 207 — Ações — 360×800

**Prioridade:** Alta.

**Observação:** Painel inferior encobre raízes e início do mapa; botão Lançar dado visível.

**Onde intervir:** LocalGame.tsx; components/BoardViewport.tsx; components/PhysicalBoards.tsx; estilos arenaWorkspace e boardViewport; confirmar arquivos e seletores na main.

**O que e como mudar:** Reservar altura para painel compacto e doca, recalcular fit do mapa na área restante sem recorte. Permitir expandir detalhes e recolher com rapidez; corpo rolável se necessário.

**O que preservar e critérios de aceitação:** Testar abrir/recolher, raiz e destinos acessíveis, lançamento, 44px, foco, scroll e estado da câmera.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 208 — Mapa — 428×926

**Prioridade:** Baixa.

**Observação:** Arte inteira, largura aproveitada; margem vertical significativa.

**Onde intervir:** LocalGame.tsx; components/BoardViewport.tsx; components/PhysicalBoards.tsx; estilos arenaWorkspace e boardViewport; confirmar arquivos e seletores na main.

**O que e como mudar:** Preservar fit pela largura e centralização. Manter área acima disponível para reorganização quando painel abrir, sem deformar arte.

**O que preservar e critérios de aceitação:** Testar mapa inteiro, zoom, toque, doca, rotação.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 209 — Ações — 428×926

**Prioridade:** Alta.

**Observação:** Painel encobre região inferior da árvore apesar de espaço acima.

**Onde intervir:** LocalGame.tsx; components/BoardViewport.tsx; components/PhysicalBoards.tsx; estilos arenaWorkspace e boardViewport; confirmar arquivos e seletores na main.

**O que e como mudar:** Medir caixas úteis; deslocar/reenquadrar mapa para região acima do painel e reduzir somente redundâncias do painel. Usar grid/flex min-height:0, reservar rodapé e respeitar proporção. Preservar ação principal e detalhes sob demanda.

**O que preservar e critérios de aceitação:** Comparar área visível antes/depois, raiz e extremos, lançamento e seleção, recolher e preservar zoom.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 210 — Mapa — tablet 768×1024

**Prioridade:** Baixa.

**Observação:** Arte integral ocupa quase toda a região do tabuleiro, doca em duas linhas.

**Onde intervir:** LocalGame.tsx; components/BoardViewport.tsx; components/PhysicalBoards.tsx; estilos arenaWorkspace e boardViewport; confirmar arquivos e seletores na main.

**O que e como mudar:** Preservar composição; não aplicar layout desktop exclusivamente pela largura. Calcular breakpoint por espaço real, manter escala proporcional e alvos.

**O que preservar e critérios de aceitação:** Testar toque, zoom, alternância, orientação e cabeçalho.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 211 — Ações — tablet 768×1024

**Prioridade:** Média.

**Observação:** Painel inferior cobre tronco inferior e raízes.

**Onde intervir:** LocalGame.tsx; components/BoardViewport.tsx; components/PhysicalBoards.tsx; estilos arenaWorkspace e boardViewport; confirmar arquivos e seletores na main.

**O que e como mudar:** Reservar região independente para painel compacto, reduzir altura de texto redundante, reenquadrar mapa no espaço restante. Avaliar coluna lateral somente se medidas indicarem ganho real. Manter detalhes expansíveis.

**O que preservar e critérios de aceitação:** Testar abrir/recolher, raiz visível, dados, destinos, quatro jogadores, foco e rotação.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 212 — Mapa — 667×375

**Prioridade:** Alta.

**Observação:** Mapa integral pequeno na região inferior, margem superior e laterais amplas.

**Onde intervir:** LocalGame.tsx; components/BoardViewport.tsx; components/PhysicalBoards.tsx; estilos arenaWorkspace e boardViewport; confirmar arquivos e seletores na main.

**O que e como mudar:** Medir altura útil, padding e escala aplicada; compactar cabeçalho/controles somente se redundantes, centralizar na área útil e recalcular fit. Manter proporção vertical, ampliar sob demanda.

**O que preservar e critérios de aceitação:** Comparar caixa/SVG, quatro extremos, zoom e seleção, sem corte no modo integral.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 213 — Ações — 667×375

**Prioridade:** Alta.

**Observação:** Painel direito cobre quase toda a árvore; ação Lançar dado visível.

**Onde intervir:** LocalGame.tsx; components/BoardViewport.tsx; components/PhysicalBoards.tsx; estilos arenaWorkspace e boardViewport; confirmar arquivos e seletores na main.

**O que e como mudar:** Propor colunas independentes com mapa à esquerda e painel à direita; fit recalculado na caixa real. Doca em linha própria, corpo do painel rolável, fechamento acessível. Se largura insuficiente, painel compacto recolhível com retorno imediato ao mapa.

**O que preservar e critérios de aceitação:** Testar mapa visível, lançamento, todos destinos, scroll até último controle, foco e rotação.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 214 — Mapa — 844×390

**Prioridade:** Alta.

**Observação:** Árvore integral pequena, centralizada horizontalmente e baixa na janela.

**Onde intervir:** LocalGame.tsx; components/BoardViewport.tsx; components/PhysicalBoards.tsx; estilos arenaWorkspace e boardViewport; confirmar arquivos e seletores na main.

**O que e como mudar:** Compartilhar diagnóstico e fit de 212; medir restrições de altura e margem superior. Não prometer preencher largura mantendo mapa integral, devido à proporção da arte. Preservar zoom/pan.

**O que preservar e critérios de aceitação:** Testar 844×390 e 667×375, comparação de escala, arte integral, acesso aos extremos.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 215 — Ações — 844×390

**Prioridade:** Alta.

**Observação:** Painel direito encobre a árvore central; grande área livre à esquerda.

**Onde intervir:** LocalGame.tsx; components/BoardViewport.tsx; components/PhysicalBoards.tsx; estilos arenaWorkspace e boardViewport; confirmar arquivos e seletores na main.

**O que e como mudar:** Aplicar solução comum de 213, aproveitando largura disponível para manter regiões independentes. Recalcular mapa ao abrir/recolher, respeitar posição/zoom do usuário quando possível. Não duplicar estado de jogo.

**O que preservar e critérios de aceitação:** Testar ações em todas fases, destinos e santuários, rolagem interna, mapa visível, rotação sem recriar partida.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 216 — Regressão 3D — 667×375

**Prioridade:** Alta.

**Observação:** Superfície verde sem arte completa; painel de movimentação aberto e identificadores de casas visíveis.

**Onde intervir:** LocalGame.tsx; components/BoardViewport.tsx; components/PhysicalBoards.tsx; estilos arenaWorkspace e boardViewport; componente de renderização 3D e gerenciamento de textura/câmera; confirmar arquivos e seletores na main.

**O que e como mudar:** Antes de modificar motor, registrar carregamento da textura (URL/decode), erros WebGL/console, tamanho CSS e drawing buffer do canvas, atualização de projeção e resize após painel/orientação, primeiro quadro estabilizado. Comparar com mapa plano da mesma regressão e capturas 3D carregadas. Aplicar correção mínima após diagnóstico, preservar coordenadas do grafo e dos guardiões.

**O que preservar e critérios de aceitação:** Testar 3D/2D, mídia pronta, três caminhos disponíveis, câmera, seleção, rotação, painel aberto/recolhido e estado preservado; validar dispositivo real.

- [ ] Diagnóstico e medição.
- [ ] Aprovar proposta ou preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.


## Dependências e ordem
1. Consolidar 205–211 com 73–81 e 157–166; preservar fit integral em retrato e tablet. Priorizar sobreposição de painel aberto.
2. Consolidar 212–215 com 82–84 e 169–178. Usar área independente em paisagem, sem duplicar implementação por resolução.
3. Diagnosticar 216 em conjunto com 82 e demais casos de renderização 3D; comparar regressão plana correspondente, ainda não inventariada neste grupo. Não substituir motor sem causa identificada.
4. Conferir cabeçalho #41 antes de definir dimensões finais. Rodar arena-mobile, auditoria visual e regressão paisagem em Chromium/Firefox/WebKit. Verificar 320×640, 360×800, 390×844, 428×926, 768×1024, 667×375 e 844×390; medir área do mapa, sobreposição, mídia pronta, rolagem, alvos 44px e foco. Validar dispositivo real separadamente.
5. Preservar regras de dados, movimentação, santuários, domínio por família e cinco baralhos. Branch temporária da main, PR, testes, inspeção e aprovação explícita antes do merge; registro seletivo neste ramo documental.
