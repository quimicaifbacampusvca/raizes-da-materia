import {test,expect,type Page} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
const masterId = '11111111-1111-4111-8111-111111111111'
const playerId = '22222222-2222-4222-8222-222222222222'
const roomId = '33333333-3333-4333-8333-333333333333'

const user = {
  id:masterId, aud:'authenticated', role:'authenticated',
  email:'', is_anonymous:true,
  app_metadata:{provider:'anonymous',providers:['anonymous']},
  user_metadata:{}, identities:[],
  created_at:'2026-01-01T00:00:00.000Z',
}

async function mockBackend(page:Page, loadRoom:boolean, initialPhase:'ready'|'lobby'='ready'){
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
        award_used:false,revision:3,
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


const routes=['Jogar','Casual','Baralhos','Cartas','Materiais','Atlas','Regras','Libras','Amigos','Configurações','Perfil','Tutorial','História','Expedição local','Expedição online']
async function checkHeader(page:Page,width:number,activeRoom=false){
 const h=page.locator('.game-header-unified')
 await expect(h).toBeVisible()
 const back=h.getByRole('button',{name:'Voltar',exact:true}),profile=h.getByRole('button',{name:'Abrir perfil'}),menu=h.getByRole('button',{name:'Menu',exact:true})
 await expect(back).toBeVisible();await expect(profile).toBeVisible();await expect(menu).toBeVisible()
 await expect(h.locator('.gh-room')).toHaveCount(activeRoom?1:0)
 await expect(h.getByRole('button',{name:'Acessibilidade',exact:true})).toHaveCount(0)
 const boxes=await Promise.all([h.boundingBox(),back.boundingBox(),profile.boundingBox(),menu.boundingBox()])
 const [bar,b,p,m]=boxes.map(x=>x!)
 expect(b.x+b.width).toBeLessThanOrEqual(p.x+1);expect(p.x+p.width).toBeLessThanOrEqual(m.x+1)
 expect(m.x+m.width).toBeLessThanOrEqual(bar.x+bar.width+1)
 const context=await h.evaluate(e=>e.closest('main')?.getAttribute('data-page')||e.querySelector('.gh-title')?.textContent||'mesa')
 const viewport=page.viewportSize()!
 const compactManual=context==='Libras'&&viewport.width>viewport.height&&viewport.height<=550&&viewport.width<=1100
 const minHeight=compactManual?47:width<=650?51:57
 const maxHeight=compactManual?50:width<=650?56:62
 expect(bar.height,context+' — altura mínima do cabeçalho').toBeGreaterThanOrEqual(minHeight)
 expect(bar.height,context+' — altura máxima do cabeçalho').toBeLessThanOrEqual(maxHeight)
 for(const [name,box] of [['Voltar',b],['Perfil',p],['Menu',m]] as const){
  expect(box.width,context+' — largura de '+name).toBeGreaterThanOrEqual(43.5)
  expect(box.height,context+' — altura de '+name).toBeGreaterThanOrEqual(43.5)
  expect(box.y,context+' — '+name+' dentro da barra').toBeGreaterThanOrEqual(bar.y-1)
  expect(box.y+box.height,context+' — '+name+' dentro da barra').toBeLessThanOrEqual(bar.y+bar.height+1)
 }
 expect(await h.evaluate(e=>getComputedStyle(e).position)).toBe('sticky')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2)
}
for(const [width,height] of [[320,640],[390,844],[844,390],[1440,900]]){
 test('Cabeçalho geral · '+width+'x'+height,async({page},info)=>{
  test.setTimeout(90000)
  await page.setViewportSize({width,height});await page.goto('./')
  await expect(page.locator('.game-header-unified')).toHaveCount(0)
  for(const route of routes){
   await page.goto('./#'+encodeURIComponent(route));await expect(page.locator('main')).toHaveAttribute('data-page',route==='Casual'?'Jogar':route);await checkHeader(page,width)
   if(route==='Libras')await page.screenshot({path:info.outputPath('header-libras-'+width+'.png'),animations:'disabled'})
  }
  await page.goto('./#Hist%C3%B3ria')
  await expect(page.locator('main')).toHaveAttribute('data-page','História')
  await page.screenshot({path:info.outputPath('header-historia-'+width+'.png'),animations:'disabled'})
  await page.getByRole('button',{name:'Ler história de Yggdrasil'}).click()
  await page.locator('.game-header-unified').getByRole('button',{name:'Voltar',exact:true}).click()
  await expect(page.getByRole('button',{name:'Ler história de Yggdrasil'})).toBeVisible()
  await page.locator('.game-header-unified').getByRole('button',{name:'Menu',exact:true}).click()
  const menu=page.getByRole('dialog',{name:'Menu',exact:true})
  await expect(menu).toBeVisible();await expect(menu.getByRole('button',{name:'Configurações',exact:true})).toBeVisible()
  await menu.getByRole('button',{name:'Acessibilidade',exact:true}).click()
  const access=page.getByRole('dialog',{name:'Acessibilidade',exact:true})
  await expect(access).toBeVisible();await access.getByRole('button',{name:'Fechar acessibilidade'}).click()
  await expect(menu).toBeVisible();await menu.getByRole('button',{name:'Fechar menu'}).click()
  expect((await new AxeBuilder({page}).include('.game-header-unified').withRules(['color-contrast']).analyze()).violations).toEqual([])
 })
 test('Cabeçalho das mesas · '+width+'x'+height,async({page},info)=>{
  await page.setViewportSize({width,height});await page.goto('./?modo=local');await checkHeader(page,width)
  await page.locator('.game-header-unified').getByRole('button',{name:'Menu',exact:true}).click()
  await expect(page.getByRole('dialog',{name:'Menu da partida'}).getByRole('button',{name:'Acessibilidade'})).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog',{name:'Menu da partida'})).toBeHidden()
  await page.screenshot({path:info.outputPath('header-local-'+width+'.png'),animations:'disabled'})
  await page.getByRole('button',{name:'Iniciar partida'}).click();await checkHeader(page,width)
  await page.screenshot({path:info.outputPath('header-local-partida-'+width+'.png'),animations:'disabled'})
  await mockBackend(page,false);await page.goto('./#Online');await checkHeader(page,width)
  await mockBackend(page,true);await page.reload()
  await expect(page.getByRole('button',{name:'Convite da sala',exact:true})).toBeVisible()
  await checkHeader(page,width,true)
  const invite=page.locator('.game-header-unified').getByRole('button',{name:'Convite da sala',exact:true})
  const code=invite.locator('span')
  if(width<=650)await expect(code).toBeHidden();else await expect(code).toHaveText('1A2B3C4D5E')
  await expect(invite.locator('svg')).toBeVisible()
  const title=page.locator('.game-header-unified .gh-title')
  expect(await title.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Título da mesa online integral').toBeTruthy()
  const [ib,mb,pb]=await Promise.all([invite.boundingBox(),page.locator('.game-header-unified .gh-menu').boundingBox(),page.locator('.game-header-unified .gh-profile').boundingBox()])
  expect(ib!.width).toBeGreaterThanOrEqual(43.5);expect(ib!.height).toBeGreaterThanOrEqual(43.5)
  expect(pb!.x+pb!.width).toBeLessThanOrEqual(ib!.x+1);expect(ib!.x+ib!.width).toBeLessThanOrEqual(mb!.x+1)
  await page.screenshot({path:info.outputPath('header-online-'+width+'.png'),animations:'disabled'})
  await page.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async(value:string)=>{document.documentElement.dataset.testClipboard=value}}})})
  await invite.click()
  const invitation=page.getByRole('dialog',{name:'Convite da sala',exact:true})
  await expect(invitation).toBeVisible()
  await expect(invitation.locator('.gh-invite-code')).toHaveText('1A2B3C4D5E')
  await page.screenshot({path:info.outputPath('header-convite-'+width+'.png'),animations:'disabled'})
  await invitation.getByRole('button',{name:'Copiar código',exact:true}).click()
  await expect(invitation.getByRole('status')).toHaveText('Código copiado.')
  await expect(page.locator('html')).toHaveAttribute('data-test-clipboard','1A2B3C4D5E')
  await invitation.getByRole('button',{name:'Copiar link de convite',exact:true}).click()
  await expect(invitation).toBeHidden()
  await expect(invite).toBeFocused()
  await expect(page.locator('html')).toHaveAttribute('data-test-clipboard',/1A2B3C4D5E/i)
  await page.locator('.game-header-unified').getByRole('button',{name:'Voltar',exact:true}).click()
  await expect(page.getByRole('dialog',{name:'Encerrar sala?'})).toBeVisible()
  await page.getByRole('button',{name:'Cancelar'}).click()
  await page.locator('.game-header-unified').getByRole('button',{name:'Menu',exact:true}).click()
  await page.getByRole('dialog',{name:'Menu da partida'}).getByRole('button',{name:'Sair da sala',exact:true}).click()
  await expect(page.getByRole('dialog',{name:'Encerrar sala?'})).toBeVisible()
  await page.getByRole('button',{name:'Cancelar'}).click()
 })
}
