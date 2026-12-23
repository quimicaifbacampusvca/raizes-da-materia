import {runGuidedTutorial} from './fixtures/guided-tutorial'
import {test,expect,type Page,type TestInfo} from '@playwright/test'
import {writeFile} from 'node:fs/promises'
import {readyForCapture,visualMedia} from './visual-media'
import {mockBackend} from './fixtures/online-room'

const sizes=[[320,568],[320,640],[360,640],[360,800],[720,1280],[390,844],[428,926],[768,1024],[667,375],[844,390],[800,600],[1024,768],[1280,720],[1366,768],[1440,900],[1920,1080]]
async function evidence(page:Page,info:TestInfo,name:string){
  const result=await readyForCapture(page)
  await writeFile(info.outputPath(name+'.json'),JSON.stringify(result))
  await page.screenshot({path:info.outputPath(name+'.png'),animations:'disabled'})
}
for (const [width,height] of [[667,375],[768,1024],[801,500]]) {
  test('Entrada online mantém os dois controles com largura útil · '+width+'x'+height, async ({page}, info) => {
    await page.setViewportSize({width,height})
    await mockBackend(page,false)
    await page.goto('./#Online')
    const grid=page.locator('.prep-entry-grid')
    const modes=grid.getByRole('navigation',{name:'Acesso à sala'})
    await expect(grid.getByRole('button',{name:'Criar sala multiplayer'})).toBeEnabled()
    const gridBox=(await grid.boundingBox())!
    for (const [form,label] of [['create','Criar sala'],['join','Entrar por convite']]) {
      const choice=modes.getByRole('button',{name:label,exact:true})
      await expect(choice).toBeVisible()
      const buttonBox=(await choice.boundingBox())!
      // Keep the 44px requirement strict; the entry controls reserve 45px to absorb subpixel rounding.
      expect(buttonBox.width).toBeGreaterThanOrEqual(44)
      expect(buttonBox.height).toBeGreaterThanOrEqual(44)
      await expect.poll(()=>choice.evaluate(el=>parseFloat(getComputedStyle(el).minHeight))).toBeGreaterThanOrEqual(45)
      await choice.focus()
      await page.keyboard.press('Enter')
      await expect(choice).toHaveAttribute('aria-pressed','true')
      const card=grid.locator('[data-form="'+form+'"]')
      await expect(card).toBeVisible()
      for (const element of [modes,card]) {
        const box=(await element.boundingBox())!
        expect(Math.abs(box.x-gridBox.x)).toBeLessThanOrEqual(1)
        expect(Math.abs(box.width-gridBox.width)).toBeLessThanOrEqual(1)
      }
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
      await readyForCapture(page)
      await page.screenshot({path:info.outputPath('P06-entrada-'+form+'-'+width+'x'+height+'.png'),fullPage:true,animations:'disabled'})
    }
  })
}
for(const [width,height] of sizes){
  test('Mapa e painel ocupam regiões independentes · '+width+'x'+height,async({page},info)=>{
    await page.setViewportSize({width,height})
    await page.goto('./?modo=local')
    await page.getByRole('button',{name:'Iniciar partida'}).click()
    const board=page.locator('.lg-main-board'),panel=page.locator('.lg-turn-sidebar')
    for(const [label,button] of [['árvore','Yggdrasil'],['Atlas','Atlas periódico']]){
      await page.getByRole('navigation',{name:'Tabuleiros'}).getByRole('button',{name:button,exact:true}).click()
      const dock=page.getByRole('navigation',{name:'Doca da arena'})
      if(await dock.isVisible())await dock.getByRole('button',{name:'Ações',exact:true}).click()
      await expect(panel).toBeVisible()
      if(width<900&&height>width){
        await expect(board).toBeHidden();await evidence(page,info,'P02-acoes-centrais-'+width+'x'+height)
        await page.getByRole('navigation',{name:'Tabuleiros'}).getByRole('button',{name:button,exact:true}).click()
        await expect(panel).toBeHidden()
      }else{
        const a=(await board.boundingBox())!,b=(await panel.boundingBox())!
        expect(Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x)<=1||Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y)<=1).toBeTruthy()
      }
      const map=page.getByRole('region',{name:label,exact:true})
      await expect(map).toBeInViewport()
      await expect.poll(()=>map.evaluate(el=>{
        const svg=el.querySelector('svg')!,matrix=svg.getScreenCTM()
        if(!matrix)return 0
        const {width:w,height:h}=svg.viewBox.baseVal
        return Math.min(w*matrix.a,h*matrix.d)
      })).toBeGreaterThan(50)
      if(label==='Atlas')await expect(map.locator('[data-element]')).toHaveCount(118)
      await evidence(page,info,'P'+(label==='Atlas'?'03-atlas':'02-arvore')+'-'+width+'x'+height)
    }
  })
}
for(const [width,height] of [[390,844],[667,375],[1440,900]]){
  test('Mídia antes e depois da decodificação · '+width+'x'+height,async({page},info)=>{
    const errors:string[]=[],network:string[]=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('requestfailed',r=>{if(r.resourceType()==='image')network.push(r.url()+' '+r.failure()?.errorText)})
    await page.setViewportSize({width,height})
    for(const [route,art] of [['Jogar','.play-local-scene img'],['História','.history-page img, .history-cover img, .history-collection img'],['Materiais','.exp-materials img']]){
      await page.goto('./#'+encodeURIComponent(route),{waitUntil:'domcontentloaded'})
      const target=route==='História'?page.locator('.exp-content img').first():page.locator(art).first()
      await expect(target).toBeVisible()
      const name='P01-'+route+'-'+width+'x'+height
      const before=await visualMedia(page,false)
      await page.screenshot({path:info.outputPath(name+'-entrada.png'),animations:'disabled'})
      const after=await readyForCapture(page)
      await expect.poll(()=>target.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0&&img.getBoundingClientRect().width>35)).toBeTruthy()
      await page.screenshot({path:info.outputPath(name+'-pronta.png'),animations:'disabled'})
      await writeFile(info.outputPath(name+'.json'),JSON.stringify({before,after,errors,network}))
    }
    expect(errors).toEqual([]);expect(network).toEqual([])
  })
}
test('Preferências, convite e tutorial têm retorno e contexto',async({page},info)=>{
  test.setTimeout(90000)
  await page.setViewportSize({width:390,height:844})
  await page.goto('./#Perfil')
  await page.getByLabel('Nome de exibição',{exact:true}).fill('Aruã')
  await page.getByRole('button',{name:/Ratatoskr/}).click()
  await page.reload()
  await expect(page.getByLabel('Nome de exibição',{exact:true})).toHaveValue('Aruã')
  await expect(page.locator('.gh-profile')).toHaveAttribute('title','Aruã')
  await expect(page.locator('.gh-profile svg')).toHaveAttribute('aria-label',/Ratatoskr/)
  await evidence(page,info,'P12-perfil-390x844')
  await page.goto('./#Configurações')
  const preferences=page.getByRole('button',{name:'Ajustar acessibilidade'})
  await preferences.click();await expect(page.getByRole('dialog',{name:'Acessibilidade'})).toBeVisible()
  await page.keyboard.press('Escape');await expect(preferences).toBeFocused()
  await page.goto('./#Amigos')
  await page.getByLabel('Código da sala de um amigo').fill('codigo-invalido')
  await page.getByRole('button',{name:'Entrar por convite',exact:true}).click()
  await expect(page.getByRole('alert')).toBeVisible();await evidence(page,info,'P06-convite-invalido-390x844')
  await page.getByLabel('Código da sala de um amigo').fill('https://exemplo.org/jogo/#sala=A01234FC')
  await page.getByRole('button',{name:'Entrar por convite',exact:true}).click()
  await expect(page.locator('#invite-code')).toBeVisible()
  await expect(page.locator('#invite-code')).toHaveValue('A01234FC')
  await page.goto('./#Treino')
  const historical:Record<string,number>={'p11-02-guardiao':1,'p11-03-dois-dados':2,'p11-06-camara-a':3,'p11-10-conclusao':4}
  await runGuidedTutorial(page,async name=>{
    if(historical[name])await evidence(page,info,'P11-tutorial-'+historical[name]+'-390x844')
  })
  await page.getByRole('button',{name:'Anterior',exact:true}).click()
  await expect(page.getByRole('heading',{name:'Visite os santuários',exact:true})).toBeFocused()
  await page.goto('./#Casual');await expect(page).toHaveURL(/#Jogar$/)
  await page.reload();await expect(page.getByRole('region',{name:'Escolher modalidade'})).toBeVisible()
})


// P02/P03/P04: measure the rendered artwork, not only its container.
for(const [width,height] of [[320,568],[390,844],[667,375],[844,390],[768,1024],[800,600],[1024,768],[1280,720],[1440,900],[1920,1080]]){
  test('Arte online e Atlas com painel aberto · '+width+'x'+height,async({page},info)=>{
    await page.setViewportSize({width,height})
    await mockBackend(page,true,'ready',2)
    await page.goto('./')
    const dock=page.getByRole('navigation',{name:'Doca de navegação'})
    await expect(dock).toBeVisible()
    const art=page.locator('.online-board .arena-map img')
    await expect.poll(()=>art.evaluate((img:HTMLImageElement)=>{
      const b=img.getBoundingClientRect(),stage=img.closest('.arena-stage')!.getBoundingClientRect()
      return img.complete&&img.naturalWidth>0&&Math.min(b.width,b.height)>Math.max(55,Math.min(stage.width,stage.height)*.30)
    })).toBeTruthy()
    await evidence(page,info,'P04-arena-online-'+width+'x'+height)
    await expect(page.getByRole('button',{name:'Tabela',exact:true})).toHaveCount(1)
    await expect(page.getByRole('button',{name:'Árvore',exact:true})).toHaveCount(1)
    await page.getByRole('button',{name:'Tabela',exact:true}).click()
    const domains=page.getByRole('combobox',{name:'Filtrar domínios'}),family=page.getByRole('combobox',{name:'Filtrar família'})
    await expect(domains).toBeVisible();await expect(family).toBeVisible()
    await domains.selectOption('free');await family.selectOption('1')
    await expect(page.locator('g[data-element="H"]')).toHaveAttribute('data-match','true')
    await expect(page.locator('g[data-element="He"]')).toHaveAttribute('data-match','false')
    await domains.selectOption('all');await family.selectOption('all')
    await evidence(page,info,'P04-atlas-filtros-'+width+'x'+height)
    for(const label of ['Jogadores','Ações','Baralhos']){
      await dock.getByRole('button',{name:label,exact:true}).click()
      const panel=page.locator('.online-turn-panel'),map=page.getByRole('region',{name:'Atlas',exact:true})
      await expect(panel).toBeVisible();
      if(width<900&&height>width){
        await expect(map).toBeHidden();await evidence(page,info,'P04-central-'+label+'-'+width+'x'+height)
        await panel.getByRole('button',{name:'Fechar painel',exact:true}).click()
        await expect(map).toBeInViewport();continue
      }
      await expect(map).toBeInViewport()
      await expect.poll(()=>map.evaluate(el=>{
        const svg=el.querySelector('svg')!,m=svg.getScreenCTM()
        return m?Math.min(svg.viewBox.baseVal.width*m.a,svg.viewBox.baseVal.height*m.d):0
      })).toBeGreaterThan(55)
      const a=(await map.boundingBox())!,b=(await panel.boundingBox())!
      expect(Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x)<=1||Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y)<=1).toBeTruthy()
      await evidence(page,info,'P04-atlas-'+label+'-'+width+'x'+height)
      await panel.getByRole('button',{name:'Fechar painel',exact:true}).click()
    }
  })
}
for(const [width,height] of [[667,375],[844,390]]){
  test('Filtros Atlas independentes em paisagem · '+width+'x'+height,async({page},info)=>{
    await page.setViewportSize({width,height})
    await page.goto('./?modo=local')
    await page.getByRole('button',{name:'Iniciar partida'}).click()
    await page.getByRole('button',{name:'Atlas periódico',exact:true}).click()
    const domains=page.getByRole('combobox',{name:'Filtrar domínios'}),family=page.getByRole('combobox',{name:'Filtrar família'})
    await expect(domains).toBeVisible();await expect(family).toBeVisible()
    const a=(await domains.boundingBox())!,b=(await family.boundingBox())!
    expect(a.width).toBeGreaterThanOrEqual(80);expect(b.width).toBeGreaterThanOrEqual(80)
    expect(a.height).toBeGreaterThanOrEqual(44);expect(b.height).toBeGreaterThanOrEqual(44)
    expect(Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x)<=1||Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y)<=1).toBeTruthy()
    await domains.selectOption('free');await family.selectOption('1')
    await evidence(page,info,'P03-filtros-paisagem-'+width+'x'+height)
  })
}
for(const [width,height] of [[320,568],[390,844],[1440,900]]){
  test('Prévia local expandida e recolhida · '+width+'x'+height,async({page},info)=>{
    await page.setViewportSize({width,height});await page.goto('./?modo=local')
    const toggle=page.locator('.prep-preview-toggle'),map=page.getByRole('region',{name:'árvore',exact:true})
    await expect(toggle).toBeVisible()
    if(await toggle.getAttribute('aria-expanded')!=='true')await toggle.click()
    await expect(map).toBeVisible()
    await expect.poll(()=>map.locator('svg').evaluate(el=>{const r=el.getBoundingClientRect();return Math.min(r.width,r.height)})).toBeGreaterThan(100)
    await evidence(page,info,'P06-previa-aberta-'+width+'x'+height)
    await toggle.click();await expect(map).toBeHidden()
    await expect(page.getByRole('button',{name:'Iniciar partida'})).toBeVisible()
    await evidence(page,info,'P06-previa-recolhida-'+width+'x'+height)
    await toggle.click();await expect(map).toBeVisible()
    await expect.poll(()=>map.locator('svg').evaluate(el=>{const r=el.getBoundingClientRect();return Math.min(r.width,r.height)})).toBeGreaterThan(100)
  })
}


