import {expectLocalMovement,portraitWorkspace} from './fixtures/workspace-navigation'
import { test, expect, type Page, type TestInfo } from '@playwright/test'
import {readyForCapture} from './visual-media'
import AxeBuilder from '@axe-core/playwright'
import {writeFile} from 'node:fs/promises'

const masterId = '11111111-1111-4111-8111-111111111111'
const playerId = '22222222-2222-4222-8222-222222222222'
const roomId = '33333333-3333-4333-8333-333333333333'
const screens = [
  { name:'celular-320', width:320, height:640 },
  { name:'celular-360', width:360, height:740 },
  { name:'celular-390', width:390, height:844 },
  { name:'celular-428', width:428, height:926 },
  { name:'paisagem-667', width:667, height:375 },
  { name:'tablet-768', width:768, height:1024 },
  { name:'tablet-horizontal-1024', width:1024, height:768 },
  { name:'desktop-1440', width:1440, height:900 },
  { name:'desktop-wide-1920', width:1920, height:1080 },
] as const

const user = {
  id:masterId, aud:'authenticated', role:'authenticated',
  email:'', is_anonymous:true,
  app_metadata:{provider:'anonymous',providers:['anonymous']},
  user_metadata:{}, identities:[],
  created_at:'2026-01-01T00:00:00.000Z',
}

async function mockBackend(page:Page, loadRoom:boolean, initialPhase:'ready'|'lobby'='ready',version=2){
  let phase=initialPhase
  if(loadRoom){
    await page.addInitScript((id:string)=>{
      sessionStorage.setItem('raizes-room-id',id)
    }, roomId)
  }
  const header=Buffer.from(JSON.stringify({alg:'none',typ:'JWT'})).toString('base64url')
  const payload=Buffer.from(JSON.stringify({sub:masterId,role:'authenticated',aud:'authenticated',exp:4070908800})).toString('base64url')
  const token=header+'.'+payload+'.mock'

  await page.route('https://mock.supabase.co/**', async route => {
    const url=new URL(route.request().url())
    const path=url.pathname
    let response:unknown={}
    let status=200

    if(path.includes('/auth/v1/signup')||path.includes('/auth/v1/token')){
      response={access_token:token,refresh_token:'mock-refresh',token_type:'bearer',expires_in:3600,user}
    }else if(path.includes('/auth/v1/user')){
      response=user
    }else if(path.includes('/rest/v1/game_rooms')){
      response={
        id:roomId,code:'1A2B3C4D5E',name:'Expedição dos Metais',host_id:masterId,
        phase,current_seat:phase==='lobby'?null:1,die_roll:null,remaining_steps:0,
        award_used:false,revision:3,board_version:version,travel_dir:null,turn_index:0,
      }
    }else if(path.includes('/rest/v1/game_players')){
      response=[
        {user_id:playerId,seat:1,nickname:'Jogador A',node_id:0,active:true},
      ]
    }else if(path.includes('/rest/v1/game_claims')){
      response=[]
    }else if(path.includes('/rest/v1/rpc/game_start_room')){
      phase='ready';response=true
    }else if(path.includes('/rest/v1/rpc/game_close_room')){
      response=true
    }else if(path.includes('/rest/v1/')){
      response=null
    }else{
      status=404
      response={message:'API não mockada: '+path}
    }
    await route.fulfill({
      status,contentType:'application/json',
      headers:{'access-control-allow-origin':'*','content-range':'0-0/1'},
      body:JSON.stringify(response),
    })
  })
}


