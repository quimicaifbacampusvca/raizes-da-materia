// Conferência focalizada; execute na raiz: node documentation/mapas/rotas/validar-convencoes-regionais.mjs
// Não instala dependências, não executa RPCs e não altera o banco.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = new URL('../../../', import.meta.url);
const prefix = 'documentation/mapas/rotas/';
const paths = ['src/game/boardDefinitions.ts', prefix+'online-regional.seed.rascunho.sql', ...['samauma','umbuzeiro','pequizeiro','jequitiba','erva-mate'].map(map=>prefix+map+'.rascunho.json')];
const files = Object.fromEntries(paths.map(path=>[path,readFileSync(fileURLToPath(new URL(path,root)),'utf8')]));
function validate(files){
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 const prefix="documentation/mapas/rotas/";
 const code=files["src/game/boardDefinitions.ts"],sql=files[prefix+"online-regional.seed.rascunho.sql"];
 const boards=new Map([...code.matchAll(/^const \w+=regional\("([^"]+)","[^"]+",(\d+),(\d+),(\[\[.*?\]\]),(\[\[.*?\]\])\)$/gm)].map(m=>[m[1],{width:+m[2],height:+m[3],points:JSON.parse(m[4]),edges:JSON.parse(m[5])}]));
 const sqlNodes=new Map([...sql.matchAll(/^\('([^']+)',(\d+),'([SNICDAT])',(null|'[^']+'),(null|'[^']+'),([0-9.]+),([0-9.]+),.*\)[,;]?$/gm)].map(m=>[`${m[1]}:${m[2]}`,{kind:m[3],category:m[4]==="null"?null:m[4].slice(1,-1),role:m[5]==="null"?null:m[5].slice(1,-1),u:+m[6],v:+m[7]}]));
 const sqlEdges=new Set([...sql.matchAll(/^\('([^']+)',(\d+),(\d+)\)[,;]?$/gm)].map(m=>`${m[1]}:${m[2]}:${m[3]}`));
 const categories={I:"identificacao",C:"cotidiano",D:"desafio",A:"acontecimento"};
 const roleNames={origin:"Origem",knowledge:"Conhecimento",transformation:"Transformação"};
 const roles=["origin","knowledge","transformation"];
 const result=[];
 assert(boards.size===5,"Cinco mapas esperados");
 for(const [map,b] of boards){
  const j=JSON.parse(files[prefix+`${map}.rascunho.json`]);
  assert(j.nodes.length===b.points.length,`${map}: quantidade de casas`);
  const shrines=j.nodes.filter(n=>n.icon==="santuario").sort((a,b)=>a.x-b.x);
  assert(shrines.length===3,`${map}: três santuários`);
  shrines.forEach((n,i)=>assert(n.sanctuary_role===roles[i],`${map}:${n.id}: papel espacial`));
  let magnifiers=0;
  for(const n of j.nodes){
   const pt=b.points[n.id-1],row=sqlNodes.get(`${map}:${n.id-1}`);
   assert(pt&&row,`${map}:${n.id}: presença nos três registros`);
   assert(pt[0]===n.x&&pt[1]===n.y,`${map}:${n.id}: posição`);
   assert(pt[2]===n.kind_candidate&&row.kind===pt[2],`${map}:${n.id}: função`);
   assert(Math.abs(row.u-n.u)<0.000001&&Math.abs(row.v-n.v)<0.000001,`${map}:${n.id}: coordenadas SQL`);
   assert(row.category===(categories[pt[2]]??null),`${map}:${n.id}: categoria SQL`);
   if(n.icon.startsWith("lupa-")){magnifiers++;assert(pt[2]==="I"&&n.game_function==="identificacao"&&row.category==="identificacao",`${map}:${n.id}: lupa de qualquer cor`);}
   if(n.icon==="santuario"){assert(pt[2]==="T"&&roleNames[n.sanctuary_role]===pt[3]&&row.role===n.sanctuary_role,`${map}:${n.id}: papel no motor e SQL`);}
   else assert(row.role===null,`${map}:${n.id}: papel não permitido`);
  }
  for(const [a,b2] of b.edges)assert(sqlEdges.has(`${map}:${a-1}:${b2-1}`),`${map}: aresta SQL ${a}-${b2}`);
  result.push({map,casas:j.nodes.length,conexoes:b.edges.length,lupas:magnifiers,santuarios:shrines.map(n=>({id:n.id,role:n.sanctuary_role,destination:n.destination}))});
 }
 assert(sqlNodes.size===result.reduce((s,r)=>s+r.casas,0),"Sem casas extras na carga SQL");
 assert(sqlEdges.size===result.reduce((s,r)=>s+r.conexoes,0),"Sem conexões extras na carga SQL");
 return result;
}
console.table(validate(files).map(({map,casas,conexoes,lupas,santuarios})=>({map,casas,conexoes,lupas,santuarios:santuarios.length}))); if(process.argv.includes('--verbose')) console.log(JSON.stringify(validate(files),null,2));
