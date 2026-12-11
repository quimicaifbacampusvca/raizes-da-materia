import {runGuidedTutorial} from './fixtures/guided-tutorial'
import {test,expect} from '@playwright/test'
import {readyForCapture} from './visual-media'
for(const [width,height] of [[390,844],[1440,900]]) {
 test('Inventário: quatro etapas do tutorial · '+width+'x'+height,async({page},info)=>{
  await page.setViewportSize({width,height});await page.goto('./#Tutorial')
  await expect(page.getByRole('heading',{name:'Tutorial',exact:true})).toBeVisible()
  // Keep the historical test title/path for the 295-image manifest. Pair by subject, not ordinal.
  test.setTimeout(150000)
  const historical:Record<string,number>={'p11-02-guardiao':1,'p11-03-dois-dados':2,'p11-06-camara-a':3,'p11-10-conclusao':4}
  await runGuidedTutorial(page,async name=>{
   const n=historical[name]
   if(n===undefined)return
   await readyForCapture(page)
   await page.screenshot({path:info.outputPath('tutorial-etapa-'+n+'-'+width+'.png'),fullPage:true,animations:'disabled'})
  })
  await page.getByRole('button',{name:'Escolher partida',exact:true}).click()
  await expect(page.getByRole('region',{name:'Escolher modalidade'})).toBeVisible()
 })
 test('Inventário: detalhes de carta · '+width+'x'+height,async({page},info)=>{
  await page.setViewportSize({width,height});await page.goto('./#Cartas')
  await page.getByRole('button',{name:'Hidrogênio — Conquista (A)',exact:true}).click()
  const card=page.getByRole('dialog',{name:'Hidrogênio — Conquista (A)',exact:true})
  await expect(card).toBeVisible()
  await expect.poll(()=>card.locator('.library-art-scroll img').evaluate((e:HTMLImageElement)=>e.complete&&e.naturalWidth>0)).toBeTruthy()
  await page.screenshot({path:info.outputPath('biblioteca-detalhe-'+width+'.png'),animations:'disabled'})
  await card.getByRole('button',{name:'Ampliar',exact:true}).click()
  await page.screenshot({path:info.outputPath('biblioteca-ampliada-'+width+'.png'),animations:'disabled'})
  await card.getByRole('button',{name:'Reduzir',exact:true}).click()
  await expect(card.getByRole('button',{name:'Informações',exact:true})).toHaveCount(0)
  await card.getByRole('button',{name:'Libras',exact:true}).click()
  await expect(card.locator('video')).toBeVisible()
  await expect.poll(()=>card.locator('video').evaluate((v:HTMLVideoElement)=>v.readyState>=2&&v.videoWidth>0),{timeout:20000}).toBe(true)
  await page.screenshot({path:info.outputPath('biblioteca-libras-'+width+'.png'),animations:'disabled'})
  await card.getByRole('button',{name:'Libras',exact:true}).click()
  await expect(card.locator('video')).toHaveCount(0)
  await card.getByRole('button',{name:'Fechar',exact:true}).click()
  await expect(card).toBeHidden()
 })
}
