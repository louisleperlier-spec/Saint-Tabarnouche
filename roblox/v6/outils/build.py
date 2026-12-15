import sys,os
src='/tmp/v6/src'; out=sys.argv[1]
def lire(n): return open(os.path.join(src,n),encoding='utf-8').read()
LB='[==========['; RB=']==========]'
def install(nom, classe, parent, fichier):
    code=lire(fichier); assert RB not in code
    return f'installer("{classe}", "{nom}", {parent}, {LB}\n{code}{RB})\n'
TETE='''if game:GetService("RunService"):IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
local CHS = game:GetService("ChangeHistoryService"); CHS:SetWaypoint("Avant course v6 {n}")
local RS = game:GetService("ReplicatedStorage")
local SSS = game:GetService("ServerScriptService")
local SP = game:GetService("StarterPlayer"):WaitForChild("StarterPlayerScripts")
local RF = game:GetService("ReplicatedFirst")
local function installer(classe, nom, parent, source)
	local vieux = parent:FindFirstChild(nom); if vieux then vieux:Destroy() end
	local s = Instance.new(classe); s.Name = nom; s.Source = source; s.Parent = parent
	print("  ✔ " .. parent.Name .. " > " .. nom)
	return s
end
'''
p2 = '''--[[ SAINT-TABARNOUCHE v6 — PARTIE 2 : LE CERVEAU DE LA COURSE (serveur + réglages)
  Jeu ARRÊTÉ. Colle tout dans la barre de commande → Entrée. Attends « ✅ PARTIE 2 TERMINÉE ».
  Installe : ReplicatedStorage > STCourseConfig (TOUS les chiffres), STCourseUI (le style des écrans),
             STCourseRemotes, STCourseEtat ; ServerScriptService > STCourseServeur ]]
''' + TETE.replace('{n}','P2') + '''
if not workspace:FindFirstChild("STCourse") then error("❌ Colle d'abord la Partie 1 (la piste)!") end
installer("ModuleScript", "STCourseConfig", RS, ''' + LB + '\n' + lire('config.luau') + RB + ''')
installer("ModuleScript", "STCourseUI", RS, ''' + LB + '\n' + lire('ui.luau') + RB + ''')
local vieuxR = RS:FindFirstChild("STCourseRemotes"); if vieuxR then vieuxR:Destroy() end
local R = Instance.new("Folder"); R.Name = "STCourseRemotes"; R.Parent = RS
for _, n in ipairs({ "Donnees", "Notif", "Action" }) do local e = Instance.new("RemoteEvent"); e.Name = n; e.Parent = R end
local f = Instance.new("RemoteFunction"); f.Name = "Demande"; f.Parent = R
local b = Instance.new("BindableEvent"); b.Name = "OuvrirMenu"; b.Parent = R
local vieuxE = RS:FindFirstChild("STCourseEtat"); if vieuxE then vieuxE:Destroy() end
local E = Instance.new("Folder"); E.Name = "STCourseEtat"; E:SetAttribute("Phase", "attente"); E:SetAttribute("Fin", 0); E.Parent = RS
''' + install('STCourseServeur','Script','SSS','serveur.luau') + '''
print("✅ PARTIE 2 TERMINÉE : le serveur de la course est installé. Colle maintenant la Partie 3.")
CHS:SetWaypoint("Course v6 Partie 2")
'''
p3 = '''--[[ SAINT-TABARNOUCHE v6 — PARTIE 3 : LES ÉCRANS DE JEU
  Jeu ARRÊTÉ. Colle tout dans la barre de commande → Entrée. Attends « ✅ PARTIE 3 TERMINÉE ».
  Installe : ReplicatedFirst > STCourseChargement (écran de chargement)
             StarterPlayerScripts > STCourseClient (HUD, course, dash/glisse, avalanche, 2e chance, enseveli, bienvenue, tutoriel, missions) ]]
''' + TETE.replace('{n}','P3') + '''
if not RS:FindFirstChild("STCourseConfig") then error("❌ Colle d'abord la Partie 2!") end
''' + install('STCourseChargement','LocalScript','RF','chargement.luau') + install('STCourseClient','LocalScript','SP','client.luau') + '''
print("✅ PARTIE 3 TERMINÉE : les écrans de jeu sont installés. Colle maintenant la Partie 4.")
CHS:SetWaypoint("Course v6 Partie 3")
'''
p4 = '''--[[ SAINT-TABARNOUCHE v6 — PARTIE 4 : LES MENUS (boutique, roue du jour, calendrier de l'Avent, mon sac)
  Jeu ARRÊTÉ. Colle tout dans la barre de commande → Entrée. Attends « ✅ PARTIE 4 TERMINÉE ». ]]
''' + TETE.replace('{n}','P4') + '''
if not RS:FindFirstChild("STCourseUI") then error("❌ Colle d'abord la Partie 2!") end
''' + install('STCourseMenus','LocalScript','SP','menus.luau') + '''
print("✅ PARTIE 4 TERMINÉE : tout est installé! Clique Play (▶) pour tester la Grosse Avalanche.")
CHS:SetWaypoint("Course v6 Partie 4")
'''
open(os.path.join(out,'Partie1-Piste-Avalanche.luau'),'w').write(lire('carte.luau'))
open(os.path.join(out,'Partie2-Serveur-Reglages.luau'),'w').write(p2)
open(os.path.join(out,'Partie3-Ecrans-de-jeu.luau'),'w').write(p3)
open(os.path.join(out,'Partie4-Menus.luau'),'w').write(p4)
