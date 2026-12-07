import {test,expect,type Page} from '@playwright/test'
async function mobilePanel(page:Page,name:string){const dock=page.getByRole('navigation',{name:'Doca da arena'});if(await dock.isVisible()){const button=dock.getByRole('button',{name,exact:true});if(await button.getAttribute('aria-pressed')!=='true')await button.click()}}
async function mobileClose(page:Page){const dock=page.getByRole('navigation',{name:'Doca da arena'});if(await dock.isVisible()){const selected=dock.locator('.arena-dock-primary button[aria-pressed="true"]');if(await selected.count()&&await selected.first().getAttribute('aria-label')!=='Dados')await selected.first().click()}}
import {houses,routes,adjacent,nearest,start} from '../src/game/yggdrasilV2'
import {cards} from '../src/game/effectCards'
import {atoms} from '../src/game/localAtoms'
test('grafo v2, baralhos e atlas',()=>{
 expect(houses.filter(h=>h.kind==='T')).toHaveLength(3)
 expect(cards).toHaveLength(36)
 expect(atoms).toHaveLength(118)
 expect(new Set(atoms.map(a=>a.row+':'+a.col)).size).toBe(118)
 for(const [a,b] of routes){expect(adjacent(a,1)).toContain(b);expect(adjacent(b,-1)).toContain(a)}
 for(const h of houses){if(h.id!==start)expect(nearest(h.id,-1,n=>n.id===start)).not.toHaveLength(0);if(h.kind!=='T')expect(nearest(h.id,1,n=>n.kind==='T')).not.toHaveLength(0)}
})
test('partida local sem Supabase',async({page})=>{
 await page.setViewportSize({width:390,height:844})
 await page.goto('./?modo=local')
 await expect(page.getByRole('group',{name:/Yggdrasil v2/})).toBeVisible()
 await page.getByRole('button',{name:'Iniciar partida'}).click()
 await page.getByRole('button',{name:'Lançar dado numérico'}).click()
 await expect(page.getByRole('heading',{name:/Movimentação/})).toBeVisible()
 await expect(page.getByRole('button',{name:/Casa/}).first()).toBeVisible()
 await page.getByRole('region',{name:'Ações do turno'}).getByRole('button',{name:/Casa/}).first().click()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(392)
})

