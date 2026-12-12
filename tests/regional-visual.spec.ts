import {captureSettled} from './capture-settled'
import {test,expect} from '@playwright/test'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const manifest=JSON.parse(readFileSync('documentation/mapas/guardioes-regionais.selecao.json','utf8'))
const groups=['samauma','umbuzeiro','pequizeiro','jequitiba','erva-mate']
test('expedições regionais exigem ativação experimental explícita',async({page})=>{
 await page.goto('./#Local')
 const selection=page.getByLabel('Expedição',{exact:true})
 await expect(selection).toHaveValue('yggdrasil')
 for(const map of groups)await expect(selection.locator('option[value="'+map+'"]')).toBeDisabled()
 await page.goto('./?mapas-teste=1#Local')
 await expect(selection).toHaveValue('yggdrasil')
 for(const map of groups)await expect(selection.locator('option[value="'+map+'"]')).toBeEnabled()
})

test('20 GLBs íntegros e hashes conferidos',async({request})=>{
 expect(manifest.models).toHaveLength(20)
 for(const m of manifest.models){
  const res=await request.get('./'+m.original.replace(/^public\//,''))
  expect(res.ok()).toBeTruthy()
  const raw=await res.body()
  expect(raw.subarray(0,4).toString()).toBe('glTF')
  expect(raw.readUInt32LE(4)).toBe(2)
  expect(raw.readUInt32LE(8)).toBe(raw.length)
  expect(createHash('sha256').update(raw).digest('hex')).toBe(m.source_sha256)
 }
})
for(const map of groups)for(const [width,height] of [[320,640],[390,844],[667,375],[1440,900]]){
 test(map+' · '+width+' · quatro guardiões 2D/3D',async({page},info)=>{
  test.setTimeout(180000)
  await page.setViewportSize({width,height})
  await page.goto('./?mapas-teste=1#Local')
  await page.getByLabel('Expedição',{exact:true}).selectOption(map)
  await page.getByLabel('Participantes',{exact:true}).selectOption('4')
  const ids=manifest.models.filter(m=>m.map===map).map(m=>'regionais/'+m.map+'/'+m.id)
  await expect(page.locator('main[data-expedition]')).toHaveAttribute('data-expedition',map)
  const preparation=page.locator('.prep-local-seats')
  await expect(preparation).toBeVisible()
  await expect(preparation.locator('.prep-seat-heading svg image[data-portrait-status="model-render"]')).toHaveCount(4,{timeout:45000})
  await captureSettled(page,{path:info.outputPath(map+'-'+width+'-preparacao.png'),fullPage:true,animations:'disabled'})
  await page.getByRole('button',{name:'Iniciar partida'}).click()
  await page.getByRole('button',{name:'Mapa plano',exact:true}).click()
  if(await page.locator('[data-mobile-panel]').count())await expect(page.locator('[data-mobile-panel]')).toHaveAttribute('data-mobile-panel','none')
  const tokens=page.locator('.board-model-token')
  const board=page.locator('.lg-main-board')
  await expect(board).toBeVisible()
  await expect(tokens.first()).toBeVisible()
  await expect.poll(()=>board.evaluate(el=>{const r=el.getBoundingClientRect(),l=Math.max(0,r.left),t=Math.max(0,r.top),rr=Math.min(innerWidth,r.right),bb=Math.min(innerHeight,r.bottom);return rr-l>80&&bb-t>60&&el.contains(document.elementFromPoint((l+rr)/2,(t+bb)/2))})).toBeTruthy()
  await expect(tokens).toHaveCount(4)
  for(const id of ids){
   const token=tokens.locator('xpath=descendant-or-self::*[@data-model="'+id+'"]')
   await expect(token).toHaveCount(1)
   await expect(token).toHaveAttribute('data-token-status','ready',{timeout:45000})
   await expect(token.locator('image')).toHaveAttribute('href',/^data:image\/webp;base64,/)
   const href=await token.locator('image').getAttribute('href')
   if(width===1440)writeFileSync(info.outputPath(id.split('/').pop()+'-dourado.webp'),Buffer.from(href!.split(',')[1],'base64'))
   const raster=await token.locator('image').evaluate(async el=>{const im=new Image();im.src=el.getAttribute('href')!;await im.decode();const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const ctx=c.getContext('2d')!;ctx.drawImage(im,0,0);const d=ctx.getImageData(0,0,c.width,c.height).data;let opaque=0,clear=0;for(let i=3;i<d.length;i+=4){if(d[i]>200)opaque++;if(d[i]===0)clear++}return {w:c.width,h:c.height,opaque,clear}})
   expect(raster.w).toBe(512);expect(raster.h).toBe(512);expect(raster.opaque).toBeGreaterThan(500);expect(raster.clear).toBeGreaterThan(500)
  }
  if(map==='pequizeiro'){
   const slots=await tokens.evaluateAll(els=>els.map(el=>({x:Number(el.getAttribute('data-offset-x')),y:Number(el.getAttribute('data-offset-y')),scale:Number(el.getAttribute('data-board-scale')),size:Number(el.querySelector('image')?.getAttribute('width'))})))
   expect(slots).toEqual([{x:-55,y:-14,scale:.7,size:42},{x:-55,y:-64,scale:.7,size:42},{x:65,y:-64,scale:.7,size:42},{x:65,y:-14,scale:.7,size:42}])
   // On the 600-unit board, the first three houses sit inside the central corridor (x offsets 0..12).
   for(const slot of slots)expect(slot.x+slot.size/2 < -15 || slot.x-slot.size/2 > 27).toBeTruthy()
  }
  await captureSettled(page,{path:info.outputPath(map+'-'+width+'-2d.png'),animations:'disabled'})
  await page.getByRole('button',{name:'Mesa 3D',exact:true}).click()
  for(const id of ids){
   const model=page.locator('.arena-pawn .guardian-model[data-model="'+id+'"]')
   await expect(model).toHaveAttribute('data-model-status','ready',{timeout:45000})
   await expect(model).toHaveAttribute('data-guardian-finish','ouro-envelhecido')
   if(id.endsWith('/sucuri'))await expect(model).toHaveAttribute('data-pose','upright')
   await expect(model.locator('canvas')).toBeVisible()
  }
  if(map==='pequizeiro'){
   const slots=await page.locator('.arena-pawn[data-board-scale]').evaluateAll(els=>els.map(el=>({x:Number(el.getAttribute('data-offset-x')),y:Number(el.getAttribute('data-offset-y')),scale:Number(el.getAttribute('data-board-scale'))})).sort((a,b)=>a.x-b.x||a.y-b.y))
   expect(slots).toEqual([{x:-55,y:-64,scale:.7},{x:-55,y:-14,scale:.7},{x:65,y:-64,scale:.7},{x:65,y:-14,scale:.7}])
  }
  await captureSettled(page,{path:info.outputPath(map+'-'+width+'-3d.png'),animations:'disabled'})
  await page.getByRole('button',{name:'Atlas periódico',exact:true}).click()
  await expect(page.locator('.atlas-current-art')).toBeVisible()
  if(await page.locator('[data-mobile-panel]').count())await expect(page.locator('[data-mobile-panel]')).toHaveAttribute('data-mobile-panel','none')
  await captureSettled(page,{path:info.outputPath(map+'-'+width+'-atlas.png'),animations:'disabled'})
 })
}
