# Raízes da Matéria

**Jogo educativo web multiplayer de Química e Libras**, para uso principalmente em celulares na sala de aula. Um mestre organiza a expedição e até quatro estudantes participam por código/link. A versão impressa será complementar.

## Como jogar

[Regras do jogo digital — mesa local e sala online](documentation/regras-do-jogo-digital.md)

O objetivo é dominar uma família completa. No online, o mestre abre a sala por convite e até quatro jogadores acompanham os encontros em seus aparelhos. No modo local, dois a quatro participantes compartilham a tela. A árvore atual tem 75 casas e 80 conexões. O Atlas registra um único dono por elemento.

## Arquitetura
- React, TypeScript, Vite, Tailwind CSS e SVG.
- Hospedagem em GitHub Pages: https://quimicaifbacampusvca.github.io/raizes-da-materia/
- Supabase: autenticação anônima, PostgreSQL com RLS, funções SQL autoritativas e atualizações Realtime.
- Estrutura inicial: [database/initial_multiplayer.sql](database/initial_multiplayer.sql).
- Rotas de madeira e saída da sala: [database/board_routes_and_room_exit.sql](database/board_routes_and_room_exit.sql).
- Baralho, chat e validação: [database/digital_cards_and_dialogue.sql](database/digital_cards_and_dialogue.sql) (migração já aplicada ao projeto Supabase atual).
- Detalhes de segurança e arquitetura: [documentation/arquitetura-multijogador.md](documentation/arquitetura-multijogador.md).

## Desenvolvimento
```bash
npm install
npm run dev
npm run build
npm run test:e2e
```

O build para GitHub Pages utiliza as variáveis públicas `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`. Nunca publicar a chave secreta/service role no front-end.

## Responsividade
A workflow [responsive.yml](.github/workflows/responsive.yml) executa o Playwright em **Chromium, Firefox e WebKit** com estes formatos: 320×640, 360×740, 390×844, 428×926, 667×375, 768×1024, 1024×768, 1440×900 e 1920×1080.

O teste usa um backend **mockado**, verifica ausência de rolagem horizontal global e navega pela doca, painéis e confirmação de saída. Um CI aprovado **não substitui** o teste real entre diferentes celulares conectados ao Supabase.

## Estado de implementação
- A infraestrutura Supabase está provisionada, a autenticação anônima foi habilitada e as rotas/ações de saída foram migradas para o banco.
- Persistência e sincronização dependem de conexão de rede.
- As cartas de identificação e os 36 efeitos de Cotidiano, Desafio e Acontecimento fazem parte da partida online.
- A versão atual ainda **não é um jogo completo homologado**.

As imagens e a programação do tabuleiro são autorais. A técnica de dado CSS 3D foi escolhida após avaliar projetos abertos, sem incorporar bibliotecas ou código de terceiros.

## Acervo de pesquisa e distribuição
A branch `main` mantém o código do jogo, mídias ativas, migrações, testes e documentação necessária. Os arquivos históricos de Libras e prévias estão preservados na [branch de pesquisa](https://github.com/quimicaifbacampusvca/raizes-da-materia/tree/arquivo/pesquisa-libras-118). A publicação deve usar apenas o resultado de `npm run build` (`dist/`), não a raiz do código-fonte. Retirar arquivos da branch principal não remove o histórico Git.

## Publicação automática
Em Settings → Pages, use **Source: GitHub Actions**. O workflow Pages compila o Vite em `dist/`, valida os 50 clipes, testa a prévia local com Chromium e empacota exclusivamente `dist/` como artefato Pages. PRs validam o artefato sem publicar; apenas a main publica por `deploy-pages`, com ambiente `github-pages`, e verifica a versão, bundles e abertura pública. Não há commits automáticos de distribuição. A distribuição legada `docs/` foi arquivada no [snapshot anterior à limpeza](https://github.com/quimicaifbacampusvca/raizes-da-materia/tree/arquivo/snapshot-main-pre-limpeza-20261211). O site é distribuído apenas a partir de `dist/`, criado no CI e não versionado. `documentation/` mantém a documentação técnica ativa.

## Arquivos temáticos de desenvolvimento
Os documentos históricos foram preservados em três branches de consulta, cada uma com `INDICE-ARQUIVO.md` e um snapshot íntegro da revisão `8be38a7e82714b3f174a30d462b64f21e84172ff`:
- [Interface, identidade e acessibilidade](https://github.com/quimicaifbacampusvca/raizes-da-materia/blob/arquivo/desenvolvimento-interface/INDICE-ARQUIVO.md)
- [Mecânicas, domínios e encontros](https://github.com/quimicaifbacampusvca/raizes-da-materia/blob/arquivo/desenvolvimento-mecanicas/INDICE-ARQUIVO.md)
- [Libras, pesquisa e validação audiovisual](https://github.com/quimicaifbacampusvca/raizes-da-materia/blob/arquivo/desenvolvimento-libras/INDICE-ARQUIVO.md)
As branches são arquivos de referência, não devem ser mescladas à main. O acervo anterior de 118 elementos continua preservado separadamente. A main mantém regras, arquitetura, mapa das telas, checklist, escopo Libras e hashes exigidos pelos testes.

## Higiene do repositório

Não anexar screenshots, relatórios Playwright, traces, vídeos de execução, logs ou artefatos de build à main. Evidências geradas pelos testes ficam nos artefatos das execuções do GitHub Actions; preserve as que precisarem de retenção em arquivo de desenvolvimento. `tests/`, `playwright*.config.ts`, workflows e scripts de validação são código de desenvolvimento necessário ao CI atual, não arquivos publicados. A eventual separação dessas suítes deve preservar validação de cada revisão candidata e ser realizada após o PR 63, sem desativar verificações. A documentação técnica e os hashes ativos permanecem disponíveis aos workflows e ao backup.

## Suítes de desenvolvimento separadas

O código das suítes Playwright, configurações e utilitários de auditoria visual é mantido em [`arquivo/desenvolvimento-interface`](https://github.com/quimicaifbacampusvca/raizes-da-materia/tree/arquivo/desenvolvimento-interface), não na main. O CI carrega somente os arquivos de teste dessa branch por SHA fixado na ação `.github/actions/interface-suite/action.yml`; o código candidato permanece no checkout original. Alterações futuras nas suítes devem primeiro ser preservadas na branch de desenvolvimento, depois atualizar o SHA da ação e validar o candidato. O inventário histórico mantém os testes da revisão de referência e utiliza a instrumentação fixada. A main conserva os workflows e os validadores indispensáveis à compilação/publicação, incluindo o manifesto de hashes dos vídeos. Resultados de execução continuam como artefatos, não commits.
