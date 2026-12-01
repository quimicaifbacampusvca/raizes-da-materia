import {test,expect} from '@playwright/test'
import {houses,routes,adjacent,nearest,start} from '../src/game/yggdrasilV2'
import {cards} from '../src/game/effectCards'
import {atoms} from '../src/game/localAtoms'
test('grafo v2, baralhos e atlas',()=>{
 expect(houses.filter(h=>h.kind==='T')).toHaveLength(3)
 expect(cards).toHaveLength(32)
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
