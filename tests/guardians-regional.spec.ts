import {test,expect} from '@playwright/test'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const manifest=JSON.parse(readFileSync('documentation/mapas/guardioes-regionais.selecao.json','utf8'))
const groups=['samauma','umbuzeiro','pequizeiro','jequitiba','erva-mate']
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
for(const map of groups)for(const width of [390,1440]){
 test(map+' · '+width+' · quatro guardiões 2D/3D',async({page},info)=>{
  test.setTimeout(120000)
  await page.setViewportSize({width,height:900})
  await page.goto('./?mapas-teste=1#Local')
  await page.getByLabel('Expedição',{exact:true}).selectOption(map)
  await page.getByLabel('Participantes',{exact:true}).selectOption('4')
  const ids=manifest.models.filter(m=>m.map===map).map(m=>'regionais/'+m.map+'/'+m.id)
  await expect(page.locator('main[data-expedition]')).toHaveAttribute('data-expedition',map)
  await page.getByRole('button',{name:'Iniciar partida'}).click()
  await page.getByRole('button',{name:'Mapa plano',exact:true}).click()
  if(width===390)await expect(page.locator('[data-mobile-panel]')).toHaveAttribute('data-mobile-panel','none')
  const tokens=page.locator('.board-model-token')
  const board=page.locator('.lg-main-board')
  await expect(board).toBeVisible()
  await expect(tokens.first()).toBeVisible()
  await expect.poll(()=>board.evaluate(el=>{const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;return r.width>100&&r.height>100&&el.contains(document.elementFromPoint(x,y))})).toBeTruthy()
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
  {
   const pieces=page.locator('.board-model-token image')
   await expect(pieces).toHaveCount(4)
   await expect(pieces.first()).toBeVisible()
   const boxes=await pieces.evaluateAll(els=>els.map(el=>el.getBoundingClientRect().toJSON()))
   for(const [i,a] of boxes.entries()){
    expect(a.width).toBeGreaterThan(0)
    for(const b of boxes.slice(i+1))expect(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top).toBeTruthy()
   }
   const slots=await page.locator('.board-model-token').evaluateAll(els=>els.map(el=>Number(el.getAttribute('data-offset-x'))))
   for(const x of slots)expect(x+21 < -15 || x-21 > 27).toBeTruthy()
  }
  await page.screenshot({path:info.outputPath(map+'-'+width+'-2d.png'),fullPage:true,animations:'disabled'})
  await page.getByRole('button',{name:'Mesa 3D',exact:true}).click()
  for(const id of ids){
   const model=page.locator('.arena-pawn .guardian-model[data-model="'+id+'"]')
   await expect(model).toHaveAttribute('data-model-status','ready',{timeout:45000})
   await expect(model).toHaveAttribute('data-guardian-finish','ouro-envelhecido')
   if(id.endsWith('/sucuri'))await expect(model).toHaveAttribute('data-pose','upright')
   await expect(model.locator('canvas')).toBeVisible()
  }
  {
   const pieces=page.locator('.arena-pawn')
   await expect(pieces).toHaveCount(4)
   await expect(pieces.first()).toBeVisible()
   const boxes=await pieces.evaluateAll(els=>els.map(el=>el.getBoundingClientRect().toJSON()))
   for(const [i,a] of boxes.entries()){
    expect(a.width).toBeGreaterThan(0)
    for(const b of boxes.slice(i+1))expect(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top).toBeTruthy()
   }
   const slots=await page.locator('.arena-pawn').evaluateAll(els=>els.map(el=>Number(el.getAttribute('data-offset-x'))))
   for(const x of slots)expect(x+21 < -15 || x-21 > 27).toBeTruthy()
  }
  await page.screenshot({path:info.outputPath(map+'-'+width+'-3d.png'),fullPage:true,animations:'disabled'})
 })
}
