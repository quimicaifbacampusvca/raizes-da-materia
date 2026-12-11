# PR 62 — Grupo B: Início e Perfil

Base main 60284fcb3ef09e87c2e2f084b4ea58acb5ab6738, PR61 aprovado. Referências históricas 002, 007 e 008, marcadores VF-001 e VF-002.

- VF-001: aumentar miniatura de baralho em mobile retrato, manter prévia inicialmente recolhida e cinco cartas oficiais ao expandir. Substituir texto Prévia/Recolher por chevrons, manter nome acessível e área 44×44. Preservar Jogar, atalhos e desktop.
- VF-002: ampliar retrato oficial dourado; organizar seletor em galeria 2×2, seleção por contorno e check (não somente cor), preservar nome e persistência local. Escopo exclusivo Perfil, não mudar guardiões de preparação/partidas.
- VF-003 (009–010): adiado para etapa final de acessibilidade, conforme decisão do responsável; Configurações e preferências atuais ficam intactas.

Aceitação: ausência de overflow horizontal, controles atingíveis, cinco cartas e atalhos preservados, seleção e persistência após recarga, capturas em cinco resoluções, comparação visual antes/depois e aprovação antes do merge. Testes novos no home-redesign.spec.ts; execução geral pela configuração existente.

## Refinamento aprovado — Perfil do explorador

Componente próprio Profile.tsx e folha profile.css; quatro módulos independentes: Identidade, Meus guardiões, Minhas expedições e Minha trajetória. Desktop usa duas colunas e duas linhas naturais, mobile retrato uma coluna, paisagem curta duas colunas compactas com rolagem normal. Sem alturas rígidas, arte proporcional, nomes longos quebram sem overflow. Nome e guardião conservam armazenamento local e galeria dourada. Expedições derivadas do catálogo existente: Yggdrasil disponível, demais em desenvolvimento; botão funcional para História. Trajetória é estado vazio explícito (—), sem inventar estatísticas nem persistência de partidas. Novos guardiões dependem de homologação dos mapas. Configurações e tema inalterados; acessibilidade visual ampla permanece para a etapa final. Testes verificam os quatro módulos, layout, seleção, recarga, nome longo e navegação real para História nas cinco resoluções. Inspeção visual ainda necessária.

## Revisão de escopo — VF-001 exclusivamente mobile

Decisão do responsável após inspeção das capturas: a tela inicial desktop da main já atende integralmente; não remodelar. Reverter o aumento da miniatura proposto inicialmente, preservar arte e composição da página, incluindo Jogar e atalhos. Intervir somente na faixa Baralhos do layout mobile (até 800 px): contorno único coerente com os atalhos, acesso à biblioteca e seta simples de prévia (45×45 px, nome acessível), sem caixa redundante; acesso inferior duplicado fica oculto no mobile quando expandido, mantendo acesso superior e consulta da carta selecionada. No desktop, preservar exposição, CTA e CSS originais. Os testes verificam o controle mobile, ausência de acesso duplicado e a composição desktop. Não altera o Perfil nesta revisão. Os ajustes de teste do rótulo do Perfil e seus microajustes visuais permanecem pendentes.

## Correção de compatibilidade dos testes (11/12/2026)

Na revisão 05f517f, foram contabilizadas 52 falhas em quatro workflows: 51 ocorrências dos mesmos seletores incompatíveis repetidos em diferentes dimensões/navegadores (nome do Perfil e CTA da biblioteca no mobile) e uma falha de reprodução do vídeo Libras no WebKit desktop (1440×900, Jogar, currentTime=0 após 15 s). Atualizar local-game.spec.ts e screen-review.audit.ts para o rótulo exato atual, mantendo verificação da persistência. Na exposição de baralhos, usar CTA único na faixa mobile, verificar ocultação do CTA inferior, posição acima da exposição e acesso efetivo à biblioteca; manter CTA inferior no desktop. Adicionar diagnóstico do elemento de vídeo quando a verificação de reprodução falhar, sem aumentar timeout, ignorar WebKit ou retirar a asserção. Nenhum código de interface ou motor alterado nesta revisão. A nova execução deverá confirmar as correções; ainda não se conclui que o problema de mídia seja de versão do navegador. Microajustes visuais do Perfil seguem sujeitos à inspeção.
