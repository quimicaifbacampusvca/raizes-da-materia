import {houses,labels} from '../src/game/yggdrasilV2'
import {test,expect} from '@playwright/test'
import {knowledgeGroups,knowledgePool,duelTargets,resolveDuel} from '../src/game/sanctuaryRules'
const player=(...z:number[])=>({owned:new Set(z)})
test('Conhecimento: primeira visita, família iniciada, sorteio até três únicos e bloqueio de rivais',()=>{
 const ps=[player(),player(3,11)]
 expect(knowledgeGroups(ps,0)).toEqual([1,2,13,14,15,16,17,18])
 ps[0].owned.add(1)
 expect(knowledgeGroups(ps,0)).toEqual([1])
 const pool=knowledgePool(ps,0,1,()=>0.4)
 expect(pool).toHaveLength(3);expect(new Set(pool.map(a=>a.z)).size).toBe(3)
 expect(pool.every(a=>a.group===1&&![1,3,11].includes(a.z))).toBeTruthy()
 expect(knowledgePool(ps,0,14)).toEqual([])
 ps[1].owned.add(19);ps[1].owned.add(37);ps[1].owned.add(55)
 expect(knowledgePool(ps,0,1).map(a=>a.z)).toEqual([87])
 ps[1].owned.add(87);expect(knowledgeGroups(ps,0)).toEqual([])
})
test('Transformação: vitória transfere exatamente um domínio, empate e derrota preservam, proteção expira',()=>{
 const ps=[player(6,14,32,82,114),player(50,1)]
 const protectedUntil=new Map<number,number>()
 expect(duelTargets(ps,0,protectedUntil,1).map(t=>t.atom.z)).toEqual([50])
 expect(resolveDuel(ps,0,1,50,3,3,protectedUntil,1)).toBeFalsy()
 expect(resolveDuel(ps,0,1,50,2,5,protectedUntil,1)).toBeFalsy()
 expect(resolveDuel(ps,0,1,1,6,1,protectedUntil,1)).toBeFalsy()
 expect(resolveDuel(ps,0,1,50,6,1,protectedUntil,1)).toBeTruthy()
 expect(ps[0].owned.has(50)).toBeTruthy();expect(ps[1].owned.has(50)).toBeFalsy()
 ps[1].owned.add(32);ps[0].owned.delete(32)
 expect(duelTargets(ps,1,protectedUntil,1).some(t=>t.atom.z===50)).toBeFalsy()
 expect(duelTargets(ps,1,protectedUntil,2).some(t=>t.atom.z===50)).toBeTruthy()
})
for(const [width,height] of [[1440,900],[1366,768],[390,844],[844,390]])test('Atlas interativo · '+width+'x'+height,async({page},info)=>{
 await page.setViewportSize({width,height})
 await page.goto('./?modo=local')
 await page.getByRole('button',{name:'Iniciar partida'}).click()
 await page.getByRole('navigation',{name:'Tabuleiros'}).getByRole('button',{name:'Atlas periódico'}).click()
 await expect(page.getByRole('img',{name:/Atlas periódico, 0 de 50/})).toBeVisible()
 const art=page.locator('.atlas-original-art');await expect(art).toHaveAttribute('href',/atlas-conquistas\.webp$/)
 await expect(page.locator('svg:has(.atlas-original-art) [data-element]')).toHaveCount(118)
 await expect(page.locator('svg:has(.atlas-original-art) [data-element][data-owner]')).toHaveCount(0)
 const response=await page.request.get(new URL((await art.getAttribute('href'))!,page.url()).href);expect(response.ok()).toBeTruthy();expect((await response.body()).subarray(8,12).toString()).toBe('WEBP')

 const board=page.locator('.lg-atlas-view')
 const cells=board.locator('svg:has(.atlas-original-art) [data-element]')
 await expect(cells).toHaveCount(118)
 await expect(board.locator('[data-element][data-match=true]')).toHaveCount(118)
 await expect(page.getByRole('button',{name:'Consultar domínios'})).toHaveCount(0)
 await expect(page.getByRole('dialog',{name:'Atlas de Domínios'})).toHaveCount(0)
 await page.screenshot({path:info.outputPath('atlas-tabuleiro-'+width+'x'+height+'.png'),animations:'disabled'})
 await board.getByLabel('Filtrar família').selectOption('1')
 await expect(board.locator('[data-element][data-match=true]')).toHaveCount(7)
 await page.screenshot({path:info.outputPath('atlas-familia-'+width+'x'+height+'.png'),animations:'disabled'})
 await board.getByLabel('Filtrar família').selectOption('all')
 await board.getByLabel('Filtrar domínios').selectOption('free')
 await expect(board.locator('[data-element][data-match=true]')).toHaveCount(50)
 await board.getByLabel('Filtrar domínios').selectOption('mine')
 await expect(board.locator('[data-element][data-match=true]')).toHaveCount(0)
 await board.getByLabel('Filtrar domínios').selectOption('rival')
 await expect(board.locator('[data-element][data-match=true]')).toHaveCount(0)
 await board.getByLabel('Filtrar domínios').selectOption('all')
 await board.getByRole('button',{name:'Ampliar Atlas'}).click()
 await expect(board.locator('.board-window')).toHaveClass(/expanded/)
 await board.getByRole('button',{name:'Ver mapa inteiro'}).click()
 await expect(board.locator('.board-window')).not.toHaveClass(/expanded/)
 await page.getByRole('button',{name:'Progresso',exact:true}).click()
 const progress=page.getByRole('region',{name:'Conquistas por família'})
 await expect(progress).toBeVisible()
 await expect(progress.getByRole('progressbar')).toHaveCount(8)
 const selectors=progress.getByRole('navigation',{name:'Consultar conquistas do jogador'}).getByRole('button')
 await expect(selectors).toHaveCount(2)
 await selectors.nth(1).click()
 await expect(selectors.nth(1)).toHaveAttribute('aria-pressed','true')
 const selectedContrast=await selectors.nth(1).evaluate(button=>{
  const luminance=(color:string)=>{const channels=color.match(/[\d.]+/g)!.slice(0,3).map(n=>{const x=Number(n)/255;return x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4});return channels[0]*.2126+channels[1]*.7152+channels[2]*.0722}
  const bg=luminance(getComputedStyle(button).backgroundColor)
  return [...button.querySelectorAll('.expedition-player-name,strong')].map(node=>{const fg=luminance(getComputedStyle(node).color);return (Math.max(bg,fg)+.05)/(Math.min(bg,fg)+.05)})
 })
 expect(selectedContrast).toHaveLength(2)
 expect(Math.min(...selectedContrast)).toBeGreaterThanOrEqual(4.5)
 await expect(progress).toContainText('Nenhuma família iniciada')
 await page.screenshot({path:info.outputPath('tela6-progresso-'+width+'x'+height+'.png'),animations:'disabled'})
 await progress.getByRole('button',{name:'Histórico',exact:true}).click()
 await expect(progress).toContainText('Nenhuma conquista ou duelo registrado')
 await page.screenshot({path:info.outputPath('tela6-historico-'+width+'x'+height+'.png'),animations:'disabled'})
 await progress.getByRole('button',{name:'Famílias',exact:true}).click()
 await expect(progress.getByRole('progressbar')).toHaveCount(8)
 await page.getByRole('button',{name:'Fechar painel',exact:true}).click()
 await page.getByRole('navigation',{name:'Tabuleiros'}).getByRole('button',{name:'Yggdrasil'}).click()
 await expect(board).toBeHidden()

})

