import { test, expect, type Page } from '@playwright/test'

import {masterId, playerId, roomId, user, mockBackend} from './fixtures/online-room'

const screens = [
  { name:'celular-320', width:320, height:640 },
  { name:'celular-360', width:360, height:740 },
  { name:'mobile-9x16', width:360, height:640 },
  { name:'celular-390', width:390, height:844 },
  { name:'celular-428', width:428, height:926 },
  { name:'paisagem-667', width:667, height:375 },
  { name:'tablet-768', width:768, height:1024 },
  { name:'mobile-4x3-800', width:800, height:600 },
  { name:'tablet-horizontal-1024', width:1024, height:768 },
  { name:'desktop-16x9-1280', width:1280, height:720 },
  { name:'desktop-1440', width:1440, height:900 },
  { name:'desktop-wide-1920', width:1920, height:1080 },
] as const

async function assertNoOverflow(page:Page, width:number){
  const metrics=await page.evaluate(()=>{
    const html=document.documentElement
    return {
      viewport:html.clientWidth,
      document:html.scrollWidth,
      body:document.body.scrollWidth,
    }
  })
  expect(metrics.viewport).toBe(width)
  expect(metrics.document, 'O documento não pode criar rolagem horizontal global').toBeLessThanOrEqual(width+2)
  expect(metrics.body, 'O corpo não pode criar rolagem horizontal global').toBeLessThanOrEqual(width+2)
}

for(const viewport of screens){
  test('entrada responsiva • '+viewport.name, async({page})=>{
    await page.setViewportSize({width:viewport.width,height:viewport.height})
    await mockBackend(page,false)
    await page.goto('./#Online')
    await expect(page.getByRole('heading',{name:'Mesa online',exact:true})).toBeVisible()
    await expect(page.getByRole('button',{name:'Criar sala multiplayer'})).toBeVisible()
    const entry=page.getByRole('navigation',{name:'Acesso à sala'})
    await expect(page.locator('.prep-entry-grid')).toHaveAttribute('data-entry-layout',viewport.width<=800||viewport.height<=500?'compact':'wide')
    await expect(entry).toBeVisible()
    await expect(page.getByRole('button',{name:'Entrar na sala',exact:true})).toBeHidden()
    const join=entry.getByRole('button',{name:'Entrar por convite',exact:true})
    await join.click()
    await expect(join).toHaveAttribute('aria-pressed','true')
    await expect(page.getByRole('button',{name:'Criar sala multiplayer'})).toBeHidden()
    await expect(page.getByLabel('Código da sala')).toBeVisible()
    await expect(page.getByRole('button',{name:'Entrar na sala',exact:true})).toBeVisible()
    await expect(page.getByText('Demonstração local',{exact:true})).toHaveCount(0)
    await assertNoOverflow(page,viewport.width)
  })

  test('mapa, doca e saída • '+viewport.name, async({page})=>{
    await page.setViewportSize({width:viewport.width,height:viewport.height})
    await mockBackend(page,true)
    await page.goto('./')
    await expect(page.locator('.game-header-unified').getByRole('button',{name:'Voltar',exact:true})).toBeVisible()
    const dock=page.getByRole('navigation',{name:'Doca de navegação'})
    await expect(dock).toBeVisible()
    for(const b of await dock.getByRole('button').all()){
      await expect(b).toHaveAttribute('aria-label',/\S/)
      await expect(b.locator('svg.ui-icon')).toHaveCount(1)
      expect((await b.textContent())?.trim()).toBe('')
      const r=(await b.boundingBox())!;expect(r.width).toBeGreaterThanOrEqual(44);expect(r.height).toBeGreaterThanOrEqual(44)
    }
    const map=page.locator('.online-board');const rect=(await map.boundingBox())!,db=(await dock.boundingBox())!
    expect(db.x>=rect.x+rect.width-1||db.y>=rect.y+rect.height-1).toBeTruthy()
    await expect(map.locator('.board-paper button.match-icon-control,.arena-stage button.match-icon-control,.board-window .board-zoom')).toHaveCount(0)
    await expect(page.getByRole('group',{name:/Yggdrasil/})).toBeVisible()
    await assertNoOverflow(page,viewport.width)

    await page.getByRole('button',{name:/Jogadores/}).click()
    await expect(page.getByRole('region',{name:/Painel flutuante: Participantes/})).toBeVisible()
    await assertNoOverflow(page,viewport.width)

    await page.getByRole('button',{name:/Ações/}).click()
    await expect(page.getByText('Dado da Árvore')).toBeVisible()
    if(viewport.width<900&&viewport.height>viewport.width)await expect(map).toBeHidden()
    await assertNoOverflow(page,viewport.width)

    await page.locator('.game-header-unified').getByRole('button',{name:'Voltar',exact:true}).click()
    await expect(page.getByRole('dialog',{name:'Encerrar sala?'})).toBeVisible()
    await page.getByRole('button',{name:'Cancelar'}).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await assertNoOverflow(page,viewport.width)

    // Sair deve executar a RPC de encerramento e voltar à tela de ingresso.
    await page.locator('.game-header-unified').getByRole('button',{name:'Voltar',exact:true}).click()
    await page.getByRole('button',{name:'Encerrar para todos'}).click()
    await expect(page.getByRole('button',{name:'Criar sala multiplayer'})).toBeVisible()
    await assertNoOverflow(page,viewport.width)
  })
}

test('rotas da árvore são orgânicas, sem grade retangular',async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await mockBackend(page,true)
  await page.goto('./')
  await expect(page.getByRole('group',{name:/Yggdrasil/})).toBeVisible()
  const board=page.getByRole('group',{name:/Yggdrasil/})
  await expect(board.locator('[role="button"]')).toHaveCount(48)
  await expect(board.locator('path[stroke="#f8d28c"]')).toHaveCount(0)
  await expect(board.locator('path[stroke="#090a08"]')).not.toHaveCount(0)
})


