# PR 50 — revisão das falhas da primeira rodada
Diagnóstico dos logs do commit 0f3a208789f32100a8015733a03d42b9e2494302, workflows 48143450139, 48143450411, 48143450123, 48143450177 e 48143450138. Repetição nos três navegadores.
- P00/P08: cabeçalho Jogar 844×390 mediu 51 px, mínimo esperado 57. Estilo legado limitado aos cabeçalhos não unificados.
- P05: 390×844, 320×568 e 667×375 falharam ao abrir mídia local; alterações recentes de CSS reexibiam a arte, contrariando o modo compacto homologado. Prioridade ao vídeo restaurada e carta retorna ao recolher. Layout central em desktop mantido. Não altera a nova identificação online.
- P03: mapa local com painel aberto em 667×375 e 844×390 mediu 22,21875 e 37,21875 px em sua menor dimensão. O seletor de display:flex da nova estrutura tinha especificidade maior que a grade paisagem. Grade do BoardViewport agora explícita e com especificidade coerente, filtros independentes à esquerda. Não reduzir limite de teste.
- Galeria: três capturas ausentes pelos testes P05 interrompidos; corrigir fonte, não dispensar cobertura.
- Estado de mídia: metadata não comprova primeiro quadro pronto; manter loading até loadeddata/canplay.
Preservados os testes existentes e a regressão das 50 identificações online. Nova execução via push da correção; aprovação e 295 pares dependem do resultado. Supabase e regras intocados.
