# Inventário visual — Grupo 16 (interfaces 181–192)

Auditoria de referência: 07/12/2026. Estados responsivos da mesa online, ingresso e convites. Complementa grupos 02, 04, 09, 10 e 11; não novas rotas. Propostas sujeitas a aprovação.

## Evidências e limites
- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42), [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491), artefato inventario-chromium-rotas-e-mesas (16107436147).
- Grade 4×3, 12 PNGs originais redimensionados proporcionalmente sem recorte. Viewports 390×844 (181–187), 320×640 (188–191), 667×375 (192). As cartas 390px já foram documentadas no Grupo 04; aqui são as versões 320px.
- Capturas de página inteira: elementos fixed/sticky podem aparecer na posição do scroll no instante da captura. Medir scrollY, caixa útil, rolagem interna e mídia pronta antes de declarar causa ou inacessibilidade. Backend simulado; sincronização real ainda não homologada. Cabeçalho anterior à #41.
- Retenção limitada do artefato; números são registros de inspeção, não telas independentes.

## Referências e prioridades

| Nº | Interface | Prioridade | Cenário | PNG | Dimensões |
|---|---|---|---|---|---|
| 181 | Entrada online | Alta | celular-390 | online-entrada.png | 390×1479 |
| 182 | Arena 3D | Alta | celular-390 | online-arena.png | 390×1308 |
| 183 | Mapa plano | Alta | celular-390 | online-arvore.png | 390×1111 |
| 184 | Atlas | Alta | celular-390 | online-atlas.png | 390×938 |
| 185 | Ações do turno | Alta | celular-390 | online-acoes.png | 390×938 |
| 186 | Participantes | Alta | celular-390 | online-jogadores.png | 390×938 |
| 187 | Confirmação de saída | Baixa | celular-390 | online-confirmar-saida.png | 390×938 |
| 188 | Sala de espera — 320 px | Alta | celular-320 | online-espera.png | 320×1269 |
| 189 | Carta do mestre — 320 px | Alta | celular-320 | online-carta-master.png | 320×1163 |
| 190 | Carta do participante — 320 px | Alta | celular-320 | online-carta-student.png | 320×1163 |
| 191 | Convite — 320 px | Média | celular-320 | rota-Amigos.png | 320×640 |
| 192 | Convite — paisagem | Média | paisagem-667 | rota-Amigos.png | 667×397 |

Pasta `visual-results/`: 181 em `visual-entrada-online-visual-·-celular-390-chromium/`; 182–187 em `visual-sala-online-visual-·-celular-390-chromium/`; 188 em `visual-sala-online-visual-·-celular-320-chromium/`; 189–190 em `visual-carta-multiplayer-{master|student}-·-celular-320-chromium/`; 191–192 em `visual-rota-Amigos-·-{celular-320|paisagem-667}-chromium/`.

## Especificações técnicas
### 181 — Entrada online

**Prioridade:** Alta.

**Observação:** Criação e ingresso empilhados com campos e guardiões; página 1,75 vezes a viewport.

**Onde intervir:** OnlineRoom.tsx; preparation.css. Caminhos relativos a src/; confirmar arquivos e seletores na main.

**O que e como mudar:** Consolidar com 117–118: seletor Criar/Entrar, um formulário ativo por vez, nome/guardião e código quando pertinentes; preservar valores ao alternar, feedback de conexão/erro e CTA alcançável.

**O que preservar e critérios de aceitação:** Testar ambos fluxos, link de convite, código inválido, teclado e conexão; não alterar RPC.

- [ ] Diagnóstico da captura e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 182 — Arena 3D

**Prioridade:** Alta.

**Observação:** Arte aparece parcialmente abaixo da doca, com área verde acima; resumos ocupam altura considerável.

**Onde intervir:** OnlineRoom.tsx; components/Arena.tsx; arenaWorkspace.css. Caminhos relativos a src/; confirmar arquivos e seletores na main.

**O que e como mudar:** Medir scroll e bounding boxes em viewport e após rolagem; verificar textura/primeiro quadro e câmera. Reusar estrutura visual da Arena Mobile V2, consolidar resumo e reservar área do mapa e da doca. Recalcular fit proporcional, preservar gestos e estado autoritativo.

**O que preservar e critérios de aceitação:** Testar mídia pronta, 2D/3D, painéis, rotação, alvos e turno; não substituir motor nem afirmar causa pela captura.