test('alternar para arena local sem reiniciar turno',async({page})=>{
 await page.setViewportSize({width:390,height:844})
 await page.goto('./?modo=local')
 await page.getByRole('button',{name:'Iniciar partida'}).click()
 await page.getByRole('button',{name:'Lançar dado numérico'}).click()
 await expect(page.getByRole('heading',{name:/Movimentação/})).toBeVisible()
 await page.getByRole('button',{name:'Mesa 3D',exact:true}).click()
 const arena=page.getByRole('region',{name:'Arena de Yggdrasil'})
 await expect(arena).toBeVisible()
 await arena.locator('.arena-stage').press('ArrowRight')
 await expect(arena.getByRole('button',{name:/Mover para casa/}).first()).toBeVisible()
 await page.getByRole('button',{name:'Mapa plano',exact:true}).click()
 await mobilePanel(page,'Ações')
 await expect(page.getByRole('heading',{name:/Movimentação/})).toBeVisible()
 await expect(page.getByRole('group',{name:/Yggdrasil v2/})).toBeVisible()
})
test('consultar baralhos oficiais sem propriedade individual',async({page})=>{
 await page.goto('./#Baralhos')
 await expect(page.getByRole('heading',{name:'Biblioteca de cartas',exact:true})).toBeVisible()
 await expect(page.getByRole('button',{name:/A · Conquista/})).toBeVisible()
 await expect(page.getByRole('button',{name:/B · Investigação/})).toBeVisible()
 await expect(page.getByRole('button',{name:/Criar baralho/})).toHaveCount(0)
 await page.getByRole('button',{name:/A · Conquista/}).click()
 await page.getByLabel('Buscar carta').fill('Hidrogênio')
 await page.getByRole('button',{name:'Hidrogênio — Conquista (A)',exact:true}).click()
 const dialog=page.getByRole('dialog',{name:'Hidrogênio — Conquista (A)',exact:true})
 await expect(dialog).toBeVisible()
 await expect(dialog.getByRole('button',{name:/Favoritar/})).toHaveCount(0)
 await expect(dialog.getByRole('region',{name:'Informações da carta'})).toHaveCount(0)
 await dialog.getByRole('button',{name:'Informações',exact:true}).click()
 await expect(dialog.getByRole('region',{name:'Informações da carta'})).toBeVisible()
 await dialog.getByRole('button',{name:'Fechar'}).click()
 await page.getByRole('button',{name:'B · Investigação',exact:true}).click()
 await expect(page.getByRole('status')).toHaveText('50 cartas')
 const library=page.getByRole('region',{name:'Biblioteca de cartas'})
 const labels=await library.locator('.library-grid button').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-label')))
 expect(labels).toHaveLength(50)
 expect(new Set(labels).size).toBe(50)
 expect(labels.every(n=>n?.endsWith(' — Investigação (B)'))).toBeTruthy()
 expect(labels.some(n=>n?.includes('Investigação em Libras B'))).toBeFalsy()
 await library.getByLabel('Buscar carta').fill('Helio')
 const investigation=library.getByRole('button',{name:'Hélio — Investigação (B)',exact:true})
 await expect(investigation).toBeVisible()
 await expect(investigation.locator('img')).toHaveAttribute('src',/B33\.webp$/)
 await investigation.click()
 const bDialog=page.getByRole('dialog',{name:'Hélio — Investigação (B)',exact:true})
 await expect(bDialog).toBeVisible()
 await expect(bDialog).not.toContainText('elemento-B33')
 await bDialog.getByRole('button',{name:'Fechar',exact:true}).click()
 await library.getByRole('navigation',{name:'Baralhos oficiais'}).getByRole('button',{name:'Todos',exact:true}).click()
 await library.getByLabel('Buscar carta').fill('Hélio')
 await expect(library.getByRole('button',{name:'Hélio — Conquista (A)',exact:true})).toBeVisible()
 await expect(library.getByRole('button',{name:'Hélio — Investigação (B)',exact:true})).toBeVisible()
})
test('objetivo, atlas e prática de Libras',async({page})=>{
 await page.goto('./#Regras')
 await expect(page.getByRole('heading',{name:'Conquiste uma família completa'})).toBeVisible()
 await page.getByRole('button',{name:'Consultar famílias no Atlas'}).click()
 await expect(page.getByRole('heading',{name:'Atlas',exact:true})).toBeVisible()
 await expect(page.getByRole('heading',{name:'Grupo 18'})).toBeVisible()
 await page.goto('./#Libras')
 await page.getByRole('button',{name:'Praticar',exact:true}).click()
 await page.getByRole('button',{name:'Revelar resposta'}).click()
 await expect(page.getByRole('status')).toContainText('Hidrogênio')
 await page.getByRole('button',{name:'Próxima carta'}).click()
 await expect(page.getByRole('button',{name:'Revelar resposta'})).toBeVisible()
})
for(const width of [320,390,768,1440]){
 test('lobby e navegação compartilhada · '+width,async({page},testInfo)=>{
  await page.setViewportSize({width,height:900})
  await page.goto('./')
  await expect(page.getByRole('region',{name:'Expedição de Yggdrasil'})).toBeVisible()
  const logo=page.getByRole('region',{name:'Expedição de Yggdrasil'}).locator('img.raizes-brand-hero')
  await expect(logo).toBeVisible()
  await expect.poll(()=>logo.evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBe(128)
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href',/logo-raizes\.png$/)
  await expect(page.getByRole('region',{name:'Expedição de Yggdrasil'}).getByRole('button',{name:/Baralhos/})).toBeVisible()
  await expect(page.getByRole('navigation',{name:'Acessos rápidos'})).toBeVisible()
  await expect(page.getByRole('navigation',{name:'Navegação principal'})).toBeHidden()
  const noOverflow=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2)
  await noOverflow()
  await page.screenshot({path:testInfo.outputPath('lobby-'+width+'.png'),fullPage:true,animations:'disabled'})
  const nav=page.getByRole('navigation',{name:'Navegação principal'})
  await page.getByRole('button',{name:'Menu',exact:true}).click()
  await nav.getByRole('button',{name:'Baralhos',exact:true}).click()
  await expect(page.getByRole('heading',{name:'Biblioteca de cartas',exact:true})).toBeVisible()
  await noOverflow()
  await page.getByRole('button',{name:'Abrir perfil'}).click()
  await page.getByLabel('Nome de exibição neste aparelho').fill('Explorador de teste')
  await noOverflow()
  await page.reload()
  await expect(page.getByLabel('Nome de exibição neste aparelho')).toHaveValue('Explorador de teste')
  await page.getByRole('button',{name:'Raízes da Matéria — início'}).click()
  await page.getByRole('region',{name:'Expedição de Yggdrasil'}).getByRole('button',{name:/Jogar/}).click()
  await expect(page.getByRole('heading',{name:'Jogar',exact:true})).toBeVisible()
  await noOverflow()
 })
}

for(const width of [320,390,1440]){
 test('preparação local com nomes e guardiões · '+width,async({page},testInfo)=>{
  await page.setViewportSize({width,height:900})
  await page.goto('./?modo=local')
  await page.getByLabel('Participantes',{exact:true}).selectOption('3')
  await page.getByLabel('Nome do jogador 1').fill('Marie')
  await page.getByLabel('Nome do jogador 2').fill('Dmitri')
  await page.getByLabel('Nome do jogador 3').fill('Lavoisier')
  const pickers=page.locator('.prep-seat fieldset')
  await expect(pickers).toHaveCount(3)
  await pickers.nth(0).getByRole('button',{name:/Ratatoskr/}).click()
  await expect(pickers.nth(0).getByRole('button',{name:/Ratatoskr/})).toHaveAttribute('aria-pressed','true')
  await expect(pickers.nth(2).getByRole('button',{name:/Dáinn/})).toHaveAttribute('aria-pressed','true')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2)
  await page.screenshot({path:testInfo.outputPath('preparacao-local-'+width+'.png'),fullPage:true,animations:'disabled'})
  await page.getByRole('button',{name:'Iniciar partida'}).click()
  await expect(page.getByRole('heading',{name:'Turno de Marie'})).toBeVisible()
  await mobilePanel(page,'Jogadores')
  await expect(page.locator('.lg-players').getByText('Dmitri',{exact:true})).toBeVisible()
  await expect(page.locator('.lg-players').getByText('Lavoisier',{exact:true})).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2)
 })
}

