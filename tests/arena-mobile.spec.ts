import {test,expect,type Page} from '@playwright/test'
import {adjacent,houses,start} from '../src/game/yggdrasilV2'
import {expectLocalMovement,localDestination} from './fixtures/workspace-navigation'

const dock=(page:Page)=>page.getByRole('navigation',{name:'Doca da arena'})
const actions=(page:Page)=>page.getByRole('region',{name:'Ações do turno'})
const button=(page:Page,name:string)=>dock(page).getByRole('button',{name,exact:true})
async function panel(page:Page,name:string){const control=button(page,name);if(await control.getAttribute('aria-pressed')!=='true')await control.tap()}
async function closeSheet(page:Page){const active=dock(page).locator('.arena-dock-primary button[aria-pressed="true"]');if(await active.count())await active.first().tap()}
async function rig(page:Page,face:number){await page.evaluate(value=>{Math.random=()=>(value-.5)/6},face)}
async function fit(page:Page){
 const {width,height}=page.viewportSize()!
 const metrics=await page.evaluate(()=>({width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,y:window.scrollY}))
 expect(metrics.width).toBeLessThanOrEqual(width+2)
 expect(metrics.height).toBeLessThanOrEqual(height+2)
 expect(metrics.y).toBe(0)
 const d=(await dock(page).boundingBox())!
 expect(d.y+d.height).toBeLessThanOrEqual(height+1)
 for(const b of await dock(page).getByRole('button').all()){
  const r=(await b.boundingBox())!
  expect(r.height).toBeGreaterThanOrEqual(44)
  expect(r.width).toBeGreaterThanOrEqual(44)
  await expect(b).toHaveAttribute("aria-label",/\S/)
  await expect(b.locator("svg.ui-icon")).toHaveCount(1)
  expect((await b.textContent())?.trim()).toBe("")
  expect(r.x).toBeGreaterThanOrEqual(-1)
  expect(r.x+r.width).toBeLessThanOrEqual(width+1)
  expect(r.y+r.height).toBeLessThanOrEqual(height+1)
 }
}
async function boardFit(page:Page,label:string){
 const region=page.getByRole('region',{name:label,exact:true})
 await expect(region).toBeVisible()
 await expect.poll(()=>region.evaluate(el=>{
  const svg=el.querySelector('svg')!,box=svg.viewBox.baseVal,ctm=svg.getScreenCTM()
  if(!ctm||!el.clientWidth||!el.clientHeight)return false
  const ideal=Math.min(el.clientWidth/box.width,el.clientHeight/box.height)
  return el.scrollWidth-el.clientWidth<=2&&el.scrollHeight-el.clientHeight<=2&&Math.min(ctm.a,ctm.d)>=ideal*.97&&Math.min(ctm.a,ctm.d)<=ideal*1.03
 })).toBeTruthy()
}
async function startGame(page:Page,width:number,height:number){
 await page.setViewportSize({width,height})
 await page.goto('./?modo=local')
 await page.getByRole('button',{name:'Iniciar partida'}).tap()
 await expect(dock(page)).toBeVisible()
 await expect(actions(page).getByRole('heading',{name:'Turno de Jogador 1'})).toBeVisible()
 await fit(page)
}
test.describe('Arena Mobile V2',()=>{
 test.use({hasTouch:true})
 for(const [width,height] of [[320,640],[360,640],[360,800],[390,844],[428,926],[667,375],[768,1024],[800,600],[844,390]]){
  test('doca, painéis exclusivos e mapas · '+width+'x'+height,async({page},info)=>{
   await startGame(page,width,height)
   await closeSheet(page)
   await expect(actions(page)).toBeHidden()
   const tabs=page.getByRole('navigation',{name:'Tabuleiros'})
   const tree=page.getByRole('group',{name:/Yggdrasil v2/})
   await expect(tree).toBeVisible()
   await boardFit(page,'árvore')
   const region=page.getByRole('region',{name:'árvore',exact:true})
   const map=(await region.boundingBox())!
   for(const control of await page.locator('.arena-mobile-navigation button,.arena-mobile-dock button,.board-zoom:visible').all()){
    if(!await control.isVisible())continue
    const b=(await control.boundingBox())!
    const controlName=await control.getAttribute('aria-label');expect(b.width,controlName+' largura').toBeGreaterThanOrEqual(44);expect(b.height,controlName+' altura').toBeGreaterThanOrEqual(44)
    expect(b.x+b.width<=map.x+1||b.x>=map.x+map.width-1||b.y+b.height<=map.y+1||b.y>=map.y+map.height-1).toBeTruthy()
    await expect(control).toHaveAttribute('aria-label',/\S/)
   }
   await expect(region.locator('button.match-icon-control,button.board-zoom')).toHaveCount(0)
   await tabs.getByRole('button',{name:'Atlas periódico'}).tap()
   await expect(tree).toBeHidden()
   await expect(page.getByRole('img',{name:/Atlas periódico, /})).toBeVisible()
   await boardFit(page,'Atlas')
   await tabs.getByRole('button',{name:'Yggdrasil',exact:true}).tap()
   await expect(tree).toBeVisible()
   await panel(page,'Cartas')
   const decks=page.getByRole('complementary',{name:'Baralhos compartilhados'})
   await expect(decks.locator('figure')).toHaveCount(5)
   await expect(decks).toBeVisible()
   if(height>width)await expect(tree).toBeHidden()
   await panel(page,'Jogadores')
   await expect(decks).toBeHidden()
   await expect(page.getByRole('region',{name:'Guardiões'})).toBeVisible()
   await expect(actions(page)).toBeHidden()
   // Guard against a later layout rule overriding the exclusive panel display.
   await expect(page.locator('.arena-workspace-grid')).toHaveAttribute('data-mobile-panel','players')
   await expect(page.locator('.arena-action-zone')).toHaveCSS('display','none')
   if(height>width)await expect(tree).toBeHidden()
   await button(page,'Progresso').tap()
   const progress=page.getByRole('complementary',{name:'Progresso da expedição'})
   await expect(progress).toBeVisible()
   await expect(page.getByRole('region',{name:'Guardiões'})).toBeHidden()
   await progress.getByRole('button',{name:'Fechar painel'}).tap()
   await button(page,'Mestre').tap()
   const master=page.getByRole('complementary',{name:'Painel do mestre'})
   await expect(master).toBeVisible()
   await expect(progress).toHaveCount(0)
   await master.getByRole('button',{name:'Fechar painel'}).tap()
   await button(page,'Dados').tap()
   const dice=page.getByRole('dialog',{name:'Dados do turno'})
   await expect.poll(async()=>{const b=await dice.boundingBox(),v=page.viewportSize();return !!b&&!!v&&Math.abs(b.x+b.width/2-v.width/2)<=3&&Math.abs(b.y+b.height/2-v.height/2)<=3}).toBeTruthy()
   await expect(dice).toBeVisible()
   await expect(dice.getByRole('button',{name:'Lançar dado numérico'})).toBeVisible()
   await dice.getByRole('button',{name:'Fechar modal'}).tap()
   await panel(page,'Ações')
   await expect(actions(page)).toBeVisible()
   await expect(actions(page).getByRole('heading',{name:'Turno de Jogador 1'})).toBeVisible()
   if(width===800&&height===600){
    const cta=actions(page).getByRole('button',{name:'Lançar dado numérico'})
    await expect(cta).toBeInViewport({ratio:1})
    const panelBox=(await page.locator('#lg-turn-sidebar').boundingBox())!,mapBox=(await page.locator('.lg-main-board').boundingBox())!
    expect(panelBox.x).toBeGreaterThanOrEqual(mapBox.x+mapBox.width-1)
   }
   await fit(page)
   await page.screenshot({path:info.outputPath('mobile-v2-'+width+'x'+height+'-acoes.png'),animations:'disabled'})
   await closeSheet(page)
   await page.screenshot({path:info.outputPath('mobile-v2-'+width+'x'+height+'-mapa.png'),animations:'disabled'})
  })
 }
 test('partida por toque: lançar, mover, revelar, resolver, alternar turno e dois dados',async({page},info)=>{
  test.setTimeout(90000)
  await startGame(page,390,844)
  await page.emulateMedia({reducedMotion:'no-preference'})
  const dice=page.getByRole('dialog',{name:'Lançamento dos dados'})
  const tree=page.getByRole('group',{name:/Yggdrasil v2/})
  const identification=adjacent(start,1).find(id=>houses[id].kind==='I')!
  const neutral=adjacent(start,1).find(id=>houses[id].kind==='N')!
  await rig(page,1)
  await button(page,'Dados').tap()
  await page.getByRole('dialog',{name:'Dados do turno'}).getByRole('button',{name:'Lançar dado numérico'}).tap()
  await expect(dice).toBeVisible()
  await expect(dice.locator('[data-die="direction"]')).toHaveCount(0)
  await expect(dice).toHaveCount(0)
  await closeSheet(page)
  await tree.getByRole('button',{name:'Casa '+(identification+1)+' · Identificação',exact:true}).tap()
  const encounter=page.locator('dialog.chamber-modal')
  await expect(encounter).toBeVisible()
  await expect(encounter).toHaveAccessibleName('Investigação')
  await expect(encounter.locator('.encounter-chamber')).toHaveAttribute('data-stage','sorteio')
  await encounter.getByRole('button',{name:'Virar carta',exact:true}).tap()
  await expect(encounter.locator('.encounter-chamber')).toHaveAttribute('data-stage','investigacao')
  await encounter.getByRole('button',{name:'Mestre: revelar resposta'}).tap()
  await expect(encounter).toHaveAccessibleName('Conferência')
  await expect(encounter.locator('.encounter-chamber')).toHaveAttribute('data-stage','validacao')
  const answer=encounter.getByRole('region',{name:'Resposta da carta A'})
  await expect(answer).toBeVisible()
  const disclosure=answer.locator('details.chamber-answer')
  const summary=disclosure.locator('summary')
  await expect(summary).toBeVisible()
  // The fallback opens automatically when the card art is absent; test both states.
  if(await disclosure.evaluate(el=>(el as HTMLDetailsElement).open)){
   await summary.tap()
   await expect(disclosure).not.toHaveAttribute('open','')
  }
  await summary.tap()
  await expect(disclosure).toHaveAttribute('open','')
  await expect(answer.getByRole('heading',{level:3})).toBeVisible()
  await summary.tap()
  await expect(disclosure).not.toHaveAttribute('open','')
  await page.screenshot({path:info.outputPath('mobile-v2-carta-resolucao.png'),animations:'disabled'})
  await encounter.getByRole('button',{name:'Acertou',exact:true}).tap()
  await expect(encounter).toHaveCount(0)
  await expect(actions(page).getByRole('button',{name:'Próximo jogador'})).toBeVisible()
  await actions(page).getByRole('button',{name:'Próximo jogador'}).tap()
  await expect(actions(page).getByRole('heading',{name:'Turno de Jogador 2'})).toBeVisible()
  await rig(page,1)
  await actions(page).getByRole('button',{name:'Lançar dado numérico'}).tap()
  await expect(dice).toHaveCount(0)
  await expectLocalMovement(page)
  await localDestination(page,'Casa '+(neutral+1)+' · Circulação').tap()
  await actions(page).getByRole('button',{name:'Próximo jogador'}).tap()
  await expect(actions(page).getByRole('heading',{name:'Turno de Jogador 1'})).toBeVisible()
  await rig(page,6)
  await actions(page).getByRole('button',{name:'Lançar os dois dados'}).tap()
  await expect(dice.locator('[data-die="number"]')).toHaveCount(1)
  await expect(dice.locator('[data-die="direction"]')).toHaveAttribute('data-direction','0')
  await expect(dice).toHaveCount(0)
  await actions(page).getByRole('button',{name:'↑ Avançar'}).tap()
  await expectLocalMovement(page)
  const before=await tree.locator('[data-guardian="1"]').getAttribute('data-node-id')
  await page.getByRole('navigation',{name:'Tabuleiros'}).getByRole('button',{name:'Atlas periódico'}).tap()
  await expect(page.getByRole('img',{name:/Atlas periódico, 1 de 50/})).toBeVisible()
  await page.setViewportSize({width:844,height:390})
  await fit(page)
  await page.getByRole('navigation',{name:'Tabuleiros'}).getByRole('button',{name:'Yggdrasil',exact:true}).tap()
  await expect(tree.locator('[data-guardian="1"]')).toHaveAttribute('data-node-id',before!)
  await panel(page,'Ações')
  await expect(actions(page).getByRole('heading',{name:/Movimentação/})).toBeVisible()
  await page.setViewportSize({width:390,height:844})
  await fit(page)
  await expect(actions(page).getByRole('heading',{name:/Movimentação/})).toBeVisible()
 })
 test('regressão: trocar mapa plano e mesa 3D com painel aberto em paisagem',async({page},info)=>{
  test.setTimeout(90000)
  for(const [width,height] of [[667,375],[844,390]]){
   await startGame(page,width,height)
   const views=page.getByRole('navigation',{name:'Visualização da mesa'})
   const flat=views.getByRole('button',{name:'Mapa plano',exact:true})
   const spatial=views.getByRole('button',{name:'Mesa 3D',exact:true})
   const reachable=async()=>{
    for(const control of [flat,spatial]){
     await expect(control).toBeVisible()
     await expect.poll(()=>control.evaluate(el=>{const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.height>=44&&!!hit&&(hit===el||el.contains(hit))})).toBeTruthy()
    }
   }
   await reachable()
   await spatial.tap()
   const arena=page.getByRole('region',{name:'Arena de Yggdrasil'})
   await expect(arena).toBeVisible()
   await panel(page,'Ações')
   await rig(page,3)
   await actions(page).getByRole('button',{name:'Lançar dado numérico'}).tap()
   await expect(actions(page).getByRole('heading',{name:/Movimentação/})).toBeVisible()
   const turn=await actions(page).innerText()
   const before=await arena.locator('[data-guardian="1"]').getAttribute('data-node-id')
   await reachable()
   await page.screenshot({path:info.outputPath('regressao-paisagem-'+width+'-acoes-3d.png'),animations:'disabled'})
   // Exact failure from the last visual audit: the sheet is still open.
   await flat.tap()
   await expect(arena).toHaveCount(0)
   await expect(actions(page)).toBeHidden()
   await expect(page.getByRole('group',{name:/Yggdrasil v2/}).locator('[data-guardian="1"]')).toHaveAttribute('data-node-id',before!)
   await boardFit(page,'árvore')
   for(const name of ['Cartas','Jogadores','Ações']){
    await panel(page,name)
    await reachable()
    await spatial.tap()
    await expect(arena).toBeVisible()
    await panel(page,name)
    await reachable()
    await flat.tap()
    await expect(arena).toHaveCount(0)
   }
   await panel(page,'Ações')
   await expect(actions(page)).toHaveText(turn,{useInnerText:true})
   await fit(page)
   await page.screenshot({path:info.outputPath('regressao-paisagem-'+width+'-acoes-plano.png'),animations:'disabled'})
  }
 })
 test('gestos da arena e rotação do aparelho sem recriar partida',async({page,browserName},info)=>{
  await startGame(page,390,844)
  await page.getByRole('button',{name:'Mesa 3D',exact:true}).tap()
  const arena=page.getByRole('region',{name:'Arena de Yggdrasil'}),stage=arena.locator('.arena-stage'),world=arena.locator('.arena-world')
  await expect(stage).toBeVisible()
  await expect(arena.locator('.arena-tools')).toHaveCount(0)
  const before=await world.getAttribute('style'),b=(await stage.boundingBox())!
  if(browserName==='chromium'){
   const cdp=await page.context().newCDPSession(page)
   const touch=(type:'touchStart'|'touchMove'|'touchEnd',pts:{x:number,y:number,id:number}[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts})
   const x=b.x+b.width*.5,y=b.y+b.height*.45
   await touch('touchStart',[{x:x-25,y,id:1},{x:x+25,y,id:2}])
   await touch('touchMove',[{x:x-55,y,id:1},{x:x+55,y,id:2}])
   await touch('touchEnd',[])
   await expect(world).not.toHaveAttribute('style',before!)
   const zoomed=await world.getAttribute('style')
   await touch('touchStart',[{x:x-20,y,id:1}])
   await touch('touchMove',[{x:x+20,y:y-14,id:1}])
   await touch('touchEnd',[])
   await expect(world).not.toHaveAttribute('style',zoomed!)
   await cdp.detach()
  }else{
   // Native multi-touch injection is Chromium-specific. Verify the same
   // camera through real mouse pointer events and wheel on the other engines.
   await page.mouse.move(b.x+b.width*.25,b.y+b.height*.45)
   await page.mouse.down();await page.mouse.move(b.x+b.width*.55,b.y+b.height*.35,{steps:10});await page.mouse.up()
   await expect(world).not.toHaveAttribute('style',before!)
   await page.mouse.wheel(0,-200)
  }
  await expect.poll(async()=>Number((await arena.locator('.arena-camera-state').innerText()).match(/(\d+)%/)?.[1])).toBeGreaterThan(100)
  const camera=await arena.locator('.arena-camera-state').innerText()
  await page.setViewportSize({width:844,height:390});await fit(page)
  await expect(arena.locator('.arena-camera-state')).toHaveText(camera)
  await page.screenshot({path:info.outputPath('mobile-v2-paisagem.png'),animations:'disabled'})
  await page.setViewportSize({width:390,height:844});await fit(page)
  await expect(arena.locator('.arena-camera-state')).toHaveText(camera)
  await page.evaluate(()=>{const events:string[]=[];(window as any).__dockDebug=events;for(const type of ['pointerdown','pointerup','pointercancel','click'])document.addEventListener(type,e=>{const target=(e.target as Element)?.closest('button');if(target&&target.closest('.arena-mobile-dock'))events.push(type+':'+target.textContent+':'+target.getAttribute('aria-pressed'))},true)})
  await panel(page,'Ações')
  try{
   await expect(button(page,'Ações')).toHaveAttribute('aria-pressed','true')
   await expect(actions(page).getByRole('heading',{name:'Turno de Jogador 1'})).toBeVisible()
  }catch(error){console.log('Estado da doca após rotação:',await page.evaluate(()=>({events:(window as any).__dockDebug,panels:Array.from(document.querySelectorAll('[data-mobile-panel]')).map(x=>x.getAttribute('data-mobile-panel')),dock:document.querySelector('.arena-mobile-dock')?.outerHTML,turn:document.querySelector('.arena-action-zone')?.textContent})));throw error}
 })
})

