import {test,expect,type Page} from '@playwright/test'
import {atoms} from '../src/game/localAtoms'
import {librasClips,clipForAtomicNumber,atomicNumberForCard} from '../src/game/librasClips'
import {encounterPair,investigationByAtomicNumber} from '../src/game/encounterCatalog'
import {houses,labels} from '../src/game/yggdrasilV2'

test('50 pares A/B oficiais, sem duplicidade de carta B',()=>{
 const eligible=atoms.filter(a=>a.group!==null&&(a.group<=2||a.group>=13))
 expect(eligible).toHaveLength(50)
 expect(Object.keys(investigationByAtomicNumber)).toHaveLength(50)
 expect(new Set(Object.values(investigationByAtomicNumber)).size).toBe(50)
 for(const atom of eligible){const {a,b}=encounterPair(atom);expect(a?.description.endsWith(' · '+atom.symbol)).toBeTruthy();expect(b?.deck).toBe('elementosB')}
 expect(investigationByAtomicNumber[1]).toBe('elemento-B08')
 expect(investigationByAtomicNumber[118]).toBe('elemento-B42')
})
const action=(page:Page)=>page.getByRole('region',{name:'Ações do turno'})
const chamber=(page:Page)=>page.locator('dialog.chamber-modal')
async function openActions(page:Page){
 const dock=page.getByRole('navigation',{name:'Doca da arena'})
 if(await dock.isVisible()){const btn=dock.getByRole('button',{name:'Ações',exact:true});if(await btn.getAttribute('aria-pressed')!=='true')await btn.click()}
}
async function launch(page:Page,path:number[],shuffleValue=0){
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('./?modo=local')
 await page.evaluate(v=>{Math.random=()=>v},shuffleValue)
 await page.getByRole('button',{name:'Iniciar partida'}).click()
 await page.evaluate(v=>{Math.random=()=> (v-.5)/6},path.length)
 await openActions(page)
 await action(page).getByRole('button',{name:'Lançar dado numérico'}).click()
 await expect(action(page).getByRole('heading',{name:/Movimentação/})).toBeVisible()
 for(const id of path){await action(page).getByRole('button',{name:'Casa '+(id+1)+' · '+(houses[id].name??labels[houses[id].kind]),exact:true}).click()}
 await expect(chamber(page)).toBeVisible()
}
async function expectCentered(modal:import('@playwright/test').Locator,page:Page){
 await expect.poll(async()=>{const b=await modal.boundingBox(),v=page.viewportSize();return !!b&&!!v&&Math.abs(b.x+b.width/2-v.width/2)<=3&&Math.abs(b.y+b.height/2-v.height/2)<=3&&b.x>=0&&b.y>=0&&b.x+b.width<=v.width+1&&b.y+b.height<=v.height+1}).toBeTruthy()
}
async function artLoaded(page:Page){
 await expect.poll(()=>chamber(page).locator('.chamber-figure img:not([aria-hidden=true])').evaluateAll(imgs=>imgs.length>0&&imgs.every(i=>(i as HTMLImageElement).complete&&(i as HTMLImageElement).naturalWidth>0))).toBeTruthy()
}
for(const [width,height] of [[1440,900],[390,844],[667,375]]){
 test('B → A: revelar, ampliar, retomar e conquistar · '+width+'x'+height,async({page},info)=>{
  test.setTimeout(60000)
  await page.setViewportSize({width,height})
  await launch(page,[1])
  const modal=chamber(page),content=modal.locator('.encounter-chamber')
  await expectCentered(modal,page)
  await expect(content).toHaveAttribute('data-stage','sorteio')
  await expect(content).toHaveAttribute('data-deck','elementosB')
  await expect(modal.getByRole('button',{name:'Mestre: revelar resposta'})).toHaveCount(0)
  await artLoaded(page)
  await modal.getByRole('button',{name:'Virar carta',exact:true}).click()
  await expect(content).toHaveAttribute('data-stage','investigacao')
  await expect(modal.getByRole('heading',{name:'Investigação',exact:true})).toBeVisible()
  await expect(modal).not.toContainText(/Investigação em Libras B\d+|A\d{3}_\w+|elemento-B\d+/)
  await expect(modal.locator('.chamber-flip-front')).toHaveAttribute('alt','Carta de investigação em Libras')
  await expect(modal.getByRole('button',{name:'Ler pistas'})).toHaveCount(0)
  await expect(modal.locator('.chamber-flip-front')).toHaveAttribute('aria-describedby','chamber-card-transcript')
  await expect(modal.locator('#chamber-card-transcript')).toHaveClass('chamber-sr-only')
  await expect(modal.getByRole('region',{name:'Resposta da carta A'})).toHaveCount(0)
  await expect(modal.getByRole('button',{name:'Acertou',exact:true})).toHaveCount(0)
  await artLoaded(page)
  await modal.getByRole('button',{name:'Ampliar carta'}).click()
  await expect(modal.locator('.chamber-layout')).toHaveAttribute('data-enlarged','true')
  await modal.getByRole('button',{name:'Reduzir carta'}).click()
  const transcript=modal.locator('#chamber-card-transcript')
  const clue=await transcript.textContent()
  await modal.getByRole('button',{name:'Fechar modal'}).click()
  await expect(modal).toHaveCount(0)
  await openActions(page)
  await action(page).getByRole('button',{name:'Abrir carta',exact:true}).click()
  await expect(content).toHaveAttribute('data-stage','investigacao')
  await expect(transcript).toHaveText(clue!)
  await expect(modal.getByRole('button',{name:'Ler pistas'})).toHaveCount(0)
  await page.screenshot({path:info.outputPath('camara-B-'+width+'.png'),animations:'disabled'})
  await modal.getByRole('button',{name:'Mestre: revelar resposta'}).click()
  await expect(content).toHaveAttribute('data-deck','elementosA')
  await expectCentered(modal,page)
  await expect(modal.getByRole('region',{name:'Resposta da carta A'})).toBeVisible()
  await expect(modal.getByRole('heading',{name:'Conferência',exact:true})).toBeVisible()
  const answer=modal.getByRole('region',{name:'Resposta da carta A'})
  await expect(answer.locator('details')).not.toHaveAttribute('open','')
  await answer.locator('summary').click()
  await expect(answer.locator('h3')).toBeVisible()
  await answer.locator('summary').click()
  await artLoaded(page)
  await page.screenshot({path:info.outputPath('camara-A-'+width+'.png'),animations:'disabled'})
  await modal.getByRole('button',{name:'Acertou',exact:true}).click()
  await expect(modal).toHaveCount(0)
  await expect(action(page).getByRole('status')).toContainText('Conquista registrada no Atlas')
  await expect(action(page).getByRole('button',{name:'Próximo jogador'})).toBeVisible()
  await page.getByRole('navigation',{name:'Tabuleiros'}).getByRole('button',{name:'Atlas periódico'}).click()
  await expect(page.getByRole('img',{name:/Atlas periódico, 1 de 50/})).toBeVisible()
 })
}
for(const scenario of [{kind:'C',path:[1,2,3],reward:1},{kind:'D',path:[1,2,3,4,5],reward:2}]){
 test('efeito '+scenario.kind+' acerto mantém regra de avanço',async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await launch(page,scenario.path)
  const modal=chamber(page)
  await expect(modal.locator('.encounter-chamber')).toHaveAttribute('data-deck',scenario.kind)
  await modal.getByRole('button',{name:'Virar carta'}).click()
  await artLoaded(page)
  await expect(modal.getByRole('button',{name:'Mestre: errou'})).toBeVisible()
  await modal.getByRole('button',{name:'Mestre: acertou'}).click()
  await expect(modal).toHaveCount(0)
  await openActions(page)
  await expect(action(page)).toContainText(scenario.reward+' movimento(s)')
  await expect(action(page).getByRole('status')).toContainText('Resposta correta')
 })
}
test('Cotidiano incorreto: não concede avanço',async({page})=>{
 await page.setViewportSize({width:390,height:844})
 await launch(page,[1,2,3])
 await chamber(page).getByRole('button',{name:'Virar carta'}).click()
 await chamber(page).getByRole('button',{name:'Mestre: errou'}).click()
 await expect(action(page).getByRole('status')).toContainText('sem avanço extra')
 await expect(action(page).getByRole('button',{name:'Próximo jogador'})).toBeVisible()
})
for(const keep of [false,true])test('Acontecimento · '+(keep?'reserva A04':'efeito imediato A02'),async({page})=>{
 test.setTimeout(60000)
 // Left root branch: four steps to an A encounter.
 const path= [houses.find(h=>h.x===248&&h.y===559)!.id,houses.find(h=>h.x===205&&h.y===548)!.id,houses.find(h=>h.x===174&&h.y===558)!.id,houses.find(h=>h.x===149&&h.y===578)!.id]
  await page.setViewportSize({width:390,height:844})
  // First shuffle swap determines the card popped from the 12-card deck.
  await launch(page,path,(keep?3.5:1.5)/12)
  const modal=chamber(page)
  await expect(modal.locator('.encounter-chamber')).toHaveAttribute('data-deck','A')
  await modal.getByRole('button',{name:'Virar carta'}).click()
  await artLoaded(page)
  await modal.getByRole('button',{name:keep?'Guardar para outro turno':'Resolver acontecimento'}).click()
  await expect(modal).toHaveCount(0)
  await openActions(page)
  await expect(action(page).getByRole('status')).toContainText(keep?'Carta em reserva':'Acontecimento ativado')
  if(keep){await expect(action(page).getByRole('button',{name:'Próximo jogador'})).toBeVisible();await page.getByRole('navigation',{name:'Doca da arena'}).getByRole('button',{name:'Jogadores'}).click();await expect(page.getByRole('region',{name:'Guardiões'})).toContainText('1 carta(s) em reserva')}
  else await expect(action(page).getByRole('heading',{name:/Movimentação/})).toBeVisible()
})

