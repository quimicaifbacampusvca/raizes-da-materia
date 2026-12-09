# Inventário visual — Grupo 11 (interfaces 121–132)

Data da auditoria: 07/12/2026. Variantes responsivas de mesa online, relacionadas ao Grupo 04 e à Tela 22 do Grupo 02; não são novas rotas. Propostas técnicas, não implementação ou homologação.

## Evidências e limitações
- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42) · [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491) · artefato inventario-chromium-rotas-e-mesas (16107436147).
- 12 PNGs originais de página inteira, montados em grade 4×3 por redimensionamento proporcional. Viewport 320×640 (121–126), 667×375 (127–132); dimensões reais abaixo. Cabeçalho anterior à PR #41.
- A captura de página inteira pode mostrar elementos fixos/sticky na posição de scroll do momento da captura. Medir também viewport sem rolagem e após deslocamento, antes de atribuir causa ou declarar controle inacessível.
- A arte 3D aparece na captura 121, mas incompleta em 127. Não há diagnóstico confirmado; verificar mídia, projeção e geometria. Backend online simulado, sem homologação real em dispositivos distintos.
- Identificadores são números de inspeção, não IDs de rotas. Artefato com retenção limitada.

## Prioridades e referências
| Nº | Interface | Prioridade | Pasta de cenário | PNG | Dimensões PNG |
|---|---|---|---|---|---|
| 121 | Arena 3D — retrato | Alta | celular-320 | online-arena.png | 320×1229 |
| 122 | Mapa plano — retrato | Alta | celular-320 | online-arvore.png | 320×1060 |
| 123 | Atlas — retrato | Alta | celular-320 | online-atlas.png | 320×912 |
| 124 | Ações — retrato | Alta | celular-320 | online-acoes.png | 320×912 |
| 125 | Participantes — retrato | Alta | celular-320 | online-jogadores.png | 320×912 |
| 126 | Confirmação de saída — retrato | Baixa | celular-320 | online-confirmar-saida.png | 320×912 |
| 127 | Arena 3D — paisagem | Alta | paisagem-667 | online-arena.png | 667×948 |
| 128 | Mapa plano — paisagem | Alta | paisagem-667 | online-arvore.png | 667×917 |
| 129 | Atlas — paisagem | Alta | paisagem-667 | online-atlas.png | 667×873 |
| 130 | Ações — paisagem | Alta | paisagem-667 | online-acoes.png | 667×873 |
| 131 | Carta do mestre — paisagem | Alta | paisagem-667 | online-carta-master.png | 667×855 |
| 132 | Carta do participante — paisagem | Alta | paisagem-667 | online-carta-student.png | 667×855 |

Caminhos originais no ZIP: `visual-results/visual-sala-online-visual-·-{resolução}-chromium/online-{estado}.png` para 121–130 e `visual-results/visual-carta-multiplayer-{master|student}-·-paisagem-667-chromium/online-carta-{master|student}.png` para 131–132.

## Especificações técnicas
### 121 — Arena 3D — retrato

**Prioridade:** Alta.

**Observação:** Página quase duas vezes a viewport; arte 3D aparece neste cenário, porém abaixo de cabeçalho, avisos, resumo e doca.

**Onde intervir:** OnlineRoom.tsx; components/Arena.tsx; arenaWorkspace.css; LocalGame.tsx. Caminhos relativos a src/; verificar arquivos, estilos e seletores na main.

**O que e como mudar:** Compartilhar contêiner Arena Mobile V2 com adaptador de estado online. Consolidar identificação da sala, vez e estado em cabeçalho/resumo compacto. Reservar área para doca e mapa com grid/flex min-height:0 e altura disponível medida; manter consulta de baralhos sob demanda. Evitar scroll global durante exploração, sem esconder ações.

**Preservar e critérios de aceitação:** Testar 320×640, 390×844, 2D/3D, pan/zoom, painel aberto/recolhido, arte pronta, turno e claims recebidas. Não alterar motor, RPC ou regras.

- [ ] Diagnosticar captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 122 — Mapa plano — retrato