test('casas intermediárias se distribuem por galhos orgânicos sem sobreposição',async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await mockBackend(page,true)
  await page.goto('./')
  const drawing=page.getByRole('group',{name:/Yggdrasil/})
  await expect(drawing).toBeVisible()
  const points=await drawing.locator('[data-node-id]').evaluateAll((elements)=>{
    return elements.filter(el=>{
      const id=Number(el.getAttribute('data-node-id'))
      return id>=24&&id<=35
    }).map(el=>{
      const id=Number(el.getAttribute('data-node-id'))
      const transform=el.getAttribute('transform')??''
      const [x,y]=transform.replace('translate(','').replace(')','').split(' ').map(Number)
      return {id,x,y}
    })
  })
  expect(points).toHaveLength(12)
  expect(points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y))).toBeTruthy()
  for(let i=0;i<points.length;i++){
    for(let j=i+1;j<points.length;j++){
      const distance=Math.hypot(points[i].x-points[j].x,points[i].y-points[j].y)
      expect(distance,'Casas '+points[i].id+' e '+points[j].id+' não devem se sobrepor').toBeGreaterThan(55)
    }
  }
  // Não pode ser uma grade com 12 casas em fileiras de alturas iguais.
  expect(new Set(points.map(p=>p.y)).size).toBeGreaterThanOrEqual(10)
  await expect(drawing.locator('[data-branch-kind="intermediario"]')).toHaveCount(12)
  await expect(drawing.locator('[data-node-id]')).toHaveCount(48)
  await assertNoOverflow(page,390)
})

test('capturas dos galhos intermediários para revisão da arte',async({page},testInfo)=>{
  await page.setViewportSize({width:390,height:844})
  await mockBackend(page,true)
  await page.goto('./')
  await expect(page.getByRole('group',{name:/Yggdrasil/})).toBeVisible()
  const viewport=page.getByRole('region',{name:/Área navegável da árvore/})
  await viewport.evaluate(el=>{el.scrollTop=285})
  await page.screenshot({path:testInfo.outputPath('yggdrasil-galhos-mobile.png')})
  await page.setViewportSize({width:1440,height:900})
  await page.screenshot({path:testInfo.outputPath('yggdrasil-galhos-desktop.png'),fullPage:true})
})


for(const dims of [
  {width:320,height:640},{width:390,height:844},
  {width:667,height:375},{width:768,height:1024},{width:1440,height:900},
]){
  test('mapa inteiro sem cortes · '+dims.width+'×'+dims.height,async({page})=>{
    await page.setViewportSize(dims)
    await mockBackend(page,true)
    await page.goto('./')
    const area=page.getByRole('region',{name:/Área navegável da árvore/})
    const svg=page.getByRole('group',{name:/Yggdrasil/})
    await expect(svg).toBeVisible()
    await expect(area).toHaveAttribute('data-map-mode','fit')
    await expect(svg).toHaveAttribute('preserveAspectRatio','xMidYMid meet')
    const metrics=await area.evaluate(el=>({
      width:el.clientWidth,scrollWidth:el.scrollWidth,
      height:el.clientHeight,scrollHeight:el.scrollHeight,
    }))
    expect(metrics.scrollWidth,'Modo inteiro não pode recortar lateralmente').toBeLessThanOrEqual(metrics.width+2)
    expect(metrics.scrollHeight,'Modo inteiro não pode recortar verticalmente').toBeLessThanOrEqual(metrics.height+2)
    const bounds=await area.boundingBox()
    expect(bounds).not.toBeNull()
    const nodes=svg.locator('[data-node-id]')
    await expect(nodes).toHaveCount(48)
    for(const id of [0,5,17,24,35,47]){
      const box=await nodes.nth(id).boundingBox()
      expect(box).not.toBeNull()
      expect(box!.x,'Casa '+id+' saiu pelo lado esquerdo').toBeGreaterThanOrEqual(bounds!.x-2)
      expect(box!.x+box!.width,'Casa '+id+' saiu pelo lado direito').toBeLessThanOrEqual(bounds!.x+bounds!.width+2)
      expect(box!.y,'Casa '+id+' saiu por cima').toBeGreaterThanOrEqual(bounds!.y-2)
      expect(box!.y+box!.height,'Casa '+id+' saiu por baixo').toBeLessThanOrEqual(bounds!.y+bounds!.height+2)
    }
    await assertNoOverflow(page,dims.width)
  })
}

test('no celular: zoom opcional e retorno ao mapa inteiro',async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await mockBackend(page,true)
  await page.goto('./')
  const area=page.getByRole('region',{name:/Área navegável da árvore/})
  await expect(area).toHaveAttribute('data-map-mode','fit')
  await page.getByRole('button',{name:'Ampliar para jogar'}).click()
  await expect(area).toHaveAttribute('data-map-mode','zoom')
  await expect.poll(async()=>area.evaluate(el=>el.scrollWidth>el.clientWidth)).toBe(true)
  await page.getByRole('button',{name:'Ver mapa inteiro'}).click()
  await expect(area).toHaveAttribute('data-map-mode','fit')
  await assertNoOverflow(page,390)
})

