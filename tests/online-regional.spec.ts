import {test,expect,type Page} from '@playwright/test'
const actor='22222222-2222-4222-8222-222222222222',host='11111111-1111-4111-8111-111111111111',id='33333333-3333-4333-8333-333333333333',code='ABCDEF1234'
const user={id:actor,aud:'authenticated',role:'authenticated',email:'',is_anonymous:true,app_metadata:{provider:'anonymous',providers:['anonymous']},user_metadata:{},identities:[],created_at:'2026-01-01T00:00:00.000Z'}
type Room=Record<string,any>
async function mock(page:Page,overrides:Room={},node=0,loadRoom=true,old=false){
 const room:Room={id,code,name:'Sala de homologação',host_id:host,phase:'moving',current_seat:1,die_roll:3,remaining_steps:3,travel_dir:1,shrine_stage:null,duel_symbol:null,duel_defender:null,duel_attack:null,duel_defense:null,sanctuary:null,shrine_choosing:false,shrine_options:null,shrine_attempts:0,board_version:2,map_id:'samauma',map_revision:1,reserve_owner:null,award_used:false,revision:3,turn_index:8,...overrides}
 const requests:{name:string;body:any}[]=[]
 const players=[{user_id:actor,seat:1,guardian:1,nickname:'Guardião A',node_id:node,active:true}]
 let challenge:any=null
 await page.addInitScript(({loadRoom,id})=>{localStorage.setItem('raizes-arena','flat');if(loadRoom&&!sessionStorage.getItem('raizes-room-id'))sessionStorage.setItem('raizes-room-id',id)},{loadRoom,id})
 const token=Buffer.from(JSON.stringify({alg:'none',typ:'JWT'})).toString('base64url')+'.'+Buffer.from(JSON.stringify({sub:actor,role:'authenticated',aud:'authenticated',exp:4070908800})).toString('base64url')+'.mock'
 await page.route('https://mock.supabase.co/**',async route=>{
  const url=new URL(route.request().url()),path=url.pathname
  let value:any=null,status=200
  if(path.includes('/auth/v1/signup')||path.includes('/auth/v1/token'))value={access_token:token,refresh_token:'mock-refresh',token_type:'bearer',expires_in:3600,user}
  else if(path.includes('/auth/v1/user'))value=user
  else if(path.includes('/rest/v1/rpc/')){
   const name=path.split('/').pop()!,body=route.request().postDataJSON();requests.push({name,body})
   if(name==='game_create_room_for_map'){
    if(old){status=404;value={code:'PGRST202',message:'Could not find the function public.game_create_room_for_map in the schema cache'}}
    else value={id,code,map_id:room.map_id,map_revision:room.map_revision}
   }else if(name==='game_create_room'||name==='game_join_with_guardian')value={id,code,seat:1}
   else if(name==='game_move_pawn'){players[0].node_id=body.p_node;room.revision++;value=2}
   else if(name==='game_choose_effect'){players[0].node_id=challenge.effect_choices[body.p_choice].node;room.phase='moving';room.revision++;room.turn_index++;challenge=null;value=true}
   else if(name==='game_shrine_choice'){room.revision++;value=true}
   else value=true
  }else if(path.includes('/rest/v1/game_rooms')){
   if(url.searchParams.has('host_id'))value=null
   else if(old&&url.searchParams.get('select')?.includes('map_id')){status=400;value={code:'42703',message:'column game_rooms.map_id does not exist'}}
   else if(old){const {map_id,map_revision,...legacy}=room;value=legacy}
   else value=room
  }else if(path.includes('/rest/v1/game_players'))value=players
  else if(path.includes('/rest/v1/game_claims'))value=[]
  else if(path.includes('/rest/v1/game_room_challenges'))value=challenge
  else if(path.includes('/rest/v1/game_challenge_messages'))value=[]
  await route.fulfill({status,contentType:'application/json',headers:{'access-control-allow-origin':'*','content-range':'0-0/1'},body:JSON.stringify(value)})
 })
 return {room,players,requests,setChallenge:(value:any)=>{challenge=value}}
}
const cases=[
 ['samauma','Samaúma',1,[2,8],47,'Origem','family'],
 ['umbuzeiro','Umbuzeiro',5,[6,18,40],17,'Conhecimento','family'],
 ['pequizeiro','Pequizeiro',5,[6,15,51],50,'Transformação','target'],
 ['jequitiba','Jequitibá-rosa',7,[8,21,39],38,'Origem','family'],
 ['erva-mate','Erva-mate',4,[5,20,41],19,'Conhecimento','family'],
] as const
for(const [map,name,start,targets,shrine,role,stage] of cases)test('Mapa '+name+' · rotas físicas, 2D/3D e santuário',async({page})=>{
 await page.setViewportSize({width:1440,height:900})
 const remote=await mock(page,{map_id:map},start)
 await page.goto('./#Online')
 const board=page.getByRole('group',{name:'Tabuleiro de exploração '+name,exact:true})
 await expect(board).toBeVisible()
 await expect(page.locator('main')).toHaveAttribute('data-expedition',map)
 await expect(board.locator('image').first()).toHaveAttribute('href',new RegExp('mapas/regionais/'+map+'\\.webp$'))
 const buttons=board.getByRole('button')
 await expect(buttons).toHaveCount(targets.length)
 for(const target of targets)await expect(board.getByRole('button',{name:new RegExp('^Casa '+(target+1)+' ·')})).toBeVisible()
 const dest=page.getByRole('group',{name:'Destinos disponíveis',exact:true}).getByRole('button',{name:new RegExp('^Casa '+(targets[0]+1)+' ·')})
 await dest.click()
 await expect.poll(()=>remote.requests.find(r=>r.name==='game_move_pawn')?.body.p_node).toBe(targets[0])
 await page.getByRole('button',{name:'Ver mesa 3D',exact:true}).click()
 await expect(page.getByRole('region',{name:'Arena de '+name,exact:true})).toBeVisible()
 remote.room.phase='challenge';remote.room.sanctuary=shrine;remote.room.shrine_choosing=true;remote.room.shrine_stage=stage;remote.room.shrine_options=[1];remote.room.revision++;remote.players[0].node_id=shrine
 await page.reload()
 await expect(page.getByRole('heading',{name:'Santuário · '+role,exact:true})).toBeVisible()
 await expect(page.getByRole('button',{name:stage==='target'?/H ·/:/Família 1/})).toBeEnabled()
})
test('Convite regional e reconexão em celular preservam a expedição',async({page})=>{
 await page.setViewportSize({width:390,height:844})
 const remote=await mock(page,{map_id:'umbuzeiro',phase:'lobby'},0,false)
 await page.goto('./#sala='+code)
 await expect(page.getByLabel('Código da sala')).toHaveValue(code)
 await page.getByRole('button',{name:'Entrar na sala',exact:true}).click()
 await expect(page.getByRole('region',{name:'Sala de espera'})).toContainText('Umbuzeiro')
 await expect.poll(()=>remote.requests.filter(r=>r.name==='game_join_with_guardian').length).toBe(1)
 await page.reload()
 await expect(page.getByRole('region',{name:'Sala de espera'})).toContainText('Umbuzeiro')
 await expect.poll(()=>remote.requests.filter(r=>r.name==='game_join_with_guardian').length).toBe(1)
})
test('Efeito regional usa destino físico e índice original do servidor',async({page})=>{
 const remote=await mock(page,{map_id:'samauma',phase:'challenge'},46)
 remote.setChallenge({id:'44444444-4444-4444-8444-444444444444',room_id:id,turn_index:8,player_id:actor,node_id:46,card_id:'A02',effect_choices:[{node:47,label:'Santuário da Origem'}],verdict:'correct'})
 await page.goto('./#Online')
 const map=page.getByRole('group',{name:'Tabuleiro de exploração Samaúma',exact:true})
 await expect(map.getByRole('button',{name:'Casa 48 · Origem'})).toBeVisible()
 await page.getByRole('group',{name:'Destinos disponíveis',exact:true}).getByRole('button',{name:'Casa 48 · Origem'}).click()
 await expect.poll(()=>remote.requests.find(r=>r.name==='game_choose_effect')?.body.p_choice).toBe(0)
})
for(const old of [false,true])test('Criar Yggdrasil '+(old?'no servidor anterior':'com identidade explícita'),async({page})=>{
 const remote=await mock(page,{map_id:'yggdrasil',map_revision:2,phase:'lobby',host_id:actor},0,false,old)
 await page.goto('./#Online')
 await page.getByRole('button',{name:'Criar sala multiplayer',exact:true}).click()
 await expect(page.getByRole('region',{name:'Sala de espera'})).toContainText('Yggdrasil')
 expect(remote.requests.find(r=>r.name==='game_create_room_for_map')?.body).toMatchObject({p_map_id:'yggdrasil',p_map_revision:2})
 expect(remote.requests.some(r=>r.name==='game_create_room')).toBe(old)
})
test('Revisão desconhecida não é renderizada como Yggdrasil',async({page})=>{
 await mock(page,{map_id:'samauma',map_revision:99})
 await page.goto('./#Online')
 await expect(page.getByRole('alert')).toContainText('Mapa incompatível')
 await expect(page.getByRole('group',{name:/Tabuleiro de exploração/})).toHaveCount(0)
 await page.getByRole('button',{name:'Voltar à entrada'}).click()
 await expect(page.getByLabel('Código da sala')).toBeVisible()
})
test('URL de teste local não desbloqueia criação regional online',async({page})=>{
 await mock(page,{},0,false)
 await page.goto('./?mapas-teste=1#Expedi%C3%A7%C3%A3o%20online')
 await page.getByRole('button',{name:'Samaúma — Norte',exact:true}).click()
 await expect(page.getByRole('button',{name:'Expedição em desenvolvimento'})).toBeDisabled()
})
