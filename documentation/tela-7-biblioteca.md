# Tela 7 — Biblioteca de consulta
## Etapa 1: nomenclatura
- 50 cartas A: nome químico — Conquista (A).
- 50 cartas B: nome químico — Investigação (B).
- A correspondência vem de atomicNumberForCard e do catálogo A, com o mapa oficial investigationByAtomicNumber, jamais do número aleatório B. B33 = Hélio.
- Mantidos IDs, caminhos de arte, dados originais, 36 efeitos e lógica de identificação. A nomenclatura explícita só é usada no catálogo público de consulta/preview; não modifica o motor nem o componente de encontro.
- Busca por nome (sem acentos), símbolo, código e descrição. IDs não ficam impressos no modal; o tipo não é repetido nas miniaturas de elementos.
- Testes conferem rótulos únicos das 50 cartas B, B33 e arte correspondente, consulta de ambos os tipos e ausência de código no detalhe. A remodelação completa da biblioteca é uma etapa posterior.
- Branch independente da PR 28: não pressupõe a homologação da tela 6.

## Etapa 2: biblioteca unificada
- #Baralhos e #Cartas exibem a mesma galeria; mantidos endereços antigos e entradas do menu, Início, Materiais e Libras. Sem página intermediária.
- Busca única, filtros laterais em desktop e faixa horizontal em mobile, contador, seletor automático/lista/1–4 colunas. Artes inteiras, sem recorte; primeiras oito carregam imediatamente, restantes sob demanda.
- Visualizador com nome e contador, setas laterais, ampliação real da imagem com rolagem interna e painéis opcionais de informação e Libras (recorte preliminar em revisão). Preserva busca, filtro e foco de origem. IDs e regras de partida não alterados.
- Testes das 136 artes com decode real em navegador, layouts e fluxo de consulta em 1440×900, 390×844, 320×568 e 844×390. As capturas e a validação CI são necessárias antes do merge. Não afirmar que os arquivos estão íntegros antes dos resultados.

## Refinamentos pós-inspeção
Reserva de duas linhas para nomes, botão de deslocamento dos filtros no mobile, setas compactas junto às ações no retrato e controles laterais no landscape, preservando a área de arte. Testes de geometria e navegação sem redução de critérios anteriores.