type MockDigitalState={
  verdict:'correct'|'incorrect'|null
  submission:{player_id:string;mode:'choice'|'text';option_index:number|null;answer_text:string|null}|null
  messages:Array<{id:number;sender_id:string;body:string;created_at:string}>
}
function mockCardState():MockDigitalState{return {verdict:null,submission:null,messages:[]}}
async function mockVirtualCard(page:Page,role:'master'|'student',state:MockDigitalState,mode:'choice'|'text'='choice'){
  await page.addInitScript((id:string)=>sessionStorage.setItem('raizes-room-id',id),roomId)
  const uid=role==='master'?masterId:playerId
  const currentUser={...user,id:uid}
  const header=Buffer.from(JSON.stringify({alg:'none',typ:'JWT'})).toString('base64url')
  const payload=Buffer.from(JSON.stringify({sub:uid,role:'authenticated',aud:'authenticated',exp:4070908800})).toString('base64url')
  const jwt=header+'.'+payload+'.mock'
  await page.route('https://mock.supabase.co/**',async route=>{
    const path=new URL(route.request().url()).pathname
    let data:unknown=null
    let status=200
    if(path.includes('/auth/v1/signup')||path.includes('/auth/v1/token')){
      data={access_token:jwt,refresh_token:'mock-refresh',token_type:'bearer',expires_in:3600,user:currentUser}
    }else if(path.includes('/auth/v1/user'))data=currentUser
    else if(path.includes('/rest/v1/game_rooms'))data={
      id:roomId,code:'1A2B3C4D5E',name:'Expedição digital',host_id:masterId,
      phase:'challenge',current_seat:1,die_roll:3,remaining_steps:0,
      award_used:state.verdict==='correct',revision:4,turn_index:0,
    }
    else if(path.includes('/rest/v1/game_players'))data=[
      {user_id:playerId,seat:1,nickname:'Estudante',node_id:3,active:true},
    ]
    else if(path.includes('/rest/v1/game_claims'))data=[]
    else if(path.includes('/rest/v1/game_room_challenges'))data={
      id:'44444444-4444-4444-8444-444444444444',room_id:roomId,
      turn_index:0,card_id:mode==='choice'?'el_H':'des_ligacao',
      player_id:playerId,node_id:3,verdict:state.verdict,
    }
    else if(path.includes('/rest/v1/game_cards'))data={
      id:mode==='choice'?'el_H':'des_ligacao',category:'identificacao',
      title:mode==='choice'?'Símbolo H':'Ligação metálica',
      prompt:mode==='choice'?'Qual elemento químico corresponde ao símbolo H?':'Explique como os centros metálicos se unem.',
      mode,options:mode==='choice'?['Hidrogênio','Oxigênio','Cálcio','Telúrio']:[],
      symbol:mode==='choice'?'H':null,instructions:'Dialogue com os colegas.',
    }
    else if(path.includes('/rest/v1/game_challenge_submissions')){
      data=role==='master'||state.submission?.player_id===uid?state.submission:null
    }
    else if(path.includes('/rest/v1/game_challenge_messages'))data=state.messages
    else if(path.includes('/rest/v1/rpc/game_get_card_key')){
      if(role!=='master'){status=403;data={message:'Apenas mestre'} }
      else data={correct_index:mode==='choice'?0:null,reference:'O hidrogênio é representado pelo símbolo H.'}
    }
    else if(path.includes('/rest/v1/rpc/game_submit_answer')){
      const b=route.request().postDataJSON()
      if(role!=='student'||state.submission){status=403;data={message:'Resposta não permitida'}}
      else{
        state.submission={player_id:uid,mode,option_index:b.p_option,answer_text:b.p_text}
        data=true
      }
    }else if(path.includes('/rest/v1/rpc/game_send_challenge_message')){
      const b=route.request().postDataJSON()
      state.messages.push({id:state.messages.length+1,sender_id:uid,body:b.p_body,created_at:new Date().toISOString()})
      data=state.messages.length
    }else if(path.includes('/rest/v1/rpc/game_validate_card')){
      if(role!=='master'){status=403;data={message:'Somente mestre'}}
      else{
        const b=route.request().postDataJSON()
        state.verdict=b.p_correct?'correct':'incorrect'
        data=true
      }
    }else if(path.includes('/rest/v1/'))data=null
    else {status=404;data={message:'Rota não mockada: '+path}}
    await route.fulfill({status,contentType:'application/json',
      headers:{'access-control-allow-origin':'*','content-range':'0-0/1'},
      body:JSON.stringify(data)})
  })
}


