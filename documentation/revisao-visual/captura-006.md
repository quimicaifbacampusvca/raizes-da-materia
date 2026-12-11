# Captura 006/295 — Progresso e resultados (P07)
Registros 6 e 245; referência local-progresso-selecao.png, 1440 × 900. Jogador 2 selecionado, oito famílias, gaveta esquerda sobre o Atlas.
[Análise original](https://github.com/quimicaifbacampusvca/raizes-da-materia/blob/0e0250e4f536b7af5b1d14cbecebc2e580079af4/documentation/inventario-visual-grupo-01.md).

## Implementação
A gaveta temporária já tem seleção independente do turno, contagens reais, meta da família mais próxima e abas Famílias/Histórico. Preservar esses comportamentos e a modalidade de consulta temporária. Reduzir a largura de 520 para aproximadamente 432 px em 1440 px (clamp 360–460 px), liberando cerca de 88 px do Atlas sem modificar sua arte. Não alargar para ocupar espaço vazio. Cabeçalho da gaveta com fechamento sempre acessível; corpo rolável. Grade responsiva de jogadores e famílias, foco visível, resumo de meta com destaque discreto e compactação em paisagem. Preservar histórico, regras de vitória, domínios e modal de resultado final, que possuem registros próprios. A versão online não é modificada.
A padronização global de título da PR 41 ainda é dependência transversal pendente, não duplicada neste PR. A proposta visual não é uma captura executada.

## Homologação posterior
Conferir leitura, espaço efetivamente liberado, 2–4 jogadores, seleção, histórico vazio/preenchido, duelo, vitória e reabertura, em desktop, retrato e paisagem. Verificar que o Atlas e a Arena continuam acessíveis após recolher. Nenhum teste executado nesta etapa; [skip ci]. A mudança de largura será confirmada visualmente após a consolidação. Não mesclar antes da revisão consolidada das 295 capturas.
