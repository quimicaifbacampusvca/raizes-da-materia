# Inventário visual — Grupo 09 (interfaces 97–108)

Data de referência da auditoria: 07/12/2026. Continuação dos grupos anteriores. Variantes responsivas de áreas auxiliares; não são novas rotas. Propostas técnicas para aprovação, sem alteração funcional.

## Evidências e limites
- Main de referência: `48befff23c7e51c14f8d10399f314d5e4f467994`.
- [PR #42](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/42), [execução Chromium 47923432491](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/47923432491). Artefatos rotas-e-mesas (16107436147) e estados-e-subtelas (16106216954).
- Grade 4×3 montada com 12 PNGs originais, redimensionados proporcionalmente, sem modificar a interface. Viewports 390×844 (97/99/101/103/104/105/107), 667×375 (98/100/102), 320×568 (106), 844×390 (108). Os PNGs 98/100/102/104/105 são de página inteira e maiores que a viewport: 667×582, 667×633, 667×397, 390×1152 e 390×1695, respectivamente.
- Cabeçalho anterior à PR #41. Imagens 98/106/108 mostram apenas parte de painéis roláveis: confirmar acesso a todos os controles antes de diagnosticar defeito. Imagem 104 confirma artes de Materiais carregadas naquele cenário; não prova que outros cenários estejam livres de falhas transitórias. Artefatos com retenção limitada.
- Numeração de inspeção, não identificadores de rotas.

## Prioridades e evidências
| Nº | Interface | Prioridade | Captura |
|---|---|---|---|
| 97 | Menu — retrato | Baixa | rotas-e-mesas / celular-390 / menu-aberto.png |
| 98 | Menu — paisagem | Alta | rotas-e-mesas / paisagem-667 / menu-aberto.png |
| 99 | Perfil — retrato | Alta | rotas-e-mesas / celular-390 / rota-Perfil.png |
| 100 | Perfil — paisagem | Alta | rotas-e-mesas / paisagem-667 / rota-Perfil.png |
| 101 | Configurações — retrato | Alta | rotas-e-mesas / celular-390 / rota-Configurações.png |
| 102 | Configurações — paisagem | Alta | rotas-e-mesas / paisagem-667 / rota-Configurações.png |
| 103 | Amigos — retrato | Alta | rotas-e-mesas / celular-390 / rota-Amigos.png |
| 104 | Materiais — retrato | Média | rotas-e-mesas / celular-390 / rota-Materiais.png |
| 105 | Regras — retrato | Alta | rotas-e-mesas / celular-390 / rota-Regras.png |
| 106 | Acessibilidade — 320 px | Média | estados-e-subtelas / acessibilidade-320x568.png |
| 107 | Acessibilidade — retrato | Baixa | estados-e-subtelas / acessibilidade-390x844.png |
| 108 | Acessibilidade — paisagem | Média | estados-e-subtelas / acessibilidade-844x390.png |

## Especificações técnicas
### 97 — Menu — retrato

**Prioridade:** Baixa.

**Observação:** Gaveta esquerda apresenta agrupamentos, rota ativa e botão fechar; todos os itens aparecem na captura de 390×844.

**Onde intervir:** App.tsx; components/navigationDrawer.css; GameHeader.tsx e gameHeaderUnified.css na PR #41. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar agrupamentos e rotas. Depois da integração da #41, avaliar a gaveta definitiva conforme contexto, sem criar menu duplicado. Manter ícone e nome em cada item, estado ativo acessível, fechamento e rolagem interna quando necessário. Preservar exceção da home até decisão de remodelação.

**O que preservar e critérios de aceitação:** Testar todas as rotas, Esc, clique fora, foco inicial/restaurado e rolagem em 320/390; não alterar navegação existente sem necessidade.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 98 — Menu — paisagem

**Prioridade:** Alta.

**Observação:** PNG de página inteira 667×582, viewport 667×375. Só os primeiros itens da gaveta aparecem na captura; rodapé visível. A imagem não comprova que os demais itens sejam inacessíveis por rolagem.

**Onde intervir:** App.tsx; components/navigationDrawer.css; GameHeader.tsx na #41. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Inspecionar scrollHeight/clientHeight da área de navegação, elementos fixos e foco. Usar altura disponível (100dvh e safe-area), cabeçalho e rodapé compactos, corpo flex:1/min-height:0 com overflow-y:auto. Garantir acesso a Perfil/Configurações/História e outros itens por toque e teclado, sem rolar página de fundo. Manter alvos 44px.

**O que preservar e critérios de aceitação:** Testar 667×375 e 844×390; rolar até último item e voltar, foco por Tab, fechar e retorno de rota. Registrar captura do topo e fim da gaveta após estabilização; diagnosticar antes de afirmar defeito.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 99 — Perfil — retrato

**Prioridade:** Alta.

**Observação:** Formulário e quatro guardiões ocupam pequena parte superior da viewport; muito espaço livre. O nome e o guardião são preferências locais.

**Onde intervir:** App.tsx (Perfil); components/PhysicalBoards.tsx (Guardian, GuardianPicker); CSS próprio proposto. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Criar composição com guardião oficial ampliado como foco, nome de exibição e seletor de quatro opções em grade 2×2. Rótulo do guardião escolhido e borda/ícone de seleção não dependentes só de cor; campos e botões com largura útil. Organizar fluxo vertical sem excesso de ornamentos e reutilizar armazenamento existente. Não criar conta online nem dados fictícios.

**O que preservar e critérios de aceitação:** Testar nomes até 32 caracteres, seleção dos quatro guardiões, persistência ao recarregar, cabeçalho atualizado, teclado virtual, foco e 320/390.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 100 — Perfil — paisagem

**Prioridade:** Alta.

**Observação:** PNG 667×633 para viewport 667×375; formulário e grade aparecem em sequência vertical, exigindo rolagem.

**Onde intervir:** App.tsx; components/PhysicalBoards.tsx; CSS próprio proposto. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Compartilhar componente proposto para 99. Em paisagem, duas colunas: gravura e identificação do guardião à esquerda, nome e seleção à direita. Dimensionar por altura disponível e largura real com minmax(0,1fr); permitir rolagem natural se não couber, sem reduzir alvo ou fonte. Não duplicar título após cabeçalho unificado.

**O que preservar e critérios de aceitação:** Testar 667×375/844×390, orientação, nome longo, quatro opções, teclado virtual, preferência preservada e ações alcançáveis.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 101 — Configurações — retrato

**Prioridade:** Alta.

**Observação:** Página mostra apenas preferência de abrir árvore online em perspectiva, com título e descrição; área restante vazia.

**Onde intervir:** App.tsx (Configurações); components/Accessibility.tsx; CSS próprio proposto. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Organizar seção Visualização da mesa, com opção existente de perspectiva em linha acessível e descrição breve. Adicionar seção Acessibilidade com atalho ao diálogo global (reusar abertura e estado existentes). Usar cartões/linhas de largura útil, sem opções falsas ou duplicadas; não preencher tela artificialmente. Persistência continua local.

**O que preservar e critérios de aceitação:** Testar efeito real da preferência na mesa online, armazenamento/reload, abertura/fechamento do painel de acessibilidade e foco; novas opções só após aprovação e implementação.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 102 — Configurações — paisagem

**Prioridade:** Alta.

**Observação:** PNG 667×397; uma opção no canto superior e área extensa vazia.

**Onde intervir:** App.tsx; components/Accessibility.tsx; CSS próprio proposto. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Reusar seções da 101, em duas colunas quando houver largura suficiente e uma coluna em viewport estreita. Manter texto legível, controle à direita do rótulo, rolagem se necessário e acesso ao painel global. Ajustar altura com cabeçalho definitivo, sem criar uma versão funcional separada.

**O que preservar e critérios de aceitação:** Testar alternância de orientação e persistência, 667×375/844×390, fonte ampliada, foco, ausência de sobreposição e duplicidade de controles.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 103 — Amigos — retrato

**Prioridade:** Alta.

**Observação:** Formulário pequeno de código e botão Entrar por convite, sem outras funções de amizade.

**Onde intervir:** App.tsx (Amigos); OnlineRoom.tsx; preparation.css. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Transformar visual em painel de ingresso por convite: título objetivo, campo com rótulo/descrição, CTA destacado e feedback de validação junto ao campo. Reutilizar formato de código e fluxo de entrada existentes, sem inventar lista de amigos/presença. Integrar código/link compartilhado pela #41 após homologação, quando aplicável. Desktop pode ter explicação e arte oficial em coluna auxiliar; mobile centralizado e adaptável ao teclado.

**O que preservar e critérios de aceitação:** Testar código válido/inválido, convite por link, erro de sala, conexão e navegação, foco e teclado; backend mock não substitui validação de sala real.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 104 — Materiais — retrato

**Prioridade:** Média.

**Observação:** PNG 390×1152. Os dois tabuleiros aparecem carregados, contrariando hipótese de ausência permanente; guardiões aparecem em quatro cartões verticais.

**Onde intervir:** App.tsx (Materiais); components/PhysicalBoards.tsx; expedition.css; assets/public. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Manter artes originais e duas miniaturas proporcionais de tabuleiros; considerar visualizador ampliável após aprovação. Organizar quatro guardiões em grade 2×2 em retrato quando nomes couberem, com legenda e ícones legíveis; usar uma coluna em larguras insuficientes. Preservar acesso à Biblioteca e estados de carregamento/erro. Em desktop conferir imagens com espera de decode; não tratar ausência em outra captura como defeito confirmado.

**O que preservar e critérios de aceitação:** Testar naturalWidth/decode e URLs, proporção, todos os guardiões, nomes longos, CTA Biblioteca, rolagem e 320/390/desktop. Mapas futuros somente quando aprovados.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 105 — Regras — retrato

**Prioridade:** Alta.

**Observação:** PNG 390×1695, com bloco de vitória e sequência extensa de cartões textuais.

**Onde intervir:** App.tsx (Regras); expedition.css; game/sanctuaryRules.ts e motor vigente como referência; componente Rules proposto. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar condição de vitória por família em destaque. Transformar tópicos em acordeões com título, ícone e demonstração curta de preparação, percurso, dados, encontros, santuários e vitória. Usar artes/componentes oficiais e texto essencial; detalhes expansíveis sem ocultar regras obrigatórias. Desktop: navegação lateral e conteúdo; mobile: fluxo vertical. Reutilizar recursos didáticos do Tutorial 61–64 quando coerentes, sem duplicar lógica.

**O que preservar e critérios de aceitação:** Conferir cada texto com motor e catálogo, retorno à raiz, santuários e condição de vitória. Testar abrir/recolher, teclado, contraste, leitura ampliada e links Atlas/Tutorial.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 106 — Acessibilidade — 320 px

**Prioridade:** Média.

**Observação:** Painel ocupa quase toda a viewport; a captura termina durante a seção Visão de cores. É necessário verificar rolagem antes de concluir que opções inferiores estejam ocultas permanentemente.

**Onde intervir:** components/Accessibility.tsx; CSS associado. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar painel único e recursos existentes. Medir altura e scroll da área interna, manter cabeçalho e fechar visíveis, corpo com overflow-y:auto e alvos amplos. Rótulos longos quebram naturalmente; controles de escala e selects não devem estourar largura. Não reduzir fonte ou alvo para acomodar tudo sem scroll.

**O que preservar e critérios de aceitação:** Testar 320×568 com rolagem até restaurar padrões, VLibras, paleta e simulação de cores; foco, teclado, texto ampliado e persistência.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 107 — Acessibilidade — retrato

**Prioridade:** Baixa.

**Observação:** Seções Visual e leitura, Visão de cores e Outros recursos são visíveis; botão Restaurar padrões no fim. Composição funcional.

**Onde intervir:** components/Accessibility.tsx; CSS associado; integração com cabeçalho e Configurações. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Preservar organização e funcionalidades, harmonizando somente espaçamentos e ícones com cabeçalho definitivo. Reutilizar mesmo diálogo pelo atalho Configurações, sem duplicar controles/estado. Manter VLibras opt-in e aviso de que não substitui o Manuário.

**O que preservar e critérios de aceitação:** Rodar accessibility.spec e validar todos os controles, preferência persistida, restaurar padrões, VLibras opt-in e erro de rede, fechar e retorno de foco.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.

### 108 — Acessibilidade — paisagem

**Prioridade:** Média.

**Observação:** Painel lateral direito mostra controles iniciais e escala de texto; outros recursos não aparecem na viewport. A captura não comprova inacessibilidade.

**Onde intervir:** components/Accessibility.tsx; CSS associado; cabeçalho global. Caminhos relativos a src/; confirmar arquivos e seletores na main vigente.

**O que e como mudar:** Medir área interna, permitir rolagem vertical até último controle, fixar apenas cabeçalho/fechar. Avaliar largura moderadamente maior em paisagem se melhorar rótulos, sem ocupar desnecessariamente todo o jogo. Manter uma fonte de verdade para preferências; preservar fundo modal e bloqueio de interação atrás. Não reorganizar em múltiplas colunas sem protótipo aprovado.

**O que preservar e critérios de aceitação:** Testar 844×390 e 667×375, rolar até final, teclado/Tab, selecionar opções e restaurar, foco restaurado, leitura ampliada e ausência de overflow.

- [ ] Diagnóstico e medição da captura original.
- [ ] Aprovar proposta ou decidir preservar.
- [ ] Implementação isolada, se necessária.
- [ ] Testes e capturas comparativas.
- [ ] Inspeção visual e homologação.


## Dependências e sequência
1. Agrupar 97–98 com item 13 (menu global) e PR #41; não remodelar cabeçalho novamente sem evidência.
2. Agrupar 99–100 com Tela 11 e 101–102 com Tela 12 do Grupo 01, compartilhando componentes responsivos. Perfil permanece local, configurações só expõem opções reais.
3. Agrupar 103–105 com itens 14–16 do Grupo 02. Materiais carregados na captura 104: atualizar hipótese anterior de falha como não confirmada; investigar outros cenários somente se necessário.
4. Agrupar 106–108 com item 23 e Configurações. Preservar um único painel e estado de acessibilidade.
5. Rodar visual.spec, home-redesign.spec, accessibility.spec e regressões de navegação com Chromium/Firefox/WebKit, 320×568/640, 390×844, 667×375 e 844×390. Testar scroll até último controle, foco, teclado, contraste, texto ampliado, alvos principais 44px e imagens carregadas.
6. Fluxo: branch temporária a partir da main, PR, testes e capturas, inspeção, aprovação explícita, merge e registro seletivo. Não mesclar este ramo documental diretamente.
