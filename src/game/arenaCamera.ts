export const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,n))
export type Camera={yaw:number;pitch:number;zoom:number;x:number;y:number}
type Viewport={w:number;h:number;ratio:number}
const rad=(n:number)=>n*Math.PI/180
export function projectedSize(width:number,ratio:number,c:Camera){const z=rad(c.yaw),p=rad(c.pitch);return {w:width*(Math.abs(Math.cos(z))+ratio*Math.abs(Math.sin(z))),h:width*(Math.abs(Math.sin(z))+ratio*Math.abs(Math.cos(z)))*Math.cos(p)}}
export function fitWidth(v:Viewport,c:Camera){const unit=projectedSize(1,v.ratio,c);return Math.max(1,Math.min((v.w-22)/unit.w,(v.h-28)/unit.h))}
export function normalizeCamera(c:Camera,v:Viewport):Camera{const n={...c,yaw:((c.yaw+180)%360+360)%360-180,pitch:clamp(c.pitch,0,60),zoom:clamp(c.zoom,1,3)};const b=projectedSize(fitWidth(v,n)*n.zoom,v.ratio,n);const mx=Math.max(0,(b.w-v.w)/2+12),my=Math.max(0,(b.h-v.h)/2+12);return {...n,x:clamp(n.x,-mx,mx),y:clamp(n.y,-my,my)}}
export function zoomAt(c:Camera,zoom:number,anchor:{x:number;y:number},v:Viewport){const z=clamp(zoom,1,3),s=z/c.zoom;return normalizeCamera({...c,zoom:z,x:anchor.x-(anchor.x-c.x)*s,y:anchor.y-(anchor.y-c.y)*s},v)}
export function projectPoint(x:number,y:number,c:Camera){const z=rad(c.yaw),p=rad(c.pitch);return {x:(x*Math.cos(z)-y*Math.sin(z))*c.zoom+c.x,y:(x*Math.sin(z)+y*Math.cos(z))*Math.cos(p)*c.zoom+c.y}}