test('Identificação incorreta não concede elemento no Atlas',async({page})=>{
 await page.setViewportSize({width:390,height:844})
 await launch(page,[1])
 const modal=chamber(page)
 await modal.getByRole('button',{name:'Virar carta'}).click()
 await modal.getByRole('button',{name:'Mestre: revelar resposta'}).click()
 await modal.getByRole('button',{name:'Errou',exact:true}).click()
 await expect(modal).toHaveCount(0)
 await expect(action(page).getByRole('status')).toContainText('Identificação incorreta')
 await page.getByRole('navigation',{name:'Tabuleiros'}).getByRole('button',{name:'Atlas periódico'}).click()
 await expect(page.getByRole('img',{name:/Atlas periódico, 0 de 50/})).toBeVisible()
})
test('Acontecimento A08 encadeia o baralho escolhido sem perder o turno',async({page})=>{
 await page.setViewportSize({width:390,height:844})
 const path=[houses.find(h=>h.x===248&&h.y===559)!.id,houses.find(h=>h.x===205&&h.y===548)!.id,houses.find(h=>h.x===174&&h.y===558)!.id,houses.find(h=>h.x===149&&h.y===578)!.id]
 await launch(page,path,7.5/12)
 const modal=chamber(page)
 await modal.getByRole('button',{name:'Virar carta'}).click()
 await expect(modal.getByRole('heading',{name:'Ramos gêmeos',exact:true})).toBeVisible()
 await modal.getByRole('button',{name:'Resolver acontecimento'}).click()
 await expect(action(page).getByRole('button',{name:'Desafio',exact:true})).toBeVisible()
 await action(page).getByRole('button',{name:'Desafio',exact:true}).click()
 await expect(modal.locator('.encounter-chamber')).toHaveAttribute('data-deck','D')
 await modal.getByRole('button',{name:'Virar carta'}).click()
 await modal.getByRole('button',{name:'Mestre: errou'}).click()
 await expect(action(page).getByRole('heading',{name:'Fim do turno · Jogador 1'})).toBeVisible()
})