test('motor real: santuário do Conhecimento encerra após uma única escolha, acerto ou erro',async({page})=>{
 await page.goto('./?modo=local')
 const results=await page.evaluate(async()=>{
  const url=new URL('src/LocalGame.tsx',document.baseURI).href
  const {createGame}=await import(url)
  const run=(ok:boolean,existing:boolean)=>{
   const game=createGame(2,false,()=>{},['Guardião 1','Guardião 2'])
   if(existing)game.players[0].owned.add(1)
   game.players[0].pos=12
   game.start()
   const saved=Math.random
   Math.random=()=>0
   try{
    game.screen.choices[0].run();game.screen.roll.finish()
    game.screen.choices.find((c:any)=>c.node===13).run()
    const groups=game.screen.choices.map((c:any)=>c.label)
    if(!existing)game.screen.choices.find((c:any)=>c.label==='Grupo 1').run()
    const cards=game.screen.choices.map((c:any)=>c.label)
    game.screen.choices[0].run()
    const investigating=game.screen.investigating
    const group=game.screen.atom.group
    game.screen.choices.find((c:any)=>c.label==='Mestre: revelar resposta').run()
    game.screen.choices.find((c:any)=>c.label===(ok?'Acertou':'Errou')).run()
    if(game.screen.sanctuary.stage!=='summary')throw Error('Resumo da visita ausente')
    if(game.players[0].pos!==13)throw Error('Retorno antes da confirmação')
    game.screen.choices.find((c:any)=>c.label==='Retornar à raiz').run()
    return {groups,cards,investigating,group,position:game.players[0].pos,owned:game.players[0].owned.size,title:game.screen.title,events:game.domainEvents}
   }finally{Math.random=saved}
  }
  return [run(true,true),run(false,false)]
 })
 expect(results[0]).toMatchObject({cards:['Carta 1','Carta 2','Carta 3'],investigating:true,group:1,position:0,owned:2,title:'Fim do turno · Guardião 1'})
 expect(results[1]).toMatchObject({cards:['Carta 1','Carta 2','Carta 3'],investigating:true,group:1,position:0,owned:0,title:'Fim do turno · Guardião 1'})
 expect(results[1].groups).toHaveLength(8)
 expect(results[0].events).toHaveLength(1)
 expect(results[0].events[0]).toMatchObject({kind:'conquest',round:1,actor:0})
 expect(results[1].events).toEqual([])
})
test('motor real: Transformação transfere Sn, não oferece período e verifica vitória ao retornar',async({page})=>{
 await page.goto('./?modo=local')
 const result=await page.evaluate(async()=>{
  const {createGame}=await import(new URL('src/LocalGame.tsx',document.baseURI).href)
  const game=createGame(2,false,()=>{},['Guardião 1','Guardião 2'])
  for(const z of [6,14,32,82,114])game.players[0].owned.add(z)
  game.players[1].owned.add(50)
  game.players[0].pos=29
  game.start()
  const saved=Math.random
  try{
   Math.random=()=>0
   game.screen.choices[0].run();game.screen.roll.finish()
   game.screen.choices.find((c:any)=>c.node===30).run()
   const targets=game.screen.choices.map((c:any)=>c.label)
   game.screen.choices[0].run()
   Math.random=()=>.99;game.screen.choices[0].run()
   Math.random=()=>0;game.screen.choices[0].run()
   const before=game.ended
   const receipt=game.receipt
   game.screen.choices[0].run()
   return {targets,before,receipt,ended:game.ended,position:game.players[0].pos,owned:game.players[0].owned.has(50),rival:game.players[1].owned.has(50),protection:game.protectedUntil.get(50),victory:game.victory,events:game.domainEvents}
  }finally{Math.random=saved}
 })
 expect(result).toMatchObject({targets:['Sn · Guardião 2'],before:false,receipt:'Domínio transferido · Sn',ended:true,position:0,owned:true,rival:false,protection:2,victory:{player:0,group:14},events:[{kind:'duel',round:1,actor:0,defender:1,symbol:'Sn',attack:6,defense:1,won:true}]})
})

