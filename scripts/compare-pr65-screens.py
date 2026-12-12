"""Build an offline gallery from the two Chromium inventories and the reviewed proposal."""
import argparse
import csv
import html
import json
import re
import shutil
from pathlib import Path

parser = argparse.ArgumentParser()
for flag in ("before", "after", "proposal", "output"):
    parser.add_argument("--" + flag, type=Path, required=True)
parser.add_argument("--extras", type=Path)
parser.add_argument("--regional", type=Path, required=True)
parser.add_argument("--transitions", type=Path, help="Explicit historical-state replacements in the candidate revision")
parser.add_argument("--base-sha", required=True)
parser.add_argument("--head-sha", required=True)
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)

def proposal_notes():
    notes = {}
    for path in sorted(args.proposal.glob("inventario-visual-grupo-*.md")):
        heading = None
        for line in path.read_text().splitlines():
            match = re.match(r"###\s+(\d+)\s+[—–-]\s+(.+)", line)
            if match:
                heading = int(match[1])
                notes.setdefault(heading, {"id":heading, "title":match[2], "notes":[]})
                continue
            if heading is None:
                continue
            if line.startswith("## "):
                heading = None
                continue
            if path.stem.endswith("grupo-01") and line.startswith("- [ ] "):
                notes[heading]["notes"].append(line.removeprefix("- [ ] "))
            for label, body in re.findall(r"\*\*([^*]+?):\*\*\s*([^*]+)", line):
                if label.startswith(("Como mudar", "O que e como", "Preservar", "O que preservar", "Observação", "Problema observado")):
                    notes[heading]["notes"].append(f"{label}: {body.strip()}")
    for line in (args.proposal / "inventario-visual-conferencia-final.md").read_text().splitlines():
        fields = [c.strip() for c in line.strip("|").split("|")]
        if len(fields) == 5 and fields[0].isdigit():
            number = int(fields[0])
            notes[number] = {"id":number, "title":fields[1].split("/")[-1], "notes":[fields[3]]}
    return notes

def install(path, destination):
    if not path.is_file() or path.stat().st_size < 24:
        return None
    with path.open("rb") as source:
        if source.read(8) != b"\x89PNG\r\n\x1a\n":
            return None
    target = args.output / destination
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(path, target)
    return destination.as_posix()

def readiness(path):
    sidecar = Path(str(path) + '.readiness.json')
    if not sidecar.is_file():
        return {'status': 'missing'}
    try:
        return json.loads(sidecar.read_text())
    except (ValueError, OSError) as e:
        return {'status': 'incomplete', 'error': str(e)}

notes = proposal_notes()
rows = []
missing = []
transitions = json.loads(args.transitions.read_text()) if args.transitions else {}
used_transitions = set()
with (args.proposal / "inventario-visual-manifesto.csv").open() as source:
    for i, item in enumerate(csv.DictReader(source, delimiter=";"), 1):
        path = Path(item["caminho_png"])
        ids = [int(n) for n in re.findall(r"\d+",item["registros"])]
        transition = transitions.get(path.as_posix())
        after_path = Path(transition["after"]) if transition else path
        if transition:
            if ids != transition["ids"] or not transition.get("reason"):
                raise ValueError("Transição sem correspondência exata no manifesto: "+str(path))
            used_transitions.add(path.as_posix())
        base = install(args.before / after_path, Path("antes",f"{i:03}.png"))
        head = install(args.after / after_path, Path("depois",f"{i:03}.png"))
        if not base or not head:
            missing.append(str(after_path))
        records = [notes[n] for n in ids]
        rows.append(dict(package=item["pacote_principal"],ids=ids,title=records[0]["title"],
                         records=records, criteria=list(dict.fromkeys(note for r in records for note in r["notes"])),
                         path=after_path.as_posix(),after_path=after_path.as_posix(),transition=None,historical_transition=transition,before=base,after=head,
                         readiness_before=readiness(args.before / after_path),
                         readiness_after=readiness(args.after / after_path)))
if used_transitions != set(transitions):
    raise ValueError("Transições sem entrada no manifesto histórico.")
pairs = len(rows)-len(missing)
seen = {i for row in rows for i in row["ids"]}
if not (len(rows)==295 and seen==set(range(1,303)) and all(notes[n]["notes"] for n in seen)):
    raise ValueError("Manifesto diferente das 295 capturas e 302 registros conferidos.")
rows.sort(key=lambda row: min(row["ids"]))
# Both sides now use the same current-state names. Historical transition metadata
# is retained only for traceability; neither side uses the retired panel state.
maps = {"samauma":"Samaúma","umbuzeiro":"Umbuzeiro","pequizeiro":"Pequizeiro","jequitiba":"Jequitibá-rosa","erva-mate":"Erva-mate"}
states = {"preparacao":"Preparação local","2d":"Tabuleiro plano","3d":"Arena 3D","atlas":"Atlas"}
sizes = {320:"320×640",390:"390×844",667:"667×375",1440:"1440×900"}
regional_files = {}
for path in sorted(args.regional.rglob("*.png")):
    match = re.fullmatch(r"(samauma|umbuzeiro|pequizeiro|jequitiba|erva-mate)-(320|390|667|1440)-(preparacao|2d|3d|atlas)\.png",path.name)
    if not match:
        continue
    key = (match[1],int(match[2]),match[3])
    if key in regional_files:
        raise ValueError("Captura regional duplicada: "+str(key))
    regional_files[key] = path
