# Homologação única das regras — pós PR 50

Base visual aprovada: 9a852a8ce827b314416d1ee389d627c9e5e6b261. Todos os blocos ficam no mesmo PR. Não remodelar telas, não habilitar expansões, não alterar produção antes de validar em ambiente isolado.

| Bloco | Critério de aceitação | Auditoria inicial |
|---|---|---|
| R01 | Raiz avanço, ponta retorno; faces 3 avanço/2 retorno/1 escolha; distância e sentido autoritativos | game_private.roll_die consultada não atualiza travel_dir |
| R02 | Grafo oficial, chegada por dado/efeito, interrupção no santuário e retorno à raiz | Auditar move_pawn, game_choose_effect e open_effect_sanctuary |
| R03 | C/D/A: 12 cartas por pilha, sem reposição até reciclar descarte, máximo 2 efeitos por turno, A04 reserva por jogador e substituição antes da revelação; contagens reais | Não há tabela de pilhas por sala; reserve_owner é singular |
| R04 | C correta +1, D correta +2, incorreta sem bônus, A01–A12 conforme catálogo, encadeamento e santuário | validate_card registra veredito/conquista I sem gerar bônus C/D; game_choose_effect depende de opções |
| R05 | Origem: família, até 2 identificações; Conhecimento: família elegível, até 3 cartas ocultas, uma tentativa; Transformação: domínio adversário em família própria, dados, empate favorece defensor, proteção até rodada seguinte | Funções competitivas existem; caminho legado da Origem contém seleção por período |
| R06 | Domínio exclusivo, carta A após conquista confirmada, vitória por família, turno não encerra resolução pendente | Validar concorrência, repetição de RPC, vitória após duelo |
| R07 | Mestre e quatro guardiões: sessão, reconexão, Realtime, saída, persistência e sincronização | refresh concorrente pode sobrescrever revisão mais nova |
| R08 | Homologação SQL isolada e partida real de ponta a ponta | Pendente; mock não comprova servidor real |

## Evidência inicial
Consulta somente leitura ao Supabase em 09/12/2026: 13 migrações listadas até competitive_sanctuaries; funções públicas e privadas consultadas. Nenhuma alteração no banco. Arquivos de migração com os nomes retornados pelo servidor não localizados nos caminhos correspondentes do GitHub; reconciliar fonte canônica antes de criar/aplicar migrações. Fonte de regras: src/LocalGame.tsx, src/game/sanctuaryRules.ts, yggdrasilV2.ts e effectCards.ts. Cinco baralhos, 50 elementos jogáveis e 118 para consulta. Testar papéis, isolamento entre salas, atomicidade e RLS. Não confundir testes de contrato com execução real de RPC. Todos os blocos estão abertos até implementação e verificação.