test('50 códigos de clipe únicos e 50 associações de cartas B',()=>{
 expect(librasClips).toHaveLength(50)
 expect(librasClips.every(c=>c.linguisticType==='a_verificar')).toBeTruthy()
 expect(new Set(librasClips.map(c=>c.file)).size).toBe(50)
 for(const atom of atoms){if(Object.prototype.hasOwnProperty.call(investigationByAtomicNumber,atom.z))expect(clipForAtomicNumber(atom.z)?.file).toMatch(/^S\d{3}\.mp4$/);else expect(clipForAtomicNumber(atom.z)).toBeUndefined()}
 for(const [z,id] of Object.entries(investigationByAtomicNumber))expect(atomicNumberForCard(id)).toBe(Number(z))
 expect(clipForAtomicNumber(1)?.file).toBe('S108.mp4')
 expect(clipForAtomicNumber(118)?.file).toBe('S021.mp4')
})
test('clipe B sem nome químico e fallback não impede identificação',async({page})=>{
 await page.setViewportSize({width:390,height:844})
 await page.route('**/libras/videos/*.mp4',route=>route.fulfill({status:404,body:''}))
 await launch(page,[1])
 const modal=chamber(page)
 await expect(modal.getByRole('region',{name:'Sinalização em Libras'})).toHaveCount(0)
 await modal.getByRole('button',{name:'Virar carta'}).click()
 const panel=modal.getByRole('region',{name:'Sinalização em Libras',exact:true})
 await expect(panel).toBeVisible()
 await panel.getByRole('button',{name:'Exibir vídeo'}).click()
 await expect(panel.getByRole('status')).toContainText('Vídeo ainda não disponível')
 await expect(modal.getByRole('region',{name:'Resposta da carta A'})).toHaveCount(0)
 await modal.getByRole('button',{name:'Mestre: revelar resposta'}).click()
 await modal.getByRole('button',{name:'Errou',exact:true}).click()
 await expect(modal).toHaveCount(0)
})

