from pathlib import Path
import re, subprocess, sys
root=Path(subprocess.check_output(['git','rev-parse','--show-toplevel'],text=True).strip())
branch=subprocess.check_output(['git','branch','--show-current'],cwd=root,text=True).strip()
if branch!='expressoes-em-libras-modelo-Galtis': sys.exit('Branch incorreta: '+branch)
if subprocess.check_output(['git','status','--porcelain'],cwd=root,text=True).strip(): sys.exit('Working tree deve estar limpa antes da aplicação.')
base=Path(__file__).resolve().parent
updates=[]
# Only replace known setup blocks: keep custom setup code untouched and report it.
pat=re.compile(r'(?m)^(?P<indent> +)- name: Install Blender\n(?P=indent)  run: \|\n(?P=indent)    sudo apt-get update\n(?P=indent)    sudo apt-get install -y xvfb libgl1 libegl1 ffmpeg\n(?P=indent)    curl -fL --retry 3 https://download\.blender\.org/release/Blender4\.5/blender-4\.5\.3-linux-x64\.tar\.xz -o /tmp/blender\.tar\.xz\n(?P=indent)    mkdir -p /tmp/blender\n(?P=indent)    tar -xJf /tmp/blender\.tar\.xz -C /tmp/blender --strip-components=1\n')
for p in sorted((root/'.github/workflows').glob('*snow*.y*ml')):
    s=p.read_text(encoding='utf-8')
    new,n=pat.subn(lambda m: m['indent']+'- name: Install Blender (shared)\n'+m['indent']+'  uses: ./.github/actions/setup-snow-blender\n',s)
    if n: updates.append((p,new));print('Centralizar:',p.relative_to(root))
    elif 'download.blender.org' in s: print('REVISAR MANUALMENTE (instalação diferente):',p.relative_to(root))
if not updates: sys.exit('Nenhum bloco conhecido encontrado; revisão necessária.')
for rel in ['.github/actions/setup-snow-blender/action.yml','.github/actions/setup-snow-blender/install.sh','.github/workflows/test-snow-retry-b3.yml']:
    p=root/rel
    if p.exists(): sys.exit('Arquivo já existe; revisar antes de sobrescrever: '+rel)
if '--apply' not in sys.argv: sys.exit('Simulação concluída. Execute novamente com --apply para gravar os arquivos.')
for p,s in updates:p.write_text(s,encoding='utf-8')
for rel in ['.github/actions/setup-snow-blender/action.yml','.github/actions/setup-snow-blender/install.sh','.github/workflows/test-snow-retry-b3.yml']:
    p=root/rel;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes((base/rel).read_bytes())
print('Arquivos criados. Nenhum commit ou push automático.')