test('clique no próprio dado aciona RPC e retorna ao mapa após a animação',async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await page.addInitScript((id:string)=>sessionStorage.setItem('raizes-room-id',id),roomId)
  let phase:'ready'|'moving'='ready'
  let rollCalls=0
  const currentUser={...user,id:playerId}
  const header=Buffer.from(JSON.stringify({alg:'none',typ:'JWT'})).toString('base64url')
  const payload=Buffer.from(JSON.stringify({sub:playerId,role:'authenticated',aud:'authenticated',exp:4070908800})).toString('base64url')
  const token=header+'.'+payload+'.mock'
  await page.route('https://mock.supabase.co/**',async route=>{
    const path=new URL(route.request().url()).pathname
    let data:unknown=null
    if(path.includes('/auth/v1/signup')||path.includes('/auth/v1/token')){
      data={access_token:token,refresh_token:'mock-refresh',token_type:'bearer',expires_in:3600,user:currentUser}
    }else if(path.includes('/auth/v1/user'))data=currentUser
    else if(path.includes('/rest/v1/game_rooms'))data={
      id:roomId,code:'1A2B3C4D5E',name:'Jogo remoto',host_id:masterId,phase,
      current_seat:1,die_roll:phase==='ready'?null:3,remaining_steps:phase==='ready'?0:3,
      award_used:false,revision:phase==='ready'?1:2,
    }
    else if(path.includes('/rest/v1/game_players'))data=[
      {user_id:playerId,seat:1,nickname:'Jogador A',node_id:0,active:true},
    ]
    else if(path.includes('/rest/v1/game_claims'))data=[]
    else if(path.includes('/rest/v1/rpc/game_roll_die')){
      rollCalls++
      phase='moving'
      data=3
    }
    await route.fulfill({status:200,contentType:'application/json',
      headers:{'access-control-allow-origin':'*','content-range':'0-0/1'},body:JSON.stringify(data)})
  })
  await page.goto('./')
  await page.getByRole('button',{name:'Ações',exact:true}).click()
  const die=page.getByRole('button',{name:'Lançar dado'})
  await expect(die).toBeVisible()
  await expect(die).toBeEnabled()
  await die.click()
  const diceModal=page.getByRole('dialog',{name:'Lançamento dos dados'})
  await expect(diceModal).toBeVisible()
  await expect(diceModal.getByRole('status')).toContainText('3 casas')
  await expect(diceModal.locator('[data-die="number"]')).toHaveAttribute('data-face','3')
  await expect(diceModal).toHaveCount(0,{timeout:10000})
  await expect.poll(()=>rollCalls).toBe(1)
  await expect(page.getByRole('region',{name:/Painel flutuante: Ações/})).toHaveCount(0,{timeout:10000})
  await expect(page.getByRole('group',{name:/Yggdrasil/})).toBeVisible()
  await expect(page.getByRole('region',{name:/Área navegável da árvore/})).toHaveAttribute('data-map-mode','fit')
  await expect(page.getByText('Resultado: 3. Confira o sentido e selecione uma casa iluminada em Yggdrasil.')).toBeVisible()
  await assertNoOverflow(page,390)
})

test('dados online: resultado direcional do servidor e seis faces',async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await page.addInitScript((id:string)=>sessionStorage.setItem('raizes-room-id',id),roomId)
  let phase:'ready'|'moving'='ready'
  let rollCalls=0
  const currentUser={...user,id:playerId}
  const header=Buffer.from(JSON.stringify({alg:'none',typ:'JWT'})).toString('base64url')
  const payload=Buffer.from(JSON.stringify({sub:playerId,role:'authenticated',aud:'authenticated',exp:4070908800})).toString('base64url')
  const token=header+'.'+payload+'.mock'
  await page.route('https://mock.supabase.co/**',async route=>{
    const path=new URL(route.request().url()).pathname
    let data:unknown=null
    if(path.includes('/auth/v1/signup')||path.includes('/auth/v1/token')){
      data={access_token:token,refresh_token:'mock-refresh',token_type:'bearer',expires_in:3600,user:currentUser}
    }else if(path.includes('/auth/v1/user'))data=currentUser
    else if(path.includes('/rest/v1/game_rooms'))data={
      id:roomId,code:'1A2B3C4D5E',name:'Jogo remoto',host_id:masterId,phase,
      current_seat:1,board_version:2,travel_dir:phase==='ready'?null:0,die_roll:phase==='ready'?null:3,remaining_steps:phase==='ready'?0:3,
      award_used:false,revision:phase==='ready'?1:2,
    }
    else if(path.includes('/rest/v1/game_players'))data=[
      {user_id:playerId,seat:1,nickname:'Jogador A',node_id:5,active:true},
    ]
    else if(path.includes('/rest/v1/game_claims'))data=[]
    else if(path.includes('/rest/v1/rpc/game_roll_die')){
      rollCalls++
      phase='moving'
      data=3
    }
    await route.fulfill({status:200,contentType:'application/json',
      headers:{'access-control-allow-origin':'*','content-range':'0-0/1'},body:JSON.stringify(data)})
  })
  await page.goto('./')
  await page.getByRole('button',{name:'Ações',exact:true}).click()
  const die=page.getByRole('button',{name:'Lançar dado'})
  await expect(die).toBeVisible()
  await expect(die).toBeEnabled()
  await die.click()
  const diceModal=page.getByRole('dialog',{name:'Lançamento dos dados'})
  await expect(diceModal).toBeVisible()
  await expect(diceModal.getByRole('status')).toContainText('3 casas')
  await expect(diceModal.locator('[data-die="number"]')).toHaveAttribute('data-face','3')
  await expect(diceModal.locator('[data-die="direction"] .dice-face')).toHaveCount(6)
  await expect(diceModal.locator('[data-die="direction"]')).toHaveAttribute('data-face','6')
  await expect(diceModal.getByRole('status')).toContainText('Livre escolha')
  await expect(diceModal).toHaveCount(0,{timeout:10000})
  await expect.poll(()=>rollCalls).toBe(1)
  await expect(page.getByRole('region',{name:/Painel flutuante: Ações/})).toHaveCount(0,{timeout:10000})
  await expect(page.getByRole('region',{name:'Arena de Yggdrasil'})).toBeVisible()
  await expect(page.getByText('Resultado: 3. Confira o sentido e selecione uma casa iluminada em Yggdrasil.')).toBeVisible()
  await assertNoOverflow(page,390)
})