for(const width of [320,390,1440]){
 test('arena espacial e painel de famílias · '+width,async({page},testInfo)=>{
  await page.setViewportSize({width,height:900})
  await page.goto('./?modo=local')
  await page.getByRole('button',{name:'Iniciar partida'}).click()
  await page.getByRole('button',{name:'Mesa 3D',exact:true}).click()
  const arena=page.getByRole('region',{name:'Arena de Yggdrasil'})
  // The V3 projection intentionally replaces the five CSS faces.
  await expect(arena.locator('.arena-face')).toHaveCount(0)
  await expect(arena.locator('.arena-table')).toHaveCount(1)
  await expect(arena.locator('.arena-map > img')).toBeVisible()
  await expect(arena.locator('.arena-projected-pawns')).toHaveCount(1)
  await expect(arena.locator('.arena-projected-targets')).toHaveCount(1)
  await expect(arena.locator('.arena-stage')).toHaveCSS('perspective','none')
  await expect(arena.locator('.arena-camera-controls')).toHaveCount(0)
  await expect(arena.locator('[data-guardian]')).toHaveCount(2)
  await mobilePanel(page,'Cartas')
  await expect(page.getByRole('complementary',{name:'Baralhos compartilhados'})).toBeVisible()
  await mobileClose(page)
  await arena.locator('.arena-stage').press('ArrowUp')
  await expect(arena.locator('.arena-camera-state')).toHaveText('48° · 100%')
  await expect(arena.locator('.arena-tools')).toHaveCount(0)
  await arena.locator('.arena-stage').press('Home')
  await expect(arena.locator('.arena-camera-state')).toHaveText('40° · 100%')
  await mobilePanel(page,'Ações')
  await page.getByRole('button',{name:'Lançar dado numérico'}).click()
  const pawn=arena.locator('[data-guardian="1"]')
  const before=await pawn.getAttribute('data-node-id')
  const destinations=arena.getByRole('group',{name:'Destinos disponíveis'})
  await mobileClose(page)
  await expect(destinations).toBeVisible()
  await destinations.getByRole('button').first().click()
  await expect(pawn).not.toHaveAttribute('data-node-id',before!)
  // Landing on an encounter may open a mandatory top-layer dialog. Close
  // its presentation, not the encounter, before interacting with the drawer.
  const encounter=page.locator('dialog.arena-match-modal[open]')
  const hadEncounter=await encounter.isVisible()
  if(hadEncounter){await encounter.getByRole('button',{name:'Fechar modal'}).click();await expect(encounter).toHaveCount(0)}
  await page.getByRole('button',{name:'Progresso',exact:true}).click()
  const panel=page.getByRole('region',{name:'Conquistas por família'})
  const bars=panel.getByRole('progressbar')
  await expect(bars).toHaveCount(8)
  const capacities=await bars.evaluateAll(nodes=>nodes.map(n=>({label:n.getAttribute('aria-label'),max:(n as HTMLProgressElement).max})))
  expect(capacities.map(c=>c.label)).toEqual([1,2,13,14,15,16,17,18].map(g=>'Progresso do grupo '+g))
  expect(capacities.reduce((n,c)=>n+c.max,0)).toBe(50)
  await panel.getByRole('button',{name:/Jogador 2/}).click()
  await expect(panel.getByRole('button',{name:/Jogador 2/})).toHaveAttribute('aria-pressed','true')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2)
  await page.screenshot({path:testInfo.outputPath('arena-espacial-'+width+'.png'),fullPage:true,animations:'disabled'})
  if(hadEncounter){
   await page.getByRole('complementary',{name:'Progresso da expedição'}).getByRole('button',{name:'Fechar painel'}).click()
   await mobilePanel(page,'Ações')
   await page.getByRole('button',{name:'Abrir carta',exact:true}).click()
   await expect(encounter).toBeVisible()
   await expect(pawn).not.toHaveAttribute('data-node-id',before!)
  }
 })
}

for(const width of [390,1440]){
 test('workspace local alterna tabuleiros e mantém cinco baralhos · '+width,async({page},testInfo)=>{
  await page.setViewportSize({width,height:900})
  await page.goto('./?modo=local')
  await page.getByRole('button',{name:'Iniciar partida'}).click()
  const tabs=page.getByRole('navigation',{name:'Tabuleiros'})
  const side=page.getByRole('complementary',{name:'Painel de jogadores e ações'})
  await expect(side).toBeVisible()
  const decks=page.getByRole('complementary',{name:'Baralhos compartilhados'})
  await mobilePanel(page,'Cartas')
  await expect(decks.locator('figure')).toHaveCount(5)
  await expect(decks.locator('[data-deck="elementosB"]')).toBeVisible()
  await mobilePanel(page,'Ações')
  await side.getByRole('button',{name:'Lançar dado numérico'}).click()
  await tabs.getByRole('button',{name:'Atlas periódico'}).click()
  await expect(page.getByRole('img',{name:/Atlas periódico, /})).toBeVisible()
  await mobilePanel(page,'Ações')
  await expect(side.getByRole('heading',{name:/Movimentação/})).toBeVisible()
  await tabs.getByRole('button',{name:'Yggdrasil',exact:true}).click()
  await page.getByRole('button',{name:'Mesa 3D',exact:true}).click()
  await mobilePanel(page,'Cartas')
  await expect(page.getByRole('complementary',{name:'Baralhos compartilhados'}).locator('[data-deck]')).toHaveCount(5)
  await mobilePanel(page,'Ações')
  if(width>899){
   const handle=side.getByRole('separator',{name:'Ajustar largura do painel'})
   const before=(await side.boundingBox())!.width
   await handle.press('ArrowLeft')
   expect((await side.boundingBox())!.width).toBeGreaterThan(before)
   const height=(await side.boundingBox())!.height
   await side.getByRole('separator',{name:'Ajustar altura do painel'}).press('ArrowUp')
   expect((await side.boundingBox())!.height).toBeLessThan(height)
   await side.getByRole('button',{name:'Restaurar tamanho do painel'}).click()
  }
  if(width<900){await mobileClose(page);await expect(side).toBeHidden();await mobilePanel(page,'Ações')}else{await page.getByRole('button',{name:'Recolher painel'}).click();await expect(side).toBeHidden();await page.getByRole('button',{name:'Abrir painel'}).click()}
  await expect(side.getByRole('heading',{name:/Movimentação/})).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2)
  await page.screenshot({path:testInfo.outputPath('workspace-local-'+width+'.png'),fullPage:true,animations:'disabled'})
 })
}

