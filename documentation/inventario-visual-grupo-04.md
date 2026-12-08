# Inventário visual — Grupo 04 (interfaces 37–48)

Data: 07/12/2026. Continuação dos grupos [01](inventario-visual-grupo-01.md), [02](inventario-visual-grupo-02.md) e [03](inventario-visual-grupo-03.md). São estados da mesa online, não novas rotas. Propostas técnicas sujeitas à aprovação visual e funcional.

## Evidências e limitações
- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42), [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491), artefato inventario-chromium-rotas-e-mesas (16107436147).
- Grade 4×3 composta de capturas reais de página inteira: oito desktop 1440×900, duas mobile 390×844, duas mobile 320×640. A altura real dos PNGs excede a viewport quando o documento rola. A grade não comprova por si só que todos os componentes são simultaneamente visíveis.
- Backend online simulado, cabeçalho anterior à PR #41. Arte 3D aparentemente incompleta em algumas capturas: causa ainda não diagnosticada. Não homologar multiplayer real apenas pelo mock.
- Os arquivos abaixo são identificados por cenário/resolução + nome de PNG dentro do artefato. Retenção limitada. Numeração de inspeção sem alteração de IDs existentes.

## Prioridades

| Nº | Interface | Prioridade | Evidência |
|---|---|---|---|
| 37 | Arena online 3D | Alta | desktop-1440 / online-arena.png |
| 38 | Mapa plano online | Alta | desktop-1440 / online-arvore.png |
| 39 | Atlas online | Alta | desktop-1440 / online-atlas.png |
| 40 | Participantes e conquistas | Média | desktop-1440 / online-jogadores.png |
| 41 | Ações online | Alta | desktop-1440 / online-acoes.png |
| 42 | Confirmação de saída | Média | desktop-1440 / online-confirmar-saida.png |
| 43 | Carta compartilhada — mestre | Alta | desktop-1440 / online-carta-master.png |
| 44 | Carta compartilhada — participante | Alta | desktop-1440 / online-carta-student.png |
| 45 | Carta — mestre mobile | Alta | celular-390 / online-carta-master.png |
| 46 | Carta — participante mobile | Alta | celular-390 / online-carta-student.png |
| 47 | Domínios — mobile | Alta | celular-320 / online-jogadores-com-dominios.png |
| 48 | Seleção de guardião — mobile | Alta | celular-320 / online-jogadores-selecao-alternada.png |

## Especificações técnicas

### 37 — Arena online 3D

**Prioridade:** Alta.

**Observação:** A superfície 3D aparece majoritariamente verde, sem a arte completa do tabuleiro; há faixa superior de imagem. A captura não determina a causa.

**Pontos de intervenção:** OnlineRoom.tsx; components/Arena.tsx; arenaWorkspace.css; LocalGame.tsx como referência. Caminhos são relativos a src/; confirmar seletores, estilos e versão do código na main.

**O que e como mudar:** Antes de alterar CSS, esperar carregamento da textura/arte e primeiro quadro renderizado, conferir dimensões do canvas, URLs, erros de console e fallback. Comparar projeção e configuração de Arena com LocalGame. Depois compartilhar o contêiner visual da Arena local, com mapa/Atlas, trilho de cartas e painel lateral. Calcular fit pela caixa disponível; manter proporção e gestos existentes. Mobile: mapa prioritário e painéis sob demanda.

**O que preservar e critérios de aceitação:** Capturar após prontidão real de mídia; testar 2D/3D, redimensionamento, rotação, mapa integral e guardiões. Preservar estado autoritativo do servidor, callbacks e seleção de casas.

- [ ] Diagnóstico e verificação da captura original.
- [ ] Proposta aprovada ou decisão de preservar.
- [ ] Implementação isolada e revisão de permissões.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 38 — Mapa plano online

**Prioridade:** Alta.

**Observação:** Arte visível, mas a doca fixa cruza a parte inferior do mapa na captura de página inteira.

**Pontos de intervenção:** OnlineRoom.tsx; components/PhysicalBoards.tsx; BoardViewport.tsx; boardViewport.css. Caminhos são relativos a src/; confirmar seletores, estilos e versão do código na main.

**O que e como mudar:** Reservar espaço para doca no layout em vez de sobrepor área navegável; usar área útil com min-height:0 em grid/flex e fit proporcional. Desktop: usar painel lateral e trilho de cartas como na Arena local, sem doca inferior desnecessária; mobile: doca com safe-area e mapa acima. Preservar controles de ampliação/restauração e acesso às extremidades.