test('clipe real servido na investigação, sem revelar o elemento',async({page,request})=>{
 test.setTimeout(60000)
 await page.setViewportSize({width:390,height:844})
 await launch(page,[1])
 const modal=chamber(page)
 await modal.getByRole('button',{name:'Virar carta',exact:true}).click()
 const panel=modal.getByRole('region',{name:'Sinalização em Libras',exact:true})
 await panel.getByRole('button',{name:'Exibir vídeo'}).click()
 await expect(panel).toContainText('sinal-termo não homologado')
 await panel.getByText('Fonte e informações',{exact:true}).click()
 await expect(panel.getByText(/Fonte: projeto de Tabela Periódica em Libras/)).toBeVisible()
 const video=panel.locator('video')
 await expect(video).toHaveAttribute('src',/\/libras\/videos\/S\d{3}\.mp4$/)
 const url=await video.evaluate(v=>(v as HTMLVideoElement).src)
 const response=await request.get(url)
 expect(response.ok()).toBeTruthy()
 expect((await response.body()).subarray(4,8).toString()).toBe('ftyp')
 await expect(modal.getByRole('region',{name:'Resposta da carta A'})).toHaveCount(0)
 const supported=await video.evaluate(v=>(v as HTMLVideoElement).canPlayType('video/mp4; codecs="avc1.42E01E"'))
 if(supported){
  await expect.poll(()=>video.evaluate(v=>({ready:(v as HTMLVideoElement).readyState>=1,duration:Number.isFinite((v as HTMLVideoElement).duration)}))).toEqual({ready:true,duration:true})
  await panel.getByRole('combobox',{name:'Velocidade'}).selectOption('0.5')
  await expect.poll(()=>video.evaluate(v=>(v as HTMLVideoElement).playbackRate)).toBe(0.5)
  await panel.getByRole('button',{name:'Repetir',exact:true}).click()
  await expect.poll(()=>video.evaluate(v=>(v as HTMLVideoElement).currentTime)).toBeGreaterThan(0)
 }else test.info().annotations.push({type:'codec',description:'Runtime sem suporte declarado a H.264; verificado HTTP e cabeçalho MP4.'})
 await modal.getByRole('button',{name:'Mestre: revelar resposta'}).click()
 await expect(modal.getByRole('region',{name:'Resposta da carta A'})).toBeVisible()
})

test('manuário apresenta só os 50 elementos jogáveis',async({page})=>{
 await page.goto('./#Libras')
 const manual=page.getByRole('region',{name:'Manuário audiovisual de Libras'})
 await expect(manual.getByRole('heading',{name:'Manuário de Libras',exact:true})).toBeVisible()
 await expect(manual.getByText('50 elementos · Em revisão',{exact:true})).toBeVisible()
 await expect(manual.getByRole('group',{name:'Elementos do manuário'}).getByRole('button')).toHaveCount(50)
 await manual.getByLabel('Buscar elemento').fill('Ferro')
 await expect(manual.getByRole('group',{name:'Elementos do manuário'}).getByRole('button')).toHaveCount(0)
 await manual.getByLabel('Buscar elemento').fill('Hidrogênio')
 await expect(manual.getByRole('group',{name:'Elementos do manuário'}).getByRole('button')).toHaveCount(1)
})