const routes=['Início','Jogar','Casual','Baralhos','Cartas','Atlas','Libras','Materiais','Regras','Perfil','Configurações','Amigos','Tutorial','História']
async function capture(page:Page,info:TestInfo,state:string){
 if(state==='rota-Início'){
  const home=page.getByRole('region',{name:'Expedição de Yggdrasil'})
  await home.locator('img:visible').evaluateAll(async nodes=>{await Promise.all((nodes as HTMLImageElement[]).map(img=>img.decode()))})
 }
 const media=await readyForCapture(page)
 await writeFile(info.outputPath(state+'.media.json'),JSON.stringify(media))
 const libraryState=state==='rota-Baralhos'||state==='rota-Cartas'
 async function visibleArtReady(){if(!libraryState)return;await expect.poll(()=>page.locator('.library-grid .media-card-art').evaluateAll(nodes=>{const visible=nodes.filter(n=>{const r=n.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0});return visible.length>0&&visible.every(n=>n.getAttribute('data-media-state')==='ready'&&(n.querySelector('img')?.naturalWidth??0)>0)}),{timeout:20000}).toBeTruthy()}
 await visibleArtReady()
 // WebKit cannot create a bitmap exceeding 32767 pixels. Long libraries
 // retain every card in the DOM; sample the viewport at top, middle and end
 // and run the same whole-document contrast audit below.
 const size=await page.evaluate(()=>({height:Math.max(document.documentElement.scrollHeight,document.body.scrollHeight),width:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth),dpr:window.devicePixelRatio,scroll:window.scrollY}))
 if(Math.max(size.height,size.width)*Math.max(1,size.dpr)>24000){
  try{
   for(const [suffix,fraction] of [['',0],['-meio',.5],['-fim',1]] as const){
    await page.evaluate(f=>window.scrollTo({top:(document.documentElement.scrollHeight-window.innerHeight)*f,behavior:'instant'}),fraction)
    await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
    await visibleArtReady()
    await page.screenshot({path:info.outputPath(state+suffix+'.png'),fullPage:false,animations:'disabled'})
   }
   console.log('CAPTURA PARCIAL '+state+' — início, meio e fim; contraste auditado no documento inteiro')
  }finally{await page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),size.scroll)}
 }else{
  if(libraryState){
   // A full-page capture must not silently skip lazy images between scroll stops.
   // The application remains lazy; only the complete evidence loads every tile.
   const images=page.locator('.library-grid .media-card-art img')
   await images.evaluateAll(async nodes=>{
    const imgs=nodes as HTMLImageElement[]
    for(const img of imgs)img.loading='eager'
    for(let i=0;i<imgs.length;i+=12)await Promise.all(imgs.slice(i,i+12).map(img=>img.decode()))
   })
   await expect.poll(()=>page.locator('.library-grid .media-card-art').evaluateAll(nodes=>nodes.length>0&&nodes.every(n=>n.getAttribute('data-media-state')==='ready'&&(n.querySelector('img')?.naturalWidth??0)>0)),{timeout:30000}).toBeTruthy()
   await page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),size.scroll)
   await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  }
  await page.screenshot({path:info.outputPath(state+'.png'),fullPage:true,animations:'disabled'})
 }
 const report=await new AxeBuilder({page}).withRules(['color-contrast']).analyze()
 const results={browser:info.project.name,state,viewport:page.viewportSize(),violations:report.violations.flatMap(v=>v.nodes.map(n=>({target:n.target,html:n.html,summary:n.failureSummary,details:n.any.map(a=>a.data)}))),incomplete:report.incomplete.flatMap(v=>v.nodes.map(n=>({target:n.target,html:n.html,summary:n.failureSummary})))}
 await writeFile(info.outputPath(state+'.contrast.json'),JSON.stringify(results,null,2))
 const viewport=page.viewportSize()!
 const width=await page.evaluate(()=>document.documentElement.scrollWidth)
 expect.soft(width,state+' — largura global').toBeLessThanOrEqual(viewport.width+2)
 console.log('VISUAL '+state+' | contraste: '+results.violations.length+' | revisão manual: '+results.incomplete.length)
 for(const v of results.violations)console.log('CONTRASTE '+JSON.stringify({state,viewport,selector:v.target,details:v.details,summary:v.summary,html:v.html}))
}
async function fit(page:Page,label:string){
 const region=page.getByRole('region',{name:label,exact:true})
 const m=await region.evaluate(el=>{
  const svg=el.querySelector('svg') as SVGSVGElement
  const b=svg.viewBox.baseVal,ctm=svg.getScreenCTM()!,r=el.getBoundingClientRect()
  const optimal=Math.min(el.clientWidth/b.width,el.clientHeight/b.height)
  return {w:b.width*ctm.a,h:b.height*ctm.d,optimal,actual:Math.min(ctm.a,ctm.d),availableHeight:r.height,availableWidth:r.width,overflowX:el.scrollWidth-el.clientWidth,overflowY:el.scrollHeight-el.clientHeight}
 })
 expect.soft(m.w).toBeGreaterThan(0)
 expect.soft(m.h).toBeGreaterThan(0)
 expect.soft(m.actual,'Aproveitamento da área útil').toBeGreaterThanOrEqual(m.optimal*.97)
 expect.soft(m.overflowX).toBeLessThanOrEqual(2)
 expect.soft(m.overflowY).toBeLessThanOrEqual(2)
 return m
}
for(const screen of screens){
 for(const route of routes){
  test('rota '+route+' · '+screen.name,async({page},info)=>{
   await page.setViewportSize(screen)
   await page.goto('./#'+encodeURIComponent(route))
   await expect(page.locator('main')).toBeVisible()
   if(route==='Início')await expect(page.getByRole('region',{name:'Expedição de Yggdrasil'})).toBeVisible()
   else await expect(page.getByRole('heading',{name:route==='Casual'?'Jogar':route==='Amigos'?'Convites':route==='Baralhos'||route==='Cartas'?'Biblioteca de cartas':route==='Libras'?'Manuário de Libras':route==='História'?'História das expedições':route,exact:true})).toBeVisible()
   if(route==='Libras')await expect.poll(()=>page.locator('.manual-video video').evaluate((v:HTMLVideoElement)=>v.readyState>=2&&v.videoWidth>0),{timeout:20000}).toBeTruthy()
   await capture(page,info,'rota-'+route)
  })
 }
 test('menu e carta aberta · '+screen.name,async({page},info)=>{
  await page.setViewportSize(screen)
  await page.goto('./#In%C3%ADcio')
  await page.getByRole('button',{name:'Menu',exact:true}).click()
  await capture(page,info,'menu-aberto')
  await page.goto('./#Cartas')
  await page.getByLabel('Buscar carta').fill('Hidrogênio')
  await page.getByRole('button',{name:'Hidrogênio — Conquista (A)',exact:true}).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await capture(page,info,'carta-aberta')
 })
 test('mesa local visual · '+screen.name,async({page},info)=>{
  await page.setViewportSize(screen)
  await page.goto('./?modo=local')
  await expect(page.getByRole('button',{name:'Iniciar partida'})).toBeVisible()
  await capture(page,info,'local-preparacao')
  await page.getByRole('button',{name:'Iniciar partida'}).click()
  await expect(page.getByRole('heading',{name:'Turno de Jogador 1'})).toBeVisible()
  const mobileDock=page.getByRole('navigation',{name:'Doca da arena'})
  const isMobile=await mobileDock.isVisible()
  const openActions=async()=>{if(isMobile){const control=mobileDock.getByRole('button',{name:'Ações',exact:true});if(await control.getAttribute('aria-pressed')!=='true')await control.click()}}
  const closeActions=async()=>{if(isMobile){const control=mobileDock.getByRole('button',{name:'Ações',exact:true});if(await control.getAttribute('aria-pressed')==='true')await control.click()}}
  if(isMobile){await capture(page,info,'local-mobile-acoes');await closeActions()}
  await capture(page,info,'local-arvore-inteira')
  const original=await fit(page,'árvore')
  await page.getByRole('button',{name:'Ampliar árvore'}).click()
  await capture(page,info,'local-arvore-ampliada')
  await page.getByRole('button',{name:'Ver mapa inteiro'}).click()
  if(isMobile){await openActions();await closeActions();await expect(page.getByRole('region',{name:'Ações do turno'})).toBeHidden()}else await page.getByRole('button',{name:'Recolher painel'}).click()
  await capture(page,info,'local-arvore-painel-recolhido')
  const expanded=await fit(page,'árvore')
  expect.soft(expanded.actual).toBeGreaterThanOrEqual(original.actual*.97)
  if(!isMobile)await page.getByRole('button',{name:'Abrir painel'}).click()
  await page.getByRole('button',{name:'Atlas periódico',exact:true}).click()
  await capture(page,info,'local-atlas')
  await fit(page,'Atlas')
  await page.getByRole('button',{name:'Progresso',exact:true}).click()
  const progress=page.getByRole('region',{name:'Conquistas por família'})
  await expect(progress).toBeVisible()
  await progress.getByRole('navigation',{name:'Consultar conquistas do jogador'}).getByRole('button').nth(1).click()
  await capture(page,info,'local-progresso-selecao')
  await progress.getByRole('button',{name:'Histórico',exact:true}).click()
  await capture(page,info,'local-progresso-historico')
  await page.getByRole('button',{name:'Fechar painel',exact:true}).click()
  await page.getByRole('button',{name:'Yggdrasil',exact:true}).click()
  await page.getByRole('button',{name:'Mesa 3D',exact:true}).click()
  await capture(page,info,'local-arena')
  await openActions()
  await page.getByRole('button',{name:'Lançar dado numérico'}).click()
  // The result must settle before opening another workspace. Portrait
  // returns to the spatial map, while landscape/desktop retain actions.
  await expectLocalMovement(page,'spatial')
  await capture(page,info,'local-dados-resultado')
  if(portraitWorkspace(page)){await openActions();await expect(page.getByRole('region',{name:'Ações do turno'}).getByRole('heading',{name:/Movimentação/})).toBeVisible()}
  // Do not dismiss the actions sheet: the view controls must remain reachable.
  const flatControl=page.getByRole('button',{name:'Mapa plano',exact:true})
  if(isMobile)await expect.poll(()=>flatControl.evaluate(el=>{const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!hit&&(hit===el||el.contains(hit))})).toBeTruthy()
  await flatControl.click()
  await capture(page,info,'local-movimentacao')
  if(isMobile){await openActions();await capture(page,info,'local-mobile-movimentacao-acoes');await closeActions();for(const name of ['Cartas','Jogadores','Progresso','Mestre','Dados']){await mobileDock.getByRole('button',{name,exact:true}).click();await capture(page,info,'local-mobile-'+name.toLowerCase());if(name==='Dados')await page.getByRole('dialog',{name:'Dados do turno'}).getByRole('button',{name:'Fechar modal'}).click();else if(name==='Progresso'||name==='Mestre')await page.getByRole('button',{name:'Fechar painel',exact:true}).click();else await mobileDock.getByRole('button',{name,exact:true}).click()}}
  await writeFile(info.outputPath('mapa-medidas.json'),JSON.stringify({original,expanded},null,2))
 })
 test('dados durante lançamento · '+screen.name,async({page},info)=>{
  await page.setViewportSize(screen)
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto('./?modo=local')
  await page.getByRole('button',{name:'Iniciar partida'}).click()
  await page.getByRole('button',{name:'Lançar dado numérico'}).click()
  const modal=page.getByRole('dialog',{name:'Lançamento dos dados'})
  await expect(modal).toBeVisible()
  await page.screenshot({path:info.outputPath('local-dados-animacao.png'),animations:'allow'})
 })
 test('entrada online visual · '+screen.name,async({page},info)=>{
  await page.setViewportSize(screen)
  await mockBackend(page,false)
  await page.goto('./#Online')
  await expect(page.getByRole('button',{name:'Criar sala multiplayer'})).toBeVisible()
  await capture(page,info,'online-entrada')
 })
 test('sala online visual · '+screen.name,async({page},info)=>{
  await page.setViewportSize(screen)
  await mockBackend(page,true,'lobby')
  await page.goto('./')
  await expect(page.getByRole('region',{name:'Sala de espera'})).toBeVisible()
  await capture(page,info,'online-espera')
  await page.getByRole('button',{name:'Iniciar partida'}).click()
  await expect(page.getByRole('navigation',{name:'Doca de navegação'})).toBeVisible()
  const mapImage=page.locator('.online-board .arena-map img')
  await expect.poll(()=>mapImage.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0&&img.getBoundingClientRect().height>55)).toBeTruthy()
  await capture(page,info,'online-arena')
  await page.getByRole('button',{name:'Ver mapa plano'}).click()
  await capture(page,info,'online-arvore')
  await page.getByRole('button',{name:'Tabela',exact:true}).click()
  await capture(page,info,'online-atlas')
  await page.getByRole('button',{name:'Jogadores',exact:true}).click()
  await capture(page,info,'online-jogadores')
  await page.getByRole('button',{name:'Ações',exact:true}).click()
  await capture(page,info,'online-acoes')
  await page.locator('.game-header-unified').getByRole('button',{name:'Voltar',exact:true}).click()
  await expect(page.getByRole('dialog',{name:'Encerrar sala?'})).toBeVisible()
  await capture(page,info,'online-confirmar-saida')
 })
 for(const role of ['master','student'] as const){
  test('carta multiplayer '+role+' · '+screen.name,async({page},info)=>{
   await page.setViewportSize(screen)
   await mockVirtualCard(page,role,mockCardState())
   await page.goto('./')
   await expect(page.getByRole('dialog',{name:'Carta de investigação compartilhada'})).toBeVisible()
   const investigation=page.getByRole('region',{name:'Investigação em Libras',exact:true})
   await expect(investigation).toBeVisible()
   const art=investigation.getByRole('img',{name:'Carta B de investigação em Libras'})
   await expect(art).toHaveAttribute('src',/cartas\/elementos\/B08\.webp$/)
   await expect.poll(()=>art.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBeTruthy()
   const videoToggle=investigation.getByRole('button',{name:'Exibir vídeo',exact:true})
   await expect(videoToggle).toHaveAttribute('aria-expanded','false')
   await videoToggle.click()
   const media=investigation.locator('video')
   await expect(media).toHaveAttribute('src',/libras\/videos\/S108\.mp4$/)
   if(info.project.name==='chromium')await expect.poll(()=>media.evaluate((v:HTMLVideoElement)=>v.readyState>=1&&v.videoWidth>0),{timeout:15000}).toBeTruthy()
   await page.screenshot({path:info.outputPath('online-carta-'+role+'-libras.png'),animations:'disabled'})
   await investigation.getByRole('button',{name:'Recolher vídeo',exact:true}).click()
   await expect(media).toHaveCount(0)
   await expect(investigation.getByText('Três pistas',{exact:true})).toHaveCount(0)
   await expect(art).toHaveAccessibleDescription(/É o elemento mais leve da tabela/)
   const transcript=investigation.locator('.online-identification-transcript')
   await expect(transcript).toHaveAttribute('data-fallback','false')
   await expect(transcript).toHaveCSS('position','absolute')
   await expect(transcript).toHaveCSS('width','1px')
   await expect(page.getByRole('heading',{name:'Símbolo H',exact:true})).toHaveCount(0)
   if(role==='student')await expect(page.getByText('Referência reservada',{exact:true})).toHaveCount(0)
   else await expect(page.getByText('Referência reservada',{exact:true})).toBeVisible()
   const footer=page.locator('.online-chamber-actions')
   await expect(footer).toBeVisible()
   if(role==='master')await expect(footer.getByRole('button',{name:'✓ Correto'})).toBeInViewport()
   else await expect(footer.getByRole('button',{name:'Enviar resposta ao mestre'})).toBeInViewport()
   await capture(page,info,'online-carta-'+role)
   const alternatives=page.getByRole('radiogroup',{name:'Alternativas da carta'})
   await expect(alternatives.getByRole('radio')).toHaveCount(4)
   // Check both the normal and selected palettes, rather than weakening the audit.
   if(role==='student'){
    const first=alternatives.getByRole('radio').first()
    await expect(first).toBeEnabled()
    await first.check()
    await expect(first).toBeChecked()
    const selected=alternatives.locator('.online-answer-option[data-selected=true]')
    await expect(selected).toHaveCount(1)
    await expect(selected).toHaveCSS('background-color','rgb(214, 189, 133)')
    await expect(selected).toHaveCSS('color','rgb(32, 55, 42)')
    const audit=await new AxeBuilder({page}).include('.online-chamber [role="radiogroup"]').withRules(['color-contrast']).analyze()
    expect(audit.violations).toEqual([])
   }
   const dialog=page.getByRole('dialog',{name:'Carta de investigação compartilhada'})
   const chat=dialog.getByRole('button',{name:'Diálogo',exact:true})
   await expect(chat).toHaveAttribute('aria-expanded','false');await chat.click()
   await expect(chat).toHaveAttribute('aria-expanded','true')
   const heading=dialog.getByRole('heading',{name:'Diálogo da expedição'})
   await expect(heading).toBeVisible();await heading.scrollIntoViewIfNeeded();await expect(heading).toBeInViewport()
   await page.screenshot({path:info.outputPath('online-carta-'+role+'-dialogo.png'),animations:'disabled'})
  })
 }
}