test('Origem: ativação automática, duas identificações e retorno após resumo',async({page})=>{
 await page.goto('./?modo=local');const result=await page.evaluate(async()=>{const {createGame}=await import(new URL('src/LocalGame.tsx',document.baseURI).href);const {houses,adjacent}=await import(new URL('src/game/yggdrasilV2.ts',document.baseURI).href);const node=houses.find((h:any)=>h.name==='Origem');const game=createGame(2,false,()=>{},['G1','G2']);game.players[0].pos=adjacent(node.id,-1)[0];game.start();const saved=Math.random;try{Math.random=()=>0;game.screen.choices[0].run();game.screen.roll.finish();game.screen.choices.find((c:any)=>c.node===node.id).run();const family=game.screen.sanctuary.stage;game.screen.choices.find((c:any)=>c.label==='Grupo 1').run();for(let i=0;i<2;i++){game.screen.choices.find((c:any)=>c.label==='Virar carta').run();game.screen.choices.find((c:any)=>c.label==='Mestre: revelar resposta').run();game.screen.choices.find((c:any)=>c.label==='Acertou').run()}const summary=game.screen.sanctuary;game.screen.choices[0].run();return {family,stage:summary.stage,acquired:summary.acquired.length,pos:game.players[0].pos,owned:game.players[0].owned.size}}finally{Math.random=saved}});expect(result).toEqual({family:'family',stage:'summary',acquired:2,pos:0,owned:2})
})

