import type {Page} from '@playwright/test'

export const masterId = '11111111-1111-4111-8111-111111111111'
export const playerId = '22222222-2222-4222-8222-222222222222'
export const roomId = '33333333-3333-4333-8333-333333333333'

export const user = {
  id:masterId, aud:'authenticated', role:'authenticated',
  email:'', is_anonymous:true,
  app_metadata:{provider:'anonymous',providers:['anonymous']},
  user_metadata:{}, identities:[],
  created_at:'2026-01-01T00:00:00.000Z',
}

export async function mockBackend(page:Page, loadRoom:boolean, initialPhase:'ready'|'lobby'='ready',version?:number){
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
    }else if(path.includes('/rest/v1/rpc/game_room_guardian_preview')){
      // Convite sintético: consulta antes de escolher o personagem.
      const body=route.request().postDataJSON()
      response={code:body.p_code,map_id:'yggdrasil',map_revision:version===1?1:2,board_version:version===1?1:2,phase:'lobby',occupied_guardians:[],own_guardian:null,own_active:false,can_join:true,is_host:false}
    }else if(path.includes('/rest/v1/game_rooms')){
      response={
        id:roomId,code:'1A2B3C4D5E',name:'Expedição dos Metais',host_id:masterId,
        phase,current_seat:phase==='lobby'?null:1,die_roll:null,remaining_steps:0,
        award_used:false,revision:3,...(version===undefined?{}:{board_version:version}),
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
