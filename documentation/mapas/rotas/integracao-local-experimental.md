# Partida local experimental dos mapas regionais (PR #65)

Em desenvolvimento ou pelo endereço `?mapas-teste=1#Local`, o jogador pode escolher uma das cinco expedições regionais e seus guardiões. Yggdrasil continua como mapa padrão, com 75 casas. Cada expedição regional usa as casas da própria arte.

| Mapa | Casas alcançáveis a partir do início | Conexões dirigidas |
| --- | ---: | ---: |
| Samaúma | 62 | 62 |
| Umbuzeiro | 62 | 65 |
| Pequizeiro | 62 | 64 |
| Jequitibá-rosa | 62 | 63 |
| Erva-mate | 62 | 63 |

Contagem conferida em `src/game/boardDefinitions.ts` na revisão `24c523b`. Cada mapa tem quatro modelos de guardião em `public/guardioes-3d/regionais/`. As quatro pontas secundárias da Samaúma exigem retorno pelo galho.

## Convenções em avaliação

O protótipo interpreta a lupa roxa da Samaúma como casa de identificação. Os três santuários seguem a disposição oeste (Origem), centro (Conhecimento) e leste (Transformação). Essas duas convenções aguardam decisão de desenho do jogo.

## Evidências e publicação

O [PR #65](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/65) registra os testes de movimento, as chegadas aos 15 santuários e a comparação com consultas SQL. A [inspeção em 390 e 1440 px](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/50191389023) cobre os guardiões regionais e o piloto.

Artes e modelos usados em partida ficam em `public/`. Levantamentos, propostas e SQL experimental ficam em `documentation/`. A abertura de salas regionais tem [escopo próprio](integracao-online-regional.md), incluindo persistência da identidade e revisão do mapa, reconexão e compatibilidade com salas antigas.