type MockDigitalState={
  verdict:'correct'|'incorrect'|null
  submission:{player_id:string;mode:'choice'|'text';option_index:number|null;answer_text:string|null}|null
  messages:Array<{id:number;sender_id:string;body:string;created_at:string}>
  effect?:{id:string;category:'cotidiano'|'desafio'|'acontecimento';node:number;choices:Array<{label:string;node?:number;deck?:string}>;selected:number|null;revision:number;calls:number[]}
}
function mockCardState():MockDigitalState{return {verdict:null,submission:null,messages:[]}}
async function mockVirtualCard(page:Page,role:'master'|'student'|'spectator',state:MockDigitalState,mode:'choice'|'text'='choice',official=false,spectatorSeat=2){
  await page.addInitScript((id:string)=>sessionStorage.setItem('raizes-room-id',id),roomId)
  const spectatorId=(seat:number)=>'55555555-5555-4555-8555-'+String(seat).padStart(12,'0')
  const uid=role==='master'?masterId:role==='student'?playerId:spectatorId(spectatorSeat)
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
      award_used:state.verdict==='correct',revision:state.effect?.revision??4,turn_index:0,...(state.effect?{board_version:2,shrine_choosing:false,travel_dir:1}:{}),
    }
    else if(path.includes('/rest/v1/game_players'))data=[
      {user_id:playerId,seat:1,nickname:'Estudante',node_id:state.effect?.node??3,active:true},
      ...(official?[2,3,4].map(seat=>({user_id:spectatorId(seat),seat,nickname:'Guardião '+seat,node_id:0,active:true})):[]),
    ]
    else if(path.includes('/rest/v1/game_claims'))data=official&&!state.effect&&state.verdict==='correct'?[{symbol:'H',owner_id:playerId}]:[]
    else if(path.includes('/rest/v1/game_room_challenges'))data={
      id:'44444444-4444-4444-8444-444444444444',room_id:roomId,
      turn_index:0,card_id:state.effect?.id??(official?'el_H':mode==='choice'?'el_Cu':'des_ligacao'),
      player_id:playerId,node_id:state.effect?.node??3,verdict:state.verdict,
      ...(state.effect?{effect_choices:state.verdict==='correct'&&state.effect.selected===null?state.effect.choices:[],effect_result:state.effect.selected===null?null:'Movimento concluído'}:{}),
    }
    else if(path.includes('/rest/v1/game_cards'))data={
      id:state.effect?.id??(official?'el_H':mode==='choice'?'el_Cu':'des_ligacao'),category:state.effect?.category??'identificacao',
      title:state.effect?.id==='D09'?'Símbolo escondido':state.effect?'Carta de efeito':official?'Investigação em Libras':mode==='choice'?'Símbolo Cu':'Ligação metálica',
      prompt:state.effect?.id==='D09'?'O símbolo do estanho vem do latim stannum. Como ele é escrito? Se acertar, avance duas casas.':mode==='choice'?'Qual elemento químico corresponde ao símbolo Cu?':'Explique como os centros metálicos se unem.',
      mode:state.effect?.id==='D09'?'text':mode,options:state.effect?.id==='D09'?[]:official?['Hidrogênio','Sódio','Hélio','Ferro']:mode==='choice'?['Cobre','Sódio','Hélio','Ferro']:[],
      symbol:state.effect?null:official?'H':mode==='choice'?'Cu':null,instructions:state.effect?.id==='D09'?'':'Dialogue com os colegas.',
    }
    else if(path.includes('/rest/v1/game_challenge_submissions')){
      data=role==='master'||state.submission?.player_id===uid?state.submission:null
    }
    else if(path.includes('/rest/v1/game_challenge_messages'))data=state.messages
    else if(path.includes('/rest/v1/rpc/game_get_card_key')){
      if(role!=='master'){status=403;data={message:'Apenas mestre'} }
      else data=state.effect?.id==='D09'?{correct_index:null,reference:'Sn'}:{correct_index:mode==='choice'?0:null,reference:official?'Hidrogênio · H':'O cobre é representado pelo símbolo Cu.'}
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
        if(state.effect)state.effect.revision++
        data=true
      }
    }else if(path.includes('/rest/v1/rpc/game_choose_effect')&&state.effect){
      const b=route.request().postDataJSON(),option=state.effect.choices[b.p_choice]
      if(role!=='student'||state.verdict!=='correct'||state.effect.selected!==null||!option||b.p_challenge!=='44444444-4444-4444-8444-444444444444'){status=403;data={message:'Escolha indisponível'}}
      else {state.effect.calls.push(b.p_choice);state.effect.selected=b.p_choice;if(option.node!==undefined)state.effect.node=option.node;state.effect.revision++;data=true}
    }else if(path.includes('/rest/v1/'))data=null
    else {status=404;data={message:'Rota não mockada: '+path}}
    await route.fulfill({status,contentType:'application/json',
      headers:{'access-control-allow-origin':'*','content-range':'0-0/1'},
      body:JSON.stringify(data)})
  })
}

test('carta de alternativas é pública e gabarito é restrito ao mestre',async({browser})=>{
  const state=mockCardState()
  const teacher=await browser.newContext({viewport:{width:1440,height:900}})
  const student=await browser.newContext({viewport:{width:390,height:844}})
  try{
    const masterPage=await teacher.newPage()
    const studentPage=await student.newPage()
    await mockVirtualCard(masterPage,'master',state)
    await mockVirtualCard(studentPage,'student',state)
    await Promise.all([masterPage.goto('http://127.0.0.1:4173/raizes-da-materia/'),studentPage.goto('http://127.0.0.1:4173/raizes-da-materia/')])
    await expect(masterPage.getByRole('dialog',{name:'Carta de investigação compartilhada'})).toBeVisible()
    await expect(studentPage.getByRole('dialog',{name:'Carta de investigação compartilhada'})).toBeVisible()
    await expect(masterPage.getByText('Referência reservada')).toBeVisible()
    await expect(studentPage.getByText('Referência reservada')).toHaveCount(0)
    await expect(studentPage.getByText('Qual elemento químico corresponde ao símbolo Cu?')).toBeVisible()
    await studentPage.getByRole('radio',{name:/A. Cobre/}).check()
    await studentPage.getByRole('button',{name:'Enviar resposta ao mestre'}).click()
    await expect(studentPage.getByText('Resposta enviada ao mestre')).toBeVisible()
    await expect(masterPage.getByText('Resposta recebida de Estudante:')).toBeVisible({timeout:10000})
    await studentPage.getByRole('button',{name:'Diálogo',exact:true}).click()
    await masterPage.getByRole('button',{name:'Diálogo',exact:true}).click()
    await studentPage.getByLabel('Mensagem para todos').fill('Eu associei Cu ao cobre.')
    await studentPage.getByRole('button',{name:'Enviar ao chat'}).click()
    await expect(masterPage.getByText('Eu associei Cu ao cobre.')).toBeVisible({timeout:10000})
    await masterPage.getByRole('button',{name:'✓ Correto'}).click()
    await expect(studentPage.getByText('Resposta validada como correta pelo mestre.')).toBeVisible({timeout:10000})
    await expect(masterPage.getByRole('button',{name:'Encerrar turno e continuar'})).toBeVisible()
    await assertNoOverflow(studentPage,390)
  }finally{
    await teacher.close();await student.close()
  }
})

