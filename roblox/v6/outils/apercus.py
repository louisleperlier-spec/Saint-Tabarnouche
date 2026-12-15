import subprocess, os, re
o='/tmp/v6/out/'; t='/tmp/v6/test/'
def lb(x): return '[=================[' + x + ']=================]'
parts=[open(o+f).read() for f in ['Partie1-Piste-Avalanche.luau','Partie2-Serveur-Reglages.luau','Partie3-Ecrans-de-jeu.luau','Partie4-Menus.luau']]
src=open(t+'mock.luau').read()+'\n'+open(t+'harnais.luau').read()+'\n'
for i,p in enumerate(parts): src+=f'__P{i+1} = '+lb(p)+'\n'
src+=open(t+'apercus.luau').read()
open(t+'ap.luau','w').write(src)
r=subprocess.run(['/tmp/outils/luau',t+'ap.luau'],capture_output=True,text=True)
print(r.stderr[-3000:])
os.makedirs('/tmp/rendu/gui',exist_ok=True)
for m in re.finditer(r'@@(.+?)@@(\[.*)', r.stdout):
    open(f'/tmp/rendu/gui/{m.group(1)}.json','w').write(m.group(2)); print('snap', m.group(1), len(m.group(2)))
