local function lancer(src, nom) local f, e = loadstring(src, nom); assert(f, e); f() end
lancer(__V5, "V5"); lancer(__P1, "Partie1")
__json = __export(workspace)
print(__json)
