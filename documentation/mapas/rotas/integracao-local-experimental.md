# Integração regional — protótipo local (PR65)
- Cinco grafos da documentação adaptados à interface BoardDefinition; o piloto permanece padrão, com suas mesmas casas e rotas.
- Acesso experimental local em desenvolvimento ou com ?mapas-teste=1. Seletor e preparação escolhem o mesmo tabuleiro; online e catálogo público mantêm bloqueio de produção.
- Reutiliza createGame, dados, encontros, baralhos, domínio, retorno, câmera, fichas e diálogo de santuário. Usa guardiões do piloto provisoriamente, não inventa guardiões regionais.
- Decisões experimentais: origem/oeste, conhecimento/centro, transformação/leste; lupa roxa da Samaúma como identificação pelo símbolo; direções conforme ordem dos percursos candidatos. Não são homologações. Terminais sem avanço utilizam a regra existente de retorno obrigatório. Coordenadas e ligações pendentes precisam de revisão visual.
- Online ainda depende de identidade de mapa persistida por sala e RPCs/SQL baseados no grafo correto (não trocar só o cliente). Manter compatibilidade com salas antigas.
- Aceitação antes de liberar: typecheck/build, teste local em cada mapa, todos os destinos e tipos de casa, bifurcações e retorno, santuários/efeitos, 2D/3D mobile/desktop, homologar guardiões e rotas, sincronização online. Nenhum teste executado por este commit.
