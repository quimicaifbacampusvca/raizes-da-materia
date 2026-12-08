import {test,expect,type Page} from '@playwright/test'
async function decodedHome(page:Page){
 const home=page.getByRole('region',{name:'Expedição de Yggdrasil'})
 await home.locator('img:visible').evaluateAll(async nodes=>{await Promise.all((nodes as HTMLImageElement[]).map(img=>img.decode()))})
 await page.evaluate(async()=>{await document.fonts.ready;await new Promise<void>(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))})
 return home
}
for(const [width,height] of [[320,640],[390,844],[667,375],[1440,900]]){
 test('Captura 001 · Início · '+width+'x'+height,async({page},info)=>{
  await page.setViewportSize({width,height})
  await page.goto('./#In%C3%ADcio')
  const home=page.getByRole('region',{name:'Expedição de Yggdrasil'})
  await expect(home.getByRole('heading',{name:'Raízes da Matéria',exact:true})).toBeVisible()
  await decodedHome(page)
  const header=page.locator('.exp-topbar'),profile=header.getByRole('button',{name:'Abrir perfil'})
  await expect(profile).toBeVisible()
  const h=(await header.boundingBox())!,p=(await profile.boundingBox())!
  expect(p.width).toBeGreaterThanOrEqual(44)
  expect(p.height).toBeGreaterThanOrEqual(44)
  expect(p.x).toBeGreaterThanOrEqual(h.x-1)
  expect(p.x+p.width).toBeLessThanOrEqual(h.x+h.width+1)
  const play=home.getByRole('button',{name:/Jogar —/}),quick=home.getByRole('navigation',{name:'Acessos rápidos'})
  await expect(play).toBeVisible();await expect(quick.getByRole('button')).toHaveCount(4)
  for(const name of ['Atlas','Libras','Materiais','Regras'])await expect(quick.getByRole('button',{name:new RegExp(name)})).toBeVisible()
  const fan=home.locator('.deck-fixed-fan')
  if(width<=800){
   await expect(fan).toBeHidden()
   await page.screenshot({path:info.outputPath('001-inicio-'+width+'x'+height+'.png'),fullPage:true,animations:'disabled'})
   await home.getByRole('button',{name:'Prévia',exact:true}).click()
  }
  await expect(fan.locator('button[data-slot]')).toHaveCount(5)
  await expect(fan.locator('button[data-slot]').nth(2)).toHaveAttribute('data-highlighted','true')
  await decodedHome(page)
  await expect(fan.locator('img')).toHaveCount(5)
  expect(await fan.locator('img').evaluateAll(nodes=>nodes.every(n=>(n as HTMLImageElement).naturalWidth>0))).toBeTruthy()
  const library=home.getByRole('button',{name:/Baralhos —/})
  await expect(library).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2)
  if(width===1440){
   const identity=(await home.locator('.home-identity-v4').boundingBox())!,decks=(await home.locator('.home-decks-v4').boundingBox())!,game=(await play.boundingBox())!,links=(await quick.boundingBox())!
   expect(identity.x).toBeLessThan(game.x)
   expect(decks.y).toBeGreaterThan(identity.y)
   expect(links.y).toBeGreaterThan(game.y)
   expect(await page.evaluate(()=>document.documentElement.scrollHeight)).toBeLessThanOrEqual(height+2)
  }
  await page.screenshot({path:info.outputPath('001-inicio-'+width+'x'+height+(width<=800?'-leque':'')+'.png'),fullPage:true,animations:'disabled'})
  await library.click()
  await expect(page.getByRole('heading',{name:'Biblioteca de cartas',exact:true})).toBeVisible()
  await page.goto('./#In%C3%ADcio')
  await play.click()
  await expect(page.getByRole('region',{name:'Escolher modalidade'})).toBeVisible()
 })
}
