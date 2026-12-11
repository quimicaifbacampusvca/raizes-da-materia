# Etapa final — acessibilidade visual e adaptação de toda a interface

Decisão do responsável: adiar VF-003 (capturas 009–010, Configurações) e a ampliação de recursos de acessibilidade visual até concluir os microajustes dos grupos A–J. O Grupo B passa a tratar exclusivamente VF-001 e VF-002 (002, 007–008); Configurações fica preservada por ora. Os recursos já existentes, seus controles e preferências devem continuar funcionando, sem regressões. Não desativar acessibilidade atual. A contagem histórica de 111 evidências e 19 marcadores não muda; VF-003 é transferido, não encerrado.

## Escopo após estabilização visual

- Definir tokens semânticos de cor para superfícies, textos, bordas, foco, estados e guardiões; implementar modo claro, escuro e, como proposta, seguir sistema. Preservar identidade e contraste das artes originais; não aplicar inversão global aos WebPs, vídeos, cartas ou modelos 3D.
- Preferências de tamanho de texto, espaçamento de letras/linhas, leitura e redução de movimento; revisar quebras, rolagem, área de toque, foco e rótulos. Não confundir ampliação de texto com zoom de mapas/cartas.
- Alto contraste, paletas alternativas para indicadores dos guardiões e simuladores de daltonismo (protanopia, deuteranopia, tritanopia, acromatopsia). Distinguir simulação de adaptação: os filtros simulam percepção, não corrigem a deficiência. Combinar cor com nome, ícone, contorno ou padrão para transmitir estados, equipes, domínios e resultados.
- Integrar as preferências em Configurações com a mesma fonte de estado e persistência do painel global existente. Validar alternância, reset, persistência após recarga, navegação por teclado, nomes acessíveis e acesso ao VLibras. Não duplicar estado.
- Conferir também tabelas e Atlas, cartas, mapas 2D/3D, guardiões, dados, vídeo, formulários, avisos, diálogos, tutorial, docas, Câmara, estados de erro/espera e papéis mestre/jogador nas partidas local/online.

## Homologação final
1. Congelar baseline após todos os grupos visuais aprovados e reconciliar inventário de interfaces/estados com especificações e capturas históricas; 291 imagens não são 291 interfaces únicas.
2. Criar matriz de telas × modo × resolução × estado. Executar capturas de todas as interfaces nos modos visuais previstos, com foco nos cinco viewports já usados (1440×900, 1280×720, 390×844, 320×568, 667×375) e navegadores Chromium, Firefox, WebKit. Verificar escalas normal e ampliada, contrastes e simulações/adaptações, inclusive combinações relevantes de preferências. Definir quantidade após inventário e matriz; não prometer produto cartesiano sem avaliar cobertura e duplicatas.
3. Testes automáticos de contraste em superfícies e estados, foco, acessibilidade semântica, persistência, reflow, texto ampliado até 200%, alcance de controles, ausência de rolagem horizontal não intencional e funcionamento de recursos. Usar WCAG 2.2 AA como referência de engenharia a validar nessa fase, sem alegar conformidade apenas por capturas ou automação.
4. Inspeção visual lado a lado das variantes, por grupos de interfaces equivalentes. Testar manualmente navegação, mídia, mapas e gráficos, legibilidade e distinção de estados sem depender só da cor. Registrar resultados, falhas, correções e retestes. Homologar após aprovação visual e funcional do responsável.

Até lá: preservar recursos atuais e evitar regressões, manter ícones com nomes acessíveis e áreas de toque. Nenhuma remodelação de temas/filtros será implementada nos PRs de microajustes visuais.
