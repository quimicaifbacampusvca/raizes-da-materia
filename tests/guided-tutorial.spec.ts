import {runGuidedTutorial} from './fixtures/guided-tutorial'
import {test,expect,type Page,type TestInfo} from '@playwright/test'
const dimensions=[[320,568],[390,844],[844,390],[768,1024],[1024,768],[1280,720],[1440,900],[1920,1080]]
async function capture(page:Page,info:TestInfo,name:string){
 await page.locator('.tutorial-workspace img:visible').evaluateAll(async nodes=>{await Promise.all(nodes.map(n=>(n as HTMLImageElement).decode()))})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width+2)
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
 if(/p11-0[1246]-/.test(name))await page.screenshot({path:info.outputPath(name+'-viewport.png'),animations:'disabled',fullPage:false})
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