test('dados locais: seis faces, raiz, resultado e bloqueio durante a animação',async({page},testInfo)=>{
 await page.setViewportSize({width:390,height:844})
 await page.goto('./?modo=local')
 await page.getByRole('button',{name:'Iniciar partida'}).click()
 await page.getByRole('button',{name:'Lançar dado numérico'}).click()
 const modal=page.getByRole('dialog',{name:'Lançamento dos dados'})
 await expect(modal).toBeVisible()
 await expect(modal.locator('[data-die="number"] .dice-face')).toHaveCount(6)
 await expect(modal.locator('[data-die="direction"]')).toHaveCount(0)
 await expect(modal.getByText('Avanço obrigatório na raiz').first()).toBeVisible()
 await expect(page.getByRole('button',{name:'Lançar dado numérico'})).toHaveCount(0)
 const raw=Number(await modal.locator('[data-die="number"]').getAttribute('data-face'))
 expect(raw).toBeGreaterThanOrEqual(1);expect(raw).toBeLessThanOrEqual(6)
 await expect(modal.getByRole('status')).toContainText(raw+' '+(raw===1?'casa':'casas'))
 await page.screenshot({path:testInfo.outputPath('dados-raiz.png')})
 await expect(modal).toHaveCount(0)
 await expect(page.getByRole('heading',{name:/Movimentação/})).toBeVisible()
 await expect(page.getByRole('region',{name:'Ações do turno'})).toContainText(raw+' movimento(s)')
})

for(const width of [390,1440]){
 test('Biblioteca completa e leitura das cartas · '+width,async({page},info)=>{
  await page.setViewportSize({width,height:width===390?844:900})
  await page.goto('./#In%C3%ADcio')
  if(width<=800){
   const compact=page.getByRole('region',{name:'Conjuntos de cartas'}).locator('.mobile-deck-row')
   await expect(compact.getByRole('button',{name:'Prévia',exact:true})).toHaveAttribute('aria-expanded','false')
   await compact.getByRole('button',{name:/Baralhos.*136 cartas/}).click()
  }else await page.getByRole('button',{name:/Baralhos — Ver todas as cartas/}).click()
  const library=page.getByRole('region',{name:'Biblioteca de cartas'})
  await expect(library).toBeVisible();await expect(library.getByRole('status')).toHaveText('136 cartas')
  await expect(library.locator('.library-grid button')).toHaveCount(136)
  await expect.poll(()=>library.locator('.library-grid img').first().evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBeGreaterThan(0)
  await page.screenshot({path:info.outputPath('biblioteca-'+width+'.png'),animations:'disabled'})
  const nav=library.getByRole('navigation',{name:'Baralhos oficiais'})
  for(const [name,n] of [['A · Conquista',50],['B · Investigação',50],['Cotidiano',12],['Desafio',12],['Acontecimento',12]] as const){await nav.getByRole('button',{name,exact:true}).click();await expect(library.getByRole('status')).toHaveText(n+' cartas')}
  await library.getByLabel('Buscar carta').fill('atalho das raizes')
  await expect(library.getByRole('status')).toHaveText('1 carta')
  await library.getByRole('button',{name:'Atalho das raízes',exact:true}).click()
  const detail=page.getByRole('dialog',{name:'Atalho das raízes'})
  await expect(detail).toBeVisible();await detail.getByRole('button',{name:'Informações',exact:true}).click();await expect(detail).toContainText('Vá à casa de identificação mais próxima')
  await page.keyboard.press('Escape');await expect(detail).toBeHidden()
  await nav.getByRole('button',{name:'Cotidiano',exact:true}).click()
  await library.getByRole('button',{name:'Lata de conserva',exact:true}).click()
  await expect(page.getByRole('dialog',{name:'Lata de conserva'})).toBeVisible()
  await page.getByRole('button',{name:'Próxima →',exact:true}).click()
  const next=page.getByRole('dialog',{name:'Lata de bebida'});await expect(next).toBeVisible()
  await expect(next).toContainText('2 / 12')
  await page.screenshot({path:info.outputPath('carta-detalhe-'+width+'.png'),animations:'disabled'})
  await next.getByRole('button',{name:'Fechar',exact:true}).click()
  await expect(library.getByRole('status')).toHaveText('12 cartas')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2)
  await page.getByRole('button',{name:'← Voltar',exact:true}).click()
  await expect(page.getByRole('region',{name:'Expedição de Yggdrasil'})).toBeVisible()
 })
}


for(const width of [320,390,1440]){
 test('Menu lateral modal · '+width,async({page},info)=>{
  await page.setViewportSize({width,height:width===320?640:width===390?844:900})
  await page.goto('./#In%C3%ADcio')
  const trigger=page.getByRole('button',{name:'Menu',exact:true})
  await trigger.click()
  const dialog=page.getByRole('dialog',{name:'Menu',exact:true}),nav=dialog.getByRole('navigation',{name:'Navegação principal'})
  await expect(dialog).toBeVisible()
  await expect(nav.getByRole('button',{name:'Início',exact:true})).toHaveAttribute('aria-current','page')
  await expect(nav.getByRole('button',{name:/Mesa local|Mesa online/})).toHaveCount(0)
  await expect(nav.getByRole('button',{name:'Perfil',exact:true})).toBeVisible()
  await expect.poll(async()=>Math.abs((await dialog.boundingBox())!.x)).toBeLessThan(2)
  const r=(await dialog.boundingBox())!
  expect(r.y).toBeCloseTo(0,0);expect(r.height).toBeCloseTo(page.viewportSize()!.height,0)
  expect(await nav.evaluate(el=>el.scrollHeight>=el.clientHeight)).toBeTruthy()
  await page.screenshot({path:info.outputPath('menu-lateral-'+width+'.png'),animations:'disabled'})
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden();await expect(trigger).toBeFocused()
  await trigger.click();await page.mouse.click(width-8,50);await expect(dialog).toBeHidden()
  await trigger.click();await nav.getByRole('button',{name:'Jogar',exact:true}).click()
  await expect(dialog).toBeHidden();await expect(page.getByRole('heading',{name:'Jogar',exact:true})).toBeVisible()
 })
}