test('contraste do painel online com domínios conquistados · celular-320',async({page},info)=>{
 await page.setViewportSize({width:320,height:640})
 await mockBackend(page,true,'ready')
 await page.route('https://mock.supabase.co/rest/v1/game_players*',async route=>route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','content-range':'0-3/4'},body:JSON.stringify(Array.from({length:4},(_,i)=>({user_id:i===0?playerId:'jogador-'+(i+1),seat:i+1,guardian:i+1,nickname:'Guardião '+(i+1),node_id:i,active:true})))}))
 await page.route('https://mock.supabase.co/rest/v1/game_claims*',async route=>route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','content-range':'0-3/4'},body:JSON.stringify(['H','Li','Na','K'].map((symbol,i)=>({symbol,owner_id:i===0?playerId:'jogador-'+(i+1)})))}))
 await page.goto('./')
 await page.getByRole('button',{name:'Jogadores',exact:true}).click()
 const panel=page.getByRole('region',{name:'Painel flutuante: Participantes e conquistas'})
 await expect(panel.locator('.online-player-card')).toHaveCount(4)
 await expect(panel.getByRole('heading',{name:'Domínios (4/50)'})).toBeVisible()
 await expect(page.getByRole('navigation',{name:'Doca de navegação'}).getByRole('button',{name:'Jogadores',exact:true})).toHaveAttribute('data-dock-active','true')
 await expect(page.getByRole('navigation',{name:'Doca de navegação'}).getByRole('button',{name:'Jogadores',exact:true}).locator('svg.ui-icon')).toHaveCSS('stroke','rgb(20, 32, 23)')
 await capture(page,info,'online-jogadores-com-dominios')
 await page.getByRole('navigation',{name:'Doca de navegação'}).getByRole('button',{name:'Progresso',exact:true}).click()
 const progress=page.getByRole('region',{name:'Painel flutuante: Progresso da expedição'})
 await expect(progress).toBeVisible()
 await progress.getByRole('navigation',{name:'Consultar conquistas do jogador'}).getByRole('button').nth(1).click()
 await capture(page,info,'online-jogadores-selecao-alternada')
})