- [ ] Diagnóstico da captura e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 183 — Mapa plano

**Prioridade:** Alta.

**Observação:** Mapa integral carregado, atravessado pela doca na captura de página inteira.

**Onde intervir:** OnlineRoom.tsx; components/PhysicalBoards.tsx; BoardViewport.tsx; boardViewport.css. Caminhos relativos a src/; confirmar arquivos e seletores na main.

**O que e como mudar:** Reservar linha independente da doca, área útil do mapa com min-height:0 e fit proporcional. Manter ampliar/restaurar, destinos e navegação interna; evitar deslocar toda página durante jogo.

**O que preservar e critérios de aceitação:** Testar raiz/extremos, seleção válida, pan/zoom, alternar Atlas e 3D, ausência de sobreposição.

- [ ] Diagnóstico da captura e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 184 — Atlas

**Prioridade:** Alta.

**Observação:** Tabela visível abaixo de resumos; parte inferior próxima à doca.

**Onde intervir:** OnlineRoom.tsx; PhysicalBoards.tsx; BoardViewport.tsx; domainAtlas.css. Caminhos relativos a src/; confirmar arquivos e seletores na main.

**O que e como mudar:** Aplicar contêiner comum de tabuleiro, reduzir resumos repetidos, preservar proporção original e ampliação. Usar claims e filtros já suportados, sem inventar estados; doca fora da imagem.

**O que preservar e critérios de aceitação:** Testar 118 células/50 jogáveis, zoom, contagens/domínios, alternância mapa e acesso às extremidades.

- [ ] Diagnóstico da captura e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 185 — Ações do turno

**Prioridade:** Alta.

**Observação:** Painel extenso de dados e espera, com área inferior livre; mapa encoberto.

**Onde intervir:** OnlineRoom.tsx (panel acoes); DiceTray.tsx; arenaWorkspace.css. Caminhos relativos a src/; confirmar arquivos e seletores na main.

**O que e como mudar:** Adotar painel compacto recolhível da Arena Mobile V2, mostrar resultado real, sentido quando aplicável, CTA autorizado ou espera; legenda expansível e rolagem interna, mapa recuperável imediatamente.

**O que preservar e critérios de aceitação:** Testar fases, permissões, dados e espera, recolher, ação única e preservação do turno.

- [ ] Diagnóstico da captura e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 186 — Participantes

**Prioridade:** Alta.

**Observação:** Painel contém jogador e lista vertical de famílias; últimos grupos abaixo da área visível.

**Onde intervir:** OnlineRoom.tsx; FamilyProgress.tsx; MatchLayers.tsx; domainAtlas.css. Caminhos relativos a src/; confirmar arquivos e seletores na main.

**O que e como mudar:** Reusar painel de progresso local com adaptador de claims, seletor compacto de guardiões e grade adaptável; distinguir consulta de vez ativa, contagens reais e rolagem interna. Fechamento e doca alcançáveis.

**O que preservar e critérios de aceitação:** Testar 1–4 participantes, seleção, contagens e acesso até último grupo; não inventar histórico.

- [ ] Diagnóstico da captura e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 187 — Confirmação de saída

**Prioridade:** Baixa.

**Observação:** Modal centralizado com Cancelar e Encerrar para todos, visão do mestre.

**Onde intervir:** OnlineRoom.tsx (exitConfirm); MatchLayers.tsx. Caminhos relativos a src/; confirmar arquivos e seletores na main.

**O que e como mudar:** Preservar hierarquia e padronizar modal, limitar à viewport e manter foco inicial seguro em Cancelar. Diferenciar consequência da saída por papel segundo lógica existente.

**O que preservar e critérios de aceitação:** Testar cancelar, mestre/participante, erro, foco e envio único.

- [ ] Diagnóstico da captura e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 188 — Sala de espera — 320 px

**Prioridade:** Alta.

**Observação:** Código repetido, instruções extensas, quatro vagas em grid; página quase duas viewports.

**Onde intervir:** OnlineRoom.tsx (lobby); preparation.css; cabeçalho #41. Caminhos relativos a src/; confirmar arquivos e seletores na main.

**O que e como mudar:** Consolidar convite do cabeçalho com ações da sala, resumo curto, quatro vagas 2×2 legíveis e CTA Iniciar só para mestre. Preservar rolagem quando necessário e estado de espera.