for(const [width,height] of [[320,640],[390,844],[442,916],[768,900],[1280,720],[1440,900],[1649,854]]){
 test('Tela Jogar — portais e navegação · '+width,async({page},info)=>{
  await page.setViewportSize({width,height});await page.goto('./#Jogar')
  const modes=page.getByRole('region',{name:'Escolher modalidade'}),portals=modes.locator('.play-portal')
  await expect(portals).toHaveCount(4)
  await expect(modes.getByRole('button',{name:/Mesa local/})).toBeVisible()
  await expect(modes.getByRole('button',{name:/Mesa online/})).toBeVisible()
  await expect.poll(()=>modes.locator('img').evaluateAll(imgs=>imgs.every(i=>(i as HTMLImageElement).complete&&(i as HTMLImageElement).naturalWidth>0))).toBeTruthy()
  const boxes=await Promise.all((await portals.all()).map(el=>el.boundingBox()))
  for(const box of boxes){expect(box).not.toBeNull();expect(box!.height).toBeGreaterThanOrEqual(48);expect(box!.x).toBeGreaterThanOrEqual(0);expect(box!.x+box!.width).toBeLessThanOrEqual(width+2)}
  if(width>800){for(let i=1;i<boxes.length;i++){expect(Math.abs(boxes[i]!.y-boxes[0]!.y)).toBeLessThan(2);expect(boxes[i]!.x).toBeGreaterThan(boxes[i-1]!.x)};expect(await page.evaluate(()=>document.documentElement.scrollHeight)).toBeLessThanOrEqual(height+2)}
  else{for(let i=1;i<boxes.length;i++)expect(boxes[i]!.y).toBeGreaterThanOrEqual(boxes[i-1]!.y+boxes[i-1]!.height-1)}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2)
  if(width===390||width===442)expect(boxes[3]!.y+boxes[3]!.height).toBeLessThanOrEqual(height+2)
  await page.screenshot({path:info.outputPath('jogar-v2-'+width+'.png'),fullPage:true,animations:'disabled'})
  await modes.getByRole('button',{name:/Treino —/}).click();await expect(page.getByRole('heading',{name:'Treino',exact:true})).toBeVisible()
  await page.goto('./#Jogar');await modes.getByRole('button',{name:/Tutorial —/}).click();await expect(page.getByRole('heading',{name:'Tutorial',exact:true})).toBeVisible()
  await page.goto('./#Jogar');await modes.getByRole('button',{name:/Mesa local/}).click();await expect(page.getByRole('button',{name:'Iniciar partida'})).toBeVisible()
  await page.goto('./#Jogar');await modes.getByRole('button',{name:/Mesa online/}).click();await expect(page.getByRole('heading',{name:'Reúna sua expedição'})).toBeVisible()
 })
}

for(const width of [320,390,768,1440,1649]){
 test('Cabeçalho Yggdrasil · '+width,async({page},info)=>{
  await page.setViewportSize({width,height:width===320?640:width===390?844:900})
  for(const route of ['Início','Jogar','Baralhos','Cartas','Atlas','Libras','Perfil','Configurações']){
   await page.goto('./#'+encodeURIComponent(route));const header=page.locator('.game-header-lobby')
   await expect(header).toBeVisible();await expect(header.locator('.game-header-context')).toHaveAttribute('aria-label','Área atual: '+route)
   await expect(header.getByRole('button',{name:'Menu',exact:true})).toBeVisible();await expect(header.getByRole('button',{name:'Abrir perfil'})).toBeVisible()
   if(route==='Início')await expect(header.getByRole('button',{name:'Raízes da Matéria — início'})).toHaveCount(0)
   else await expect(header.getByRole('button',{name:'Raízes da Matéria — início'})).toBeVisible()
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2)
   const box=(await header.boundingBox())!;expect(box.height).toBeLessThanOrEqual(76)
   if(route==='Início'||route==='Jogar')await page.screenshot({path:info.outputPath('cabecalho-'+route+'-'+width+'.png'),animations:'disabled'})
  }
  await page.goto('./#Jogar');await page.getByRole('button',{name:'Menu',exact:true}).click();await expect(page.getByRole('dialog',{name:'Menu',exact:true})).toBeVisible();await page.keyboard.press('Escape')
  await page.getByRole('button',{name:/Mesa local/}).click();await expect(page.locator('.game-header-match')).toBeVisible();await expect(page.locator('.game-header-match').getByRole('button',{name:'Voltar',exact:true})).toBeVisible()
  await page.goto('./#Jogar');await page.getByRole('button',{name:/Mesa online/}).click();await expect(page.locator('.game-header-online')).toBeVisible();await expect(page.getByRole('heading',{name:'Reúna sua expedição'})).toBeVisible()
 })
}

