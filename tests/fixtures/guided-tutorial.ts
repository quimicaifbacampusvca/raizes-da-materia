import {expect,type Page} from '@playwright/test'
/** Check center alignment independently of the capture dimensions and browser. */
async function verifyTutorialAlignment(page:Page){
 await expect.poll(async()=>page.evaluate(()=>{
  const root=document.querySelector('.tutorial-workspace')
  const title=root?.querySelector('.tutorial-top>div')
  const header=root?.querySelector('.tutorial-top')
  const nav=root?.querySelector('.tutorial-navigation')
  const status=nav?.querySelector('span')
  const next=nav?.querySelector('.tutorial-next')
  const back=nav?.querySelector('button:first-child')
  if(!root||!title||!header||!nav||!status||!next||!back)return false
  const r=root.getBoundingClientRect(),t=title.getBoundingClientRect(),h=header.getBoundingClientRect()
  const n=nav.getBoundingClientRect(),s=status.getBoundingClientRect(),f=next.getBoundingClientRect(),b=back.getBoundingClientRect()
  const center=(v:DOMRect)=>v.x+v.width/2
  if(Math.abs(center(r)-center(h))>2||Math.abs(center(t)-center(h))>2||Math.abs(center(r)-center(n))>2)return false
  if(s.left<b.right-1||s.right>f.left+1)return false
  if(innerWidth>639&&Math.abs(center(s)-center(n))>2)return false
  const dialog=root.querySelector('dialog[open]')
  if(dialog){
   const d=dialog.getBoundingClientRect(),dh=dialog.querySelector('header')?.getBoundingClientRect(),dt=dialog.querySelector('header h2')?.getBoundingClientRect()
   if(!dh||!dt||Math.abs(center(d)-innerWidth/2)>3||Math.abs(d.y+d.height/2-innerHeight/2)>3)return false
   if(Math.abs(center(dh)-center(d))>3||Math.abs(center(dt)-center(dh))>3)return false
  }
  return true
 }),{message:'P11: títulos e navegação alinhados; Câmara centralizada no viewport',timeout:5000}).toBeTruthy()
}
/** Shared P11 interactions. Captures are supplied by each audit to retain its own instrumentation. */
export async function runGuidedTutorial(page:Page,captureEvidence:(name:string)=>Promise<void>=async()=>{}){
  const capture=async(name:string)=>{await verifyTutorialAlignment(page);await captureEvidence(name)}
  const tutor=page.getByRole('region',{name:'Etapas do tutorial'})
  const next=tutor.getByRole('button',{name:'Continuar',exact:true})
  const go=async(step:number)=>{await expect(next).toBeEnabled();await next.click();await expect(tutor).toHaveAttribute('data-tutorial-step',String(step))}
  await expect(next).toBeDisabled()
  await capture('p11-01-objetivo')
  await tutor.getByRole('button',{name:'Completar um período'}).click()
  await expect(next).toBeDisabled()
  await tutor.getByRole('button',{name:'Completar uma família'}).click();await go(2)
  await capture('p11-02-guardiao')
  await tutor.getByRole('button',{name:/Ratatoskr/}).click();await go(3)
  await tutor.getByRole('button',{name:'Lançar dado numérico'}).click()
  await expect(tutor.locator('.dice-result')).toContainText('Avanço obrigatório')
  await capture('p11-03-dado-raiz')
  await tutor.getByRole('button',{name:'Lançar os dois dados'}).click()
  await capture('p11-03-dois-dados');await go(4)
  await capture('p11-04-percurso')
  await tutor.getByRole('button',{name:'Mover para casa de identificação'}).click()
  await expect(tutor.locator('.board-model-token')).toHaveAttribute('data-node-id','1');await go(5)
  await capture('p11-05-casas')
  for(const label of ['Identificação','Cotidiano','Desafio','Acontecimento'])await tutor.getByRole('button',{name:label,exact:true}).click()
  await go(6)
  await tutor.getByRole('button',{name:'Abrir Câmara de Revelação'}).click()
  const dialog=page.getByRole('dialog')
  await expect(dialog.locator('.tutorial-chamber-hint')).toBeVisible()
  await capture('p11-06-camara-verso')
  await dialog.getByRole('button',{name:'Virar carta'}).click()
  await capture('p11-06-camara-b')
  await dialog.getByRole('button',{name:'Mestre: revelar resposta'}).click()
  await capture('p11-06-camara-a')
  await dialog.getByRole('button',{name:'Mestre: acertou'}).click();await go(7)
  const tutorialVideo=tutor.locator('video')
  await expect(tutorialVideo).toBeVisible()
  await tutor.getByRole('button',{name:'Reproduzir'}).click()
  try{
    await expect.poll(()=>tutorialVideo.evaluate(v=>v.currentTime),{timeout:15000}).toBeGreaterThan(0)
  }catch(error){
    // Diagnose a stalled video without replacing the actual playback assertion.
    const media=await tutorialVideo.evaluateAll(videos=>videos.map(node=>{
      const v=node as HTMLVideoElement
      return {currentSrc:v.currentSrc,readyState:v.readyState,networkState:v.networkState,paused:v.paused,ended:v.ended,currentTime:v.currentTime,duration:v.duration,error:v.error?{code:v.error.code,message:v.error.message}:null,canPlayMP4:v.canPlayType('video/mp4'),panel:v.closest('.libras-video-panel')?.getAttribute('data-media')}
    })).catch(()=>[])
    console.log('TUTORIAL_LIBRAS_PLAYBACK_DIAGNOSTIC '+JSON.stringify(media))
    throw error
  }
  await capture('p11-07-libras')
  await tutor.getByRole('button',{name:'Hidrogênio',exact:true}).click();await go(8)
  await tutor.getByRole('button',{name:'Hidrogênio · livre'}).click()
  await expect(tutor.getByRole('button',{name:'Hidrogênio · domínio registrado'})).toBeVisible()
  await capture('p11-08-dominio');await go(9)
  await expect(tutor.locator('.tutorial-sanctuary-scene')).toHaveAttribute('data-sanctuary','Origem')
  await expect(tutor.getByRole('img',{name:'Gravura oficial do Santuário · Origem'})).toBeVisible()
  await expect(tutor.getByRole('img',{name:'Gravura oficial do Santuário · Origem'})).toHaveAttribute('src',/santuarios\/yggdrasil\/santuario-origem[.]webp$/)
  await expect.poll(()=>tutor.getByRole('img',{name:'Gravura oficial do Santuário · Origem'}).evaluate(el=>el instanceof HTMLImageElement&&el.complete&&el.naturalWidth>0)).toBe(true)
  await capture('p11-09-origem')
  await tutor.getByRole('button',{name:'Escolher grupo 1'}).click()
  await expect(tutor.locator('.tutorial-origin-attempts img')).toHaveCount(2)
  await tutor.getByRole('button',{name:'Concluir visita à Origem'}).click()
  const hiddenCards=tutor.getByRole('group',{name:'Três cartas ocultas'})
  await expect(hiddenCards.getByRole('button')).toHaveCount(3)
  await expect(hiddenCards.locator('img')).toHaveCount(3)
  for(const image of await hiddenCards.locator('img').all())await expect(image).toHaveAttribute('src',/cartas\/elementosB-back[.]webp$/)
  await expect(tutor.getByRole('img',{name:'Gravura oficial do Santuário · Conhecimento'})).toBeVisible()
  await expect(tutor.getByRole('img',{name:'Gravura oficial do Santuário · Conhecimento'})).toHaveAttribute('src',/santuarios\/yggdrasil\/santuario-conhecimento[.]webp$/)
  await expect.poll(()=>tutor.getByRole('img',{name:'Gravura oficial do Santuário · Conhecimento'}).evaluate(el=>el instanceof HTMLImageElement&&el.complete&&el.naturalWidth>0)).toBe(true)
  await capture('p11-09-conhecimento')
  await tutor.getByRole('button',{name:'Carta 1',exact:true}).click()
  await expect(hiddenCards).toHaveCount(0)
  await expect(tutor.getByRole('img',{name:'Carta B selecionada'})).toBeVisible()
  await tutor.getByRole('button',{name:'Concluir visita ao Conhecimento'}).click()
  const attacker=tutor.locator('[data-duel-role="atacante"]'),defender=tutor.locator('[data-duel-role="defensor"]')
  await expect(attacker).toHaveAttribute('data-guardian-seat','3')
  await expect(defender).toHaveAttribute('data-guardian-seat','4')
  await expect(attacker.locator('.dice-result')).toBeVisible()
  await expect(defender.locator('.dice-result')).toBeVisible()
  await expect(tutor.getByRole('img',{name:'Gravura oficial do Santuário · Transformação'})).toBeVisible()
  await expect(tutor.getByRole('img',{name:'Gravura oficial do Santuário · Transformação'})).toHaveAttribute('src',/santuarios\/yggdrasil\/santuario-transformacao[.]webp$/)
  await expect.poll(()=>tutor.getByRole('img',{name:'Gravura oficial do Santuário · Transformação'}).evaluate(el=>el instanceof HTMLImageElement&&el.complete&&el.naturalWidth>0)).toBe(true)
  await capture('p11-09-transformacao')
  await tutor.getByRole('button',{name:'Resolver disputa'}).click();await go(10)
  const finish=tutor.getByRole('button',{name:'Escolher partida'})
  await expect(finish).toBeDisabled()
  await tutor.getByRole('button',{name:'Frâncio · livre'}).click()
  await tutor.getByRole('button',{name:'Encerrar turno'}).click()
  await capture('p11-10-conclusao')
  await expect(tutor).toContainText('10 de 10 concluídas')
  return {tutor,finish}
}
