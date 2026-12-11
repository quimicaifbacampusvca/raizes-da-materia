# Revisão focalizada da entrada online

Base: main após PR 50 e publicação c14073a9. Escopo exclusivo: criar sala e entrar por convite. Preservar identidade visual homologada, responsividade, cabeçalho, autenticação, RPCs, sala de espera, Arena e regras do PR 51.

## Diagnóstico inicial (leitura do código)
- App encaminha Mesa online a ExpeditionPicker. Nesse catálogo já existem escolha da expedição, botão Continuar com Yggdrasil e atalho Entrar por convite.
- OnlineRoom apresenta novamente um seletor de expedição dentro de PreparationPreviewHeader; na entrada por convite fica desabilitado porque o mestre determina o mapa.
- OnlineRoom usa uma única tela com estado create/join, mas repete os nomes das ações no texto introdutório, indicador de etapa, navegação Acesso à sala, título do formulário e botão de confirmação.
- O modo inicial depende do fragmento da URL, porém alternar os botões de acesso altera apenas o estado local. Rever coerência de navegação, URL, voltar, convite direto e troca de modo.
- O componente de prévia também é compartilhado com a mesa local; qualquer ajuste deve preservar o comportamento local.

## Proposta para discussão e aceite
1. Um único ponto de decisão entre criar e entrar, sem repetir controles de navegação.
2. Criador escolhe a expedição uma vez; entrada por convite não solicita escolha de mapa. Prévia, quando útil, é consulta e não nova configuração.
3. Manter apenas informações necessárias ao modo ativo, sem duplicar títulos, etapas e instruções.
4. Preservar dados digitados ao alternar; link de convite abre diretamente o fluxo de entrada, com código preenchido.
5. Testar mobile retrato, paisagem, tablet, desktop, teclado, voltar/avançar, links e ausência de overflow. Não alterar o motor, o banco nem a sala de espera.

Este registro é diagnóstico inicial, não aprovação de uma remodelação. Confirmar qual redundância visual/navegacional o responsável identificou antes de retirar controles existentes. PR em rascunho até a conferência visual. O PR 51 de regras permanece independente; OnlineRoom é arquivo compartilhado e requer conciliação quando ambos avançarem.


## Implementação aprovada — desktop
Composição exclusiva a partir de 1100×601 px, preservando a estrutura visual abaixo desse breakpoint. Uma única navegação de acesso, com hash sincronizado entre os modos; mesma instância de OnlineRoom e dados digitados mantidos ao alternar ou redimensionar. Criar: mapa oficial plano/3D com ampliação, nome da sala, quatro vagas informativas e atalho Alterar expedição para o catálogo. Entrar: código/apelido à esquerda e quatro retratos oficiais selecionáveis à direita, sem mapa nem seletor bloqueado. Sem alteração nas RPCs, validações de entrada, autenticação, sala de espera ou motor. Testes anteriores ajustados apenas onde a composição desktop mudou; novas capturas e verificações 1280×720, 1366×768, 1440×900, 1920×1080, convite direto, retorno ao catálogo, alternância, histórico e redimensionamento. O PR 53 permanece separado do PR 51; conciliar as mudanças de OnlineRoom antes de integrar ambos.

### Correção do workflow Jogar — três modalidades
A rodada 2d97143 compilou, mas a seleção de expedição desktop falhou nos três navegadores. A captura real mostrou Conexão não configurada: o workflow executava npm run build antes de definir VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY; as variáveis em webServer.env só chegam ao preview, depois da compilação Vite. Usar exclusivamente configuração mock no build de testes e interceptar a API no teste de seleção. Verificar os formulários realmente habilitados e o código de convite preenchido, não apenas o cabeçalho. Gatilhos incluem os novos componentes e fixtures. Sem credenciais produtivas ou alteração nas permissões. Não remover asserções de navegação.


### Conciliação com a main e correção das referências
Base integrada: 4b2715611209ed2e063db5efff2224196ffa6173. Preservados integralmente os controles de efeito, gate de snapshots, metadados e testes R02/R04/R07 do PR 51. A composição desktop do PR 53 entra apenas no trecho de preparação, com todos os novos testes mantidos. Logs da rodada 1c8f93e: navegação Jogar passou; Arena e Responsividade falharam por seletores de título antigos em local-game.spec.ts e home-redesign.spec.ts (10 cenários desktop por navegador na bateria completa). Corrigidos os três pontos de referência para validar Criar partida em desktop e Configurar partida em mobile. O WebKit da bateria anterior cancelou após falhas e repetições; executar novamente com a nova árvore conciliada, sem excluir cenários. Sem alterações de produção.
