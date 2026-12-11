import {expect,type Page} from '@playwright/test'

// Navigation is part of the public UI contract; never force a hidden control.
export function portraitWorkspace(page:Page){const v=page.viewportSize();return !!v&&v.width<900&&v.height>v.width}
export async function selectLocalActions(page:Page){const dock=page.getByRole('navigation',{name:'Doca da arena'});if(await dock.isVisible()){const control=dock.getByRole('button',{name:'Ações',exact:true});if(await control.getAttribute('aria-pressed')!=='true')await control.click()}await expect(page.getByRole('region',{name:'Ações do turno'})).toBeVisible()}
export async function expectLocalMovement(page:Page,view:'flat'|'spatial'='flat'){
 await expect(page.getByRole('dialog',{name:'Lançamento dos dados'})).toHaveCount(0)
 const action=page.getByRole('region',{name:'Ações do turno'})
 if(portraitWorkspace(page)){
  await expect(page.locator('.arena-workspace-grid')).toHaveAttribute('data-mobile-panel','none')
  const tree=view==='spatial'?page.getByRole('region',{name:'Arena de Yggdrasil'}):page.getByRole('group',{name:/Yggdrasil v2/})
  await expect(tree).toBeVisible();await expect(action).toBeHidden()
  await expect(tree.getByRole('button',{name:view==='spatial'?/^Mover para casa/i:/^Casa /}).first()).toBeVisible()
 }else await expect(action.getByRole('heading',{name:/Movimentação/})).toBeVisible()
}
export function localDestination(page:Page,name:string|RegExp){return (portraitWorkspace(page)?page.getByRole('group',{name:/Yggdrasil v2/}):page.getByRole('region',{name:'Ações do turno'})).getByRole('button',{name,exact:typeof name==='string'})}