**O que preservar e critérios de aceitação:** Testar 1–4 jogadores, copiar código/link, entrada/saída, nomes longos e início autorizado.

- [ ] Diagnóstico da captura e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 189 — Carta do mestre — 320 px

**Prioridade:** Alta.

**Observação:** Carta textual com alternativas e início do validador; demais controles não aparecem no trecho visível.

**Onde intervir:** components/ChallengeCard.tsx; EncounterChamber.tsx; MatchLayers.tsx. Caminhos relativos a src/; confirmar arquivos e seletores na main.

**O que e como mudar:** Modal limitado à altura útil, corpo com scroll interno, acesso a todas alternativas e validação por painel/aba; arte oficial apenas com ID/conteúdo correspondente, fallback textual. Preservar diálogo e gabarito restrito ao mestre autorizado.

**O que preservar e critérios de aceitação:** Testar acesso ao validador, acerto/erro, diálogo, teclado, envio único e sigilo nos clientes não autorizados.

- [ ] Diagnóstico da captura e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 190 — Carta do participante — 320 px

**Prioridade:** Alta.

**Observação:** Alternativas e botão Enviar resposta visíveis; diálogo e restante da página abaixo.

**Onde intervir:** components/ChallengeCard.tsx; EncounterChamber.tsx; MatchLayers.tsx. Caminhos relativos a src/; confirmar arquivos e seletores na main.

**O que e como mudar:** Compartilhar estrutura de 189, manter seleção/entrada textual, CTA acessível, espera após envio e diálogo sob demanda sem perder estado. Exibir apenas controles autorizados e fallback de mídia seguro.

**O que preservar e critérios de aceitação:** Testar todas alternativas, envio, espera, observador, resultado, scroll e teclado; impedir reenvio e vazamento de gabarito.

- [ ] Diagnóstico da captura e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 191 — Convite — 320 px

**Prioridade:** Média.

**Observação:** Formulário simples com código e ação abaixo; área inferior livre.

**Onde intervir:** App.tsx (Amigos); OnlineRoom.tsx; preparation.css. Caminhos relativos a src/; confirmar arquivos e seletores na main.

**O que e como mudar:** Manter funcionalidade real de ingresso por código, rótulo claro, CTA com largura útil e erros localizados; alinhar ao fluxo online 181, sem criar lista de amizades fictícia.

**O que preservar e critérios de aceitação:** Testar formato do código, link, sala inexistente, teclado e navegação.

- [ ] Diagnóstico da captura e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 192 — Convite — paisagem

**Prioridade:** Média.

**Observação:** Formulário e botão ocupam pequeno trecho no topo; campo lado a lado com rótulo.

**Onde intervir:** App.tsx; OnlineRoom.tsx; preparation.css. Caminhos relativos a src/; confirmar arquivos e seletores na main.

**O que e como mudar:** Reusar componente 191; em paisagem alinhar contexto breve e formulário em área central responsiva, campo e CTA acessíveis, sem preenchimento artificial. Verificar cabeçalho #41 antes de medir altura.

**O que preservar e critérios de aceitação:** Testar 667×375/844×390, foco, teclado virtual, convite e erro; preservar rota e backend.

- [ ] Diagnóstico da captura e medição.
- [ ] Aprovação da proposta ou preservação.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.


## Dependências
1. Consolidar 181/188/191/192 com 14/20/21, 103 e 117–120. Não duplicar fluxo de convites.
2. Consolidar 182–187 com 37–42 e 121–130, reutilizar componentes de apresentação da Arena local sem substituir estado autoritativo online. Diagnosticar arte e sobreposição antes de editar.
3. Consolidar 189–190 com 43–46 e 131–132. Verificar correspondência do catálogo e segurança do gabarito; não alterar RPC/schema pela remodelação visual.
4. Verificar cabeçalho #41 antes de dimensões finais. Rodar auditoria visual e testes de multiplayer, responsividade, contraste e acessibilidade em Chromium/Firefox/WebKit. Comparar 320×640, 390×844, 667×375 e 844×390; alvos de 44px, foco, scroll, mídia pronta, teclado, ações alcançáveis e ausência de sobreposição impeditiva. Testar sala real autorizada em dispositivos separados após mock.
5. Branch temporária a partir da main, PR, testes, inspeção e aprovação explícita antes de merge. Registro seletivo no arquivo; não mesclar ramo documental diretamente.