**Prioridade:** Alta.

**Observação:** Arte integral carregada abaixo da doca na captura de página inteira; controles e mapa separados por longa rolagem.

**Onde intervir:** OnlineRoom.tsx; components/PhysicalBoards.tsx; BoardViewport.tsx; boardViewport.css. Caminhos relativos a src/; verificar arquivos, estilos e seletores na main.

**O que e como mudar:** Usar área de mapa delimitada acima da doca, calcular fit proporcional com caixa real e reservar safe-area. Manter ampliar/restaurar, navegação por pan/scroll dentro da área do tabuleiro e alvos válidos. Reduzir resumo repetido; não reduzir arte para acomodar conteúdo decorativo.

**Preservar e critérios de aceitação:** Testar extremos da árvore, casa atual, seleção de destinos quando fase permitir, mudança de orientação, troca 3D/2D e ausência de sobreposição impeditiva.

- [ ] Diagnosticar captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 123 — Atlas — retrato

**Prioridade:** Alta.

**Observação:** Tabela carregada, muito abaixo dos resumos; doca imediatamente acima da imagem.

**Onde intervir:** OnlineRoom.tsx; PhysicalBoards.tsx; BoardViewport.tsx; domainAtlas.css. Caminhos relativos a src/; verificar arquivos, estilos e seletores na main.

**O que e como mudar:** Compartilhar área de tabuleiro com mapa plano e reservar espaço da doca. Centralizar Atlas por contain; preservar arte original e ampliação, permitir navegação interna. Usar filtros já suportados e claims do servidor, sem inventar seleção ou regras. Reduzir contexto repetido.

**Preservar e critérios de aceitação:** Testar tabela integral, zoom e extremos, guardiões e domínio exclusivo, alternância para árvore; 118 elementos e 50 jogáveis conforme catálogo.

- [ ] Diagnosticar captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 124 — Ações — retrato

**Prioridade:** Alta.

**Observação:** Painel de dados e espera ocupa região principal, mapa fica abaixo da doca. Dados ainda não lançados.

**Onde intervir:** OnlineRoom.tsx (panel acoes); components/DiceTray.tsx; arenaWorkspace.css. Caminhos relativos a src/; verificar arquivos, estilos e seletores na main.

**O que e como mudar:** Adotar painel recolhível com resumo de fase, jogador e ação autorizada; representar dados e resultado de forma compacta, legenda sob demanda. Limitar altura pela área útil e permitir scroll interno. Doca e mapa permanecem alcançáveis; não criar resultado antes do lançamento.

**Preservar e critérios de aceitação:** Testar lançamento, espera, movimento, bloqueios busy e ações permitidas por papel, fechamento, rotação e sem duplo envio.

- [ ] Diagnosticar captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 125 — Participantes — retrato

**Prioridade:** Alta.

**Observação:** Painel com jogador, domínio 0/50 e grupos, Atlas aparece abaixo. Captura não demonstra acesso ao último grupo.

**Onde intervir:** OnlineRoom.tsx (panel pessoas); FamilyProgress.tsx; MatchLayers.tsx. Caminhos relativos a src/; verificar arquivos, estilos e seletores na main.

**O que e como mudar:** Reusar gaveta/painel de progresso local com adaptador de claims. Separar seleção de participante e vez atual; usar avatares oficiais, nome, estado e grupos com contagens reais. Corpo rolável e fechamento fixo; não deslocar o mapa nem duplicar títulos.

**Preservar e critérios de aceitação:** Testar 1–4 participantes, 0 e múltiplos domínios, troca de consulta, scroll até último grupo, fechar e foco. Não inventar histórico ou estatísticas.

- [ ] Diagnosticar captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 126 — Confirmação de saída — retrato

**Prioridade:** Baixa.

**Observação:** Modal de encerramento com explicação e Cancelar/Encerrar para todos; visão do mestre.

**Onde intervir:** OnlineRoom.tsx (exitConfirm); MatchLayers.tsx. Caminhos relativos a src/; verificar arquivos, estilos e seletores na main.

