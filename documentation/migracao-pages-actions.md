# Migração GitHub Pages — publicação por artefato

Base: 13d3ba75ddfda7fcd265905939543d76d80feeb9 (PR 53 integrado). A configuração de origem foi alterada pelo responsável para GitHub Actions; confirmar no primeiro deploy.

## Etapa 1
- PR: compilar, conferir HTML/bundles, hashes dos 50 clipes, ausência de fontes TypeScript/SQL/.env e links no dist, abrir Início e Manuário no Chromium, gerar artefato Pages. Sem publicar.
- Main: mesmos testes, deploy oficial com OIDC e permissões restritas ao job de publicação, ambiente github-pages. Verificar version.json, bundles e abertura pública.
- Preservar docs/ durante a transição. Nenhuma mudança em regras, código do jogo, arquivos do banco, endereço ou base do Vite.

## Etapa 2 (após deploy bem-sucedido)
Confirmar versão pública e artefatos, preservar snapshot da distribuição anterior, remover somente docs/ e conferir que nenhum workflow depende dela. Não remover documentation/. Auditar branches em separado; não excluir conteúdo exclusivo sem backup verificável.

## Contingência
Se deploy falhar, conferir Settings > Pages (GitHub Actions), proteção do ambiente github-pages e logs. O legado docs/ continua disponível para recuperação; retorno ao modo branch exige mudança explícita na configuração e não é automático.
