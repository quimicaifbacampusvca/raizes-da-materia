// Referência independente em JS, seguindo move() e nearestEncounter() de LocalGame.tsx.
import {readFileSync,writeFileSync} from 'node:fs';
const sql=readFileSync(new URL('./online-regional.room-contract.rascunho.sql',import.meta.url),'utf8');
const graphs={};
for(const m of sql.matchAll(/\('([a-z-]+)',1,(\d+),'([SNICDAT])',(?:null|'[^']+'),(?:null|'([^']+)')/g)){
  (graphs[m[1]]??={houses:{},edges:[]}).houses[m[2]]={kind:m[3],role:m[4]};
}
for(const m of sql.matchAll(/\('([a-z-]+)',1,(\d+),(\d+)\)/g)) graphs[m[1]].edges.push([+m[2],+m[3]]);
const rows=[];
for(const [name,g] of Object.entries(graphs)){
  const adj=(n,d)=>g.edges.filter(e=>e[d===1?0:1]===n).map(e=>e[d===1?1:0]);
  for(const n of Object.keys(g.houses).map(Number)){
    for(const [steps,kind] of [[1,null],[-1,null],[2,null],[1,'I'],[1,'C'],[1,'D']]){
      let hits=[];
      if(kind){
        let seen=new Set([n]),front=[n];
        while(front.length){
          const next=[];
          for(const from of front) for(const dest of [...adj(from,1),...adj(from,-1)]) if(!seen.has(dest)){seen.add(dest);next.push(dest)}
          hits=next.filter(x=>g.houses[x].kind===kind);
          if(hits.length)break;
          front=next;
        }
      }else{
        const move=(pos,left,visited)=>{
          const d=Math.sign(steps),targets=adj(pos,d).filter(x=>!visited.includes(x));
          if(left<=0||g.houses[pos].kind==='T'&&d===1||g.houses[pos].kind==='S'&&d===-1||!targets.length){hits.push(pos);return}
          for(const x of targets)move(x,left-1,[...visited,pos]);
        };
        move(n,Math.abs(steps),[]);
      }
      hits=[...new Set(hits)].sort((a,b)=>a-b);
      rows.push("('"+name+"',"+n+","+steps+","+(kind?"'"+({I:'identificacao',C:'cotidiano',D:'desafio'}[kind])+"'":"null")+",array["+hits.join(',')+"]::integer[])");
    }
  }
}
if(rows.length!==1860)throw Error('Quantidade de cenários inesperada: '+rows.length);
writeFileSync(new URL('./expected-regional.generated.sql',import.meta.url),'insert into expected_regional values\n'+rows.join(',\n')+';\n');
console.log('1860 cenários esperados a partir das regras locais');