**O que e como mudar:** Preservar hierarquia e distinção destrutiva. Padronizar com modal compartilhado, max-height baseada em 100dvh, rolagem interna se necessária e foco inicial seguro em Cancelar. Impedir interação atrás e duplo envio. Para participante, texto e consequência próprios da operação existente.

**Preservar e critérios de aceitação:** Testar cancelar, confirmar com mestre autorizado, saída do participante, sucesso/erro, foco restaurado e teclado; não alterar consequência de encerramento.

- [ ] Diagnosticar captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 127 — Arena 3D — paisagem

**Prioridade:** Alta.

**Observação:** Cabeçalho e doca aparecem no meio da página inteira, arte da superfície 3D incompleta. Captura de elemento fixo durante scroll não prova sua posição inicial.

**Onde intervir:** OnlineRoom.tsx; components/Arena.tsx; arenaWorkspace.css; cabeçalho PR #41. Caminhos relativos a src/; verificar arquivos, estilos e seletores na main.

**O que e como mudar:** Medir geometria em scrollY=0 e após rolagem, conferir sticky/fixed e caixa do canvas; registrar carregamento de textura/imagem, console, primeiro quadro e câmera. Reusar estrutura horizontal da Arena local: mapa à esquerda, ações/painéis à direita quando abertos e doca em área reservada. Recalcular fit após layout estabilizar; manter escala proporcional.

**Preservar e critérios de aceitação:** Testar 667×375/844×390, mídia pronta, alternância e rotação, painéis, seleção válida, cabeçalho/rodapé e ausência de sobreposição. Comparar com item 121 onde arte aparece; causa ainda não confirmada.

- [ ] Diagnosticar captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 128 — Mapa plano — paisagem

**Prioridade:** Alta.

**Observação:** Mapa carregado, doca atravessa região da arte na captura de página inteira.

**Onde intervir:** OnlineRoom.tsx; PhysicalBoards.tsx; BoardViewport.tsx; arenaWorkspace.css. Caminhos relativos a src/; verificar arquivos, estilos e seletores na main.

**O que e como mudar:** Reservar linha inferior exclusiva da doca com safe-area; mapa no restante da altura, com contain e pan/zoom sob demanda. Consolidar informações do turno; em paisagem usar coluna lateral para painel ativo com scroll interno. Verificar coordenadas reais após rolagem, não assumir causa apenas pela captura.

**Preservar e critérios de aceitação:** Testar raiz e extremos acessíveis, abrir/recolher painel, destino válido, rotação, alternar Atlas/3D e manter turno.

- [ ] Diagnosticar captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 129 — Atlas — paisagem

**Prioridade:** Alta.

**Observação:** Tabela ocupa parte da página abaixo do cabeçalho e doca atravessa a região do tabuleiro.

**Onde intervir:** OnlineRoom.tsx; PhysicalBoards.tsx (PhysicalAtlas); BoardViewport.tsx; domainAtlas.css. Caminhos relativos a src/; verificar arquivos, estilos e seletores na main.

**O que e como mudar:** Aplicar área útil compartilhada com 128, usando viewBox original e fit por menor razão largura/altura. Colocar filtros existentes e detalhes em painel lateral recolhível se necessário; preservar zoom, símbolos e marcas de guardiões. Evitar repetir resumo e controles fora da área principal.

**Preservar e critérios de aceitação:** Medir tamanho antes/depois e bounding boxes, testar 667/844 paisagem, domínio, filtros existentes, zoom e troca para mapa sem perda de estado.

- [ ] Diagnosticar captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 130 — Ações — paisagem

**Prioridade:** Alta.

**Observação:** Painel flutuante à direita parcialmente encoberto pela doca na captura; Atlas permanece abaixo.

**Onde intervir:** OnlineRoom.tsx; DiceTray.tsx; arenaWorkspace.css. Caminhos relativos a src/; verificar arquivos, estilos e seletores na main.

