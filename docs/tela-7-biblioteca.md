# Tela 7 — Biblioteca de consulta
## Etapa 1: nomenclatura
- 50 cartas A: nome químico — Conquista (A).
- 50 cartas B: nome químico — Investigação (B).
- A correspondência vem de atomicNumberForCard e do catálogo A, com o mapa oficial investigationByAtomicNumber, jamais do número aleatório B. B33 = Hélio.
- Mantidos IDs, caminhos de arte, dados originais, 36 efeitos e lógica de identificação. A nomenclatura explícita só é usada no catálogo público de consulta/preview; não modifica o motor nem o componente de encontro.
- Busca por nome (sem acentos), símbolo, código e descrição. IDs não ficam impressos no modal; o tipo não é repetido nas miniaturas de elementos.
- Testes conferem rótulos únicos das 50 cartas B, B33 e arte correspondente, consulta de ambos os tipos e ausência de código no detalhe. A remodelação completa da biblioteca é uma etapa posterior.
- Branch independente da PR 28: não pressupõe a homologação da tela 6.
