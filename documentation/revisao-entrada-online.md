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