test('partida real: chegada abre o Conhecimento, pausa sem perder seleção e confirma retorno',async({page},info)=>{
 test.setTimeout(90000)
 await page.setViewportSize({width:1440,height:900})
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('./?modo=local');await page.getByRole('button',{name:'Iniciar partida'}).click()
 const actions=page.getByRole('region',{name:'Ações do turno'})
 async function walk(from:number,to:number){
  const distance=to-from
  const roll=actions.getByRole('button',{name:/Lançar (dado numérico|os dois dados)/})
  // Keep the deterministic RNG active through the synchronous DOM click
  // and React's delegated handler, restoring it only after click() returns.
  // Native pointer-driven dispatch may run microtasks between listeners.
  await expect(roll).toBeVisible()
  await expect(roll).toBeEnabled()
  await roll.evaluate((el,n)=>{
   const original=Math.random
   try{Math.random=()=>(n-.5)/6;(el as HTMLButtonElement).click()}
   finally{Math.random=original}
  },distance)
  // A fixed 6 on the direction die means free choice, not forced advance.
  if(from!==0&&distance===6){
   await expect(actions.getByRole('heading',{name:'Escolha o sentido',exact:true})).toBeVisible()
   await actions.getByRole('button',{name:'↑ Avançar',exact:true}).click()
  }
  await expect(actions.getByRole('heading',{name:/Movimentação · Jogador/})).toBeVisible()
  for(let id=from+1;id<=to;id++){
   await expect(actions).toContainText((to-id+1)+' movimento(s) restante(s)')
   const target=actions.getByRole('button',{name:'Casa '+(id+1)+' · '+(houses[id].name||labels[houses[id].kind]),exact:true})
   await expect(target,'Destino obrigatório: casa '+(id+1)+' de '+(from+1)+' até '+(to+1)).toBeVisible()
   await target.click()
  }
 }
 for(const [from,to] of [[0,6],[0,6],[6,12],[6,12]]){await walk(from,to);await actions.getByRole('button',{name:'Próximo jogador'}).click()}
 await walk(12,13)
 const modal=page.locator('dialog.sanctuary-modal')
 await expect(modal).toBeVisible()
 await expect(modal.locator('[data-stage=family]')).toHaveCount(1)
 await expect(modal.getByRole('img',{name:'Arte do Santuário Conhecimento'})).toBeVisible()
 await expect(page.getByRole('button',{name:'Receber benefício'})).toHaveCount(0)
 await modal.getByRole('button',{name:'Grupo 1',exact:true}).click()
 await expect(modal.getByRole('group',{name:'Cartas ocultas'}).getByRole('button')).toHaveCount(3)
 await expect.poll(()=>modal.locator('.knowledge-cards img').evaluateAll(nodes=>nodes.length===3&&nodes.every(n=>(n as HTMLImageElement).naturalWidth===949&&(n as HTMLImageElement).naturalHeight===1573))).toBeTruthy()
 await page.screenshot({path:info.outputPath('conhecimento-versos-oficiais.png'),animations:'disabled'})
 await modal.getByRole('button',{name:'Fechar modal'}).click()
 await actions.getByRole('button',{name:'Abrir santuário'}).click()
 await expect(modal.getByRole('group',{name:'Cartas ocultas'}).getByRole('button')).toHaveCount(3)
 await modal.getByRole('button',{name:'Carta 1',exact:true}).click()
 const chamber=page.locator('dialog.chamber-modal')
 await chamber.getByRole('button',{name:'Mestre: revelar resposta'}).click()
 await chamber.getByRole('button',{name:'Acertou',exact:true}).click()
 await expect(modal.locator('[data-stage=summary]')).toHaveCount(1)
 await expect(modal.locator('.sanctuary-acquired img')).toHaveCount(1)
 await modal.getByRole('button',{name:'Retornar à raiz'}).click()
 await expect(modal).toHaveCount(0)
 await expect(actions.getByRole('heading',{name:'Fim do turno · Jogador 1'})).toBeVisible()
 await expect(page.locator('.board-model-token[data-guardian="1"]')).toHaveAttribute('data-node-id','0')
 await page.getByRole('button',{name:'Progresso',exact:true}).click()
 const progress=page.getByRole('region',{name:'Conquistas por família'})
 await expect(progress.getByRole('progressbar',{name:'Progresso do grupo 1',exact:true})).toHaveAttribute('value','1')
 await expect(progress.locator('[data-group="1"]')).toHaveAttribute('data-nearest','true')
 await page.screenshot({path:info.outputPath('tela6-progresso-conquista.png'),animations:'disabled'})
 await progress.getByRole('button',{name:'Histórico',exact:true}).click()
 await expect(progress.locator('.expedition-history li')).toHaveCount(1)
 await expect(progress.locator('.expedition-history li')).toContainText('Conquista')
 await expect(progress.locator('.expedition-history li')).toContainText('Jogador 1')
 await page.screenshot({path:info.outputPath('tela6-historico-conquista.png'),animations:'disabled'})
 await page.getByRole('button',{name:'Fechar painel',exact:true}).click()
})

