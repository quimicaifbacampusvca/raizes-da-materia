# Homologação visual final — Grupo 15 (211–225)

10/12/2026. Base `c3dbef075483038250c62d82ac0ea06233affa10`. [Workflow 48650436465](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/48650436465), artefato final-consultas (16458037397). 15 capturas ready. 212,220,224 full-page. Parecer visual, não homologação funcional/linguística. Nenhuma alteração na main.

| ID | Interface | Marcador | Caminho original | Observação |
|---|---|---|---|---|
| 211 | Vídeo de Libras reproduzido desktop | [x] Preservar | `periodic-atlas-Atlas-de-consulta-·-vídeo-aberto-·-1440x900-chromium/atlas-video-reproduzido-1440.png` | Quadro do vídeo exibido, controles e cartas acessíveis; preservar aviso de sinal em revisão. |
| 212 | Vídeo de Libras reproduzido mobile | [x] Preservar | `periodic-atlas-Atlas-de-consulta-·-vídeo-aberto-·-390x844-chromium/atlas-video-reproduzido-390.png` | Full-page 390×1020, conteúdo rolável e controles disponíveis. Cabeçalho fixo capturado durante rolagem; não confundir composição full-page com viewport. |
| 213 | Carta ampliada desktop | [x] Preservar | `inventory.audit.ts-Inventário-detalhes-de-carta-·-1440x900-chromium/biblioteca-ampliada-1440.png` | Recorte intencional por zoom, controles de retorno e navegação; preservar. |
| 214 | Carta ampliada mobile | [x] Preservar | `inventory.audit.ts-Inventário-detalhes-de-carta-·-390x844-chromium/biblioteca-ampliada-390.png` | Zoom deliberado, recorte esperado; preservar pan e retorno à carta inteira. |
| 215 | Detalhe de carta desktop | [x] Preservar | `inventory.audit.ts-Inventário-detalhes-de-carta-·-1440x900-chromium/biblioteca-detalhe-1440.png` | Arte integral centralizada, navegação e ações disponíveis. |
| 216 | Detalhe de carta mobile | [x] Preservar | `inventory.audit.ts-Inventário-detalhes-de-carta-·-390x844-chromium/biblioteca-detalhe-390.png` | Arte integral e controles acessíveis, preservar. |
| 217 | Informações da carta desktop | [x] Preservar | `inventory.audit.ts-Inventário-detalhes-de-carta-·-1440x900-chromium/biblioteca-informacoes-1440.png` | Arte e resumo lado a lado, sem sobreposição; preservar. |
| 218 | Informações da carta mobile | [ ] Microajuste | `inventory.audit.ts-Inventário-detalhes-de-carta-·-390x844-chromium/biblioteca-informacoes-390.png` | Última linha do resumo junto ao rodapé fixo na posição inicial. Garantir área rolável e margem inferior, sem reduzir a carta. VF-021. |
| 219 | Expedição — guardiões mobile | [x] Preservar | `play-modes.audit.ts-Seleção-de-expedição-·-390x844-chromium/expedicao-guardioes-390.png` | Posição rolada do detalhe Yggdrasil, quatro guardiões em 2×2, três santuários e CTA disponível; preservar. |
| 220 | Lista de expedições desktop | [ ] Microajuste | `play-modes.audit.ts-Seleção-de-expedição-·-1440x900-chromium/expedicao-lista-1440.png` | Full-page 1440×985, CTA abaixo da dobra original; compactação da área de prévia e margem, VF-010. |
| 221 | Lista de expedições mobile | [x] Preservar | `play-modes.audit.ts-Seleção-de-expedição-·-390x844-chromium/expedicao-lista-390.png` | Coleções e cinco regiões distinguíveis, disponibilidade explícita; preservar. |
| 222 | Expedição regional desktop | [x] Preservar | `play-modes.audit.ts-Seleção-de-expedição-·-1440x900-chromium/expedicao-regional-1440.png` | Samaúma em desenvolvimento, arte ainda não integrada e ação indisponível; estado intencional. Preservar até expansão. |
| 223 | Expedição regional mobile | [x] Preservar | `play-modes.audit.ts-Seleção-de-expedição-·-390x844-chromium/expedicao-regional-390.png` | Detalhe regional com status, destinos, guardiões em desenvolvimento e CTA indisponível; preservar. |
| 224 | Yggdrasil desktop | [ ] Microajuste | `play-modes.audit.ts-Seleção-de-expedição-·-1440x900-chromium/expedicao-yggdrasil-1440.png` | PNG idêntico a 220 por SHA-256; mesmo ajuste VF-010, não duplicar. |
| 225 | Yggdrasil mobile | [x] Preservar | `play-modes.audit.ts-Seleção-de-expedição-·-390x844-chromium/expedicao-yggdrasil-390.png` | Arte integral, descrição, início da grade de guardiões e CTA fixo; captura 219 mostra restante mediante rolagem. Preservar. |

## Marcadores

- [ ] **VF-021 — Informações do visualizador de cartas mobile (218), baixa:** revisar componente de detalhe de carta (src/components/CardDetail.tsx e estilos correspondentes, confirmar implementação) para reservar espaço ao rodapé fixo e permitir rolagem até a última linha quando Informações estiver aberto. Avaliar reduzir margens ou deslocar foco ao painel somente quando acionado. Não reduzir ou recortar a carta por padrão, não retirar controles de navegação, zoom, arraste e fechamento. Verificar scroll real antes de classificar inacessibilidade; testar 320/390 px, carta integral, zoom e informações abertas. Preservar desktop.
- [ ] **VF-010 — Complemento seletor de expedição local desktop (220,224):** mesmo ajuste do grupo 05; adequar altura da prévia ao viewport e garantir CTA acessível e margem de segurança sem deformar mapa. A captura full-page mede 1440×985, não prova inacessibilidade. 220 e 224 têm SHA-256 idêntico (ac88811e50b65ac2a1c245871e764d00face68deb1c3035dee35f7d9f56a8ea9), contar evidências separadamente sem duplicar intervenção. Preservar lista e detalhes mobile, rolagem dos quatro guardiões e estados de desenvolvimento das expansões.
- **Preservação:** 211–212 mantêm aviso de sinal em revisão; quadro reproduzido não valida linguisticamente o sinal. 213–214 apresentam recorte intencional do modo ampliado, não falha. 222–223 são estados de expansão ainda não integrada, não defeito de carregamento. Não habilitar mapas regionais sem validação.

**Balanço:** 12 preservadas, 3 com microajustes, 0 novas correções conceituais. Um novo marcador VF-021 e complemento VF-010. Grupo 14 já registrado.
