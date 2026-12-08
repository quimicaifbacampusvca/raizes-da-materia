# Homologação integrada — 295 capturas / 302 registros
Base main: 715fede991e2dc78870208b3b2de548f55532f47 (PR 44 e 45 incorporados). Candidato integra as alterações P00–P14 de PR 43 (eabc467a96d7c5fd71297d72bb2c3f666d638967) e refinamentos compatíveis 46–49. Não é aprovação visual. Nenhum merge automático.
Fonte: plano-geral-implementacao-interface.md, manifesto e 25 grupos. A unidade de implementação é componente compartilhado, não PNG.

| Pacote | Arquivos principais | Escopo do candidato |
|---|---|---|
| P00 | GameHeader.tsx, gameHeaderUnified.css, App, LocalGame, OnlineRoom | Cabeçalho aprovado, convite e exceção Início preservados |
| P01 | Arena, PhysicalBoards, BoardViewport, visual-media, inventário | Proporção, prontidão, diagnósticos e correção da prévia |
| P02 | LocalGame, arenaWorkspace | Área independente, zoom e painéis |
| P03 | PhysicalBoards, BoardViewport, domainAtlas | Atlas de consulta e partida; barra local e filtro em paisagem |
| P04 | OnlineRoom, onlineWorkspace | Painéis/doca, arte 3D e área do Atlas |
| P05 | EncounterChamber, LibrasVideo, ChallengeCard | Carta central, mídia, rodapé, permissões preservadas |
| P06 | LocalGame, OnlineRoom, App | Prévia, entrada, convite, lobby; correção de geometria desktop |
| P07 | domainAtlas, FamilyProgress existente | Largura coerente, histórico, resultado preservado |
| P08 | homeLayout, playModes, App, header | Main 44/45 preservada, aliases e menu |
| P09 | MediaCardArt, CardDetail, cardLibrary, visual.spec | Catálogo, carregamento e imagens completas |
| P10 | LibrasManual, librasManual.css | Composição e player preservados; título e prontidão |
| P11 | FieldGuide, fieldGuide.css | Quatro etapas e regras |
| P12 | App, Accessibility, GameHeader | Perfil, preferências reais, foco |
| P13 | App, PhysicalBoards | Materiais e arte |
| P14 | History, ExpeditionPicker | História e catálogo; mapas sem homologação continuam indisponíveis |

## Regressões conhecidas do PR 43
- Prévia local desktop 1440×900: cadeia de contêineres herdava dimensões da partida; explicitada altura intrínseca e flex fora da partida.
- Teste partida local sem Supabase: mobile inicia recolhido por intenção, teste agora abre, verifica e segue jogando.
- Reconciliação: PR45 altura dos portais ajustada com correção do PR43; PR48 slot incorporado sem perder consultation; filtros não ocupam duas colunas concorrentes; largura do painel P07 usa mesma variável da área reservada.
- O workflow tela a tela mantém nomes e referência PR42 para 295 pares, extras e medições em 3 navegadores. Não confundir cobertura de arquivos com aprovação. Verificar após execução.
- Teste real multiplayer em dispositivos distintos, revisão linguística de sinais e mapas regionais/químicos homologados são pendências separadas.
