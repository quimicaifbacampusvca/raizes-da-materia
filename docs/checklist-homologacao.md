# Checklist de homologação — Raízes da Matéria
1. Implementar na branch a partir da main atual.
2. Executar workflows da PR; conferir o SHA exato, todos os resultados e logs de falha.
3. Corrigir causas e repetir testes afetados; validar regressões.
4. Inspecionar capturas reais desktop e mobile; dimensões extremas verificam acessibilidade e alcance.
5. Aprovação da interface pelo responsável.
6. Merge à main somente após aprovação e testes; registrar SHA do merge.
7. Conferir workflows acionados por push na main (não apenas pull_request), inclusive auditoria e responsividade.
8. Conferir o workflow Publicar Raízes da Matéria e o passo deploy-pages. Cancelado, falha ou execução pendente não significam publicação confirmada. Investigar logs e repetir somente o necessário; não republicar deliberadamente commit antigo sobre versão nova.
9. Confirmar pages_build_version e URL correspondentes ao SHA atual; quando possível comparar os nomes dos bundles JS/CSS servidos no site com os logs da compilação. Se acesso direto não for possível, registrar a limitação e pedir conferência no navegador com recarga sem cache.
10. Homologar entrega apenas após os passos anteriores, registrando pendências ou exceções aprovadas.

## Critério transversal de layout
- Priorizar a área útil real da janela: reduzir margens e títulos duplicados, usar largura responsiva e painéis recolhíveis. Não fixar limites de largura arbitrários em telas de consulta.
- Preservar proporções de cartas, tabuleiros e vídeos; não distorcer conteúdo para preencher espaço. Manter alvos de toque, legibilidade, foco, ampliação e rolagem acessível.
- Verificar geometria e capturas em desktop amplo, notebook, celular compacto, celular comum e paisagem; conferir que rotas não relacionadas permanecem funcionais. Evitar rolagem desnecessária, não ocultar conteúdo para forçar encaixe.
