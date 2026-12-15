import subprocess
o='/tmp/v6/out/'; t='/tmp/v6/test/'
def lb(x):
    assert ']=================]' not in x
    return '[=================[' + x + ']=================]'
parts=[open(o+f).read() for f in ['Partie1-Piste-Avalanche.luau','Partie2-Serveur-Reglages.luau','Partie3-Ecrans-de-jeu.luau','Partie4-Menus.luau']]
src=open(t+'mock.luau').read()+'\n'+open(t+'harnais.luau').read()+'\n'
for i,p in enumerate(parts): src+=f'__P{i+1} = '+lb(p)+'\n'
src+=open(t+'scenario.luau').read()
open('/tmp/v6/test/tout.luau','w').write(src)
r=subprocess.run(['/tmp/outils/luau','/tmp/v6/test/tout.luau'],capture_output=True,text=True)
print(r.stdout[-6000:]); print(r.stderr[-4000:])