regional_missing = []
regional_incomplete = []
for map_id,map_name in maps.items():
    for width,label in sizes.items():
        for state,description in states.items():
            key = (map_id,width,state)
            path = regional_files.get(key)
            filename = f"{map_id}-{width}-{state}.png"
            dest = install(path,Path("regionais",filename)) if path else None
            if not dest:
                regional_missing.append(filename)
            diag = readiness(path) if path else {"status":"missing"}
            if diag.get("status") != "ready":
                regional_incomplete.append(filename)
            rows.append(dict(package="D-REGIONAL",ids=[],records=[],title=f"{map_name} · {description} · {label}",
                             criteria=[],path=filename,before=None,after=dest,readiness_after=diag,
                             new_state=True))
regional_count = 80-len(regional_missing)
if args.extras:
    for i, path in enumerate(sorted(args.extras.rglob("*.png"))):
        if not re.match(r"(P\d\d-|header-)",path.name):
            continue
        dest=install(path,Path("complementares",f"{i:03}.png"))
        relative = path.relative_to(args.extras)
        browser = relative.parts[0].removeprefix("medidas-")
        rows.append(dict(package=path.name[:3] if path.name.startswith("P") else "P00",ids=[],records=[],
                         title=f"{path.stem} · {browser}",criteria=[],path=str(relative),
                         before=None,after=dest))
for index,row in enumerate(rows,1):
    row['ordinal']=index
    row['group']=(index-1)//24+1