for(const width of [320,390,768,1440,1649]){
 test('Início: exposição fixa e realce de cartas · '+width,async({page},info)=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.setViewportSize({width,height:width===320?640:width===390?844:900})
  await page.goto('./#In%C3%ADcio')
  const deck=page.getByRole('region',{name:'Conjuntos de cartas'}),fan=deck.locator('.deck-fixed-fan'),cards=fan.locator('button[data-slot]')
  if(width<=800){
   await expect(fan).toBeHidden()
   await deck.getByRole('button',{name:'Prévia',exact:true}).click()
   await expect(deck.getByRole('button',{name:'Recolher',exact:true})).toHaveAttribute('aria-expanded','true')
  }
  await expect(cards).toHaveCount(5)
  await expect(fan.locator('img[data-face="front"]')).toHaveCount(5)
  for(const card of await cards.all())await expect(card).toBeVisible()
  await expect(deck.locator('.deck-preview-info')).toBeVisible()
  const before=await cards.evaluateAll(nodes=>nodes.map(n=>[n.getAttribute('data-deck'),n.getAttribute('data-slot')]))
  await expect(fan.locator('[data-slot="2"]')).toHaveAttribute('data-highlighted','true')
  await cards.nth(0).click();await expect(cards.nth(0)).toHaveAttribute('aria-pressed','true');await expect(cards.nth(0)).toHaveAttribute('data-highlighted','true')
  expect(await cards.evaluateAll(nodes=>nodes.map(n=>[n.getAttribute('data-deck'),n.getAttribute('data-slot')]))).toEqual(before)
  await cards.nth(0).press('Tab');await expect(cards.nth(1)).toBeFocused();await expect(cards.nth(1)).toHaveAttribute('data-highlighted','true')
  await cards.nth(2).click()
  const fanBox=(await fan.boundingBox())!,cta=deck.getByRole('button',{name:/Ver todas as cartas/}),ctaBox=(await cta.boundingBox())!
  expect(ctaBox.y).toBeGreaterThanOrEqual(fanBox.y+fanBox.height-1)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2)
  await page.screenshot({path:info.outputPath('home-exposicao-'+width+'.png'),fullPage:true,animations:'disabled'})
  await deck.getByRole('button',{name:/Consultar carta:/}).click();await expect(page.locator('.library-detail')).toBeVisible()
  await page.keyboard.press('Escape');await expect(page.locator('.library-detail')).toBeHidden()
  await cta.click();await expect(page.getByRole('region',{name:'Biblioteca de cartas'}).getByRole('status')).toHaveText('136 cartas')
 })
}
test('Início: realce por mouse sem circulação automática',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.setViewportSize({width:1440,height:900});await page.goto('./#In%C3%ADcio')
 const deck=page.getByRole('region',{name:'Conjuntos de cartas'}),fan=deck.locator('.deck-fixed-fan'),cards=fan.locator('button[data-slot]')
 const before=await cards.evaluateAll(nodes=>nodes.map(n=>[n.getAttribute('data-deck'),n.getAttribute('data-slot')]))
 await page.waitForTimeout(3500);await expect(cards.nth(2)).toHaveAttribute('data-highlighted','true')
 await cards.nth(4).hover();await expect(cards.nth(4)).toHaveAttribute('data-highlighted','true')
 await page.mouse.move(0,0);await expect(cards.nth(2)).toHaveAttribute('data-highlighted','true')
 expect(await cards.evaluateAll(nodes=>nodes.map(n=>[n.getAttribute('data-deck'),n.getAttribute('data-slot')]))).toEqual(before)
 await expect(deck.getByRole('button',{name:/Carta anterior|Próxima carta|Pausar rotação/})).toHaveCount(0)
})

test('Arena local: painéis exclusivos e trilho recolhível',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('./?modo=local');await page.getByRole('button',{name:'Iniciar partida'}).click()
 const rail=page.getByRole('complementary',{name:'Baralhos compartilhados'})
 await expect(rail.locator('figure')).toHaveCount(5)
 await page.getByRole('button',{name:'Baralhos',exact:true}).click();await expect(rail).toBeHidden()
 await page.getByRole('button',{name:'Baralhos',exact:true}).click();await expect(rail).toBeVisible()
 await page.getByRole('button',{name:'Progresso',exact:true}).click();await expect(page.getByRole('complementary',{name:'Progresso da expedição'})).toBeVisible()
 await page.getByRole('complementary',{name:'Progresso da expedição'}).getByRole('button',{name:'Fechar painel'}).click()
 await page.getByRole('button',{name:'Mestre',exact:true}).click();await expect(page.getByRole('complementary',{name:'Painel do mestre'})).toBeVisible()
 await expect(page.getByRole('complementary',{name:'Progresso da expedição'})).toHaveCount(0)
 await page.keyboard.press('Escape');await expect(page.getByRole('complementary',{name:'Painel do mestre'})).toHaveCount(0)
 await page.getByRole('button',{name:'Consultar dados'}).click();await expect(page.getByRole('dialog',{name:'Dados do turno'})).toBeVisible();await page.keyboard.press('Escape')
 await page.getByRole('navigation',{name:'Tabuleiros'}).getByRole('button',{name:'Atlas periódico'}).click();await expect(page.getByRole('img',{name:/Atlas periódico, /})).toBeVisible();await expect(rail).toBeVisible()
})

