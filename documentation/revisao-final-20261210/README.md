# Registro da inspeção visual final — Raízes da Matéria

Base de produção `c3dbef075483038250c62d82ac0ea06233affa10`; [capturas 48650436465](https://github.com/quimicaifbacampusvca/raizes-da-materia/actions/runs/48650436465). 291 PNGs, 20 lotes de até 15. Revisão visual, não regressão funcional. Branch de documentação separada para não disparar o workflow de capturas; nenhuma alteração na main.

| Lote | Imagens | Preservar | Microajuste/diagnóstico | Crítico | Registro |
|---|---|---:|---:|---:|---|
| 01 | 001–015 | 9 | 6 | 0 | [Grupo 01](grupo-01.md) |
| 02 | 016–030 | 9 | 6 | 0 | [Grupo 02](grupo-02.md) |
| 03 | 031–045 | 10 | 5 | 0 | [Grupo 03](grupo-03.md) |
| 04 | 046–060 | 9 | 6 | 0 | [Grupo 04](grupo-04.md) |
| 05 | 061–075 | 2 | 11 | 2 | [Grupo 05](grupo-05.md) |
| 06 | 076–090 | 0 | 15 | 0 | [Grupo 06](grupo-06.md) |
| 07 | 091–105 | 12 | 3 | 0 | [Grupo 07](grupo-07.md) |
| 08 | 106–120 | 10 | 5 | 0 | [Grupo 08](grupo-08.md) |
| 09 | 121–135 | 10 | 5 | 0 | [Grupo 09](grupo-09.md) |
| 10 | 136–150 | 12 | 3 | 0 | [Grupo 10](grupo-10.md) |
| 11 | 151–165 | 8 | 7 | 0 | [Grupo 11](grupo-11.md) |
| 12 | 166–180 | 6 | 9 | 0 | [Grupo 12](grupo-12.md) |
| 13 | 181–195 | 13 | 2 | 0 | [Grupo 13](grupo-13.md) |
| 14 | 196–210 | 14 | 1 | 0 | [Grupo 14](grupo-14.md) |
| 15 | 211–225 | 12 | 3 | 0 | [Grupo 15](grupo-15.md) |
| 16 | 226–240 | 10 | 5 | 0 | [Grupo 16](grupo-16.md) |
| 17 | 241–255 | 7 | 8 | 0 | [Grupo 17](grupo-17.md) |
| 18 | 256–270 | 12 | 3 | 0 | [Grupo 18](grupo-18.md) |
| 19 | 271–285 | 11 | 4 | 0 | [Grupo 19](grupo-19.md) |
| 20 | 286–291 | 2 | 4 | 0 | [Grupo 20](grupo-20.md) |

**Progresso:** 291/291 registros examinados (100%). 178 preservar, 111 com microajustes, 2 com correção conceitual; 20 marcadores de implementação pendentes (VF-001 a VF-005, VF-007 a VF-021). VF-006 encerrado por aprovação visual do responsável: capturas 027–028 mostram apenas o carregamento esperado do vídeo; nenhuma intervenção necessária. Duplicatas mantidas na numeração, sem duplicar correções. Inspeção das capturas existentes concluída. Conferência SHA-256: 268 PNGs binariamente distintos, 23 ocorrências repetidas em 21 conjuntos, 289 ready e duas animações intencionais. Próxima fase: consolidar intervenções, reconciliar cobertura com especificações, implementar e validar. Ver [fechamento do Grupo 20](grupo-20.md#fechamento-da-inspeção). Para fechar cada VF pendente, registrar diagnóstico, intervenção, novas capturas e aprovação. Não confundir PNGs com interfaces únicas ou afirmar cobertura integral das 172 interfaces estimadas antes de reconciliação.


## Implementação — correção conceitual primeiro

- **VF-012 (063–064):** implementação proposta no [PR 60](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/60), branch `fix/vf-012-atlas-materiais`. O Atlas de consulta vigente é uma composição SVG sobre o WebP original; reutilização da composição em Início, miniatura de Materiais e modal, com ampliação existente. O arquivo original e as regras permanecem intactos. **Aguardando testes e aprovação visual**, não encerrar VF-012 nem alterar a contagem histórica. Evidências novas: `vf012-materiais-*`, `vf012-atlas-material-*`, `vf012-atlas-ampliado-*` e `vf012-inicio-*`, nas três resoluções 1440×900, 390×844 e 320×568. VF-011 e os demais microajustes serão agrupados somente depois da validação conceitual.

- **Parecer visual do PR 60:** [VF-012 — inspeção](pr60-vf012-visual.md). Correção conceitual verificada em 12 PNGs Chromium; 159 testes de Atlas aprovados nos três navegadores. Aguardando aprovação do responsável e merge. Acabamento visual do modal/miniatura e resíduos do título vinculados a VF-011, sem novo marcador.


## Implementação — aprovação do PR 60 e início do PR 61

- **VF-012 encerrado:** responsável aprovou a inspeção visual; PR60 mesclado na main em `8a9ecf072ff1806c6332768c60d6e40d88bafe68`. As duas correções conceituais históricas foram resolvidas. VF-006 permanece encerrado. Restam 19 marcadores de microajustes, com 111 evidências originais; 063–064 continuam referências de layout do VF-011, sem reabrir o VF-012.
- **PR61 — Grupo A (VF-004/VF-011):** [PR 61](https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/61), [plano de dez famílias por interface](https://github.com/quimicaifbacampusvca/raizes-da-materia/blob/fix/pr61-materiais-visualizadores/documentation/plano-microajustes-pr61.md). Implementação inicial de Materiais e visualizadores, testes em cinco resoluções e evidências direcionadas. Aguardando testes e inspeção visual, não fechar marcadores antes de aprovação. Demais famílias ainda não implementadas.

## Decisão de escopo — acessibilidade por último

VF-003 (009–010) foi transferido para a etapa final após os grupos A–J, conforme orientação do responsável. Grupo B restringe-se a VF-001/VF-002 (002, 007–008). Preservar Configurações e recursos de acessibilidade já existentes durante os microajustes. Ver [plano de acessibilidade final](acessibilidade-final.md). Este registro prevalece sobre a ordem original do plano do PR61; sem alterar o histórico ou fechar VF-003.

## Aprovação — Grupo A

VF-004/VF-011 encerrados. [Registro do PR61](pr61-grupo-a-visual.md). Merge `60284fcb3ef09e87c2e2f084b4ea58acb5ab6738`. Restam 17 marcadores, dos quais VF-003 está reservado à etapa final. Próximo: Grupo B (VF-001/VF-002).

## Aprovação — Grupo B

VF-001/VF-002 encerrados; [registro PR62](pr62-grupo-b-visual.md). Merge `8af8c0ea5cc925faab1eb402f30ed38f5a82aaa1`. Restam 15 marcadores (VF-003 reservado à acessibilidade final). Próximo: Grupo C — VF-005/VF-021 (019–022, 040, 042, 044, 046, 048–050, 218). Preservar contagem histórica.
