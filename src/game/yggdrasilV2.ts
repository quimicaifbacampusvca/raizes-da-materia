// Coordinates measured against the approved illustration (600 × 637).
// Direction is encoded by directed edges, not by the page's vertical axis.
export type Kind='S'|'N'|'I'|'C'|'D'|'A'|'T'
export type House={id:number;x:number;y:number;kind:Kind;name?:string}
export const houses:House[]=[]
export const routes:Array<[number,number]>=[]
type Pt=[number,number,Kind,string?]
function add(p:Pt){const [x,y,kind,name]=p;const id=houses.length;houses.push({id,x,y,kind,name});return id}
function path(from:number,points:Pt[],to?:number){let last=from;const ids=points.map(p=>{const id=add(p);routes.push([last,id]);last=id;return id});if(to!==undefined)routes.push([last,to]);return ids}
export const start=add([315,595,'S','Início'])
const t=path(start,[[315,526,'I'],[314,485,'N'],[314,442,'C'],[314,408,'N'],[315,370,'D'],[315,318,'N'],[315,281,'A'],[316,242,'N'],[316,209,'N'],[297,171,'C'],[301,146,'N'],[327,136,'N'],[327,104,'T','Conhecimento']])
path(t[6],[[280,248,'N'],[253,239,'D'],[228,230,'N'],[212,207,'N'],[201,180,'N'],[169,175,'I'],[128,163,'N'],[108,150,'N'],[103,124,'T','Origem']])
path(t[6],[[355,251,'N'],[386,239,'N'],[405,216,'A'],[413,185,'N'],[442,171,'N'],[476,166,'D'],[502,160,'N'],[521,129,'T','Transformação']])
// A pair of root circuits rejoins the trunk. Added bridges are provisional.
path(start,[[248,559,'N'],[205,548,'C'],[174,558,'N'],[149,578,'A'],[115,578,'N'],[96,542,'N'],[119,524,'N'],[142,506,'D'],[182,495,'N'],[215,492,'N'],[253,508,'N']],t[0])
path(start,[[384,576,'N'],[425,565,'C'],[466,560,'N'],[515,551,'N'],[527,584,'D'],[489,530,'N'],[480,505,'N'],[449,487,'N'],[409,489,'D'],[374,502,'N']],t[0])
const l=path(t[4],[[274,329,'N'],[241,322,'N'],[216,301,'N'],[173,292,'C'],[128,296,'N'],[67,265,'N'],[62,299,'A'],[65,330,'N'],[98,351,'D'],[138,364,'N'],[181,352,'N']],t[5])
const r=path(t[4],[[348,340,'N'],[374,322,'N'],[414,316,'C'],[455,302,'N'],[473,264,'N'],[550,257,'N'],[539,282,'D'],[555,317,'N'],[541,345,'N'],[511,356,'I'],[459,359,'N'],[430,343,'N']],t[5])
routes.push([l[1],t[5]],[r[1],t[5]])
export function adjacent(id:number,dir:1|-1){return routes.filter(e=>e[dir===1?0:1]===id).map(e=>e[dir===1?1:0])}
export function nearest(id:number,dir:1|-1,test:(h:House)=>boolean){const seen=new Set([id]);let front=[id];while(front.length){const next:number[]=[];for(const v of front)for(const n of adjacent(v,dir))if(!seen.has(n)){seen.add(n);next.push(n)}const hits=next.filter(n=>test(houses[n]));if(hits.length)return hits;front=next}return []}
export const labels:Record<Kind,string>={S:'Início',N:'Circulação',I:'Identificação',C:'Cotidiano',D:'Desafio',A:'Acontecimento',T:'Santuário'}
export const tones:Record<Kind,string>={S:'#ad8f53',N:'#eed8ad',I:'#477d9e',C:'#62834c',D:'#b85441',A:'#9370a3',T:'#bd913c'}