// P09: exercise ordinary lazy loading at the start, middle and end of the long catalogue.
for(const [width,height] of [[320,640],[390,844],[667,375],[1440,900]]){
 test('Biblioteca: artes prontas no início, meio e fim · '+width+'x'+height,async({page},info)=>{
  await page.setViewportSize({width,height});await page.goto('./#Cartas')
  const tiles=page.locator('.library-grid .media-card-art')
  await expect(tiles).toHaveCount(136)
  for(const [name,index] of [['inicio',0],['meio',67],['fim',135]] as const){
   const tile=tiles.nth(index)
   await tile.scrollIntoViewIfNeeded()
   await expect(tile).toBeInViewport()
   await expect.poll(()=>tiles.evaluateAll(nodes=>{
    const visible=nodes.filter(n=>{const r=n.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0})
    return visible.length>0&&visible.every(n=>n.getAttribute('data-media-state')==='ready'&&(n.querySelector('img')?.naturalWidth??0)>0)
   }),{timeout:30000}).toBeTruthy()
   await evidence(page,info,'P09-catalogo-'+name+'-'+width+'x'+height)
  }
 })
}
for(const [width,height] of [[667,375],[844,390]]){
 test('Início: perfil e controles dentro do cabeçalho · '+width+'x'+height,async({page},info)=>{
  await page.setViewportSize({width,height});await page.goto('./#In%C3%ADcio')
  const header=page.locator('.exp-topbar.game-header-lobby'),profile=header.getByRole('button',{name:'Abrir perfil'})
  await expect(profile).toBeVisible()
  const h=(await header.boundingBox())!,p=(await profile.boundingBox())!,icon=(await profile.locator('svg').boundingBox())!
  expect(p.width).toBeGreaterThanOrEqual(44);expect(p.height).toBeGreaterThanOrEqual(44)
  expect(p.x+p.width).toBeLessThanOrEqual(h.x+h.width+1)
  expect(icon.x+icon.width).toBeLessThanOrEqual(p.x+p.width+1)
  await expect(profile.locator('span')).toBeHidden()
  await evidence(page,info,'P08-cabecalho-inicio-'+width+'x'+height)
 })
}
test('Manuário 320: título inteiro e vídeo pronto',async({page},info)=>{
 await page.setViewportSize({width:320,height:640});await page.goto('./#Libras')
 const heading=page.locator('.manual-current h2')
 await expect(heading).toHaveText('Hidrogênio')
 await expect.poll(()=>heading.evaluate(el=>{const r=document.createRange();r.selectNodeContents(el);return r.getClientRects().length})).toBe(1)
 await expect.poll(()=>page.locator('.manual-video video').evaluate((v:HTMLVideoElement)=>v.readyState>=2&&v.videoWidth>0),{timeout:20000}).toBeTruthy()
 await evidence(page,info,'P10-manual-320x640-pronto')
})

