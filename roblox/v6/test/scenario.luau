-- SCÉNARIO : installer les 4 parties, 2 joueurs, une course complète, menus
local function lancer(src, nom) local f, e = loadstring(src, nom); assert(f, e); f() end
lancer(__P1, "Partie1"); lancer(__P2, "Partie2"); lancer(__P3, "Partie3"); lancer(__P4, "Partie4")
local RS = game:GetService("ReplicatedStorage")
local SSS = game:GetService("ServerScriptService")
local SP = game:GetService("StarterPlayer").StarterPlayerScripts
assert(workspace.STCourse.Obstacles and #workspace.STCourse.Obstacles:GetChildren() > 30, "obstacles")
print("obstacles", #workspace.STCourse.Obstacles:GetChildren(), "cadeaux", #workspace.STCourse.CadeauxMystere:GetChildren(), "boosts", #workspace.STCourse.Boosts:GetChildren())
local nb = 0; for _, o in ipairs(workspace.STCourse:GetDescendants()) do if o:IsA("BasePart") then nb += 1 end end; print("pièces de la piste", nb)

__joueurs = {}
local Players = game:GetService("Players")
local louis = nouveauJoueur(1, "Louis"); local dy = nouveauJoueur(28, "DY28")
__local = louis
Players.LocalPlayer = louis
table.insert(__joueurs, louis); table.insert(__joueurs, dy)
-- serveur
task.spawn(lancer, SSS.STCourseServeur.Source, "STCourseServeur")
Players.PlayerAdded:Fire(louis); Players.PlayerAdded:Fire(dy)
assert(louis:GetAttribute("Pieces") == 1000, "pieces départ")
-- clients
task.spawn(lancer, game:GetService("ReplicatedFirst").STCourseChargement.Source, "Chargement")
task.spawn(lancer, SP.STCourseClient.Source, "Client")
task.spawn(lancer, SP.STCourseMenus.Source, "Menus")
local ETAT = RS.STCourseEtat
local Demande = RS.STCourseRemotes.Demande
avancer(2)
assert(ETAT:GetAttribute("Phase") == "attente", "phase attente")
-- menus
local OM = RS.STCourseRemotes.OuvrirMenu
for _, m in ipairs({ "boutique", "roue", "calendrier", "sac" }) do OM:Fire(m); avancer(0.2) end
-- roue / calendrier / caisse / code / achat simulé / missions
local r = Demande:InvokeServer("roue", "quotidienne"); assert(r.ok, "roue " .. tostring(r.msg)); print("roue :", r.index, r.texte)
r = Demande:InvokeServer("roue", "quotidienne"); assert(not r.ok, "2e tour refusé")
r = Demande:InvokeServer("calendrier", 1); assert(r.ok, "case 1 " .. tostring(r.msg)); print("case 1 :", r.texte)
r = Demande:InvokeServer("calendrier", 1); assert(not r.ok)
r = Demande:InvokeServer("calendrier", 25); print("case 25 :", r.ok, r.msg)
r = Demande:InvokeServer("acheter", "offreMega"); assert(r.ok and r.simule, "achat simulé")
r = Demande:InvokeServer("caisse"); assert(r.ok, "caisse"); print("caisse :", r.texte)
r = Demande:InvokeServer("code", " saintt "); assert(r.ok, "code"); r = Demande:InvokeServer("code", "SAINTT"); assert(not r.ok)
r = Demande:InvokeServer("acheter", "serveurPieces15"); assert(r.ok); assert((ETAT:GetAttribute("BoostServeurPieces") or 0) > horloge, "boost serveur")
r = Demande:InvokeServer("acheterPasse", "vip"); assert(r.ok and louis:GetAttribute("Passe_vip"))
r = Demande:InvokeServer("acheterTrainee", "flocons"); print("traînée flocons :", r.ok, r.msg)
r = Demande:InvokeServer("mission", "depart"); print("mission départ (pas finie) :", r.ok, r.msg)
r = Demande:InvokeServer("pratique"); assert(r.ok and louis:GetAttribute("Pratique"))
r = Demande:InvokeServer("lobby"); assert(r.ok and not louis:GetAttribute("Pratique"))
-- placer les 2 joueurs sur la place (le mock déplace avec PivotTo)
for _, j in ipairs(__joueurs) do j.Character:PivotTo(CFrame.new(0, 3, -520)) end
print("pos louis", louis.Character.HumanoidRootPart.Position.Z)
avancer(60)
print("phase après 62 s :", ETAT:GetAttribute("Phase"), "coureurs", ETAT:GetAttribute("Coureurs"), "recherché", ETAT:GetAttribute("Recherche"))
assert(ETAT:GetAttribute("Phase") == "intro", "intro")
assert(louis:GetAttribute("Course") == "court")
avancer(7)
assert(ETAT:GetAttribute("Phase") == "course", "course")
-- Louis court vite (on le déplace), DY28 reste sur place -> attrapé
local h = louis.Character.HumanoidRootPart
for i = 1, 40 do
	avancer(1)
	local z = h.Position.Z - 52
	h.CFrame = CFrame.new(0, 3, z)
	if louis:GetAttribute("Course") ~= "court" then break end
end
print("louis :", louis:GetAttribute("Course"), "place", louis:GetAttribute("Place"), "z", h.Position.Z)
print("dy28 :", dy:GetAttribute("Course"))
-- DY28 a été attrapé → 2e chance → il boit son chocolat
local chs = {}
for _, n in ipairs(__notifs) do if n[2] and n[2].type == "deuxchance" then table.insert(chs, n[1].Name) end end
print("deuxièmes chances proposées à :", table.concat(chs, ","))
avancer(30)
print("phase :", ETAT:GetAttribute("Phase"))
local res = {}
for _, n in ipairs(__notifs) do if n[2] and n[2].type == "resultat" then table.insert(res, n[1].Name .. " " .. n[2].place .. "e +" .. n[2].pieces .. "🪙 +" .. n[2].xp .. "xp") end end
print("résultats :", table.concat(res, " | "))
avancer(15)
print("phase finale :", ETAT:GetAttribute("Phase"), "pièces louis", louis:GetAttribute("Pieces"))
r = Demande:InvokeServer("mission", "depart"); print("mission 1 :", r.ok, r.lignes and r.lignes[1])
-- COURSE 2 : Louis se fait prendre et boit un chocolat, DY28 court jusqu'à l'arche
for _, j in ipairs(__joueurs) do j.Character:PivotTo(CFrame.new(0, 3, -520)) end
__notifs = {}
for k = 1, 80 do
	avancer(1)
	for _, j in ipairs(__joueurs) do if not j:GetAttribute("Course") then j.Character.HumanoidRootPart.CFrame = CFrame.new(0, 3, -520) end end
	if ETAT:GetAttribute("Phase") == "course" then break end
end
for _, n in ipairs(__notifs) do if n[2] and n[2].type == "annonce" then print("annonce", n[2].texte) end end
assert(ETAT:GetAttribute("Phase") == "course", "course 2 " .. tostring(ETAT:GetAttribute("Phase")))
local hd = dy.Character.HumanoidRootPart
local bu = false
for i = 1, 60 do
	avancer(1)
	hd.CFrame = CFrame.new(0, 3, hd.Position.Z - 45)
	if louis:GetAttribute("Course") == "chance" and not bu then
		bu = true
		local cho = 0
		print("Louis attrapé! chocolats avant :", (function() for _, n in ipairs(__notifs) do if n[2].type == "deuxchance" and n[1] == louis then cho = n[2].chocolats end end; return cho end)())
		local rr = Demande:InvokeServer("deuxchance", true)
		print("  boit son chocolat :", rr.ok, "état", louis:GetAttribute("Course"), "z", louis.Character.HumanoidRootPart.Position.Z)
	end
	if ETAT:GetAttribute("Phase") ~= "course" then break end
end
print("dy28 :", dy:GetAttribute("Course"), "place", dy:GetAttribute("Place"), "louis :", louis:GetAttribute("Course"))
avancer(10)
for _, n in ipairs(__notifs) do if n[2] and (n[2].type == "resultat" or n[2].type == "arrive" or n[2].type == "elimine") then print(" ", n[1].Name, n[2].type, n[2].place, n[2].pieces or "") end end
-- sauvegarde
task.spawn(__close)
print("sauvegardé :", __ds and __ds["c_1"] ~= nil)
print("✅ SCÉNARIO COMPLET")
