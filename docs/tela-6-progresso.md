# Tela 6 — Progresso e resultados da expedição
- Reutiliza o painel Progresso da arena, sem modal do Atlas, sem repetir células químicas.
- Seleção de guardião, totais complementares, oito famílias, progresso e proximidade da meta, rivalidades por família.
- Histórico estruturado no motor local: conquistas efetivamente registradas e duelos (transferência, empate, defesa), rodada, participantes e dados. Não transforma quantidade de elementos em ranking nem altera a condição de vitória.
- Resultado final usa o vencedor fornecido pelo motor, família, domínios conquistados, rodada e resumo dos jogadores. Modo de teste identificado e limiar de 3 apenas quando já ativado pelo usuário.
- A consulta de progresso após vitória não reinicia a partida.
- Escopo: mesa local. Sem persistência entre partidas, sem alteração de regras, sem afirmar paridade online. Capturas e testes de progresso e histórico em dimensões usuais e de limite; validação visual da vitória ainda necessária.

## Correção de regressão
Os testes antigos procuravam classes e células retiradas intencionalmente da interface local. Agora verificam oito barras acessíveis, grupos exatos e capacidade total de 50. O painel online mantém a implementação validada anterior até receber histórico estruturado do seu próprio motor, evitando contraste insuficiente e histórico vazio enganoso. Nenhum teste foi desativado.

## Inspeção visual do commit ddb4c4d
Capturas reais revelaram baixo contraste do nome selecionado, diferenças nas barras nativas e baixa ocupação em paisagem. Ajuste restrito ao painel local: cores explícitas, barras consistentes, altura maior em telas regulares e quatro colunas em paisagem curta. Teste de contraste computado >=4,5:1 e auditoria visual dos estados selecionado e histórico. Fixture de desenvolvimento captura o componente de resultado em desktop, retrato e paisagem; não substitui teste de vitória pelo motor real. Sem merge antes de conferir as novas capturas.

## Microajustes finais após inspeção de 1fac6cf
Resultado em paisagem: vencedor e desempenho em duas colunas; avatar, símbolos e espaçamento compactados, ações fixadas na base do conteúdo e lista com rolagem se necessário. Botão Fechar com fundo escuro, ícone claro e contorno de foco. Testes medem contraste do foco e verificam que as duas ações estão acessíveis sem rolagem no cenário de 844×390 com dois jogadores. Novos resultados de CI e inspeção visual ainda necessários antes da homologação.
