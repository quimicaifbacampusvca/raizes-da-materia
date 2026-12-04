import {test,expect} from '@playwright/test'
import {houses,routes,adjacent,nearest,start} from '../src/game/yggdrasilV2'
import {cards} from '../src/game/effectCards'
import {atoms} from '../src/game/localAtoms'
test('grafo v2, baralhos e atlas',()=>{
 expect(houses.filter(h=>h.kind==='T')).toHaveLength(3)
 expect(cards).toHaveLength(36)
 expect(atoms).toHaveLength(118)
 expect(new Set(atoms.map(a=>a.row+':'+a.col)).size).toBe(118)
 for(const [a,b] of routes){expect(adjacent(a,1)).toContain(b);expect(adjacent(b,-1)).toContain(a)}
 for(const h of houses){if(h.id!==start)expect(nearest(h.id,-1,n=>n.id===start)).not.toHaveLength(0);if(h.kind!=='T')expect(nearest(h.id,1,n=>n.kind==='T')).not.toHaveLength(0)}
})
test('partida local sem Supabase',async({page})=>{
 await page.setViewportSize({width:390,height:844})
 await page.goto('./?modo=local')
 await expect(page.getByRole('group',{name:/Yggdrasil v2/})).toBeVisible()
 await page.getByRole('button',{name:'Iniciar partida'}).click()
 await page.getByRole('button',{name:'Lançar dado numérico'}).click()
 await expect(page.getByRole('heading',{name:/Movimentação/})).toBeVisible()
 await expect(page.getByRole('button',{name:/Casa/}).first()).toBeVisible()
 await page.getByRole('button',{name:/Casa/}).first().click()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(392)
})

test('alternar para arena local sem reiniciar turno',async({page})=>{
 await page.setViewportSize({width:390,height:844})
 await page.goto('./?modo=local')
 await page.getByRole('button',{name:'Iniciar partida'}).click()
 await page.getByRole('button',{name:'Lançar dado numérico'}).click()
 await expect(page.getByRole('heading',{name:/Movimentação/})).toBeVisible()
 await page.getByRole('button',{name:'Mesa 3D',exact:true}).click()
 const arena=page.getByRole('region',{name:'Arena de Yggdrasil'})
 await expect(arena).toBeVisible()
 await arena.getByRole('button',{name:'Girar à direita'}).click()
 await expect(arena.getByRole('button',{name:/Mover para casa/}).first()).toBeVisible()
 await page.getByRole('button',{name:'Mapa plano',exact:true}).click()
 await expect(page.getByRole('heading',{name:/Movimentação/})).toBeVisible()
 await expect(page.getByRole('group',{name:/Yggdrasil v2/})).toBeVisible()
})
test('criar, editar e copiar conjunto de estudo',async({page})=>{
 await page.goto('./#'+encodeURIComponent('Meus baralhos'))
 await page.getByRole('button',{name:'Criar baralho'}).click()
 await page.getByLabel('Nome do baralho').fill('Minha coleção')
 await page.getByRole('button',{name:'A · Elementos',exact:true}).click()
 await page.getByRole('button',{name:'Hidrogênio',exact:true}).click()
 await page.getByRole('button',{name:'Salvar baralho'}).click()
 await expect(page.getByRole('heading',{name:'Minha coleção',exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Copiar',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Minha coleção (cópia)'})).toBeVisible()
 await page.reload()
 await expect(page.getByRole('heading',{name:'Minha coleção (cópia)'})).toBeVisible()
})

for(const width of [320,390,768,1440]){
 test('lobby e navegação compartilhada · '+width,async({page},testInfo)=>{
  await page.setViewportSize({width,height:900})
  await page.goto('./')
  await expect(page.getByRole('heading',{name:'Raízes da Matéria',exact:true})).toBeVisible()
  await expect(page.getByRole('region',{name:'Expedição de Yggdrasil'})).toBeVisible()
  const noOverflow=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2)
  await noOverflow()
  await page.screenshot({path:testInfo.outputPath('lobby-'+width+'.png'),fullPage:true,animations:'disabled'})
  const nav=page.getByRole('navigation',{name:'Navegação principal'})
  if(width<=820)await page.getByRole('button',{name:'Menu',exact:true}).click()
  await nav.getByRole('button',{name:'Meus baralhos',exact:true}).click()
  await expect(page.getByRole('heading',{name:'Meus baralhos',exact:true})).toBeVisible()
  await noOverflow()
  await page.getByRole('button',{name:'Abrir perfil'}).click()
  await page.getByLabel('Nome de exibição neste aparelho').fill('Explorador de teste')
  await noOverflow()
  await page.reload()
  await expect(page.getByLabel('Nome de exibição neste aparelho')).toHaveValue('Explorador de teste')
  await page.getByRole('button',{name:'Raízes da Matéria — início'}).click()
  await page.getByRole('region',{name:'Expedição de Yggdrasil'}).getByRole('button',{name:'Jogar',exact:true}).click()
  await expect(page.getByRole('heading',{name:'Jogar',exact:true})).toBeVisible()
  await noOverflow()
 })
}