**O que preservar e critérios de aceitação:** Testar visibilidade e clique na raiz e extremos, destinos válidos, pan/zoom, alternância Atlas e ausência de sobreposição em viewport de referência.

- [ ] Diagnóstico e verificação da captura original.
- [ ] Proposta aprovada ou decisão de preservar.
- [ ] Implementação isolada e revisão de permissões.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 39 — Atlas online

**Prioridade:** Alta.

**Observação:** Atlas ocupa uma região do painel e doca cruza sua parte inferior; espaço lateral poderia ser melhor distribuído.

**Pontos de intervenção:** OnlineRoom.tsx; components/PhysicalBoards.tsx (PhysicalAtlas); BoardViewport.tsx; domainAtlas.css. Caminhos são relativos a src/; confirmar seletores, estilos e versão do código na main.

**O que e como mudar:** Compartilhar o contêiner de Atlas da mesa local, com arte original proporcional, filtros quando suportados pelo estado online e painel de detalhe sem cobrir células. Exibir domínios a partir de claims do servidor, sem criar conquistas locais. Em mobile, permitir zoom e rolagem delimitados, com doca fora do Atlas.

**O que preservar e critérios de aceitação:** Conferir 118 elementos, 50 jogáveis, claims recebidos, guardiões, legibilidade, filtros implementados e troca de tabuleiro sem perder turno.

- [ ] Diagnóstico e verificação da captura original.
- [ ] Proposta aprovada ou decisão de preservar.
- [ ] Implementação isolada e revisão de permissões.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 40 — Participantes e conquistas

**Prioridade:** Média.

**Observação:** Painel flutuante estreito sobre o Atlas; seleção de participante e progresso coexistem em espaço limitado.

**Pontos de intervenção:** OnlineRoom.tsx (panel pessoas); components/FamilyProgress.tsx; MatchLayers.tsx; domainAtlas.css. Caminhos são relativos a src/; confirmar seletores, estilos e versão do código na main.

**O que e como mudar:** Reutilizar apresentação de FamilyProgress/MatchDrawer da Arena local onde os dados forem equivalentes. Desktop: painel lateral com cabeçalho, participantes e abas de progresso; mobile: gaveta de altura limitada ou painel exclusivo, rolagem interna. Exibir vez atual, mestre e próprio jogador por texto/ícone; histórico somente se dados existirem.

**O que preservar e critérios de aceitação:** Testar seleção dos 1–4 participantes, contagem correspondente às claims, fechar e foco; não expor dados privados ou inventar histórico.

- [ ] Diagnóstico e verificação da captura original.
- [ ] Proposta aprovada ou decisão de preservar.
- [ ] Implementação isolada e revisão de permissões.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 41 — Ações online

**Prioridade:** Alta.

**Observação:** Dados e indicação de espera em painel separado que sobrepõe o Atlas; difere da Arena local.

**Pontos de intervenção:** OnlineRoom.tsx (panel acoes); components/DiceTray.tsx; arenaWorkspace.css. Caminhos são relativos a src/; confirmar seletores, estilos e versão do código na main.

**O que e como mudar:** Reutilizar zonas de ações/dados/guardiões da Arena local como apresentação, com adaptador de ações online. Mostrar ação principal conforme fase e jogador autorizado; dados numérico/sentido quando existentes, espera explícita, estados busy e erro próximos ao controle. Desktop integrado à coluna direita; mobile painéis exclusivos com fechamento acessível.

**O que preservar e critérios de aceitação:** Testar fases lobby/ready/moving/challenge/finished, ações autorizadas do mestre/jogador e espera dos demais; impedir duplo envio; não trocar RPC ou motor de regras.

- [ ] Diagnóstico e verificação da captura original.
- [ ] Proposta aprovada ou decisão de preservar.
- [ ] Implementação isolada e revisão de permissões.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 42 — Confirmação de saída

**Prioridade:** Média.

**Observação:** Modal centralizado, com Cancelar e Encerrar para todos na visão do mestre.

**Pontos de intervenção:** OnlineRoom.tsx (exitConfirm); components/MatchLayers.tsx; estilos de modal. Caminhos são relativos a src/; confirmar seletores, estilos e versão do código na main.

**O que e como mudar:** Reutilizar MatchModal para alinhamento, foco, backdrop e fechamento. Texto e ação destrutiva conforme papel: mestre recebe consequência de encerrar sala; participante recebe consequência de sair, segundo semântica já implementada. Cancelar como foco inicial seguro, ações com rótulos explícitos e 44px; impedir repetição enquanto requisição pendente.