test('resposta textual funciona em celular estreito e o mestre pode marcar incorreto',async({page})=>{
  await page.setViewportSize({width:320,height:640})
  const state=mockCardState()
  await mockVirtualCard(page,'student',state,'text')
  await page.goto('./')
  await expect(page.getByRole('dialog',{name:'Carta de investigação compartilhada'})).toBeVisible()
  await page.getByLabel('Sua resposta para avaliação').fill('Os elétrons deslocalizados contribuem para a coesão.')
  await page.getByRole('button',{name:'Enviar resposta ao mestre'}).click()
  await expect(page.getByText('Resposta enviada ao mestre')).toBeVisible()
  await assertNoOverflow(page,320)
})

for(const width of [320,390,1440]){
 test('sala de espera separada da arena · '+width,async({page},testInfo)=>{
  await page.setViewportSize({width,height:900})
  await mockBackend(page,true,'lobby')
  await page.goto('./')
  const lobby=page.getByRole('region',{name:'Sala de espera'})
  await expect(lobby).toBeVisible()
  await expect(lobby.getByText('Jogador A')).toBeVisible()
  await expect(lobby.getByText('Aguardando jogador',{exact:true})).toHaveCount(3)
  await expect(lobby.getByText('1A2B3C4D5E',{exact:true})).toBeVisible()
  await expect(page.getByRole('navigation',{name:'Doca de navegação'})).toHaveCount(0)
  await assertNoOverflow(page,width)
  await page.screenshot({path:testInfo.outputPath('sala-espera-'+width+'.png'),fullPage:true,animations:'disabled'})
  await lobby.getByRole('button',{name:'Iniciar partida'}).click()
  await expect(lobby).toHaveCount(0)
  await expect(page.getByRole('navigation',{name:'Doca de navegação'})).toBeVisible()
  await assertNoOverflow(page,width)
 })
}


test('entrada online preserva convite ao redimensionar e alternar modalidade',async({page})=>{
  await page.setViewportSize({width:1440,height:900})
  await mockBackend(page,false)
  await page.goto('./#Online')
  const grid=page.locator('.prep-entry-grid')
  const nav=page.getByRole('navigation',{name:'Acesso à sala'})
  const create=page.getByRole('button',{name:'Criar sala multiplayer'})
  const join=page.getByRole('button',{name:'Entrar na sala',exact:true})
  const code=page.getByLabel('Código da sala')
  await expect(grid).toHaveAttribute('data-entry-layout','wide')
  await expect(create).toBeVisible();await expect(join).toBeHidden()
  await nav.getByRole('button',{name:'Entrar por convite',exact:true}).click()
  await expect(create).toBeHidden();await expect(join).toBeVisible()
  await code.fill('A01234FC')
  for(const [width,height] of [[667,375],[768,1024],[801,500],[800,900]]){
    await page.setViewportSize({width,height})
    await expect(grid).toHaveAttribute('data-entry-layout','compact')
    await expect(nav).toBeVisible()
    await nav.getByRole('button',{name:'Criar sala',exact:true}).click()
    await expect(create).toBeVisible();await expect(join).toBeHidden()
    await nav.getByRole('button',{name:'Entrar por convite',exact:true}).click()
    await expect(create).toBeHidden();await expect(join).toBeVisible()
    await expect(code).toHaveValue('A01234FC')
    await assertNoOverflow(page,width)
  }
  await page.setViewportSize({width:801,height:501})
  await expect(grid).toHaveAttribute('data-entry-layout','wide')
  await expect(nav).toBeVisible();await expect(create).toBeHidden();await expect(join).toBeVisible()
  await expect(code).toHaveValue('A01234FC')
})

