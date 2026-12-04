import {test,expect} from '@playwright/test'
const ids=['dainn','vedrfolnir','ratatoskr','nidhoggr']
test('arquivos GLB oficiais adaptados são servidos localmente',async({request})=>{
 const response=await request.get('./guardioes-3d/manifest.json')
 expect(response.ok()).toBeTruthy()
 const manifest=await response.json()
 expect(manifest.map((m:{id:string})=>m.id)).toEqual(ids)
 for(const id of ids){
  const res=await request.get('./guardioes-3d/'+id+'.glb')
  expect(res.ok()).toBeTruthy()
  const b=await res.body()
  expect(b.subarray(0,4).toString()).toBe('glTF')
  expect(b.readUInt32LE(4)).toBe(2)
  expect(b.readUInt32LE(8)).toBe(b.length)
 }
})
for(const width of [390,1440]){
 test('quatro guardiões volumétricos e rotação · '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900})
  await page.goto('./?modo=local')
  await page.getByLabel('Participantes',{exact:true}).selectOption('4')
  await page.getByRole('button',{name:'Iniciar partida'}).click()
  await page.getByRole('button',{name:'Mesa 3D',exact:true}).click()
  const arena=page.getByRole('region',{name:'Arena de Yggdrasil'})
  await expect(arena.locator('.guardian-model')).toHaveCount(4)
  const supported=await page.evaluate(()=>{try{const gl=document.createElement('canvas').getContext('webgl2');gl?.getExtension('WEBGL_lose_context')?.loseContext();return !!gl}catch{return false}})
  for(const id of ids){
   const model=arena.locator('[data-model="'+id+'"]')
   await expect(model).toHaveAttribute('data-model-status',supported?'ready':'fallback',{timeout:25000})
   if(supported){await expect(model.locator('canvas')).toBeVisible();expect(await model.locator('canvas').evaluate(c=>(c as HTMLCanvasElement).width/Math.max(1,c.clientWidth))).toBeGreaterThanOrEqual(1.8)}
   else await expect(model.locator('img')).toBeVisible()
  }
  await arena.getByRole('button',{name:'Centralizar'}).click()
  await expect.poll(async()=>arena.evaluate(el=>{const stage=el.querySelector('.arena-stage')!.getBoundingClientRect(),table=el.querySelector('.arena-table')!.getBoundingClientRect();return table.left>=stage.left-3&&table.right<=stage.right+3&&table.top>=stage.top-3&&table.bottom<=stage.bottom+3})).toBeTruthy()
  await arena.getByRole('button',{name:'Girar à direita'}).click()
  await page.screenshot({path:info.outputPath('guardioes-'+width+'-rotacao.png'),fullPage:true,animations:'disabled'})
  await arena.getByRole('button',{name:'Vista superior'}).click()
  await page.screenshot({path:info.outputPath('guardioes-'+width+'-superior.png'),fullPage:true,animations:'disabled'})
  await page.getByRole('button',{name:'Mapa plano',exact:true}).click()
  const tokens=page.locator('.board-model-token')
  await expect(tokens).toHaveCount(4)
  if(supported)await expect(page.locator('.board-model-token[data-token-status=ready]')).toHaveCount(4,{timeout:25000})
  expect(new Set(await tokens.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('transform')))).size).toBe(4)
  await page.screenshot({path:info.outputPath('guardioes-'+width+'-plano.png'),fullPage:true,animations:'disabled'})
 })
}