// Exercise real local turn transitions rather than just inspecting the dice legend.
for(const face of [1,2,3,4,5,6]){
 test('dado de sentido: face '+face+' e destinos autorizados',async({page},info)=>{
  test.setTimeout(60000)
  await page.setViewportSize({width:390,height:844})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('./?modo=local')
  await page.getByRole('button',{name:'Iniciar partida'}).click()
  const side=page.getByRole('region',{name:'Ações do turno'})
  const neutral=adjacent(start,1).find(id=>houses[id].kind==='N')!
  const title=(id:number)=>'Casa '+(id+1)+' · '
  const rig=async(value:number)=>page.evaluate(v=>{Math.random=()=>(v-.5)/6},value)
  // Both players leave the root for a neutral house so player 1's next
  // turn is genuinely eligible for the second die. The root uses one draw.
  for(let player=1;player<=2;player++){
   await rig(1);await side.getByRole('button',{name:'Lançar dado numérico'}).click()
   await expect(side.getByRole('heading',{name:/Movimentação/})).toBeVisible()
   await side.getByRole('button',{name:title(neutral)+'Circulação',exact:true}).click()
   await side.getByRole('button',{name:'Próximo jogador',exact:true}).click()
  }
  await page.emulateMedia({reducedMotion:'no-preference'})
  await rig(face);await side.getByRole('button',{name:'Lançar os dois dados'}).click()
  const modal=page.getByRole('dialog',{name:'Lançamento dos dados'}),die=modal.locator('[data-die="direction"]')
  const direction=face<=3?1:face<=5?-1:0
  const word=direction===1?'Avanço':direction===-1?'Retorno':'Livre escolha'
  await expect(die).toHaveAttribute('data-face',String(face))
  await expect(die).toHaveAttribute('data-direction',String(direction))
  await expect(die.locator('.dice-face')).toHaveCount(6)
  await expect(die.locator('[data-direction="1"]')).toHaveCount(3)
  await expect(die.locator('[data-direction="-1"]')).toHaveCount(2)
  await expect(die.locator('[data-direction="0"]')).toHaveCount(1)
  await expect(modal.locator('.dice-face-outcome')).toContainText(word)
  await expect(modal.locator('[data-die="number"]')).toHaveAttribute('data-face',String(face))
  await expect(modal).toHaveCount(0)
  // The consultation modal preserves the actual face, so inspect the
  // computed 3D orientation after the roll without a short animation deadline.
  await page.getByRole('navigation',{name:'Doca da arena'}).getByRole('button',{name:'Dados',exact:true}).click()
  const detail=page.getByRole('dialog',{name:'Dados do turno'}),rest=detail.locator('[data-die="direction"]')
  await expect(rest).toHaveAttribute('data-face',String(face))
  const orientation=await rest.evaluate(el=>{const cube=el.querySelector('.dice-cube')!;const outer=new DOMMatrix(getComputedStyle(cube).transform);return Array.from(cube.querySelectorAll('.dice-face')).map(f=>outer.multiply(new DOMMatrix(getComputedStyle(f).transform)).m33)})
  expect(orientation[face-1]).toBeGreaterThan(.99)
  expect(orientation.filter(v=>v>.99)).toHaveLength(1)
  await page.screenshot({path:info.outputPath('dado-sentido-'+face+'.png'),animations:'disabled'})
  await detail.getByRole('button',{name:'Fechar modal'}).click()
  await mobilePanel(page,'Ações')
  if(direction===0){await expect(side.getByRole('heading',{name:'Escolha o sentido'})).toBeVisible();await expect(side.getByRole('button',{name:'↑ Avançar'})).toBeVisible();await side.getByRole('button',{name:'↓ Retroceder'}).click()}
  const effective=direction===1?1:-1
  await expect(side.getByRole('heading',{name:/Movimentação/})).toBeVisible()
  const expected=adjacent(neutral,effective).map(id=>id+1).sort((a,b)=>a-b)
  const available=await side.getByRole('button',{name:/^Casa /}).allTextContents()
  expect(available.map(label=>Number(label.match(/^Casa (\d+)/)?.[1])).sort((a,b)=>a-b)).toEqual(expected)
  if(direction===0){await page.getByRole('navigation',{name:'Doca da arena'}).getByRole('button',{name:'Dados',exact:true}).click();await expect(detail.getByRole('status')).toContainText('Retorno');await expect(detail.locator('.dice-face-outcome')).toContainText('Livre escolha');await detail.getByRole('button',{name:'Fechar modal'}).click()}
 })
}

