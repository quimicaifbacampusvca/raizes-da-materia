# PR65 — contrato online e guardiões regionais (pré-implementação)

Auditoria de leitura no Supabase em 2026-12-11: projeto ACTIVE_HEALTHY. O servidor usa game_private.map_houses/map_paths e as RPCs game_create_room, game_move_pawn, game_roll_die, game_choose_effect, game_shrine_choice. As referências 13/22/30 são IDs da Yggdrasil, não regras universais. A UI OnlineRoom também depende destes IDs. Não substituir somente a arte.

## Próximos commits
1. **Convenções homologadas em 23/12/2026**: toda lupa significa Identificação, sem distinção pela cor; esquerda = Origem, centro = Conhecimento, direita = Transformação. Contagem por arte homologada em 17/12/2026. A carga SQL experimental contém 310 casas e 317 arestas, permanece desabilitada e coincide semanticamente com as definições locais. O próximo passo é o contrato de identidade/revisão por sala.
2. Adicionar map_id e revisão imutáveis por sala, default yggdrasil para salas antigas. Criar RPC nova com parâmetro de mapa, mantendo game_create_room(p_name) para clientes antigos. Validar mapa habilitado, auth.uid, limite de salas, host. Não confiar no mapa do cliente após entrada.
3. Adaptar game_private.move_pawn, map_targets, roll_direction, prepare_effect, open_effect_sanctuary e public.game_choose_effect/game_shrine_choice + legado: consultas por sala/map_id; papéis de santuário separados do ID físico; preservar turnos, autorização, lock, dados, domínio, efeitos e retorno. Corrigir fim de galho sem saída no sentido atual; validar paridade com local. game_rooms.sanctuary deve continuar referindo a casa física; consultas de função devem usar shrine_role.
4. OnlineRoom: carregar map_id na leitura da sala/convite/reconexão; escolher boardFor(map_id), passar definição ao mapa plano, arena, marcadores, títulos, câmera e diálogo; servidor valida movimentos e destinos de efeito. OnlineEntryDesktop e Preparação devem mostrar mapa escolhido. Clientes antigos não devem entrar silenciosamente em mapa incompatível.
5. Guardiões por map_id e slot 1..4: manter unicidade de slot por sala, resolver personagem e arte por expedição, não permitir ativos da Yggdrasil em mapas regionais. Os 20 arquivos GLB já estão na branch para partida local experimental; resolver por mapa e slot no online. Mesmo acabamento dourado, sem pedestal. Sem poderes extras.
6. Ensaios em banco de teste: anfitrião + jogadores, entrada/saída, reconexão, convite, retorno e efeitos nos 15 santuários, autorização indevida, caminhos inválidos, modo local/online 2D/3D, mobile e desktop, regressão Yggdrasil e salas antigas. Homologar antes de aplicar migração e desbloquear catálogo.

## Segurança
RLS nos dados internos, sem acesso direto de anon/authenticated; funções existentes preservam auth e controle de turno. Não aplicar migração em produção sem validação. Testes e workflows ficam na branch de desenvolvimento de interface. Retirar documentação/rascunho do pacote de produção conforme política do projeto.

## Estado
Sem alteração de banco em produção; seed apenas rascunho; RPCs e cliente online ainda não adaptados. Guardiões GLB disponíveis para teste local; integração online pendente.

## Etapa 1 — contrato de identidade (23/12/2026)

Auditoria de leitura: Postgres 17; existem salas do motor 1 e do motor 2. O piloto direcional possui 75 casas e 80 arestas. As salas existentes recebem `map_id='yggdrasil'` e `map_revision=board_version` (1 ou 2); a revisão de turno `revision` não muda. Os mapas regionais têm revisão própria 1, separada de `board_version=2`.

O candidato [online-regional.room-contract.rascunho.sql](online-regional.room-contract.rascunho.sql) cria o catálogo privado versionado, casas e arestas por identidade, garante integridade referencial e imutabilidade por sala, e adiciona `game_create_room_for_map(p_name,p_map_id,p_map_revision)`. O RPC antigo continua disponível. Só o piloto V2 pode ser criado pelo novo RPC; nenhum mapa regional é habilitado. O acesso direto às tabelas de catálogo é revogado; o RPC valida autenticação e disponibilidade, e as políticas de leitura das salas existentes são preservadas.

Este candidato substitui a carga SQL experimental anterior para o futuro motor online, mas ainda não deve ser aplicado em produção. A revisão legada continua usando `board_edges`, sem duplicar seu grafo. A fase seguinte adapta as consultas de movimento/efeitos, papéis dos santuários, validação das casas (hoje limitada a 0..74 em jogadores e desafios), convites/reconexão e interface; só então liberar as expedições. A fixture e o teste SQL são exclusivos de banco descartável, não usam dados reais, e não executam chamadas contra o Supabase de produção.

## Etapa 2 — motor por sala (23/12/2026)

O candidato [online-regional.motor.rascunho.sql](online-regional.motor.rascunho.sql) depende do contrato da etapa 1. Mantém RPCs e autorização existentes; as casas, conexões, categoria, papel de santuário e início são consultados por identidade da sala. Ao chegar a galho terminal regional encerra-se o deslocamento; no dado seguinte o retorno é obrigatório. Cartas de avanço/recuo param nos limites e os encontros mais próximos seguem busca bidirecional como no modo local. Mantém o algoritmo histórico de efeitos da Yggdrasil V2 e o motor V1 `board_edges`, para evitar regressões. A identidade das salas continua imutável.

