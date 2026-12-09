import {test,expect} from '@playwright/test'
for(const width of [320,390,442,768,1280,1366,1440,1649,1920]){
 test('Início remodelado · '+width,async({page},info)=>{
  test.setTimeout(60000)
  await page.setViewportSize({width,height:width===320?640:width===442?916:width===1280?720:width===1649?854:width===1366?768:width===1920?1080:width<768?844:900})
  await page.goto('./#In%C3%ADcio')
  const stage=page.getByRole('region',{name:'Expedição de Yggdrasil'})
  await expect(stage.getByRole('heading',{name:'Raízes da Matéria',exact:true})).toBeVisible()
  const fan=stage.locator('.deck-fixed-fan'),section=stage.locator('.deck-showcase'),cards=fan.locator('button[data-slot]')
  if(width<=800){
   const compact=section.locator('.mobile-deck-row'),preview=compact.getByRole('button',{name:'Prévia',exact:true})
   await expect(compact).toBeVisible()
   await expect(compact.getByRole('button',{name:/Baralhos.*136 cartas/})).toBeVisible()
   await expect(preview).toHaveAttribute('aria-expanded','false')
   await expect(fan).toBeHidden()
   await preview.click()
   await expect(compact.getByRole('button',{name:'Recolher',exact:true})).toHaveAttribute('aria-expanded','true')
  }else{await expect(section.locator('.mobile-deck-row')).toBeHidden()}
  await expect(cards).toHaveCount(5)
  await expect(fan.locator('img[data-face="front"]')).toHaveCount(5)
  for(const card of await cards.all())await expect(card).toBeVisible()
  expect(await fan.locator('img').evaluateAll(imgs=>imgs.every(i=>!(i as HTMLImageElement).src.includes('-back.')))).toBeTruthy()
  await expect.poll(()=>fan.locator('img').evaluateAll(imgs=>imgs.every(i=>(i as HTMLImageElement).complete&&(i as HTMLImageElement).naturalWidth>0))).toBeTruthy()
  const slots=await cards.evaluateAll(nodes=>nodes.map(n=>[n.getAttribute('data-deck'),n.getAttribute('data-slot')]))
  expect(new Set(slots.map(s=>s[0])).size).toBe(5)
  await expect(cards.nth(2)).toHaveAttribute('data-highlighted','true')
  await cards.nth(0).hover();await expect(cards.nth(0)).toHaveAttribute('data-highlighted','true')
  await cards.nth(0).click();await expect(cards.nth(0)).toHaveAttribute('aria-pressed','true')
  await cards.nth(4).click();await expect(cards.nth(4)).toHaveAttribute('aria-pressed','true')
  await cards.nth(2).click();await expect(cards.nth(2)).toHaveAttribute('aria-pressed','true')
  expect(await cards.evaluateAll(nodes=>nodes.map(n=>[n.getAttribute('data-deck'),n.getAttribute('data-slot')]))).toEqual(slots)
  await expect(section.getByRole('button',{name:/Pausar|Reproduzir|Carta anterior|Próxima carta/})).toHaveCount(0)
  const opener=section.getByRole('button',{name:/Baralhos —/})
  if(width>=801){
   await expect.poll(async()=>fan.evaluate(el=>{
    const r=el.getBoundingClientRect(),buttons=Array.from(el.querySelectorAll('button[data-slot]')).map(i=>i.getBoundingClientRect())
    return (Math.max(...buttons.map(i=>i.right))-Math.min(...buttons.map(i=>i.left)))/r.width
   })).toBeGreaterThan(.78)
  }
  await expect(section.locator('.deck-free-open')).toHaveCSS('background-color','rgba(0, 0, 0, 0)')
  await expect(opener).toContainText('Ver todas as cartas')
  await expect(opener).toContainText('136 cartas')
  await expect(section.locator('.deck-free-open')).toHaveCSS('border-top-width','0px')
  await expect(section.locator('.deck-preview-info')).toBeVisible()
  const fanBox=(await fan.boundingBox())!,centerBox=(await cards.nth(2).boundingBox())!
  expect(Math.abs((fanBox.x+fanBox.width/2)-(centerBox.x+centerBox.width/2))).toBeLessThan(5)
  for(const name of [/Jogar —/,/Baralhos —/]){
   const btn=stage.getByRole('button',{name})
   await expect(btn).toBeVisible()
   expect((await btn.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  }
  await expect(stage.locator('.home-identity-mark img')).toBeVisible()
  const header=page.locator('.exp-topbar')
  await expect(header.getByRole('button',{name:'Raízes da Matéria — início'})).toHaveCount(0)
  await expect(header.getByRole('button',{name:'Regras',exact:true})).toHaveCount(0)
  await expect(header.getByRole('button',{name:'Menu',exact:true})).toBeVisible()
  await expect(header.locator('.gh-title')).toHaveText('Raízes da Matéria')
  await expect(header.getByRole('button',{name:'Acessibilidade',exact:true})).toHaveCount(0)
  await expect(header.getByRole('button',{name:'Configurações',exact:true})).toHaveCount(0)
  const alpha=await stage.locator('.raizes-brand-hero').evaluate((el:HTMLImageElement)=>{const canvas=document.createElement('canvas');canvas.width=el.naturalWidth;canvas.height=el.naturalHeight;const ctx=canvas.getContext('2d')!;ctx.drawImage(el,0,0);const center=ctx.getImageData(16,16,96,96).data;let holes=0;for(let i=3;i<center.length;i+=4)if(center[i]<240)holes++;return {corner:ctx.getImageData(0,0,1,1).data[3],holes}})
  expect(alpha.corner).toBeLessThan(10)
  expect(alpha.holes).toBe(0)
  await expect(stage.locator('.home-identity-copy h2')).toBeVisible()
  if(width===1440){
   const identity=(await stage.locator('.home-identity-v4').boundingBox())!,decks=(await stage.locator('.home-decks-v4').boundingBox())!,play=(await stage.locator('.home-play-v4').boundingBox())!,shortcuts=(await stage.locator('.home-shortcuts-v4').boundingBox())!
   expect(identity.x).toBeLessThan(play.x);expect(decks.y).toBeGreaterThan(identity.y);expect(shortcuts.y).toBeGreaterThan(play.y)
  }
  if(width<800){const play=(await stage.locator('.home-play-v4').boundingBox())!,decks=(await stage.locator('.home-decks-v4').boundingBox())!;expect(play.y).toBeLessThan(decks.y)}
  if(width<=800){
   await page.screenshot({path:info.outputPath('inicio-previa-'+width+'.png'),fullPage:true,animations:'disabled'})
   const compact=section.locator('.mobile-deck-row')
   await compact.getByRole('button',{name:'Recolher',exact:true}).click()
   await expect(fan).toBeHidden()
   await expect(compact.getByRole('button',{name:'Prévia',exact:true})).toHaveAttribute('aria-expanded','false')
  }
  const quick=page.getByRole('navigation',{name:'Acessos rápidos'})
  for(const name of ['Atlas','Libras','Materiais','Regras']){
   const button=quick.getByRole('button',{name:new RegExp(name)})
   await expect(button).toBeVisible()
   expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44)
   await expect(button.locator('.home-quick-icon svg')).toHaveCount(1)
  }
  await expect(quick.locator('.home-shortcut-art')).toHaveCount(4)
  if(width<=800){
   const rows=await quick.getByRole('button').all()
   let previousBottom=0
   for(const row of rows){
    const r=(await row.boundingBox())!,art=(await row.locator('.home-shortcut-art').boundingBox())!,copy=(await row.locator('.home-quick-copy').boundingBox())!
    expect(r.y).toBeGreaterThanOrEqual(previousBottom-1);previousBottom=r.y+r.height
    expect(r.height).toBeGreaterThanOrEqual(48);expect(r.height).toBeLessThanOrEqual(94)
    expect(art.x).toBeLessThan(copy.x)
   }
   const deck=(await section.locator('.mobile-deck-row').getByRole('button',{name:/Baralhos.*136 cartas/}).boundingBox())!
   expect(deck.height).toBeLessThanOrEqual(135)
   // The current compact homepage allows ordinary vertical scrolling on short phones.
   expect(previousBottom+await page.evaluate(()=>window.scrollY)).toBeLessThanOrEqual(await page.evaluate(()=>document.documentElement.scrollHeight)+2)
  }
  await expect.poll(async()=>stage.locator('img').evaluateAll(imgs=>imgs.every(i=>(i as HTMLImageElement).complete&&(i as HTMLImageElement).naturalWidth>0))).toBeTruthy()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2)
  // Compact phone windows may scroll vertically; every control must remain
  // reachable and inside the document, never clipped to the viewport.
  if(width>=1051){
   const occupancy=await stage.evaluate(el=>{
    const header=document.querySelector('.exp-topbar')!.getBoundingClientRect(),box=el.getBoundingClientRect()
    const left=el.querySelector('.deck-library-entry')!.getBoundingClientRect(),right=el.querySelector('.home-shortcuts-v4')!.getBoundingClientRect()
    return {width:box.width/innerWidth,height:box.height/(innerHeight-header.bottom),bottom:Math.abs(left.bottom-right.bottom)}
   })
   expect(occupancy.width).toBeGreaterThan(.90)
   expect(occupancy.height).toBeGreaterThan(.90)
   expect(occupancy.bottom).toBeLessThanOrEqual(4)
  }
  const fullHeight=await page.evaluate(()=>document.documentElement.scrollHeight)
  if(width>=801)expect(fullHeight).toBeLessThanOrEqual(page.viewportSize()!.height+2)
  for(const item of await stage.locator('button').all()){
   const r=await item.boundingBox();if(r)expect(r.y+r.height+await page.evaluate(()=>window.scrollY)).toBeLessThanOrEqual(fullHeight+2)
  }
  await page.screenshot({path:info.outputPath('inicio-v9-'+width+'.png'),fullPage:true,animations:'disabled'})
  await expect(page.getByRole('button',{name:/Mesa local|Mesa online|Sala online/})).toHaveCount(0)
  await page.getByRole('button',{name:'Menu',exact:true}).click()
  await expect(page.getByRole('navigation',{name:'Navegação principal'}).getByRole('button',{name:/Mesa local|Mesa online|Sala online/})).toHaveCount(0)
  await page.getByRole('button',{name:'Fechar menu',exact:true}).click()
  await stage.getByRole('button',{name:/Jogar —/}).click()
  await expect(page.getByRole('heading',{name:'Jogar',exact:true})).toBeVisible()
  const returnToHome=page.locator('.game-header-unified').getByRole('button',{name:'Voltar',exact:true})
  await expect(returnToHome).toBeVisible()
  await returnToHome.click()
  await expect(page.locator('main')).toHaveAttribute('data-page','Início')
  await stage.getByRole('button',{name:/Jogar —/}).click()
  await expect(page.getByRole('heading',{name:'Jogar',exact:true})).toBeVisible()
  const modes=page.getByRole('region',{name:'Escolher modalidade'})
  await expect(modes.locator('.journey-mode-card')).toHaveCount(3)
  expect(await modes.locator('.journey-mode-card').evaluateAll(cards=>cards.map(c=>c.getAttribute('data-mode')))).toEqual(['Local','Online','Tutorial'])
  for(const card of await modes.locator('.journey-mode-card').all()){
   await expect(card).toBeVisible()
   expect((await card.boundingBox())!.height).toBeGreaterThanOrEqual(48)
   await expect(card.locator('.journey-art')).toBeVisible()
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2)
  await expect.poll(async()=>modes.locator('img').evaluateAll(images=>images.every(img=>(img as HTMLImageElement).complete&&(img as HTMLImageElement).naturalWidth>0))).toBeTruthy()
  await page.screenshot({path:info.outputPath('jogar-'+width+'.png'),fullPage:true,animations:'disabled'})
  if(width===1440){
   const first=modes.locator('.journey-mode-card').first(),r=(await first.boundingBox())!
   await page.mouse.move(r.x+r.width*.8,r.y+r.height*.25)
   await expect.poll(()=>first.evaluate(el=>el.style.getPropertyValue('--card-ry'))).not.toBe('0deg')
   await page.screenshot({path:info.outputPath('jogar-hover-'+width+'.png'),fullPage:true,animations:'disabled'})
   await page.mouse.move(1,1)
   await expect.poll(()=>first.evaluate(el=>el.style.getPropertyValue('--card-ry'))).toBe('0deg')
   await page.emulateMedia({reducedMotion:'reduce'})
   await first.hover()
   await expect(first).toHaveCSS('transform','none')
  }
  await page.getByRole('button',{name:/Mesa local/}).click()
  await page.getByRole('button',{name:'Yggdrasil',exact:true}).click();await page.getByRole('button',{name:'Continuar com Yggdrasil',exact:true}).click();
  await expect(page.getByRole('button',{name:'Iniciar partida'})).toBeVisible()
  await page.goto('./#In%C3%ADcio')
  await stage.getByRole('button',{name:/Jogar —/}).click()
  await page.getByRole('button',{name:/Mesa online/}).click()
  await page.getByRole('button',{name:'Yggdrasil',exact:true}).click();await page.getByRole('button',{name:'Continuar com Yggdrasil',exact:true}).click();
  await expect(page.getByRole('region',{name:'Preparação da partida'}).getByRole('heading',{name:width>=1100?'Criar partida':'Configurar partida',exact:true})).toBeVisible()
 })
}
