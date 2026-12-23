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