for(const [width,height] of [[390,844],[1440,900]]){
 test('Fechamento 001–024: títulos, materiais, regras e convites · '+width+'x'+height,async({page},info)=>{
  test.setTimeout(90000)
  await page.setViewportSize({width,height})
  for(const [route,title] of [['Jogar','Jogar'],['Materiais','Materiais'],['Regras','Regras'],['Perfil','Perfil'],['Configurações','Configurações'],['Amigos','Convites'],['Tutorial','Tutorial']]){
   await page.goto('./#'+encodeURIComponent(route))
   await expect(page.getByRole('heading',{name:title,exact:true})).toHaveCount(1)
   await expect(page.locator('.game-header-unified .gh-title')).toHaveText(title)
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2)
  }
  await page.goto('./#Materiais')
  const trigger=page.getByRole('button',{name:'Ampliar Mapa oficial de Yggdrasil',exact:true})
  await trigger.click()
  const preview=page.getByRole('dialog',{name:'Visualizador de tabuleiro'})
  await expect(preview).toBeVisible()
  await expect.poll(()=>preview.locator('img').evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBeTruthy()
  await evidence(page,info,'P13-material-ampliado-'+width)
  await page.keyboard.press('Escape')
  await expect(preview).toBeHidden();await expect(trigger).toBeFocused()
  await page.goto('./#Regras')
  if(width>=901){
   const topics=page.getByRole('navigation',{name:'Tópicos das regras'})
   await expect(topics).toBeVisible()
   await topics.getByRole('button',{name:'Visitar os santuários',exact:true}).click()
   await expect(page.locator('.guide-topic-content')).toContainText('O empate favorece o defensor')
  }else{
   const summary=page.locator('.guide-topics summary').filter({hasText:'Visitar os santuários'})
   await summary.click()
   await expect(summary.locator('..')).toHaveAttribute('open','')
  }
  await evidence(page,info,'P11-regras-'+width)
  await page.goto('./#Amigos')
  await expect(page.locator('.invite-art img')).toBeVisible()
  await expect(page.getByLabel('Código da sala de um amigo')).toHaveAttribute('autocapitalize','characters')
  await evidence(page,info,'P06-convites-'+width)
 })
}
test('Fechamento 008: vídeo do Manuário avança e retorna ao estado pronto ao pausar',async({page},info)=>{
 await page.setViewportSize({width:1440,height:900})
 await page.goto('./#Libras')
 const player=page.locator('.manual-video'),video=player.locator('video')
 await expect.poll(()=>video.evaluate((v:HTMLVideoElement)=>v.readyState>=2&&v.videoWidth>0),{timeout:20000}).toBeTruthy()
 await player.getByRole('button',{name:'Repetir',exact:true}).click()
 await expect.poll(()=>video.evaluate((v:HTMLVideoElement)=>v.currentTime),{timeout:15000}).toBeGreaterThan(.1)
 await video.evaluate((v:HTMLVideoElement)=>v.pause())
 await expect(player).toHaveAttribute('data-media-state','ready')
 await evidence(page,info,'P10-manual-pausado-pronto')
})
test('Fechamento 021–022: convite sem repetição e trilho desktop online',async({page},info)=>{
 await page.setViewportSize({width:1440,height:900})
 await mockBackend(page,true,'lobby',2)
 await page.goto('./')
 await expect(page.getByRole('region',{name:'Sala de espera'})).toBeVisible()
 await expect(page.locator('.prep-room-code')).toHaveText('1A2B3C4D5E')
 const invite=page.getByRole('button',{name:'Convite da sala',exact:true})
 await expect(invite.locator('span')).toBeHidden()
 await invite.click()
 await expect(page.getByRole('dialog',{name:'Convite da sala'}).locator('.gh-invite-code')).toHaveText('1A2B3C4D5E')
 await page.keyboard.press('Escape')
 await evidence(page,info,'P06-sala-espera-convite')
 await mockBackend(page,true,'ready',2)
 await page.reload()
 const rail=page.locator('.online-deck-rail')
 await expect(rail).toBeVisible()
 await expect(rail.locator('[data-deck]')).toHaveCount(5)
 const board=await page.locator('.online-board').boundingBox(),decks=await rail.boundingBox(),players=await page.locator('.online-state').boundingBox()
 expect(board!.x+board!.width).toBeLessThanOrEqual(decks!.x+1)
 expect(decks!.x+decks!.width).toBeLessThanOrEqual(players!.x+1)
 await evidence(page,info,'P04-trilho-online-desktop')
})