**O que preservar e critérios de aceitação:** Testar mestre e participante, cancelar, Esc quando seguro, sucesso/erro de saída, navegação de retorno e efeito sobre demais jogadores. Não alterar comportamento de encerramento sem revisão de regras.

- [ ] Diagnóstico e verificação da captura original.
- [ ] Proposta aprovada ou decisão de preservar.
- [ ] Implementação isolada e revisão de permissões.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 43 — Carta compartilhada — mestre

**Prioridade:** Alta.

**Observação:** Carta textual de múltipla escolha à esquerda; validador e diálogo à direita. É apresentação diferente das cartas físicas homologadas.

**Pontos de intervenção:** components/ChallengeCard.tsx; EncounterChamber.tsx como referência; OnlineRoom.tsx; MatchLayers.tsx; cardMotion.css. Caminhos são relativos a src/; confirmar seletores, estilos e versão do código na main.

**O que e como mudar:** Separar apresentação da carta da lógica multiplayer. Reutilizar estrutura visual da Câmara homologada e arte oficial apenas quando houver correspondência comprovada entre ID da carta online e catálogo A/B/efeitos. Preservar formulário e validador autorizados; chave de resposta exclusiva do mestre obtida pela operação autorizada. Desktop: carta prioritária, validação e diálogo em painéis secundários sob demanda; rodapé com ações conforme estado real.

**O que preservar e critérios de aceitação:** Testar alternativa e resposta textual, envio, acerto/erro, diálogos, fechamento/retomada e entrega da carta aos participantes. Não expor gabarito em DOM, rede ou estado de cliente não autorizado; não transformar carta textual em arte incompatível.

- [ ] Diagnóstico e verificação da captura original.
- [ ] Proposta aprovada ou decisão de preservar.
- [ ] Implementação isolada e revisão de permissões.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 44 — Carta compartilhada — participante

**Prioridade:** Alta.

**Observação:** Alternativas e envio à esquerda, diálogo à direita; validador do mestre ausente como esperado.

**Pontos de intervenção:** components/ChallengeCard.tsx; EncounterChamber.tsx; OnlineRoom.tsx. Caminhos são relativos a src/; confirmar seletores, estilos e versão do código na main.

**O que e como mudar:** Aplicar mesma estrutura visual do mestre, mas renderizar controles de resposta somente para jogador autorizado, sem controles de validação. Arte oficial vinculada por ID validado, com fallback textual quando não houver arte correspondente. Destacar estado seleção/enviada/aguardando avaliação e manter diálogo associado à carta sob demanda. Observadores recebem somente o conteúdo e ações autorizados.

**O que preservar e critérios de aceitação:** Testar participante ativo, observador, resposta única, bloqueio após envio, resultado e mensagens; garantir que nenhuma resposta correta seja enviada ao cliente sem autorização.

- [ ] Diagnóstico e verificação da captura original.
- [ ] Proposta aprovada ou decisão de preservar.
- [ ] Implementação isolada e revisão de permissões.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 45 — Carta — mestre mobile

**Prioridade:** Alta.

**Observação:** Conteúdo vertical longo, com validador abaixo da carta; screenshot de página inteira evidencia altura superior à viewport.

**Pontos de intervenção:** components/ChallengeCard.tsx; MatchLayers.tsx; estilos responsivos da Câmara. Caminhos são relativos a src/; confirmar seletores, estilos e versão do código na main.

**O que e como mudar:** Em viewport estreita, usar modal com altura máxima baseada em 100dvh, cabeçalho compacto, corpo com rolagem interna e ações de validação acessíveis; alternar carta, validação e diálogo por abas/painéis se necessário. Manter carta em proporção legível, ampliar sob demanda, não cortar alternativas nem esconder estado da resposta. Respeitar teclado virtual e safe-area.

**O que preservar e critérios de aceitação:** Testar 320/390 e paisagem, ambas as respostas, diálogo, teclado virtual, foco, rolagem e validação única; manter acesso à carta e resultado.

- [ ] Diagnóstico e verificação da captura original.
- [ ] Proposta aprovada ou decisão de preservar.
- [ ] Implementação isolada e revisão de permissões.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 46 — Carta — participante mobile

**Prioridade:** Alta.

**Observação:** Carta, alternativas e diálogo empilhados; conteúdo se estende abaixo da viewport.

**Pontos de intervenção:** components/ChallengeCard.tsx; MatchLayers.tsx; estilos responsivos da Câmara. Caminhos são relativos a src/; confirmar seletores, estilos e versão do código na main.

