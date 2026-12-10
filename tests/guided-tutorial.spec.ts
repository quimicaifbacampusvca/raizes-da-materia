import {runGuidedTutorial} from './fixtures/guided-tutorial'
import {test,expect,type Page,type TestInfo} from '@playwright/test'
const dimensions=[[320,568],[390,844],[844,390],[768,1024],[1024,768],[1280,720],[1440,900],[1920,1080]]
async function capture(page:Page,info:TestInfo,name:string){
 await page.locator('.tutorial-workspace img:visible').evaluateAll(async nodes=>{await Promise.all(nodes.map(n=>(n as HTMLImageElement).decode()))})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width+2)
 // Assert the actual layout at each recorded exercise, not only horizontal overflow.
 const geometry=await page.evaluate(()=>{
  const rect=(selector:string)=>document.querySelector(selector)?.getBoundingClientRect()
  const header=rect('.exp-topbar'),top=rect('.tutorial-top'),stage=rect('.tutorial-stage'),coach=rect('.tutorial-coach'),exercise=rect('.tutorial-exercise'),nav=rect('.tutorial-navigation'),dialog=rect('.tutorial-workspace dialog[open]')
  return {headerBottom:header?.bottom??0,topY:top?.top??0,stageBottom:stage?.bottom??0,navY:nav?.top??0,coachRight:coach?.right??0,coachBottom:coach?.bottom??0,exerciseX:exercise?.left??0,exerciseY:exercise?.top??0,dialog:dialog?{x:dialog.x,y:dialog.y,w:dialog.width,h:dialog.height}:null,viewport:{w:innerWidth,h:innerHeight}}
 })
 expect(geometry.topY+2).toBeGreaterThanOrEqual(geometry.headerBottom)
 expect(geometry.navY+2).toBeGreaterThanOrEqual(geometry.stageBottom)
 if(geometry.viewport.w>=768||geometry.viewport.w>geometry.viewport.h)expect(geometry.exerciseX+2).toBeGreaterThanOrEqual(geometry.coachRight)
 else expect(geometry.exerciseY+2).toBeGreaterThanOrEqual(geometry.coachBottom)
 if(geometry.dialog){const d=geometry.dialog;expect(Math.abs(d.x+d.w/2-geometry.viewport.w/2)).toBeLessThanOrEqual(3);expect(Math.abs(d.y+d.h/2-geometry.viewport.h/2)).toBeLessThanOrEqual(3)}
 if(name.includes('dado-raiz')||name.includes('dois-dados')){
  const die=page.locator('.tutorial-exercise .dice-scene.number')
  const face=name.includes('dado-raiz')?'1':'3'
  await expect(die).toHaveAttribute('data-face',face)
  await expect(die.locator('[data-face-index="'+face+'"]')).toBeVisible()
  await expect(die.locator('.dice-face:visible')).toHaveCount(1)
  if(face==='3'){const dir=page.locator('.tutorial-exercise .dice-scene.direction');await expect(dir).toHaveAttribute('data-direction','1');await expect(dir.locator('.dice-face:visible')).toHaveCount(1);await expect(dir.locator('.dice-face:visible')).toContainText('Avanço')}
 }
 // Full-viewport screenshots expose unused space hidden by a full-page crop.
 const viewport=page.viewportSize()!
 if(viewport.width>=1024&&viewport.height>=720&&/p11-0[12]-/.test(name)){
  await expect.poll(()=>page.locator('.tutorial-navigation').evaluate(el=>el.getBoundingClientRect().bottom),{message:'P11: navegação usa a altura disponível'}).toBeGreaterThanOrEqual(viewport.height-45)
  await expect.poll(()=>page.locator('.tutorial-exercise').evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(viewport.height*.45)
 }
 if(viewport.width>=1024&&viewport.height>=720&&name.includes('p11-04-percurso')){
  await expect.poll(()=>page.locator('.tutorial-map>svg').evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(viewport.height*.5)
 }
 if(viewport.width>viewport.height&&viewport.height<=550&&name.includes('p11-06-camara')){
  await expect.poll(()=>page.locator('dialog[open] .chamber-layout').evaluate(el=>{
   const card=el.querySelector('.chamber-flip,.chamber-back-card')
   if(!card)return false
   const r=el.getBoundingClientRect(),c=card.getBoundingClientRect()
   return c.top>=r.top-2&&c.bottom<=r.bottom+2&&c.height>=70
  }),{message:'P11: carta inteira na Câmara em paisagem',timeout:5000}).toBeTruthy()
 }
 await page.screenshot({path:info.outputPath(name+'.png'),animations:'disabled',fullPage:true})
 if(/p11-0[1246]-/.test(name)||name.includes('libras')||name.includes('transformacao'))await page.screenshot({path:info.outputPath(name+'-viewport.png'),animations:'disabled'})
}
for(const [width,height] of dimensions){
 test('Tutorial guiado · percurso completo · '+width+'x'+height,async({page},info)=>{
  test.setTimeout(90000)
  await page.setViewportSize({width,height});await page.goto('./#Tutorial')
  const {tutor,finish}=await runGuidedTutorial(page,name=>capture(page,info,name+'-'+width))
  await finish.click();await expect(page.getByRole('heading',{name:'Jogar',exact:true})).toBeVisible()
  await expect(tutor).toHaveCount(0)
 })
 test('Tutorial guiado · isolamento e reinício · '+width+'x'+height,async({page})=>{
  await page.setViewportSize({width,height});await page.goto('./#Tutorial')
  const tutor=page.getByRole('region',{name:'Etapas do tutorial'})
  const before=await page.evaluate(()=>({local:JSON.stringify(localStorage),session:JSON.stringify(sessionStorage)}))
  await tutor.getByRole('button',{name:'Completar uma família'}).click()
  await tutor.getByRole('button',{name:'Continuar',exact:true}).click()
  await tutor.getByRole('button',{name:/Níðhöggr/}).click()
  await expect(tutor.locator('.tutorial-guardian-preview .guardian-model')).toHaveAttribute('data-model','nidhoggr')
  await expect(tutor.locator('.tutorial-guardian-preview .guardian-model')).toHaveAttribute('data-guardian-finish','ouro-envelhecido')
  await expect(tutor.locator('.tutorial-coach p')).toHaveText('Escolha seu guardião.')
  await tutor.getByRole('button',{name:'Anterior',exact:true}).click()
  await expect(tutor).toHaveAttribute('data-tutorial-step','1')
  await tutor.getByRole('button',{name:'Reiniciar tutorial'}).click()
  await expect(tutor.getByRole('button',{name:'Continuar',exact:true})).toBeDisabled()
  expect(await page.evaluate(()=>({local:JSON.stringify(localStorage),session:JSON.stringify(sessionStorage)}))).toEqual(before)
  await page.goto('./#Jogar')
  await expect(tutor).toHaveCount(0)
  await page.goto('./#Local')
  await expect(page.getByRole('button',{name:'Iniciar partida'})).toBeVisible()
  await expect(page.locator('.tutorial-coach,.tutorial-chamber-hint')).toHaveCount(0)
  await page.goto('./#Tutorial')
  await expect(tutor).toHaveAttribute('data-tutorial-step','1')
  await expect(tutor.getByRole('button',{name:'Continuar',exact:true})).toBeDisabled()
 })
}