test('controles de arena são ícones vetoriais e mantêm nomes acessíveis',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('./?modo=local');await page.getByRole('button',{name:'Iniciar partida'}).click()
 const nav=dock(page);for(const name of ['Ações','Cartas','Dados','Jogadores'])await expect(nav.getByRole('button',{name,exact:true}).locator('svg.ui-icon')).toHaveCount(1)
 await expect(page.getByRole('button',{name:'Fechar painel inferior'}).locator('svg.ui-icon')).toHaveCount(1)
 await page.getByRole('button',{name:'Fechar painel inferior'}).click();await button(page,'Dados').click()
 const dialog=page.getByRole('dialog',{name:'Dados do turno'});await expect(dialog.getByRole('button',{name:'Fechar modal'}).locator('svg.ui-icon')).toHaveCount(1)
 await dialog.getByRole('button',{name:'Fechar modal'}).click();await expect(dialog).toHaveCount(0)
})

test.describe('Câmera V3 sem botões',()=>{
 test.use({hasTouch:true})
 for(const [width,height] of [[320,640],[390,844],[844,390]])test('mesa sem barra de câmera · '+width+'x'+height,async({page})=>{
  await startGame(page,width,height);await closeSheet(page);await page.getByRole('button',{name:'Mesa 3D',exact:true}).tap()
  const arena=page.getByRole('region',{name:'Arena de Yggdrasil'}),stage=arena.locator('.arena-stage')
  await expect(arena.getByRole('group',{name:'Controles de câmera'})).toHaveCount(0)
  await expect(arena.locator('.arena-tools,.arena-camera-controls')).toHaveCount(0)
  await stage.press('+');await expect(arena.locator('.arena-camera-state')).toHaveText('40° · 110%')
  await stage.press('ArrowLeft');await stage.press('ArrowDown');await expect(arena.locator('.arena-camera-state')).toHaveText('32° · 110%')
  await stage.press('Home');await expect(arena.locator('.arena-camera-state')).toHaveText('40° · 100%')
  await fit(page);await panel(page,'Ações');await expect(actions(page).getByRole('heading',{name:'Turno de Jogador 1'})).toBeVisible()
 })
 test('toque duplo restaura sem movimentar o guardião',async({page})=>{
  await startGame(page,390,844);await closeSheet(page);await page.getByRole('button',{name:'Mesa 3D',exact:true}).tap()
  const arena=page.getByRole('region',{name:'Arena de Yggdrasil'}),stage=arena.locator('.arena-stage'),pawn=arena.locator('.arena-pawn[data-guardian="1"]')
  const before=await pawn.getAttribute('data-node-id');await stage.press('+')
  const b=(await stage.boundingBox())!;await page.touchscreen.tap(b.x+b.width*.5,b.y+b.height*.45);await page.touchscreen.tap(b.x+b.width*.5,b.y+b.height*.45)
  await expect(arena.locator('.arena-camera-state')).toHaveText('40° · 100%');await expect(pawn).toHaveAttribute('data-node-id',before!)
 })
})
