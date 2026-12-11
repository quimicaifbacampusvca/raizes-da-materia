import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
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
  const tokens=page.locator('.board-model-token')
  await expect(tokens).toHaveCount(4)
  for(const id of ids){
   const token=tokens.locator('xpath=descendant-or-self::*[@data-model="'+id+'"]')
   await expect(token).toHaveCount(1)
   await expect(token).toHaveAttribute('data-token-status','ready',{timeout:45000})
   await expect(token.locator('image')).toHaveAttribute('href',/^data:image\/webp;base64,/)
  }
  await page.screenshot({path:info.outputPath(map+'-'+width+'-2d.png'),fullPage:true,animations:'disabled'})
  await page.getByRole('button',{name:'Mesa 3D',exact:true}).click()
  for(const id of ids){
   const model=page.locator('.arena-pawn .guardian-model[data-model="'+id+'"]')
   await expect(model).toHaveAttribute('data-model-status','ready',{timeout:45000})
   await expect(model).toHaveAttribute('data-guardian-finish','ouro-envelhecido')
   await expect(model.locator('canvas')).toBeVisible()
  }
  await page.screenshot({path:info.outputPath(map+'-'+width+'-3d.png'),fullPage:true,animations:'disabled'})
 })
}