A posição física de jogadores e desafios passa a ser vinculada ao catálogo da sala em vez de um limite numérico fixo; a migração faz pré-verificação dos registros existentes e aborta em caso de inconsistência, sem alterá-los. Os santuários usam a função (Origem, Conhecimento ou Transformação) em vez dos três IDs do piloto. O RPC de escolha de efeito confirma jogador ativo da vez e destino do mapa. As opções de família, tentativas e duelo reutilizam as rotinas vigentes.

O catálogo permanece desabilitado em produção. Validação focalizada em PostgreSQL descartável, sem dados pessoais ou de partidas reais; o teste de referência reexecuta os 450 destinos do piloto e 1.860 casos de efeitos regionais, mais chegadas por dado/carta, retorno, pontas secundárias, isolamento e autorização. Não substitui o ensaio de integração do cliente, guardiões e reconexão, nem a futura revisão de segurança e paridade integral das regras (inclusive limite de efeitos por turno).

### Resultado da homologação focalizada

[Execução aprovada em PostgreSQL 17](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/51455506697) na branch `test/pr65-motor-regional`: 450 efeitos da Yggdrasil V2 sem regressão; 1.860 destinos regionais iguais à referência local; 30 sequências completas nos 15 santuários (dado e carta A02), incluindo tentativas, três cartas ocultas, duelo e retorno; pontas secundárias da Samaúma, direção obrigatória, isolamento entre mapas e turno/posições inválidos rejeitados. O teste utiliza fixture sintética com as funções vigentes lidas do servidor. A pré-verificação em produção foi somente de leitura: zero jogadores e zero desafios com posição incompatível com o respectivo motor.

## Etapa 3 — interface multiplayer (candidata)

A seleção do mapa passa de ExpeditionPicker/App para OnlineRoom, Preparação e a prévia desktop. O contrato `onlineMap.ts` reconhece somente Yggdrasil legado (motor 1/revisão 1), Yggdrasil atual (motor 2/revisão 2) e os cinco mapas regionais (motor 2/revisão 1). A identidade da sala vem do servidor, nunca do convite ou da seleção local; incompatibilidade, mudança de identidade, posição ativa inválida ou santuário inválido bloqueiam a interface sem encerrar a sala.

A criação usa `game_create_room_for_map` e confirma seu retorno; somente a Yggdrasil aceita a RPC legada se o novo endpoint não existir. A leitura também é compatível com o banco anterior à migração, exclusivamente em erro de coluna de mapa inexistente. O código da sala salva a reconexão por convite; não reutiliza uma sala diferente. Não há fallback silencioso para mapas explicitamente desconhecidos.

O motor de interface deriva destinos, direção, início, câmera, arte, títulos, posição dos guardiões e função do santuário da definição da sala. As cartas de efeito mantêm os índices do servidor e não exibem casas de outra expedição como destinos. O contexto visual dos guardiões usa o mapa confirmado pela sala. O catálogo ainda bloqueia a criação regional; a URL experimental local não altera a disponibilidade online. A escolha regional de personagem **antes** da entrada, a homologação completa de guardiões/slots e a implantação em Supabase são etapas seguintes; a prévia e escolha anterior ao convite continuam provisórias.

A homologação focalizada utiliza respostas sintéticas de API e não cria salas em produção.

## Etapa 4 — guardiões por convite (candidata)

A consulta autenticada `game_room_guardian_preview` recebe somente o código e devolve identidade/revisão/motor, fase, slots ocupados por outros participantes e o slot do próprio jogador, sem divulgar nomes ou identificadores de terceiros. É uma prévia de disponibilidade, não uma reserva. Atualiza-se a cada seis segundos enquanto a entrada está aberta. A seleção só é apresentada após confirmar a expedição; uma mudança de código não reaproveita automaticamente o índice do personagem de outro mapa. O mestre recupera sua sala sem ocupar vaga.

`game_join_with_map_guardian` confirma código, identidade, revisão e slot no servidor sob lock da sala. A restrição única de guardião ativo continua sendo a segunda barreira contra duplicidade. A reconexão preserva o personagem anterior quando disponível, inclusive na partida em curso; caso ocupado, exige escolher outro slot livre. A confirmação utiliza a mesma posição inicial e as mesmas regras de assento da etapa 2. O RPC legado é mantido para Yggdrasil V1/V2, mas recusa os regionais. O cliente só tenta o RPC legado se o servidor declarar explicitamente que a consulta nova não existe; respostas incompatíveis, erros de acesso e mapas desconhecidos não acionam fallback.

Aplicar o candidato `online-regional.guardians.rascunho.sql` depois do contrato e motor, sobre a instalação existente de `database/player_guardians.sql`. Não habilita o catálogo. A validação usa banco descartável e API simulada; produção permanece inalterada. Próxima etapa: homologação integrada de criação, convite, reconexão, turnos completos e sincronização de dois ou mais clientes.