test('Tela 7 · todas as 136 artes decodificam',async({page},info)=>{
 test.setTimeout(180000)
 await page.goto('./#Cartas')
 const library=page.getByRole('region',{name:'Biblioteca de cartas'})
 await expect(library.locator('.library-grid img')).toHaveCount(136)
 const failures=await library.locator('.library-grid img').evaluateAll(async nodes=>{
  const urls=nodes.map(el=>(el as HTMLImageElement).src)
  const failed:string[]=[];let next=0
  await Promise.all(Array.from({length:4},async()=>{while(next<urls.length){const url=urls[next++];const img=new Image();img.src=url;try{await img.decode();if(!img.naturalWidth||!img.naturalHeight)failed.push(url)}catch{failed.push(url)}}}))
  return failed
 })
 expect(failures).toEqual([])
})
for(const [width,height] of [[1440,900],[390,844],[320,568],[844,390]])test('Tela 7 · biblioteca unificada · '+width+'x'+height,async({page},info)=>{
 await page.setViewportSize({width,height})
 await page.goto('./#Baralhos')
 const library=page.getByRole('region',{name:'Biblioteca de cartas'})
 await expect(library.getByRole('status')).toHaveText('136 cartas')
 const img=library.locator('.library-grid img').first()
 await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBeGreaterThan(0)
 const first=(await img.boundingBox())!
 expect(first.y).toBeLessThan(height*.65)
 await page.screenshot({path:info.outputPath('tela7-biblioteca-'+width+'x'+height+'.png'),animations:'disabled'})
 if(width<=800){const filters=library.getByRole('navigation',{name:'Baralhos oficiais'});const before=await filters.evaluate(el=>el.scrollLeft);await library.getByRole('button',{name:'Deslizar filtros'}).click();await expect.poll(()=>filters.evaluate(el=>el.scrollLeft)).toBeGreaterThan(before)}
 const layout=library.getByLabel('Visualização das cartas')
 for(const mode of ['list','1','2','3','4','auto']){
  await layout.selectOption(mode);await expect(library.locator('.library-grid')).toHaveAttribute('data-layout',mode)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2)
 }
 await library.getByRole('navigation',{name:'Baralhos oficiais'}).getByRole('button',{name:'B · Investigação',exact:true}).click()
 await library.getByLabel('Buscar carta').fill('Hélio')
 await expect(library.getByRole('status')).toHaveText('1 carta')
 const card=library.getByRole('button',{name:'Hélio — Investigação (B)',exact:true})
 await card.click()
 const viewer=page.getByRole('dialog',{name:'Hélio — Investigação (B)'})
 await expect(viewer).toBeVisible()
 await expect.poll(()=>viewer.locator('.library-art-scroll img').evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBeGreaterThan(0)
 await expect(viewer.getByRole('region',{name:'Informações da carta'})).toHaveCount(0)
 const artwork=viewer.locator('.library-art-scroll'),artBox=(await artwork.boundingBox())!,dialogBox=(await viewer.boundingBox())!
 if(width<=540){expect(artBox.width).toBeGreaterThan(dialogBox.width*.85);await expect(viewer.locator('.library-side-arrow').first()).toBeHidden();await expect(viewer.locator('.library-compact-arrow').first()).toBeVisible()}
 if(height<=500&&width>540){const controls=(await viewer.locator('.library-detail-nav').boundingBox())!;expect(controls.x).toBeGreaterThan(artBox.x);expect(artBox.height).toBeGreaterThan(height*.65)}
 await page.screenshot({path:info.outputPath('tela7-visualizador-'+width+'x'+height+'.png'),animations:'disabled'})
 await viewer.getByRole('button',{name:'Ampliar',exact:true}).click()
 await expect(viewer.locator('.library-art-scroll')).toHaveAttribute('data-zoom','true')
 await viewer.getByRole('button',{name:'Reduzir',exact:true}).click()
 await viewer.getByRole('button',{name:'Libras',exact:true}).click()
 await expect(viewer.locator('video')).toBeVisible()
 await viewer.getByRole('button',{name:'Informações',exact:true}).click()
 await expect(viewer.getByRole('region',{name:'Informações da carta'})).toBeVisible()
 await viewer.getByRole('button',{name:'Fechar',exact:true}).click()
 await expect(library.getByLabel('Buscar carta')).toHaveValue('Hélio')
 await expect(card).toBeFocused()
 await expect(library.getByRole('status')).toHaveText('1 carta')
})

for(const [width,height] of [[1920,1080],[1440,900],[390,844],[320,568],[844,390]])test('Tela 8 · manuário e consulta · '+width+'x'+height,async({page},info)=>{
 await page.setViewportSize({width,height});await page.goto('./#Libras')
 const manual=page.getByRole('region',{name:'Manuário audiovisual de Libras'})
 await expect(manual.getByRole('button',{name:'Consultar',exact:true})).toHaveAttribute('aria-pressed','true')
 if(width<=800&&!(height<=500&&width>=650))await manual.getByRole('button',{name:'Escolher elemento',exact:true}).click()
 const search=manual.locator('input[type=search]:visible')
 await search.fill('Helio')
 await manual.getByRole('button',{name:/2.*He.*Hélio/}).click()
 await expect(manual.getByRole('heading',{name:'Hélio',exact:true})).toBeVisible()
 await expect(manual.locator('video')).toHaveAttribute('src',/S038\.mp4$/)
 await manual.getByRole('button',{name:'Ver carta B'}).click()
 const dialog=manual.getByRole('dialog',{name:'Carta B de Hélio'});await expect(dialog).toBeVisible();await expect(dialog.locator('img')).toHaveAttribute('src',/B33/i);await dialog.getByRole('button',{name:'Fechar carta'}).click()
 const media=manual.locator('video');await expect(media).toBeVisible()
 const area=(await manual.boundingBox())!,player=(await media.boundingBox())!
 if(width>=1100)expect(area.width).toBeGreaterThan(width*.94)
 expect(player.width).toBeGreaterThan(0)
 if(width<=540)expect(player.width).toBeGreaterThan(width*.83)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2)
 await page.screenshot({path:info.outputPath('tela8-consultar-'+width+'.png'),animations:'disabled'})
 await manual.getByRole('button',{name:'Praticar',exact:true}).click()
 await expect(manual.getByRole('radio')).toHaveCount(4)
 await expect(manual.locator('video')).toHaveAttribute('aria-label','Sinalização em Libras para identificação')
 await manual.getByRole('button',{name:'Ver pista (carta B)'}).click();await expect(manual.locator('.manual-hint')).toBeVisible()
 await manual.getByRole('radio',{name:'Hidrogênio'}).check();await manual.getByRole('button',{name:'Confirmar',exact:true}).click();await expect(manual.getByRole('status')).toContainText('Correto!')
 await page.screenshot({path:info.outputPath('tela8-praticar-'+width+'.png'),animations:'disabled'})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2)
})
test('Tela 7 · largura útil desktop',async({page})=>{await page.setViewportSize({width:1920,height:1080});await page.goto('./#Cartas');const section=page.getByRole('region',{name:'Biblioteca de cartas'});const box=await section.boundingBox();expect(box!.width).toBeGreaterThan(1820);expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(1922)})

test('Rotas independentes preservadas após remodelação do manuário',async({page})=>{await page.goto('./#Perfil');await expect(page.getByLabel('Nome de exibição neste aparelho')).toBeVisible();await page.goto('./#Configurações');await expect(page.getByLabel('Abrir a árvore online em perspectiva')).toBeVisible();await page.goto('./#Amigos');await expect(page.getByLabel('Código da sala de um amigo')).toBeVisible()})
