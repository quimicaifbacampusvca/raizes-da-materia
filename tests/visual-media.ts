import {expect,type Page} from '@playwright/test'

/** Decode the HTML and SVG artwork actually painted in this viewport. */
export async function visualMedia(page:Page,decode:boolean){
  return page.evaluate(async wait=>{
    if(wait)await document.fonts.ready
    const nodes=Array.from(document.querySelectorAll<HTMLImageElement|SVGImageElement>('img, svg image'))
    const visible=nodes.filter(node=>{
      const r=node.getBoundingClientRect()
      return r.width>0&&r.height>0&&r.bottom>0&&r.right>0&&r.left<innerWidth&&r.top<innerHeight&&getComputedStyle(node).visibility!=='hidden'
    })
    const media=await Promise.all(visible.map(async node=>{
      const html=node instanceof HTMLImageElement
      const url=html?node.currentSrc||node.src:new URL(node.href.baseVal,document.baseURI).href
      const img=html?node:new Image()
      const readyBefore=html?img.complete&&img.naturalWidth>0:null
      if(!html&&wait)img.src=url
      let error=''
      if(wait){try{await img.decode()}catch(e){error=String(e)}}
      const box=node.getBoundingClientRect()
      let left=box.left,right=box.right,top=box.top,bottom=box.bottom
      for(let el=node.parentElement;el;el=el.parentElement){
        const style=getComputedStyle(el),bounds=el.getBoundingClientRect()
        if(/(hidden|clip|auto|scroll)/.test(style.overflowX)){left=Math.max(left,bounds.left);right=Math.min(right,bounds.right)}
        if(/(hidden|clip|auto|scroll)/.test(style.overflowY)){top=Math.max(top,bounds.top);bottom=Math.min(bottom,bounds.bottom)}
      }
      const resource=performance.getEntriesByName(url).at(-1) as PerformanceResourceTiming|undefined
      return {type:html?'img':'svg image',url:url.startsWith('data:')?'imagem incorporada':url,readyBefore,natural:[img.naturalWidth,img.naturalHeight],box:box.toJSON(),visibleBox:[left,top,Math.max(0,right-left),Math.max(0,bottom-top)],http:resource?.responseStatus??null,error}
    }))
    if(wait)await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
    return {base:document.baseURI,viewport:[innerWidth,innerHeight],scrollY,media}
  },decode)
}

export async function readyForCapture(page:Page){
  const result=await visualMedia(page,true)
  expect(result.media.filter(asset=>asset.error||!asset.natural[0]||!asset.natural[1]),'Imagens visíveis sem decodificação').toEqual([])
  return result
}
