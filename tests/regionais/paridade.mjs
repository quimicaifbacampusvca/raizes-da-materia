// Node 24. Execute na raiz do projeto. A saída padrão é um teste SQL para o banco de homologação.
import {stripTypeScriptTypes} from 'node:module'
import fs from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
const dir=fs.mkdtempSync(join(tmpdir(),'raizes-'))
process.on('exit',()=>fs.rmSync(dir,{recursive:true,force:true}))
const read=p=>fs.readFileSync('src/'+p+'.ts','utf8')
let src=read('game/boardDefinitions').replace(/^import .*$/gm,'').replaceAll('import.meta.env.BASE_URL',"''").replace(/^export const pilotBoard=.*/m,'')
let {regionalBoards:boards,guardianOffset,guardianBoardScale}=await import('data:text/javascript,'+encodeURIComponent(stripTypeScriptTypes(src+'\n'+read('components/guardianLayout'))))
for(let b of Object.values(boards)){
 const H=b.houses,A=i=>b.adjacent(i,1),R=i=>b.adjacent(i,-1)
 const seen=new Set([0]);for(let i of seen)A(i).forEach(j=>seen.add(j))
 console.error(b.id,H.length,b.routes.length,seen.size,H.filter(h=>h.kind==='T'||!A(h.id).length||!R(h.id).length).map(h=>[h.id,h.name,A(h.id)]),Math.min(...H.flatMap(h=>H.filter(k=>h!==k).map(k=>Math.hypot(h.x-k.x,h.y-k.y)))))
 assert.equal(seen.size,b.houses.length)
}
import assert from 'node:assert/strict'
const local=fs.readFileSync('src/LocalGame.tsx','utf8')
let engine=[read('game/yggdrasilV2'),read('game/arenaCamera'),read('game/effectCards'),read('game/localAtoms'),read('game/sanctuaryRules').replace(/^import .*$/gm,''),fs.readFileSync('src/components/DiceTray.tsx','utf8').match(/export const directionFaces.*/)[0],local.slice(local.indexOf('type Dir='),local.indexOf('const mobileQuery=')),read('components/guardianLayout')].join('\n')
fs.writeFileSync(join(dir,'engine.mjs'),stripTypeScriptTypes(engine.replace('return {start:startTurn','return {eventEffect,start:startTurn')))
const {createGame,projectPoint,regionalTokenSize}=await import(pathToFileURL(join(dir,'engine.mjs')).href)
let moves=0,shrine=0,layouts=0
for(const b of Object.values(boards)){
 for(const [from,to] of b.routes)for(const dir of [1,-1]){
 const [i,j]=dir===1?[from,to]:[to,from]
 const g=createGame(2,false,()=>{},[],b)
 g.players[0].pos=i;g.start()
 let dice=[0,dir===1?0:.55];let save=Math.random;Math.random=()=>dice.shift()??.1
 g.screen.choices[0].run();Math.random=save
 assert.equal(g.lastRoll.direction,dir)
 g.screen.roll.finish();g.screen.choices.find(c=>c.node===j).run()
 assert.equal(g.players[0].pos,j);moves++
 if(b.houses[j].kind==='T'){assert.equal(g.screen.sanctuary.kind,({Origem:'origin',Conhecimento:'knowledge','Transformação':'duel'})[b.houses[j].name]);shrine++}
 }
 for(let count=1;count<=4;count++)for(let nodeId of [0,1])for(let pitch of [0,40,60])for(let yaw=0;yaw<360;yaw+=5)for(let w of [220,350,600,1200]){
 let ps=Array.from({length:count},(_,i)=>({seat:i+1,nodeId})),proj=(x,y)=>projectPoint(x*w/600,y*w/600,{pitch,yaw,zoom:1,x:0,y:0})
 let rects=ps.map(p=>{let d=guardianOffset(p,ps,!nodeId,b.id);return {...proj(d.x,d.y),s:regionalTokenSize(p,ps,b.id,0,w/600,proj)}})
 for(let r of rects){assert(r.s>0);for(let t of rects)if(r!==t)assert(Math.max(Math.abs(r.x-t.x),Math.abs(r.y-t.y))>=(r.s+t.s)/2)}
 layouts++
 }
}
console.error({moves,shrine,layouts})


for(let id of ['samauma','umbuzeiro','pequizeiro','jequitiba','erva-mate']){
let b=boards[id]
const rows=[]
for(const h of b.houses)for(const card of ['A01','A10','A12','A02','A06','A07']){
 let hits=new Set()
 function trace(path){
  let g=createGame(2,false,()=>{},[],b);g.players[0].pos=h.id;g.start()
  let done=false;g.eventEffect(card,()=>{done=true})
  for(let i of path)g.screen.choices.find(c=>c.node===i).run()
  if(done||g.screen.sanctuary||!g.screen.choices.some(c=>c.node!==undefined)){hits.add(g.players[0].pos);return}
  for(const c of g.screen.choices)trace([...path,c.node])
 }
 trace([]);const cats={A01:"'identificacao'",A10:"'cotidiano'",A12:"'desafio'"}
 rows.push(`('${id}',${h.id},${card==='A06'?-1:card==='A07'?2:1},${cats[card]||'null'},array[${[...hits].sort((a,b)=>a-b)}])`)
}
console.log(`do $test$
begin
 if exists (
  select 1 from (values ${rows.join(',\n')}) v(m,n,s,k,expected)
  where expected is distinct from (
   select array_agg((o->>'node')::integer order by (o->>'node')::integer)
   from jsonb_array_elements(game_private.regional_targets(m,n,s,k)) o
  )
 ) then raise exception 'Divergência no mapa ${id}'; end if;
end $test$;`)
}
