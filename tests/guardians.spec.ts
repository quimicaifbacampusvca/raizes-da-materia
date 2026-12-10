import {createHash} from 'node:crypto'
import {test,expect} from '@playwright/test'
const ids=['dainn','vedrfolnir','ratatoskr','nidhoggr']
const portraits=[
  {
    "id": "dainn",
    "sha256": "2677caee8ce1040674a2377266357dda2157d5261a50c62ad5011b485051f737",
    "width": 476,
    "height": 723
  },
  {
    "id": "vedrfolnir",
    "sha256": "b5fe6bd04792470fb0c740932321585ed6c5d678a72e22a20e77f7dd1aa25a13",
    "width": 403,
    "height": 522
  },
  {
    "id": "ratatoskr",
    "sha256": "501d4ebd13442ccd62f87f9aa2d2031eeee886bf6d4c45c1dfc7983ec14eda2f",
    "width": 475,
    "height": 544
  },
  {
    "id": "nidhoggr",
    "sha256": "be29439b20f9b5bdc199346a8d5226982bacb9b99e1fcc7e61da1ec366429695",
    "width": 442,
    "height": 646
  }
] as const
test('gravuras oficiais em ouro envelhecido são íntegras e transparentes',async({request,page})=>{
 await page.goto('./#Tutorial')
 for(const art of portraits){
  const url='./peoes/'+art.id+'.webp'
  const response=await request.get(url)
  expect(response.ok()).toBeTruthy()
  const bytes=await response.body()
  expect(bytes.subarray(0,4).toString()).toBe('RIFF')
  expect(bytes.subarray(8,12).toString()).toBe('WEBP')
  expect(createHash('sha256').update(bytes).digest('hex')).toBe(art.sha256)
  const decoded=await page.evaluate(async url=>{
   const im=new Image();im.src=new URL(url,document.baseURI).href;await im.decode()
   const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight
   const ctx=c.getContext('2d')!;ctx.drawImage(im,0,0)
   const data=ctx.getImageData(0,0,c.width,c.height).data
   let transparent=false,opaque=false
   for(let i=3;i<data.length;i+=4){if(data[i]===0)transparent=true;if(data[i]===255)opaque=true;if(transparent&&opaque)break}
   return {width:im.naturalWidth,height:im.naturalHeight,transparent,opaque}
  },url)
  expect(decoded).toEqual({width:art.width,height:art.height,transparent:true,opaque:true})
 }
})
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
  test.setTimeout(60000)
  await page.setViewportSize({width,height:900})
  await page.goto('./?modo=local')
  await page.getByLabel('Participantes',{exact:true}).selectOption('4')
  await page.getByRole('button',{name:'Iniciar partida'}).click()
  await page.getByRole('button',{name:'Mesa 3D',exact:true}).click()
  const arena=page.getByRole('region',{name:'Arena de Yggdrasil'})
  await expect(arena.locator('.guardian-model')).toHaveCount(4)
  await expect(arena.locator('.arena-pawn-number')).toHaveCount(0)
  await expect(arena.locator('.arena-pawn[aria-label]')).toHaveCount(4)
  const supported=await page.evaluate(()=>{try{const gl=document.createElement('canvas').getContext('webgl2');gl?.getExtension('WEBGL_lose_context')?.loseContext();return !!gl}catch{return false}})
  for(const id of ids){
   const model=arena.locator('[data-model="'+id+'"]')
   await expect(model).toHaveAttribute('data-guardian-finish','ouro-envelhecido')
   await expect(model).toHaveAttribute('data-pedestal','none')
   await expect(model.locator('img')).toHaveAttribute('src',new RegExp('peoes/'+id+'\\.webp
   await expect(model).toHaveAttribute('data-model-status',supported?'ready':'fallback',{timeout:25000})
   if(supported){await expect(model.locator('canvas')).toBeVisible();await expect.poll(()=>model.locator('canvas').evaluate(c=>(c as HTMLCanvasElement).width/Math.max(1,c.clientWidth)),{timeout:10000,message:'Canvas deve atingir a densidade mínima após estabilizar o ResizeObserver'}).toBeGreaterThanOrEqual(1.8)}
   else await expect(model.locator('img')).toBeVisible()
  }
  const stage=arena.locator('.arena-stage'),world=arena.locator('.arena-world')
  await expect(arena.locator('.arena-tools')).toHaveCount(0)
  await stage.press('Home')
  await expect(arena.locator('.arena-camera-state')).toHaveText('40° · 100%')
  await expect.poll(async()=>arena.evaluate(el=>{const stage=el.querySelector('.arena-stage')!.getBoundingClientRect(),table=el.querySelector('.arena-table')!.getBoundingClientRect();return table.left>=stage.left-3&&table.right<=stage.right+3&&table.top>=stage.top-3&&table.bottom<=stage.bottom+3})).toBeTruthy()
  // Exercise a real pointer drag, not the removed camera toolbar.
  await stage.scrollIntoViewIfNeeded()
  const bounds=(await stage.boundingBox())!, before=await world.getAttribute('style')
  await page.mouse.move(bounds.x+bounds.width*.25,bounds.y+bounds.height*.5)
  await page.mouse.down()
  await page.mouse.move(bounds.x+bounds.width*.55,bounds.y+bounds.height*.5,{steps:10})
  await page.mouse.up()
  await expect(world).not.toHaveAttribute('style',before!)
  await expect.poll(()=>world.evaluate(el=>(el as HTMLElement).style.transform)).not.toContain('rotateZ(0deg)')
  await page.screenshot({path:info.outputPath('guardioes-'+width+'-rotacao.png'),fullPage:true,animations:'disabled'})
  // Keyboard is an accessible equivalent to the pointer camera gestures.
  for(let i=0;i<9;i++)await stage.press('ArrowDown')
  await expect(arena.locator('.arena-camera-state')).toHaveText('0° · 100%')
  await expect.poll(()=>world.evaluate(el=>(el as HTMLElement).style.transform)).toContain('rotateX(0deg)')
  await page.screenshot({path:info.outputPath('guardioes-'+width+'-superior.png'),fullPage:true,animations:'disabled'})
  await page.getByRole('button',{name:'Mapa plano',exact:true}).click()
  const tokens=page.locator('.board-model-token')
  await expect(tokens).toHaveCount(4)
  await expect(tokens.locator('text')).toHaveCount(0)
  await expect(page.locator('.board-model-token[aria-label]')).toHaveCount(4)
  await expect(page.locator('.board-model-token[data-portrait-status=official-gold]')).toHaveCount(4)
  for(const [i,id] of ids.entries())await expect(page.locator('.board-model-token[data-guardian="'+(i+1)+'"] image')).toHaveAttribute('href',new RegExp('peoes/'+id+'\\.webp
  expect(new Set(await tokens.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('transform')))).size).toBe(4)
  await page.screenshot({path:info.outputPath('guardioes-'+width+'-plano.png'),fullPage:true,animations:'disabled'})
 })
}
))
   await expect(model).toHaveAttribute('data-model-status',supported?'ready':'fallback',{timeout:25000})
   if(supported){await expect(model.locator('canvas')).toBeVisible();await expect.poll(()=>model.locator('canvas').evaluate(c=>(c as HTMLCanvasElement).width/Math.max(1,c.clientWidth)),{timeout:10000,message:'Canvas deve atingir a densidade mínima após estabilizar o ResizeObserver'}).toBeGreaterThanOrEqual(1.8)}
   else await expect(model.locator('img')).toBeVisible()
  }
  const stage=arena.locator('.arena-stage'),world=arena.locator('.arena-world')
  await expect(arena.locator('.arena-tools')).toHaveCount(0)
  await stage.press('Home')
  await expect(arena.locator('.arena-camera-state')).toHaveText('40° · 100%')
  await expect.poll(async()=>arena.evaluate(el=>{const stage=el.querySelector('.arena-stage')!.getBoundingClientRect(),table=el.querySelector('.arena-table')!.getBoundingClientRect();return table.left>=stage.left-3&&table.right<=stage.right+3&&table.top>=stage.top-3&&table.bottom<=stage.bottom+3})).toBeTruthy()
  // Exercise a real pointer drag, not the removed camera toolbar.
  await stage.scrollIntoViewIfNeeded()
  const bounds=(await stage.boundingBox())!, before=await world.getAttribute('style')
  await page.mouse.move(bounds.x+bounds.width*.25,bounds.y+bounds.height*.5)
  await page.mouse.down()
  await page.mouse.move(bounds.x+bounds.width*.55,bounds.y+bounds.height*.5,{steps:10})
  await page.mouse.up()
  await expect(world).not.toHaveAttribute('style',before!)
  await expect.poll(()=>world.evaluate(el=>(el as HTMLElement).style.transform)).not.toContain('rotateZ(0deg)')
  await page.screenshot({path:info.outputPath('guardioes-'+width+'-rotacao.png'),fullPage:true,animations:'disabled'})
  // Keyboard is an accessible equivalent to the pointer camera gestures.
  for(let i=0;i<9;i++)await stage.press('ArrowDown')
  await expect(arena.locator('.arena-camera-state')).toHaveText('0° · 100%')
  await expect.poll(()=>world.evaluate(el=>(el as HTMLElement).style.transform)).toContain('rotateX(0deg)')
  await page.screenshot({path:info.outputPath('guardioes-'+width+'-superior.png'),fullPage:true,animations:'disabled'})
  await page.getByRole('button',{name:'Mapa plano',exact:true}).click()
  const tokens=page.locator('.board-model-token')
  await expect(tokens).toHaveCount(4)
  await expect(tokens.locator('text')).toHaveCount(0)
  await expect(page.locator('.board-model-token[aria-label]')).toHaveCount(4)
  if(supported){await expect(page.locator('.board-model-token[data-token-status=ready]')).toHaveCount(4,{timeout:25000});await expect(page.locator('.board-model-token[data-guardian-finish=ouro-envelhecido]')).toHaveCount(4)}
  expect(new Set(await tokens.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('transform')))).size).toBe(4)
  await page.screenshot({path:info.outputPath('guardioes-'+width+'-plano.png'),fullPage:true,animations:'disabled'})
 })
}
))
  expect(new Set(await tokens.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('transform')))).size).toBe(4)
  await page.screenshot({path:info.outputPath('guardioes-'+width+'-plano.png'),fullPage:true,animations:'disabled'})
 })
}
))
   await expect(model).toHaveAttribute('data-model-status',supported?'ready':'fallback',{timeout:25000})
   if(supported){await expect(model.locator('canvas')).toBeVisible();await expect.poll(()=>model.locator('canvas').evaluate(c=>(c as HTMLCanvasElement).width/Math.max(1,c.clientWidth)),{timeout:10000,message:'Canvas deve atingir a densidade mínima após estabilizar o ResizeObserver'}).toBeGreaterThanOrEqual(1.8)}
   else await expect(model.locator('img')).toBeVisible()
  }
  const stage=arena.locator('.arena-stage'),world=arena.locator('.arena-world')
  await expect(arena.locator('.arena-tools')).toHaveCount(0)
  await stage.press('Home')
  await expect(arena.locator('.arena-camera-state')).toHaveText('40° · 100%')
  await expect.poll(async()=>arena.evaluate(el=>{const stage=el.querySelector('.arena-stage')!.getBoundingClientRect(),table=el.querySelector('.arena-table')!.getBoundingClientRect();return table.left>=stage.left-3&&table.right<=stage.right+3&&table.top>=stage.top-3&&table.bottom<=stage.bottom+3})).toBeTruthy()
  // Exercise a real pointer drag, not the removed camera toolbar.
  await stage.scrollIntoViewIfNeeded()
  const bounds=(await stage.boundingBox())!, before=await world.getAttribute('style')
  await page.mouse.move(bounds.x+bounds.width*.25,bounds.y+bounds.height*.5)
  await page.mouse.down()
  await page.mouse.move(bounds.x+bounds.width*.55,bounds.y+bounds.height*.5,{steps:10})
  await page.mouse.up()
  await expect(world).not.toHaveAttribute('style',before!)
  await expect.poll(()=>world.evaluate(el=>(el as HTMLElement).style.transform)).not.toContain('rotateZ(0deg)')
  await page.screenshot({path:info.outputPath('guardioes-'+width+'-rotacao.png'),fullPage:true,animations:'disabled'})
  // Keyboard is an accessible equivalent to the pointer camera gestures.
  for(let i=0;i<9;i++)await stage.press('ArrowDown')
  await expect(arena.locator('.arena-camera-state')).toHaveText('0° · 100%')
  await expect.poll(()=>world.evaluate(el=>(el as HTMLElement).style.transform)).toContain('rotateX(0deg)')
  await page.screenshot({path:info.outputPath('guardioes-'+width+'-superior.png'),fullPage:true,animations:'disabled'})
  await page.getByRole('button',{name:'Mapa plano',exact:true}).click()
  const tokens=page.locator('.board-model-token')
  await expect(tokens).toHaveCount(4)
  await expect(tokens.locator('text')).toHaveCount(0)
  await expect(page.locator('.board-model-token[aria-label]')).toHaveCount(4)
  if(supported){await expect(page.locator('.board-model-token[data-token-status=ready]')).toHaveCount(4,{timeout:25000});await expect(page.locator('.board-model-token[data-guardian-finish=ouro-envelhecido]')).toHaveCount(4)}
  expect(new Set(await tokens.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('transform')))).size).toBe(4)
  await page.screenshot({path:info.outputPath('guardioes-'+width+'-plano.png'),fullPage:true,animations:'disabled'})
 })
}