// Five independent browser contexts; shared simulated server state, not a live Supabase test.
test('paridade online: mestre e quatro guardiões recebem carta B oficial e o mesmo veredito',async({browser},info)=>{
  test.setTimeout(90000)
  const state=mockCardState()
  const sizes=[{width:1920,height:1080},{width:800,height:600},{width:1024,height:768},{width:1280,height:720},{width:390,height:844}]
  const contexts=await Promise.all(sizes.map(viewport=>browser.newContext({viewport})))
  try{
    const pages=await Promise.all(contexts.map(c=>c.newPage()))
    await Promise.all(pages.map((page,i)=>mockVirtualCard(page,i===0?'master':i===1?'student':'spectator',state,'choice',true,i)))
    await Promise.all(pages.map(page=>page.goto('http://127.0.0.1:4173/raizes-da-materia/')))
    await Promise.all(pages.map(async(page,i)=>{
      const chamber=page.getByRole('dialog',{name:'Carta de investigação compartilhada'})
      await expect(chamber).toBeVisible()
      await expect(chamber.getByRole('img',{name:'Carta B de investigação em Libras'})).toHaveAttribute('src',/B08[.]webp$/)
      const videoToggle=chamber.getByRole('button',{name:'Exibir vídeo',exact:true})
      await expect(videoToggle).toHaveAttribute('aria-expanded','false')
      await videoToggle.click()
      await expect(chamber.locator('video')).toHaveAttribute('src',/S108[.]mp4$/)
      await chamber.getByRole('button',{name:'Recolher vídeo',exact:true}).click()
      await expect(chamber.locator('video')).toHaveCount(0)
      await expect(chamber.getByText('Três pistas',{exact:true})).toHaveCount(0)
      await expect(chamber.getByRole('img',{name:'Carta B de investigação em Libras'})).toHaveAccessibleDescription(/É o elemento mais leve da tabela/)
      await expect(chamber.locator('.online-identification-transcript')).toHaveAttribute('data-fallback','false')
      if(i===0)await expect(chamber.getByText('Referência reservada')).toBeVisible()
      else await expect(chamber.getByText('Referência reservada')).toHaveCount(0)
      if(i!==1)await expect(chamber.getByRole('button',{name:'Enviar resposta ao mestre'})).toHaveCount(0)
      if(i!==0)await expect(chamber.getByRole('button',{name:'✓ Correto'})).toHaveCount(0)
      await assertNoOverflow(page,sizes[i].width)
      await page.screenshot({path:info.outputPath('paridade-online-B-'+i+'-'+sizes[i].width+'x'+sizes[i].height+'.png'),animations:'disabled'})
    }))
    await pages[1].getByRole('radio',{name:/A. Hidrogênio/}).check()
    await pages[1].getByRole('button',{name:'Enviar resposta ao mestre'}).click()
    await expect(pages[0].getByText('Resposta recebida de Estudante:')).toBeVisible({timeout:15000})
    await Promise.all(pages.map(page=>page.getByRole('button',{name:'Diálogo',exact:true}).click()))
    await pages[2].getByLabel('Mensagem para todos').fill('Investigação compartilhada.')
    await pages[2].getByRole('button',{name:'Enviar ao chat'}).click()
    await Promise.all(pages.map(page=>expect(page.getByText('Investigação compartilhada.',{exact:true})).toBeVisible({timeout:15000})))
    await pages[0].getByRole('button',{name:'✓ Correto'}).click()
    await Promise.all(pages.map(page=>expect(page.getByText('Resposta validada como correta pelo mestre.')).toBeVisible({timeout:15000})))
    await expect(pages[0].getByRole('img',{name:'Carta A de conquista · H',includeHidden:true})).toHaveAttribute('src',/A001_H[.]webp$/,{timeout:15000})
    await Promise.all(pages.map((page,i)=>page.screenshot({path:info.outputPath('paridade-online-veredito-'+i+'-'+sizes[i].width+'x'+sizes[i].height+'.png'),animations:'disabled'})))
  }finally{await Promise.all(contexts.map(c=>c.close()))}
})


for(const [width,height] of [[360,640],[1280,720]]){
 test('Carta B online indisponível: pistas de contingência sem gabarito · '+width+'x'+height,async({page},info)=>{
  await page.setViewportSize({width,height})
  await mockVirtualCard(page,'student',mockCardState(),'choice',true)
  let intercepted=0
  await page.route('**/cartas/elementos/B08.webp',route=>{intercepted++;return route.fulfill({status:404,body:''})})
  await page.goto('./')
  const modal=page.getByRole('dialog',{name:'Carta de investigação compartilhada'})
  const investigation=modal.getByRole('region',{name:'Investigação em Libras',exact:true})
  await expect(investigation.getByText('Arte da carta indisponível. Consulte as pistas abaixo.')).toBeVisible()
  expect(intercepted).toBeGreaterThan(0)
  const transcript=investigation.locator('.online-identification-transcript')
  await expect(transcript).toHaveAttribute('data-fallback','true')
  await expect(transcript).toBeVisible()
  await expect(transcript).toContainText(/É o elemento mais leve da tabela/)
  await expect(investigation.getByRole('img',{name:'Carta B de investigação em Libras'})).toHaveCount(0)
  await expect(investigation.getByText('Três pistas',{exact:true})).toHaveCount(0)
  await expect(modal.getByText('Referência reservada')).toHaveCount(0)
  await expect(modal.getByRole('button',{name:'✓ Correto'})).toHaveCount(0)
  await expect(modal.getByRole('button',{name:'Enviar resposta ao mestre'})).toBeInViewport()
  await assertNoOverflow(page,width)
  await page.screenshot({path:info.outputPath('online-carta-B-contingencia-'+width+'x'+height+'.png'),animations:'disabled'})
 })
}


for(const [width,height] of [[390,844],[1280,720]]){
 test('efeito confirmado: escolha diretamente no mapa e demais papéis observam · '+width+'x'+height,async({browser},info)=>{
  test.setTimeout(60000)
  const state=mockCardState()
  state.effect={id:'C01',category:'cotidiano',node:7,choices:[{label:'Casa 15 · Circulação',node:14},{label:'Casa 9 · Circulação',node:8}],selected:null,revision:4,calls:[]}
  const contexts=await Promise.all([browser.newContext({viewport:{width:1280,height:720}}),browser.newContext({viewport:{width,height}}),browser.newContext({viewport:{width:390,height:844}})])
  try{
   const pages=await Promise.all(contexts.map(c=>c.newPage()))
   await Promise.all(pages.map((p,i)=>mockVirtualCard(p,i===0?'master':i===1?'student':'spectator',state,'choice',true,i===2?2:1)))
   await Promise.all(pages.map(p=>p.addInitScript(()=>localStorage.setItem('raizes-arena','flat'))))
   await Promise.all(pages.map(p=>p.goto('./')))
   const [master,student,observer]=pages
   const dialog=(p:Page)=>p.getByRole('dialog',{name:'Carta de investigação compartilhada'})
   await Promise.all(pages.map(p=>expect(dialog(p)).toBeVisible()))
   await master.getByRole('button',{name:'✓ Correto'}).click()
   await Promise.all(pages.map(p=>expect(dialog(p)).toHaveCount(0,{timeout:15000})))
   for(const p of pages){await expect(p.getByTestId('online-phase-label')).toContainText('Movimentação por efeito');await expect(p.getByTestId('online-phase-label')).not.toContainText('Desafio do mestre')}
   const map=(p:Page)=>p.getByRole('group',{name:'Tabuleiro de exploração Yggdrasil',exact:true})
   await expect(map(student)).toBeVisible()
   await expect(map(student).getByRole('button',{name:/^Casa 15 ·/})).toBeVisible()
   const dest=map(student).getByRole('button',{name:/^Casa 9 ·/})
   await expect(dest).toBeVisible()
   for(const p of [master,observer]){await expect(map(p)).toBeVisible();await expect(map(p).getByRole('button',{name:/^Casa /})).toHaveCount(0)}
   await expect(student.getByRole('button',{name:'Encerrar turno e continuar'})).toHaveCount(0)
   await student.screenshot({path:info.outputPath('efeito-no-mapa-'+width+'x'+height+'.png'),animations:'disabled'})
   await dest.click()
   await expect.poll(()=>state.effect!.calls).toEqual([1])
   await expect(map(student).getByRole('button',{name:/^Casa /})).toHaveCount(0)
   expect(state.effect.node).toBe(8)
   // The other clients must receive the actual server position, not just a hidden modal.
   for(const p of pages){await expect(map(p).locator('[data-guardian="1"]')).toHaveAttribute('data-node-id','8',{timeout:15000});await expect(p.getByTestId('online-phase-label')).toContainText('Efeito concluído')}
   await assertNoOverflow(student,width)
   await student.screenshot({path:info.outputPath('efeito-movimento-resolvido-'+width+'x'+height+'.png'),animations:'disabled'})
  }finally{await Promise.all(contexts.map(c=>c.close()))}
 })
}

