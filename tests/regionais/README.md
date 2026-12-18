# Paridade dos mapas regionais

No Node 24, rode `node tests/regionais/paridade.mjs > /tmp/validar-rotas.sql` na raiz do projeto. O teste extrai o motor local e a projeção da câmera, percorre cada ligação nos dois sentidos, verifica os papéis dos santuários e a separação entre guardiões na mesma casa. Gera as respostas esperadas diretamente do motor para A01, A10, A12, A02, A06 e A07. A03 combina A02 e A06.

Em banco descartável com os papéis do Supabase e esquema game_private, execute com psql e ON_ERROR_STOP=1, nesta ordem:

1. documentation/mapas/rotas/online-regional.seed.rascunho.sql
2. tests/regionais/destinos.sql
3. /tmp/validar-rotas.sql

O SQL de destinos não cria salas nem altera as RPCs atuais. Para integrar, a função interna map_targets deverá consultar a sala, verificar mapa e revisão, preservar a rota das versões anteriores e chamar regional_targets apenas para mapas regionais autorizados. A validação dos movimentos, a seleção de santuários por papel e a verificação de versão durante a entrada também precisam ocorrer no servidor.

A consulta de destinos foi comparada, em modo somente leitura, com os 1.860 casos produzidos pelo motor. Isso cobre os dados dos cinco mapas no PR #65. A instalação da função e um jogo entre clientes ainda precisam de homologação.