for(const [width,height] of [[390,844],[667,375],[1440,900]]){
 test('Preparação compartilhada local e online · '+width+'x'+height,async({page},info)=>{
  await page.setViewportSize({width,height})
  await mockBackend(page,false)
  await page.goto('./?modo=local')
  const local=page.locator('.prep-setup-grid'),lp=local.locator('.prep-setup-preview'),lc=local.locator('.prep-setup-config')
  await expect(lp).toBeVisible();await expect(lc).toBeVisible()
  const maps=lp.getByLabel('Expedição',{exact:true})
  await expect(maps).toHaveValue('yggdrasil')
  await expect(maps.locator('option[value="umbuzeiro"]')).toBeDisabled()
  await expect(lc.locator('.prep-guardian-choice summary')).toHaveCount(2)
  await expect(lc.locator('fieldset:visible')).toHaveCount(0)
  const a=(await lp.boundingBox())!,b=(await lc.boundingBox())!
  await evidence(page,info,'P06-preparacao-local-unificada-'+width)
  await page.goto('./#Online')
  if(width>=1100&&height>=601){
   const online=page.locator('.online-entry-desktop'),modes=online.getByRole('navigation',{name:'Acesso à sala'})
   const preview=online.getByRole('region',{name:'Expedição selecionada'}),config=online.getByRole('region',{name:'Criar partida',exact:true})
   await expect(preview).toBeVisible();await expect(config).toBeVisible();await expect(online.locator('select')).toHaveCount(0)
   const c=(await preview.boundingBox())!,d=(await config.boundingBox())!;expect(c.x+c.width).toBeLessThanOrEqual(d.x+1)
   await evidence(page,info,'P06-preparacao-online-criar-'+width)
   await modes.getByRole('button',{name:'Entrar por convite',exact:true}).click()
   await expect(preview).toHaveCount(0);await expect(online.getByRole('region',{name:'Seu guardião'})).toBeVisible()
   const choices=online.getByRole('group',{name:'Seu personagem'});await expect(choices.getByRole('button')).toHaveCount(0)
   await online.getByLabel('Código da sala').fill('A01234FC')
   await expect(choices.getByRole('button')).toHaveCount(4)
   await choices.getByRole('button',{name:/Ratatoskr/}).click();await expect(choices.getByRole('button',{name:/Ratatoskr/})).toHaveAttribute('aria-pressed','true')
   await evidence(page,info,'P06-preparacao-online-entrar-'+width)
   await modes.getByRole('button',{name:'Criar sala',exact:true}).click();await modes.getByRole('button',{name:'Entrar por convite',exact:true}).click()
   await expect(online.getByLabel('Código da sala')).toHaveValue('A01234FC')
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2)
   return
  }
  const online=page.locator('.prep-setup-grid'),op=online.locator('.prep-setup-preview'),oc=online.locator('.prep-setup-config')
  await expect(op).toBeVisible();await expect(oc).toBeVisible()
  await expect(op.getByLabel('Expedição',{exact:true})).toHaveValue('yggdrasil')
  const c=(await op.boundingBox())!,d=(await oc.boundingBox())!
  if(width>=1100){
   expect(a.x+a.width).toBeLessThanOrEqual(b.x+1);expect(c.x+c.width).toBeLessThanOrEqual(d.x+1)
   expect(Math.abs(a.width/b.width-c.width/d.width)).toBeLessThan(.06)
  }else if(width>=600&&height<=550&&width>height){
   expect(b.x+b.width).toBeLessThanOrEqual(a.x+1);expect(d.x+d.width).toBeLessThanOrEqual(c.x+1)
   expect(Math.abs(a.width/b.width-c.width/d.width)).toBeLessThan(.06)
  }else{expect(a.y+a.height).toBeLessThanOrEqual(b.y+1);expect(c.y+c.height).toBeLessThanOrEqual(d.y+1)}
  const modes=online.getByRole('navigation',{name:'Acesso à sala'})
  await expect(modes).toBeVisible()
  await expect(online.locator('[data-form=create]')).toBeVisible()
  await expect(online.locator('[data-form=join]')).toBeHidden()
  await evidence(page,info,'P06-preparacao-online-criar-'+width)
  await modes.getByRole('button',{name:'Entrar por convite',exact:true}).click()
  await expect(online.locator('[data-form=create]')).toBeHidden()
  await expect(online.locator('[data-form=join]')).toBeVisible()
  await expect(op).toHaveCount(0)
  await online.getByLabel('Código da sala').fill('A01234FC')
  await expect(op.getByLabel('Expedição',{exact:true})).toBeDisabled()
  await expect(oc.locator('fieldset:visible')).toHaveCount(0)
  await oc.locator('.prep-guardian-choice summary').click()
  await oc.getByRole('button',{name:/Ratatoskr/}).click()
  await expect(oc.locator('.prep-guardian-choice summary')).toContainText('Ratatoskr')
  await expect(oc.locator('fieldset:visible')).toHaveCount(0)
  await evidence(page,info,'P06-preparacao-online-entrar-'+width)
  await modes.getByRole('button',{name:'Criar sala',exact:true}).click()
  await modes.getByRole('button',{name:'Entrar por convite',exact:true}).click()
  await expect(online.getByLabel('Código da sala')).toHaveValue('A01234FC')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2)
 })
}


test('Navegação online única ao girar ou redimensionar · 9:16 e 16:9',async({page},info)=>{
  await page.setViewportSize({width:360,height:640});await mockBackend(page,true,'ready',2);await page.goto('./')
  for(const [width,height] of [[360,640],[667,375],[1280,720],[360,640]]){
    await page.setViewportSize({width,height})
    const split=(width<900&&height>width)||(width>=900&&height>=551)
    const nav=page.getByRole('navigation',{name:split?'Tabuleiros':'Doca de navegação',exact:true})
    const atlas=page.getByRole('button',{name:'Tabela',exact:true}),tree=page.getByRole('button',{name:'Árvore',exact:true})
    await expect(nav.getByRole('button',{name:'Tabela',exact:true})).toBeVisible()
    await expect(atlas).toHaveCount(1);await expect(tree).toHaveCount(1)
    await atlas.click();await expect(page.getByRole('region',{name:'Atlas',exact:true})).toBeVisible()
    await tree.click();await expect(page.locator('.online-board')).toBeVisible()
    await evidence(page,info,'P04-navegacao-unica-'+width+'x'+height)
  }
})