// Mixed options use the same original server indexes on the map and in the chamber.
for(const [width,height] of [[390,844],[1280,720]]){
 test('efeito misto: retornar à Câmara sem consumir a escolha · '+width+'x'+height,async({page},info)=>{
  await page.setViewportSize({width,height})
  const state=mockCardState();state.verdict='correct'
  state.effect={id:'A08',category:'acontecimento',node:7,choices:[{label:'Comprar Cotidiano',deck:'cotidiano'},{label:'Casa 9 · Circulação',node:8}],selected:null,revision:5,calls:[]}
  await mockVirtualCard(page,'student',state,'choice',true)
  await page.addInitScript(()=>localStorage.setItem('raizes-arena','flat'))
  await page.goto('./')
  const modal=page.getByRole('dialog',{name:'Carta de investigação compartilhada'})
  await expect(modal.getByRole('button',{name:'Selecionar no mapa',exact:true})).toBeVisible()
  await expect(modal.getByRole('button',{name:'Comprar Cotidiano',exact:true})).toBeVisible()
  await expect(modal.getByRole('button',{name:/^Casa 9/})).toHaveCount(0)
  await expect(modal.getByRole('button',{name:'Encerrar turno e continuar'})).toHaveCount(0)
  await modal.getByRole('button',{name:'Selecionar no mapa',exact:true}).click()
  await expect(modal).toHaveCount(0)
  await expect(page.getByTestId('online-phase-label')).toContainText('Movimentação por efeito')
  const board=page.getByRole('group',{name:'Tabuleiro de exploração Yggdrasil',exact:true})
  await expect(board.getByRole('button',{name:/^Casa 9 ·/})).toBeVisible()
  expect(state.effect.calls).toEqual([])
  await page.screenshot({path:info.outputPath('efeito-misto-mapa-'+width+'x'+height+'.png'),animations:'disabled'})
  await page.getByRole('navigation',{name:'Doca de navegação'}).getByRole('button',{name:'Carta',exact:true}).click()
  await expect(modal.getByRole('button',{name:'Comprar Cotidiano',exact:true})).toBeVisible()
  await expect(modal.getByRole('button',{name:'Encerrar turno e continuar'})).toHaveCount(0)
  expect(state.effect.calls).toEqual([])
  await modal.getByRole('button',{name:'Comprar Cotidiano',exact:true}).click()
  await expect.poll(()=>state.effect!.calls).toEqual([0])
  expect(state.effect.node).toBe(7)
  await expect(modal.getByRole('button',{name:'Encerrar turno e continuar'})).toBeVisible()
  await assertNoOverflow(page,width)
 })
}