from collections import Counter
prontidao = {side:dict(Counter(row['readiness_'+side].get('status','missing') for row in rows if row['ids'])) for side in ('before','after')}
meta = dict(antes=args.base_sha,depois=args.head_sha,pares=pairs,esperados=295,registros=302,ausentes=missing,prontidao=prontidao,transicoes=len(used_transitions),pares_mesmo_estado=pairs,regionais=regional_count,regionais_esperadas=80,regionais_ausentes=regional_missing,regionais_prontidao_incompleta=regional_incomplete,blocos=(len(rows)+23)//24,tamanho_bloco=24,total_itens=len(rows),referencia_transicoes_historicas='normalizadas em ambas as revisões')
(args.output/"cobertura.json").write_text(json.dumps(meta,ensure_ascii=False,indent=2))
(args.output/"inventario.json").write_text(json.dumps(rows,ensure_ascii=False,indent=2))
template = """<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Raízes da Matéria · Conferência das telas</title>
<style>*{box-sizing:border-box}body{margin:0;background:#14261d;color:#f2ead7;font:16px/1.45 system-ui,sans-serif}main{max-width:1560px;margin:auto;padding:20px}h1,h2{font-family:Georgia,serif;color:#f2d9a7}h1{margin:0}p{margin:6px 0 14px}.tools,nav{display:flex;align-items:end;gap:10px;flex-wrap:wrap}label{display:grid;gap:4px}input,select,button{font:inherit;min-height:44px;padding:6px 10px;border-radius:6px;border:1px solid #988968}select{max-width:100%}label:has(#screen){flex:1;min-width:min(280px,100%)}button{cursor:pointer}.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.pair:has(figure:only-child){grid-template-columns:1fr}figure{margin:0;min-width:0}figcaption{padding:5px 0;color:#ead5a9;font-weight:bold}.frame{max-height:75vh;overflow:auto;background:#0e1912;border:1px solid #92805a}.frame a,.frame img{display:block;width:100%}a{color:#f7d99b}output{display:block}details{margin:12px 0}code{overflow-wrap:anywhere}@media(max-width:650px){main{padding:12px}.pair{grid-template-columns:1fr}}</style>
<main><h1>Raízes da Matéria</h1><p>Conferência visual · __PAIRS__/295 pares de estados existentes · __REGIONAL__/80 novas capturas regionais · blocos de 24</p>
<p>Referência <code>__BASE__</code> · Revisão <code>__HEAD__</code> · Chromium nos pares de comparação</p>
<div class="tools"><label>Grupo<select id="group"><option value="">Todos</option></select></label><label>Pacote<select id="pack"><option value="">Todos</option></select></label><label>Filtrar tela, resolução ou registro<input id="filter" type="search"></label><label>Tela e estado<select id="screen"></select></label></div>
<h2 id="title"></h2><p id="position"></p><nav><button id="prev">Anterior</button><button id="next">Próxima</button></nav>
<section id="criteria"></section><div id="pair" class="pair"></div><details><summary>Arquivo do teste</summary><code id="file"></code></details></main>
<script type="application/json" id="data">__DATA__</script><script>
const rows=JSON.parse(document.getElementById('data').textContent),el=id=>document.getElementById(id);
let results=[],index=0;
for(const p of [...new Set(rows.map(r=>r.package))].sort()) el('pack').add(new Option(p,p));
for(let g=1;g<=Math.ceil(rows.length/24);g++)el('group').add(new Option('Bloco '+String(g).padStart(2,'0')+' · '+((g-1)*24+1)+'–'+Math.min(g*24,rows.length),String(g)));
function select(){const q=el('filter').value.trim().toLocaleLowerCase('pt-BR'),p=el('pack').value,g=Number(el('group').value);
const record=/^[0-9]+$/.test(q)&&Number(q)>=1&&Number(q)<=302;
results=rows.filter(r=>(!p||p===r.package)&&(!g||r.group===g)&&
 (record?r.ids.includes(Number(q)):!q||(r.title+' '+r.path+' '+r.package+' '+r.records.map(s=>s.title).join(' ')).toLocaleLowerCase('pt-BR').includes(q)));
el('screen').replaceChildren(...results.map((r,i)=>new Option(r.package+' · '+r.title+(r.ids.length?' · '+r.ids.join(', '):''),i)));index=0;show()}
function show(){const r=results[index];el('screen').selectedIndex=index;el('prev').disabled=index<1;el('next').disabled=index>=results.length-1;
el('pair').replaceChildren();el('criteria').replaceChildren();el('title').textContent=r?r.title:'Nenhuma tela encontrada';
el('position').textContent=r?(index+1)+' de '+results.length+(r.ids.length?' · Registros '+r.ids.join(', '):r.new_state?' · Estado novo (sem equivalente na main)':' · Captura complementar'):'';
el('file').textContent=r?(r.path+(r.transition?' → '+r.after_path:'')):'';if(!r)return;
if(r.transition){const p=document.createElement('p');p.textContent='Estado substituído intencionalmente: '+r.transition.reason;el('criteria').append(p)}
for(const record of r.records){const notes=document.createElement('details'),label=document.createElement('summary');
label.textContent='Proposta · registro '+record.id+' · '+record.title;notes.append(label);
for(const line of record.notes){const p=document.createElement('p');p.textContent=line;notes.append(p)}el('criteria').append(notes)}
for(const [field,label] of [['before','Antes'],['after','PR em conferência']]){
if(!r.ids.length&&field==='before')continue;const fig=document.createElement('figure'),cap=document.createElement('figcaption'),frame=document.createElement('div');const ready=r['readiness_'+field];cap.textContent=label+(field==='after'&&r.transition?' · estado substituto':'')+(ready?' · '+({'ready':'mídia e geometria prontas','incomplete':'INCOMPLETA — revisar','missing':'sem diagnóstico','intentional-animation':'animação intencional'}[ready.status]||ready.status)+(ready.elapsedMs!==undefined?' · '+ready.elapsedMs+' ms':''):'');frame.className='frame';
if(r[field]){const a=document.createElement('a'),img=new Image();a.href=r[field];a.target='_blank';a.rel='noopener';img.src=r[field];img.alt=label+' · '+r.title;a.append(img);frame.append(a)}else frame.textContent='Captura ausente';
fig.append(cap,frame);if(ready){const details=document.createElement('details'),summary=document.createElement('summary'),pre=document.createElement('pre');summary.textContent='Diagnóstico de prontidão';pre.style.whiteSpace='pre-wrap';pre.style.overflowWrap='anywhere';pre.textContent=JSON.stringify(ready,null,2);details.append(summary,pre);fig.append(details)}el('pair').append(fig)}}
el('group').onchange=select;el('pack').onchange=select;el('filter').oninput=select;el('screen').onchange=e=>{index=Number(e.target.value);show()};
el('prev').onclick=()=>{index--;show()};el('next').onclick=()=>{index++;show()};select();</script></html>"""
page = template.replace("__BASE__",html.escape(args.base_sha)).replace("__HEAD__",html.escape(args.head_sha))
page = page.replace("__PAIRS__",str(pairs)).replace("__REGIONAL__",str(regional_count)).replace("__DATA__",json.dumps(rows,ensure_ascii=False).replace("<","\\u003c"))
(args.output/"index.html").write_text(page)
print(f'{pairs}/295 pares existentes · {regional_count}/80 novas capturas regionais · {(len(rows)+23)//24} blocos de até 24')
if regional_missing:
    print('Capturas regionais ausentes: '+', '.join(regional_missing))
if missing:
    raise SystemExit("Capturas ausentes:\n"+"\n".join(missing))

if any(counts.get('missing',0) for counts in prontidao.values()):
    raise SystemExit('Diagnóstico de prontidão ausente em capturas do manifesto.')

if regional_missing or regional_incomplete:
    raise SystemExit('Conferência regional incompleta: '+str({'ausentes':regional_missing,'prontidao':regional_incomplete}))
