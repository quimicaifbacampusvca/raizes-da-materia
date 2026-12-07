import {test,expect} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

for(const [width,height] of [[844,390],[390,844],[1440,900]])test('Tela 8 · consulta e prática · '+width+'x'+height,async({page},info)=>{
 await page.setViewportSize({width,height})
 await page.goto('./#Libras')
 const manual=page.getByRole('region',{name:'Manuário audiovisual de Libras'})
 await expect(manual.getByRole('button',{name:'Consultar',exact:true})).toBeVisible()
 const video=manual.locator('video')
 await expect.poll(()=>video.evaluate((v:HTMLVideoElement)=>v.readyState>=2&&v.videoWidth>0),{timeout:20000}).toBeTruthy()
 await page.evaluate(()=>window.scrollTo(0,0))
 const header=(await page.locator('.game-header-lobby').boundingBox())!
 const player=(await video.boundingBox())!, controls=(await manual.locator('.manual-controls').boundingBox())!
 if(width===844){
  const buttons=await page.locator('.game-header-lobby button:visible').evaluateAll(nodes=>nodes.map(n=>({label:n.getAttribute('aria-label')||n.textContent,height:n.getBoundingClientRect().height,width:n.getBoundingClientRect().width})))
  console.log('GEOMETRIA_PAISAGEM '+JSON.stringify({header,player,controls,buttons}))
  await page.screenshot({path:info.outputPath('tela8-geometria-paisagem.png'),animations:'disabled'})
  expect.soft(header.height).toBeLessThanOrEqual(50)
  expect.soft(player.height).toBeGreaterThanOrEqual(180)
  expect.soft(controls.y+controls.height).toBeLessThanOrEqual(height+2)
  expect.soft(buttons.every(b=>b.height>=43.5&&b.width>=43.5)).toBeTruthy()
 }
 if(width===390)expect(player.width).toBeGreaterThan(width*.83)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2)
 const violations=(await new AxeBuilder({page}).include('.manual-workspace').withRules(['color-contrast']).analyze()).violations
 expect(violations).toEqual([])
 await page.screenshot({path:info.outputPath('tela8-consultar-'+width+'.png'),animations:'disabled'})
 await manual.getByRole('button',{name:'Praticar',exact:true}).click()
 await expect(manual.getByRole('radio')).toHaveCount(4)
 await expect.poll(()=>manual.locator('video').evaluate((v:HTMLVideoElement)=>v.readyState>=2),{timeout:20000}).toBeTruthy()
 await page.evaluate(()=>window.scrollTo(0,0))
 await page.screenshot({path:info.outputPath('tela8-praticar-'+width+'.png'),animations:'disabled'})
 const hint=manual.getByRole('button',{name:'Ver pista (carta B)'})
 await hint.click()
 const dialog=manual.getByRole('dialog',{name:'Pista de identificação'})
 await expect(dialog).toBeVisible()
 await expect(dialog.locator('.media-card-art')).toHaveAttribute('data-media-state','ready')
 await page.screenshot({path:info.outputPath('tela8-pista-'+width+'.png'),animations:'disabled'})
 await dialog.getByRole('button',{name:'Fechar pista'}).click()
 await expect(hint).toBeFocused()
})
for(const [width,height] of [[390,844],[1440,900]])test('Tela 9 · referência visual atual · '+width+'x'+height,async({page},info)=>{
 await page.setViewportSize({width,height});await page.goto('./#Treino')
 await expect(page.getByRole('heading',{name:'Treino',exact:true})).toBeVisible()
 await expect(page.getByText(/Qual é o símbolo de /)).toBeVisible()
 await page.screenshot({path:info.outputPath('tela9-atual-'+width+'.png'),animations:'disabled'})
})