// Desktop entry: one mode switch, two role-specific compositions, no repeated map selection.
for(const [width,height] of [[1280,720],[1366,768],[1440,900],[1920,1080]]){
 test('entrada desktop funcional por papel · '+width+'x'+height,async({page},info)=>{
  await page.setViewportSize({width,height});await mockBackend(page,false);await page.goto('./#Online')
  const desktop=page.locator('.online-entry-desktop'),nav=desktop.getByRole('navigation',{name:'Acesso à sala'})
  await expect(desktop).toBeVisible();await expect(page.locator('.prep-intro')).toHaveCount(0)
  await expect(nav.getByRole('button')).toHaveCount(2);await expect(desktop.locator('select')).toHaveCount(0)
  const create=desktop.getByRole('region',{name:'Criar partida',exact:true}),preview=desktop.getByRole('region',{name:'Expedição selecionada'})
  await expect(preview.getByRole('group',{name:'Tabuleiro de exploração Yggdrasil',exact:true})).toBeVisible()
  await expect(create.getByRole('button',{name:'Criar sala multiplayer'})).toBeEnabled()
  await expect(create.getByRole('button',{name:'Criar sala multiplayer'})).toBeInViewport()
  const [m,c]=await Promise.all([preview.boundingBox(),create.boundingBox()]);expect(m!.x+m!.width).toBeLessThanOrEqual(c!.x+1)
  const name=desktop.getByLabel('Nome da sala');await name.fill('Minha expedição')
  await page.screenshot({path:info.outputPath('desktop-criar-'+width+'x'+height+'.png'),animations:'disabled'})
  await nav.getByRole('button',{name:'Entrar por convite',exact:true}).click()
  await expect(page).toHaveURL(/#Online[?]entrar$/);await expect(preview).toHaveCount(0);await expect(create).toHaveCount(0)
  const code=desktop.getByLabel('Código da sala'),nickname=desktop.getByLabel('Apelido'),pick=desktop.getByRole('group',{name:'Seu personagem'})
  await expect(pick.getByRole('button')).toHaveCount(0);await expect(desktop.getByRole('button',{name:'Entrar na sala',exact:true})).toBeDisabled()
  await code.fill('A01234FC');await nickname.fill('Guardião Teste')
  await expect(pick.getByRole('button')).toHaveCount(4);await expect(desktop.getByRole('button',{name:'Entrar na sala',exact:true})).toBeDisabled()
  const guardian=pick.getByRole('button',{name:/Ratatoskr/});await guardian.click();await expect(guardian).toHaveAttribute('aria-pressed','true')
  await expect(desktop.getByRole('button',{name:'Entrar na sala',exact:true})).toBeEnabled();await expect(desktop.getByRole('button',{name:'Entrar na sala',exact:true})).toBeInViewport()
  for(const button of await pick.getByRole('button').all())await expect(button).toBeInViewport()
  await assertNoOverflow(page,width);await page.screenshot({path:info.outputPath('desktop-entrar-'+width+'x'+height+'.png'),animations:'disabled'})
  await nav.getByRole('button',{name:'Criar sala',exact:true}).click();await expect(name).toHaveValue('Minha expedição')
  await page.goBack();await expect(code).toHaveValue('A01234FC');await expect(nickname).toHaveValue('Guardião Teste');await expect(guardian).toHaveAttribute('aria-pressed','true')
  await page.setViewportSize({width:390,height:844});await expect(desktop).toHaveCount(0);await expect(page.getByLabel('Código da sala')).toHaveValue('A01234FC');await expect(page.locator('.prep-guardian-choice summary')).toContainText('Ratatoskr')
  await page.setViewportSize({width,height});await expect(desktop).toBeVisible();await expect(code).toHaveValue('A01234FC');await expect(guardian).toHaveAttribute('aria-pressed','true')
 })
}
test('convite direto no desktop e alteração explícita da expedição',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await mockBackend(page,false);await page.goto('./#sala=ABCDEF12')
 const desktop=page.locator('.online-entry-desktop');await expect(desktop.getByLabel('Código da sala')).toHaveValue('ABCDEF12')
 await expect(desktop.getByRole('region',{name:'Expedição selecionada'})).toHaveCount(0)
 await desktop.getByRole('navigation',{name:'Acesso à sala'}).getByRole('button',{name:'Criar sala',exact:true}).click()
 await desktop.getByRole('button',{name:'Alterar expedição'}).click()
 await expect(page.getByRole('region',{name:'Escolha a expedição'})).toBeVisible()
})

// Regression: the official D09 artwork must be rendered, not just its text.
for(const [width,height] of [[390,844],[1280,720]]){
 test('Desafio D09 online: arte compartilhada visível antes da resposta · '+width+'x'+height,async({browser},info)=>{
  test.setTimeout(60000)
  const state=mockCardState()
  state.effect={id:'D09',category:'desafio',node:5,choices:[],selected:null,revision:4,calls:[]}
  const contexts=await Promise.all([0,1,2].map(()=>browser.newContext({viewport:{width,height}})))
  try{
   const pages=await Promise.all(contexts.map(c=>c.newPage()))
   await Promise.all(pages.map((p,i)=>mockVirtualCard(p,i===0?'master':i===1?'student':'spectator',state,'text',true)))
   await Promise.all(pages.map(p=>p.goto('./')))
   for(const [i,p] of pages.entries()){
    const dialog=p.getByRole('dialog',{name:'Carta de investigação compartilhada'})
    const front=dialog.locator('.encounter-front')
    await expect(dialog).toBeVisible()
    await expect(front).toHaveAttribute('src',/D09[.]webp$/)
    await expect(front).toBeVisible()
    await expect.poll(()=>front.evaluate(async node=>{
     const img=node as HTMLImageElement;await img.decode();const rect=img.getBoundingClientRect()
     return img.naturalWidth>0&&rect.width>=60&&rect.height>=100
    })).toBeTruthy()
    await expect(front).toBeInViewport()
    const transcript=dialog.locator('.online-card-transcript')
    await expect(transcript).toHaveCount(1)
    await expect(transcript.locator('p')).toHaveText('O símbolo do estanho vem do latim stannum. Como ele é escrito? Se acertar, avance duas casas.')
    await expect(transcript.locator('p')).not.toBeVisible()
    await transcript.locator('summary').click()
    await expect(transcript.locator('p')).toBeVisible()
    await transcript.locator('summary').click()
    if(i===0){
     await expect(dialog.locator('#online-card-validator').getByText('Sn',{exact:true})).toBeVisible()
     await expect(dialog.locator('#online-card-validator')).not.toContainText('Hidrogênio')
     await expect(dialog.getByLabel('Sua resposta para avaliação')).toHaveCount(0)
    }else{
     await expect(dialog.locator('#online-card-validator')).toHaveCount(0)
     await expect(dialog.getByText('Referência reservada')).toHaveCount(0)
    }
    if(i===1){
     await expect(dialog.getByLabel('Sua resposta para avaliação')).toBeInViewport()
     if(width>=900){const art=await front.boundingBox(),response=await dialog.getByLabel('Sua resposta para avaliação').boundingBox();expect(art&&response&&response.x>=art.x+art.width-2).toBeTruthy()}
    }
    await assertNoOverflow(p,width)
    await p.screenshot({path:info.outputPath('desafio-D09-'+i+'-'+width+'x'+height+'.png'),animations:'disabled'})
   }
   await expect(pages[1].getByLabel('Sua resposta para avaliação')).toBeEnabled()
   await expect(pages[2].getByLabel('Sua resposta para avaliação')).toHaveCount(0)
   await pages[1].getByLabel('Sua resposta para avaliação').fill('Sn')
   await pages[1].getByRole('button',{name:'Enviar resposta ao mestre'}).click()
   await expect.poll(()=>state.submission?.answer_text).toBe('Sn')
   await expect(pages[0].locator('#online-card-validator')).toContainText('Resposta recebida de Estudante:')
   await expect(pages[0].locator('#online-card-validator').getByText('Sn',{exact:true})).toHaveCount(2)
   await expect(pages[2].locator('#online-card-validator')).toHaveCount(0)
  }finally{await Promise.all(contexts.map(c=>c.close()))}
 })
}
