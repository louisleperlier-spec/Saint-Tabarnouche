import re,os
src='/home/user/v5/src/'
cat=open(src+'catalogue.luau').read(); srv=open(src+'serveur.luau').read(); cli=open(src+'client.luau').read()
for x in (cat,srv,cli): assert ']====]' not in x
n=len(re.findall(r'^objet\(\{', cat, re.M))
s=open(src+'install2.luau').read().replace('@@CATALOGUE@@',cat).replace('@@SERVEUR@@',srv).replace('@@CLIENT@@',cli).replace('@@N@@',str(n))
os.makedirs('/home/user/v5/out',exist_ok=True)
open('/home/user/v5/out/Partie2-Construction-Maison-et-Metiers.luau','w').write(s)
open('/home/user/v5/out/Partie1-Ville-Sections.luau','w').write(open(src+'partie1.luau').read())
print('objets',n, 'taille p2', len(s), 'p1', os.path.getsize('/home/user/v5/out/Partie1-Ville-Sections.luau'))
