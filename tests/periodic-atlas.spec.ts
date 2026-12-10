import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {test,expect} from '@playwright/test'
for(const [width,height] of [[320,568],[390,844],[844,390],[768,1024],[1024,768],[1280,720],[1440,900],[1920,1080]]){
 test('Atlas de consulta · tabela e ampliação · '+width+'x'+height,async({page},info)=>{
  await page.setViewportSize({width,height})
  await page.goto('./#Atlas')
  const atlas=page.getByRole('region',{name:'Consulta do Atlas'})
  await expect(atlas).toBeVisible()
  if(width<=639){const label=atlas.locator('.atlas-study-search input');const toggle=atlas.getByRole('button',{name:/^Filtros/});const [a,b]=await Promise.all([label.boundingBox(),toggle.boundingBox()]);expect(Math.abs(a!.y-b!.y)).toBeLessThanOrEqual(8)}
  if(height<=550&&width>height&&width<1100){const [a,b]=await Promise.all([atlas.locator('.atlas-study-toolbar').boundingBox(),atlas.locator('.atlas-study-browser').boundingBox()]);expect(a!.x+a!.width).toBeLessThanOrEqual(b!.x+1)}
  await atlas.getByRole('button',{name:'Tabela',exact:true}).click()
  await expect(atlas.locator('.atlas-study-cell')).toHaveCount(118)
  await expect(atlas.locator('.atlas-study-cell[data-playable=true]')).toHaveCount(50)
  await expect(atlas.locator('.atlas-study-cell[data-playable=false]')).toHaveCount(68)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy()
  const viewport=atlas.getByRole('region',{name:'Tabela periódica navegável'})
  await expect.poll(()=>viewport.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBeTruthy()
  const positions=await atlas.locator('.atlas-study-cell').evaluateAll(nodes=>nodes.map(n=>[(n as HTMLElement).style.gridColumn,(n as HTMLElement).style.gridRow].join(':')))
  expect(new Set(positions).size).toBe(118)
  const bounds=await viewport.boundingBox(),first=await atlas.locator('.atlas-study-cell[data-z="1"]').boundingBox(),last=await atlas.locator('.atlas-study-cell[data-z="118"]').boundingBox()
  expect(first!.x).toBeGreaterThanOrEqual(bounds!.x-1);expect(last!.x+last!.width).toBeLessThanOrEqual(bounds!.x+bounds!.width+1)
  await page.screenshot({path:info.outputPath('atlas-tabela-'+width+'.png'),animations:'disabled'})
  await atlas.getByRole('button',{name:'Ampliar tabela',exact:true}).click()
  await expect(viewport).toHaveAttribute('data-zoom','true')
  if(width>=1100){await expect(atlas.getByRole('region',{name:'Ficha do elemento'})).toHaveCount(0);await expect(atlas).toHaveAttribute('data-collapsed','true')}
  const expanded=await atlas.locator('.atlas-study-cell[data-z="1"]').boundingBox();expect(expanded!.width).toBeGreaterThanOrEqual(44);expect(expanded!.height).toBeGreaterThanOrEqual(44)
  await expect(atlas.locator('.atlas-study-cell[data-z="1"] span')).toBeVisible()
  await page.screenshot({path:info.outputPath('atlas-ampliado-'+width+'.png'),animations:'disabled'})
  await atlas.getByRole('button',{name:'Ajustar tabela',exact:true}).click()
  await expect.poll(()=>viewport.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBeTruthy()
  if(width>=1100){await expect(atlas.getByRole('region',{name:'Ficha do elemento'})).toBeVisible();await expect(atlas).toHaveAttribute('data-collapsed','false')}
 })
 test('Atlas de consulta · filtros · '+width+'x'+height,async({page},info)=>{
  await page.setViewportSize({width,height})
  await page.goto('./#Atlas')
  const atlas=page.getByRole('region',{name:'Consulta do Atlas'})
  await expect(atlas).toBeVisible()
  await atlas.getByRole('button',{name:'Tabela',exact:true}).click()
  if(width<1100){const filters=atlas.getByRole('button',{name:/^Filtros/});await expect(filters).toHaveAttribute('aria-expanded','false');await filters.click()}
  const family=atlas.getByRole('combobox',{name:'Família',exact:true})
  await expect(family).toBeVisible()
  await family.selectOption('18')
  await expect(family).toHaveValue('18')
  await expect(atlas.locator('.atlas-study-cell[data-match=true]')).toHaveCount(7)
  const period=atlas.getByRole('combobox',{name:'Período',exact:true})
  await expect(period).toBeVisible()
  await period.selectOption('2')
  await expect(period).toHaveValue('2')
  await expect(atlas.locator('.atlas-study-cell[data-match=true]')).toHaveCount(1)
  await expect(atlas.locator('.atlas-study-cell[data-z="10"]')).toBeEnabled()
  await page.screenshot({path:info.outputPath('atlas-filtros-'+width+'.png'),animations:'disabled',fullPage:true})
  await atlas.getByRole('button',{name:'Limpar filtros'}).click()
  const scope=atlas.getByRole('combobox',{name:'Acervo',exact:true})
  await expect(scope).toBeVisible()
  await scope.selectOption('play')
  await expect(scope).toHaveValue('play')
  await expect(atlas.locator('.atlas-study-cell[data-match=true]')).toHaveCount(50)
  await atlas.getByRole('button',{name:'Limpar filtros'}).click()
  if(width<1100)await atlas.getByRole('button',{name:/^Filtros/}).click()
  await expect(atlas.locator('.atlas-study-cell[data-match=true]')).toHaveCount(118)
 })
 test('Atlas de consulta · ficha e recursos · '+width+'x'+height,async({page},info)=>{
  await page.setViewportSize({width,height})
  await page.goto('./#Atlas')
  const atlas=page.getByRole('region',{name:'Consulta do Atlas'})
  await expect(atlas).toBeVisible()
  await atlas.getByLabel('Pesquisar elemento').fill('ferro')
  await atlas.getByRole('button',{name:'Lista',exact:true}).click()
  await expect(atlas.locator('.atlas-study-list button')).toHaveCount(1)
  await atlas.locator('.atlas-study-list button').click()
  const detail=atlas.getByRole('region',{name:'Ficha do elemento'})
  await expect(detail.getByRole('heading',{name:'Ferro',exact:true})).toBeVisible()
  await expect(detail).toContainText('55,845 u')
  if(width>=1100){await expect(atlas).toHaveAttribute('data-focused','true');const [b,d]=await Promise.all([atlas.locator('.atlas-study-browser').boundingBox(),detail.boundingBox()]);expect(d!.width).toBeGreaterThan(b!.width);expect(d!.width/(b!.width+d!.width)).toBeGreaterThanOrEqual(0.65);expect(await detail.locator('.atlas-study-properties').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(2)}
  if(width>=640&&width<1100){const columns=await detail.locator('.atlas-study-properties').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);expect(columns).toBe(2)}
  if(width>=1100){await detail.getByRole('button',{name:'Recolher ficha'}).click();await expect(detail).toBeHidden();await atlas.getByRole('button',{name:'Abrir ficha'}).click();await expect(detail.getByRole('heading',{name:'Ferro',exact:true})).toBeVisible()}
  await expect(detail.getByRole('button',{name:'Jogo e Libras'})).toHaveCount(0)
  await page.screenshot({path:info.outputPath('atlas-ficha-'+width+'.png'),animations:'disabled'})
  if(width<1100)await detail.getByRole('button',{name:'Voltar à consulta'}).click()
  await expect(atlas.getByLabel('Pesquisar elemento')).toHaveValue('ferro')
  await atlas.getByLabel('Pesquisar elemento').fill('hidrogenio')
  await atlas.locator('.atlas-study-list button').click()
  await detail.getByRole('button',{name:'Jogo e Libras'}).click()
  await expect(detail.getByRole('link',{name:'Ampliar carta A'})).toBeVisible()
  await expect(detail.getByRole('link',{name:'Ampliar carta B'})).toBeVisible()
  await expect(detail.getByRole('button',{name:'Exibir vídeo'})).toBeVisible()
  if(width>=640){const [c,v]=await Promise.all([detail.locator('.atlas-study-cards').boundingBox(),detail.locator('.atlas-study-video').boundingBox()]);expect(c!.x+c!.width).toBeLessThanOrEqual(v!.x+1)}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy()
  await expect.poll(()=>detail.locator('.atlas-study-cards img').evaluateAll(imgs=>imgs.every(img=>(img as HTMLImageElement).complete&&(img as HTMLImageElement).naturalWidth>0))).toBeTruthy()
  await page.screenshot({path:info.outputPath('atlas-recursos-'+width+'.png'),animations:'disabled',fullPage:true})
 })
 test('Atlas de consulta · atlas físico atualizado e referências · '+width+'x'+height,async({page},info)=>{
  await page.setViewportSize({width,height});await page.goto('./#Atlas')
  const atlas=page.getByRole('region',{name:'Consulta do Atlas'})
  const trigger=atlas.getByRole('button',{name:'Visualizar Atlas físico'})
  await trigger.click()
  const dialog=page.getByRole('dialog',{name:'Atlas físico original'})
  await expect(dialog).toBeVisible()
  const board=dialog.getByRole('img',{name:'Atlas periódico de consulta',exact:true})
  await expect(board.locator('[data-element]')).toHaveCount(118)
  await expect(board).toContainText('Cada elemento jogável pertence a um único guardião.')
  await expect(board).toContainText('Atlas periódico de domínios')
  const box=(await dialog.boundingBox())!
  expect(Math.abs(box.x+box.width/2-width/2)).toBeLessThanOrEqual(2)
  expect(Math.abs(box.y+box.height/2-height/2)).toBeLessThanOrEqual(2)
  await page.screenshot({path:info.outputPath('atlas-fisico-atualizado-'+width+'.png'),animations:'disabled'})
  await dialog.getByRole('button',{name:'Fechar Atlas físico'}).click()
  await expect(dialog).not.toBeVisible()
  await expect(trigger).toBeFocused()
  await atlas.getByRole('button',{name:/^1 · Hidrogênio/}).click()
  const detail=atlas.getByRole('region',{name:'Ficha do elemento'})
  await expect(detail.getByRole('button',{name:'Comparar propriedades'})).toHaveCount(0)
  await expect(detail.locator('.atlas-study-properties')).toBeVisible()
  await detail.getByRole('button',{name:'Referências',exact:true}).click()
  await expect(detail.getByRole('link',{name:'Referências e ficha científica de origem'})).toHaveAttribute('href',/elementos\/hidrogenio\//)
  const source=detail.getByRole('region',{name:'Referência do vídeo em Libras'})
  await expect(source.getByRole('link',{name:'Vídeo de origem do recorte'})).toHaveAttribute('href','https://www.youtube.com/watch?v=5fJk5y7ufbA&t=1s')
  await expect(source).toContainText('3,537–6,540 s')
  await page.screenshot({path:info.outputPath('atlas-referencias-'+width+'.png'),animations:'disabled',fullPage:true})
 })
 test('Atlas de consulta · vídeo aberto · '+width+'x'+height,async({page},info)=>{
  await page.setViewportSize({width,height});await page.goto('./#Atlas')
  const atlas=page.getByRole('region',{name:'Consulta do Atlas'})
  await atlas.getByRole('button',{name:/^1 · Hidrogênio/}).click()
  const detail=atlas.getByRole('region',{name:'Ficha do elemento'})
  await detail.getByRole('button',{name:'Jogo e Libras'}).click()
  await detail.getByRole('button',{name:'Exibir vídeo'}).click()
  const video=detail.locator('video')
  await expect(video).toBeVisible()
  if(width>=640){const [c,v]=await Promise.all([detail.locator('.atlas-study-cards').boundingBox(),detail.locator('.atlas-study-video').boundingBox()]);expect(c!.x+c!.width).toBeLessThanOrEqual(v!.x+1)}
  await expect(detail.getByRole('button',{name:'Reproduzir'})).toBeVisible()
  await page.screenshot({path:info.outputPath('atlas-video-aberto-'+width+'.png'),animations:'disabled',fullPage:true})
  await detail.getByRole('button',{name:'Reproduzir'}).click()
  await expect.poll(()=>video.evaluate(v=>v.currentTime),{timeout:15000}).toBeGreaterThan(0)
  if(await detail.getByRole('button',{name:'Pausar'}).isVisible())await detail.getByRole('button',{name:'Pausar'}).click()
  await page.screenshot({path:info.outputPath('atlas-video-reproduzido-'+width+'.png'),animations:'disabled',fullPage:true})
  await detail.getByRole('button',{name:'Recolher vídeo'}).click()
  await expect(video).toHaveCount(0)
 })
}

test('Atlas de consulta · integridade das 118 gravuras originais',async({page})=>{
 const entries=JSON.parse(readFileSync('src/game/atlasContext.json','utf8')) as {z:number;slug:string;art:{path:string;alt:string;sha256:string};context:string;origin:string;references:unknown[]}[]
 const science=JSON.parse(readFileSync('src/game/atlasScience.json','utf8')) as {z:number;slug:string}[]
 expect(entries).toHaveLength(118)
 expect(readdirSync('public/atlas-cordel').filter(name=>/^arte-\d{3}\.webp$/.test(name))).toHaveLength(118)
 for(const [i,entry] of entries.entries()){
  expect(entry.z).toBe(i+1);expect(entry.slug).toBe(science[i].slug)
  expect(entry.art.path).toBe('atlas-cordel/arte-'+String(i+1).padStart(3,'0')+'.webp')
  expect(entry.art.alt.length).toBeGreaterThan(0)
  expect(createHash('sha256').update(readFileSync('public/'+entry.art.path)).digest('hex')).toBe(entry.art.sha256)
  expect(entry.context.length).toBeGreaterThan(20);expect(entry.origin.length).toBeGreaterThan(20);expect(entry.references.length).toBeGreaterThanOrEqual(2)
 }
 await page.goto('./#Atlas')
 const results=await page.evaluate(async paths=>{
  const out:boolean[]=[]
  for(let i=0;i<paths.length;i+=12){
   const batch=await Promise.all(paths.slice(i,i+12).map(async path=>{
    const img=new Image();img.src=new URL(path,document.baseURI).href
    try{await img.decode();return img.naturalWidth>0&&img.naturalHeight>0}catch{return false}
   }));out.push(...batch)
  }
  return out
 },entries.map(e=>e.art.path))
 expect(results).toEqual(Array(118).fill(true))
})
for(const [width,height] of [[320,568],[390,844],[844,390],[768,1024],[1024,768],[1280,720],[1440,900],[1920,1080]]){
 test('Atlas de consulta · gravuras Cordel e contexto · '+width+'x'+height,async({page},info)=>{
  await page.setViewportSize({width,height});await page.goto('./#Atlas')
  const atlas=page.getByRole('region',{name:'Consulta do Atlas'})
  const detail=atlas.getByRole('region',{name:'Ficha do elemento'})
  for(const [z,name,symbol,alt] of [[1,'Hidrogênio','H','Copo de água'],[26,'Ferro','Fe','Panela de ferro fundido'],[118,'Oganessônio','Og','Conjunto de detectores']] as const){
   const search=atlas.getByLabel('Pesquisar elemento')
   await expect(search).toBeVisible()
   await search.fill(String(z))
   await expect(search).toHaveValue(String(z))
   await atlas.getByRole('button',{name:'Lista',exact:true}).click()
   const result=atlas.locator('.atlas-study-list button[data-z="'+z+'"]')
   await expect(result).toBeVisible()
   await result.click()
   await expect(detail.getByRole('heading',{name,exact:true})).toBeVisible()
   await expect(detail.locator('.atlas-element-number')).toHaveText(String(z))
   await expect(detail.locator('.atlas-element-symbol')).toHaveText(symbol)
   const image=detail.locator('.atlas-element-art img')
   await expect(image).toHaveAttribute('alt',alt)
   await expect(image).toHaveAttribute('src',new RegExp('atlas-cordel/arte-'+String(z).padStart(3,'0')+'\\.webp$'))
   await expect.poll(()=>image.evaluate(img=>(img as HTMLImageElement).complete&&(img as HTMLImageElement).naturalWidth>0)).toBeTruthy()
   const [art,meta]=await Promise.all([detail.locator('.atlas-element-art').boundingBox(),detail.locator('.atlas-study-identification').boundingBox()])
   expect(art!.width).toBeGreaterThanOrEqual(90);expect(art!.x+art!.width).toBeLessThanOrEqual(meta!.x+1)
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy()
   await page.screenshot({path:info.outputPath('atlas-gravura-'+z+'-'+width+'.png'),animations:'disabled',fullPage:true})
   await detail.getByRole('button',{name:'Contexto',exact:true}).click()
   await expect(detail.getByRole('heading',{name:'Ocorrência e obtenção'})).toBeVisible()
   await expect(detail.locator('.atlas-study-context')).not.toContainText('em importação')
   if(z===118)await expect(detail.locator('.atlas-study-context')).toContainText('não significa que seu estado gasoso tenha sido confirmado')
   if(z===26)await expect(detail.getByRole('button',{name:'Jogo e Libras'})).toHaveCount(0)
   else await expect(detail.getByRole('button',{name:'Jogo e Libras'})).toBeVisible()
   await page.screenshot({path:info.outputPath('atlas-contexto-'+z+'-'+width+'.png'),animations:'disabled',fullPage:true})
   await detail.getByRole('button',{name:'Referências',exact:true}).click()
   await expect(detail.locator('.atlas-study-references li').first()).toBeVisible()
   if(z===118){
    await detail.getByRole('button',{name:'Jogo e Libras'}).click()
    await expect(detail.getByRole('link',{name:'Ampliar carta A'})).toBeVisible()
    await expect(detail.getByRole('link',{name:'Ampliar carta B'})).toBeVisible()
    await expect(detail.getByRole('button',{name:'Exibir vídeo'})).toBeVisible()
   }
   if(width<1100){
    await detail.getByRole('button',{name:'Voltar à consulta'}).click()
    await expect(detail).toHaveCount(0)
    await expect(result).toBeFocused()
    await expect(search).toHaveValue(String(z))
   }
  }
 })
}
