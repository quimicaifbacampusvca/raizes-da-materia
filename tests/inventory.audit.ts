import {test,expect} from '@playwright/test'
import {readyForCapture} from './visual-media'
for(const [width,height] of [[390,844],[1440,900]]) {
 test('Inventário: quatro etapas do tutorial · '+width+'x'+height,async({page},info)=>{
  await page.setViewportSize({width,height});await page.goto('./#Tutorial')
  await expect(page.getByRole('heading',{name:'Tutorial',exact:true})).toBeVisible()
  for(let n=1;n<=4;n++){
   await expect(page.locator('.guide-steps [aria-current=step]')).toHaveText(String(n))
    for(const img of await page.locator('.guide-plate img').all())await expect.poll(()=>img.evaluate((e:HTMLImageElement)=>e.complete&&e.naturalWidth>0&&e.getBoundingClientRect().height>30)).toBeTruthy()
    await readyForCapture(page)
    await page.screenshot({path:info.outputPath('tutorial-etapa-'+n+'-'+width+'.png'),fullPage:true,animations:'disabled'})
   if(n<4)await page.getByRole('button',{name:'Continuar',exact:true}).click()
  }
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
  await card.getByRole('button',{name:'Informações',exact:true}).click()
  await expect(card.getByRole('region',{name:'Informações da carta'})).toBeVisible()
  await page.screenshot({path:info.outputPath('biblioteca-informacoes-'+width+'.png'),animations:'disabled'})
  await card.getByRole('button',{name:'Fechar',exact:true}).click()
  await expect(card).toBeHidden()
 })
}