for(const [width,height] of [[1440,900],[390,844],[844,390]])test('Tela 6 · resultado final · '+width+'x'+height,async({page},info)=>{
 await page.setViewportSize({width,height})
 await page.goto('./?modo=local')
 await page.getByRole('button',{name:'Iniciar partida'}).click()
 // Component-level fixture, mounted on the actual themed arena. The engine's
 // victory condition is separately verified by the real transformation test.
 await page.evaluate(async()=>{const {mountResultFixture}=await import(new URL('tests/fixtures/expedition-result.tsx',document.baseURI).href);mountResultFixture()})
 const modal=page.getByRole('dialog',{name:'Expedição concluída'})
 await expect(modal).toBeVisible()
 await expect(modal.getByRole('heading',{name:'Guardião 1',exact:true})).toBeVisible()
 await expect(modal).toContainText('Grupo 14 · 6/6 · Rodada 5')
 await expect(modal.locator('.expedition-winning-elements span')).toHaveCount(6)
 await expect(modal.locator('.expedition-final-players>div')).toHaveCount(2)
 await expect(modal.locator('[data-winner=true]')).toHaveCount(1)
 const fits=await modal.evaluate(el=>el.scrollWidth<=el.clientWidth+2)
 expect(fits).toBeTruthy()
 const close=modal.getByRole('button',{name:'Fechar modal'})
 await close.focus()
 await expect(close).toBeFocused()
 const focusContrast=await close.evaluate(el=>{
  const lum=(s:string)=>{const c=s.match(/[\d.]+/g)!.slice(0,3).map(n=>{const x=Number(n)/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});return .2126*c[0]+.7152*c[1]+.0722*c[2]}
  const bg=lum(getComputedStyle(el).backgroundColor),fg=lum(getComputedStyle(el.querySelector('svg')!).color)
  return (Math.max(bg,fg)+.05)/(Math.min(bg,fg)+.05)
 })
 expect(focusContrast).toBeGreaterThanOrEqual(4.5)
 if(width===844){
  const winner=await modal.locator('.expedition-winner').boundingBox(),others=await modal.locator('.expedition-final-players').boundingBox()
  expect(winner).not.toBeNull();expect(others).not.toBeNull()
  expect(others!.x).toBeGreaterThanOrEqual(winner!.x+winner!.width-1)
  const buttons=await modal.locator('.expedition-result-actions button').evaluateAll(nodes=>nodes.map(el=>{const r=el.getBoundingClientRect();const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.bottom<=window.innerHeight&&r.top>=0&&!!hit&&(hit===el||el.contains(hit))}))
  expect(buttons).toEqual([true,true])
 }
 await page.screenshot({path:info.outputPath('tela6-resultado-'+width+'x'+height+'.png'),animations:'disabled'})
 await modal.getByRole('button',{name:'Consultar progresso'}).click()
 await expect(modal).toHaveCount(0)
 await expect(page.locator('[data-result-fixture]')).toHaveAttribute('data-action','progress')
})
