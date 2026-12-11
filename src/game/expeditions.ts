// Catálogo compartilhável com História e Materiais. Não habilitar uma
// expedição sem grafo, regras, guardiões e compatibilidade online homologados.
export type Expedition={id:string;name:string;collection:'Mitológica'|'Raízes do Brasil';region?:string;description:string;destinations:readonly string[];available:boolean;art?:string;guardians:readonly string[]}
export const expeditions:readonly Expedition[]=[
 {id:'yggdrasil',name:'Yggdrasil',collection:'Mitológica',description:'Percorra a árvore original, identifique elementos e conquiste uma família química. Explore os santuários da Origem, do Conhecimento e da Transformação.',destinations:['Origem','Conhecimento','Transformação'],available:true,guardians:['Dáinn · cervo','Veðrfölnir · falcão','Ratatoskr · esquilo','Níðhöggr · serpente']},
 {id:'samauma',name:'Samaúma',art:'mapas/regionais/samauma.webp',collection:'Raízes do Brasil',region:'Norte',description:'Uma expedição inspirada na árvore e nas paisagens do Norte brasileiro.',destinations:['Belém · PA','Manaus · AM','Natividade · TO'],available:false,guardians:[]},
 {id:'umbuzeiro',name:'Umbuzeiro',art:'mapas/regionais/umbuzeiro.webp',collection:'Raízes do Brasil',region:'Nordeste',description:'Um percurso inspirado no umbuzeiro e no patrimônio cultural nordestino.',destinations:['Salvador · BA','Olinda · PE','São Luís · MA'],available:false,guardians:[]},
 {id:'pequizeiro',name:'Pequizeiro',collection:'Raízes do Brasil',region:'Centro-Oeste',description:'Uma expedição pelas raízes e paisagens do Centro-Oeste.',destinations:['Cidade de Goiás · GO','Cuiabá · MT','Corumbá · MS'],available:false,guardians:[]},
 {id:'jequitiba',name:'Jequitibá-rosa',collection:'Raízes do Brasil',region:'Sudeste',description:'Uma jornada inspirada na árvore e no patrimônio do Sudeste.',destinations:['Ouro Preto · MG','Paraty · RJ','Diamantina · MG'],available:false,guardians:[]},
 {id:'erva-mate',name:'Erva-mate',collection:'Raízes do Brasil',region:'Sul',description:'Uma expedição inspirada na erva-mate e nas paisagens do Sul.',destinations:['Paranaguá · PR','Laguna · SC','Antônio Prado · RS'],available:false,guardians:[]}
]