**O que e como mudar:** Usar mesma estrutura responsiva do item 45 com CTA de envio alcançável e estado de espera. Diálogo sob demanda sem perder seleção ou texto digitado; após envio, preservar resposta selecionada conforme permissão e impedir reenvio. Não ocultar alternativas atrás da doca. Priorizar arte e texto essencial; manter fallback quando mídia falhar.

**O que preservar e critérios de aceitação:** Testar opção e texto, teclado virtual, envio, espera, resultado, mensagens e fechar/retomar, em retrato/paisagem e com redução de movimento.

- [ ] Diagnóstico e verificação da captura original.
- [ ] Proposta aprovada ou decisão de preservar.
- [ ] Implementação isolada e revisão de permissões.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 47 — Domínios — mobile

**Prioridade:** Alta.

**Observação:** Painel e Arena aparecem em sequência vertical muito extensa na captura; a arte 3D está incompleta neste estado.

**Pontos de intervenção:** OnlineRoom.tsx; components/FamilyProgress.tsx; MatchLayers.tsx; arenaWorkspace.css. Caminhos são relativos a src/; confirmar seletores, estilos e versão do código na main.

**O que e como mudar:** Compartilhar gaveta/painel exclusivo da Arena Mobile V2; limitar altura pela viewport e usar rolagem interna, sem deslocar tabuleiro inteiro nem sobrepor doca. Separar participantes de progresso por abas ou seletor compacto. Diagnosticar renderização 3D independentemente do layout; nenhuma captura vazia deve ser aceita como evidência final de mídia pronta.

**O que preservar e critérios de aceitação:** Testar 320px, vários guardiões com domínios, scroll, fechar, alternar mapa/Atlas, contagens e ausência de scroll horizontal. Verificar teclado e alvos de 44px.

- [ ] Diagnóstico e verificação da captura original.
- [ ] Proposta aprovada ou decisão de preservar.
- [ ] Implementação isolada e revisão de permissões.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 48 — Seleção de guardião — mobile

**Prioridade:** Alta.

**Observação:** Seleção alternada de participante exibe progresso e símbolos; mapa fica abaixo na captura extensa.

**Pontos de intervenção:** OnlineRoom.tsx; components/FamilyProgress.tsx; components/PhysicalBoards.tsx; domainAtlas.css. Caminhos são relativos a src/; confirmar seletores, estilos e versão do código na main.

**O que e como mudar:** Manter seletor de consulta independente da escolha do avatar e da vez atual. Usar faixa compacta de participantes com avatar oficial, nome e estado selecionado (aria-pressed), permitir rolagem horizontal somente no seletor se necessário. Atualizar painel com famílias e domínio real do participante; preservar foco e não recriar Arena ao trocar seleção.

**O que preservar e critérios de aceitação:** Testar troca entre todos os guardiões, contagens coerentes, jogador ativo inalterado, foco, rolagem, fechamento e retorno ao mapa. Não modificar avatar, turno ou ownership por consultar outro guardião.

- [ ] Diagnóstico e verificação da captura original.
- [ ] Proposta aprovada ou decisão de preservar.
- [ ] Implementação isolada e revisão de permissões.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.


## Ordem recomendada e dependências
1. Aguardar integração/homologação do cabeçalho #41 antes de fixar a área útil. Diagnosticar a mídia 3D antes de redesenhar.
2. Unificar estrutura visual 37–41 com Tela 22 do Grupo 02 e Arena local do Grupo 03; compartilhar componentes de apresentação, não o motor local.
3. Tratar cartas 43–46 em uma especificação comum, mapeando IDs, conteúdo e permissões. Preservar envio de respostas, validação do mestre e diálogo existentes. Não inventar correspondências nem expor chaves.
4. Tratar participantes 40, 47 e 48 conjuntamente. A seleção de consulta não é mudança de avatar nem de turno.
5. Padronizar confirmação de saída 42 respeitando consequências por papel.
6. Rodar testes de navegação, carta compartilhada, contraste e responsividade em Chromium/Firefox/WebKit; capturar antes/depois no mesmo cenário. Verificar alvos 44px, foco, ausência de sobreposição, arte carregada e estados de erro.
7. Homologar também em sala real autorizada com mestre e participantes em dispositivos distintos, separadamente dos testes com mock; não usar partidas de terceiros. Eventuais divergências de regras/servidor serão tarefa própria, sem alterar banco ou RPC nesta remodelação.
8. Fluxo: branch temporária da main, PR, testes, inspeção, aprovação explícita e merge; registro seletivo no arquivo de interface. Não mesclar este ramo documental diretamente.