**O que e como mudar:** Montar duas regiões independentes: mapa/Atlas e painel de ações com altura limitada. Doca fora de ambas. Manter dados compactos, ação principal por fase, estados de espera e legenda expansível. Se largura insuficiente, usar painel exclusivo com fechamento rápido, sem alterar autorização.

**Preservar e critérios de aceitação:** Testar ações do mestre/participante conforme estado, dados e sentido quando aplicáveis, espera, scroll de painel, fechar, rotação e no máximo um envio.

- [ ] Diagnosticar captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 131 — Carta do mestre — paisagem

**Prioridade:** Alta.

**Observação:** Parte superior de carta textual Cu e alternativas, controles restantes fora da região visível; tabuleiro aparece atrás/abaixo. Cenário de mock com conteúdo textual.

**Onde intervir:** components/ChallengeCard.tsx; EncounterChamber.tsx; MatchLayers.tsx; OnlineRoom.tsx. Caminhos relativos a src/; verificar arquivos, estilos e seletores na main.

**O que e como mudar:** Compartilhar apresentação da Câmara, mas preservar fluxo de validação online. Modal com altura máxima 100dvh, header compacto, corpo rolável e ações acessíveis; em paisagem separar carta de validação/diálogo quando couber. Arte oficial somente após validar correspondência ID/conteúdo; fallback textual. Gabarito exclusivo de cliente autorizado pelo servidor.

**Preservar e critérios de aceitação:** Testar resposta recebida, validação única acerto/erro, diálogo, scroll até todas alternativas e ações, fechar/retomar, teclado virtual, ausência de gabarito em clientes não autorizados.

- [ ] Diagnosticar captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 132 — Carta do participante — paisagem

**Prioridade:** Alta.

**Observação:** Mesmo conteúdo de identificação, alternativas visíveis parcialmente; botão de envio não aparece na área capturada do modal.

**Onde intervir:** components/ChallengeCard.tsx; EncounterChamber.tsx; MatchLayers.tsx; OnlineRoom.tsx. Caminhos relativos a src/; verificar arquivos, estilos e seletores na main.

**O que e como mudar:** Reutilizar estrutura do item 131, com controles de resposta somente quando autorizados. Corpo com scroll interno, CTA Enviar acessível, status de resposta/espera e diálogo sob demanda sem perder seleção. Preservar arte correspondente ou fallback textual; evitar doca ou teclado sobre ações.

**Preservar e critérios de aceitação:** Testar todas alternativas, resposta textual se aplicável, envio único, espera, resultado, observador sem permissão, teclado, scroll e foco. Validar sigilo e sincronização real separadamente.

- [ ] Diagnosticar captura e medir área útil.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.


## Ordem e dependências
1. Consolidar 121–130 com itens 37–42 e 47–48 (Grupo 04), 22 (Grupo 02), 73–84 (Grupo 07) e 92–94 (Grupo 08). Não duplicar tarefas. Cabeçalho #41 precisa ser conferido antes de fixar dimensões.
2. Priorizar geometria da Arena online, scroll e doca; medir antes/depois em 320×640, 390×844, 667×375, 844×390. Inspecionar imagens do primeiro quadro estabilizado, não apenas screenshot de página inteira. Usar componentes de apresentação compartilhados com mesa local, nunca substituir estado autoritativo online pelo motor local.
3. Tratar 131–132 junto de 43–46. Confirmar vínculo entre cartas textuais e artes oficiais, não inventar correspondência. Revisar autorização e sigilo de gabarito; backend/RPC/schema não devem mudar por esta tarefa visual.
4. Rodar testes de navegação multiplayer, responsividade, carta compartilhada, acessibilidade, visual e contraste em Chromium/Firefox/WebKit. Alvos principais 44px, foco, ausência de sobreposição impeditiva, ações alcançáveis e mídia carregada. Validar sala real autorizada com dispositivos separados após mock.
5. Fluxo: branch temporária da main, PR, testes, inspeção, aprovação explícita e merge. Registro seletivo no arquivo; nunca mesclar este ramo documental diretamente.