for(const [width,height] of [[1440,900],[390,844],[320,568],[667,375]]){
 test('Tela 4 compacta: carta, vídeo e ações acessíveis · '+width+'x'+height,async({page},info)=>{
  test.setTimeout(60000);await page.setViewportSize({width,height})
  await launch(page,[1]);const modal=chamber(page)
  await modal.getByRole('button',{name:'Virar carta',exact:true}).click()
  await expect(modal.getByRole('button',{name:'Ler pistas'})).toHaveCount(0)
  await expect(modal.locator('#chamber-card-transcript')).toHaveClass('chamber-sr-only')
  const panel=modal.getByRole('region',{name:'Sinalização em Libras',exact:true})
  await panel.getByRole('button',{name:'Exibir vídeo'}).click()
  await expect(panel.locator('video')).toBeAttached()
  await expect(panel.getByRole('button',{name:'Recolher vídeo'}).locator('svg')).toBeVisible()
  await expect(modal.getByRole('button',{name:'Mestre: revelar resposta'}).locator('svg')).toBeVisible()
  if(width<=600||height<=500){
   await expect(modal.locator('.chamber-art-panel')).toBeHidden()
   await expect(panel.locator('video')).toBeInViewport({ratio:0.6})
  }
  await expect(modal.getByRole('button',{name:'Mestre: revelar resposta'})).toBeInViewport()
  // Extreme viewports may scroll, but every playback control must remain reachable.
  if(await panel.locator('video').count()){
   for(const control of [panel.getByRole('button',{name:'Reproduzir'}),panel.getByRole('button',{name:'Repetir',exact:true}),panel.getByRole('combobox',{name:'Velocidade'})]){
    await control.scrollIntoViewIfNeeded()
    await expect(control).toBeInViewport()
   }
  }
  await expectCentered(modal,page)
  expect(await modal.evaluate(el=>el.scrollWidth<=el.clientWidth+2)).toBeTruthy()
  expect(await modal.locator('.chamber-layout').evaluate(el=>el.scrollWidth<=el.clientWidth+2)).toBeTruthy()
  await page.screenshot({path:info.outputPath('camara-compacta-'+width+'x'+height+'.png'),animations:'disabled'})
  await panel.getByRole('button',{name:'Recolher vídeo'}).click()
  await expect(modal.locator('.chamber-art-panel')).toBeVisible()
  await expect(modal.getByRole('button',{name:'Ampliar carta'}).locator('svg')).toBeVisible()
  await modal.getByRole('button',{name:'Mestre: revelar resposta'}).click()
  await expect(modal.getByRole('region',{name:'Resposta da carta A'})).toBeVisible()
  await modal.getByRole('button',{name:'Acertou',exact:true}).click()
  await expect(modal).toHaveCount(0)
 })
}

test('Carta B indisponível: transcrição de contingência sem revelar resposta',async({page})=>{
 await page.setViewportSize({width:390,height:844})
 await page.route('**/cartas/elementos/B*.webp',route=>route.fulfill({status:404,body:''}))
 await launch(page,[1])
 const modal=chamber(page)
 await modal.getByRole('button',{name:'Virar carta',exact:true}).click()
 await expect(modal.locator('#chamber-card-transcript')).toHaveClass('chamber-art-fallback')
 await expect(modal.locator('#chamber-card-transcript')).toBeVisible()
 await expect(modal.getByRole('region',{name:'Resposta da carta A'})).toHaveCount(0)
 await expect(modal.getByRole('button',{name:'Mestre: revelar resposta'})).toBeInViewport()
 await modal.getByRole('button',{name:'Mestre: revelar resposta'}).click()
 await expect(modal.locator('#chamber-card-transcript')).toHaveCount(0)
})

// Official print art, recovered from the back pages of the two A4 deck PDFs.
test('versos A e B recuperados em alta resolução, sem miniaturas',async({page})=>{
 await page.goto('./?modo=local')
 const sizes=await page.evaluate(async()=>Promise.all(['elementosA','elementosB'].map(async deck=>{
  const img=new Image();img.src=new URL('cartas/'+deck+'-back.webp',document.baseURI).href;await img.decode();return [img.naturalWidth,img.naturalHeight]
 })))
 expect(sizes).toEqual([[949,1573],[949,1573]])
})
