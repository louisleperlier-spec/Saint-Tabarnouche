local function lancer(src, nom) local f, e = loadstring(src, nom); assert(f, e); f() end
lancer(__P1, "Partie1"); lancer(__P2, "Partie2"); lancer(__P3, "Partie3"); lancer(__P4, "Partie4")
local RS = game:GetService("ReplicatedStorage")
local SSS = game:GetService("ServerScriptService")
local SP = game:GetService("StarterPlayer").StarterPlayerScripts
__joueurs = {}
local Players = game:GetService("Players")
local louis = nouveauJoueur(1, "Louis")
__local = louis; Players.LocalPlayer = louis
table.insert(__joueurs, louis)
local autres = {}
for i, n in ipairs({ "DY28", "Coco_Bea", "Xav", "Legacy", "Paquin", "Cora", "Slimclim", "Raph" }) do local j = nouveauJoueur(100 + i, n); table.insert(__joueurs, j); table.insert(autres, j) end
task.spawn(lancer, SSS.STCourseServeur.Source, "STCourseServeur")
for _, j in ipairs(__joueurs) do Players.PlayerAdded:Fire(j) end
local pg = louis.PlayerGui
local function snap(nom, seulement)
	local l = {}
	for _, g in ipairs(pg:GetChildren()) do
		if g._class == "ScreenGui" and (not seulement or g.Name == seulement) then table.insert(l, __exportGui(g)) end
	end
	print("@@" .. nom .. "@@[" .. table.concat(l, ",") .. "]")
end
task.spawn(lancer, game:GetService("ReplicatedFirst").STCourseChargement.Source, "Chargement")
avancer(2.2)
snap("0-chargement", "STChargement")
task.spawn(lancer, SP.STCourseClient.Source, "Client")
task.spawn(lancer, SP.STCourseMenus.Source, "Menus")
local Demande = RS.STCourseRemotes.Demande
local ETAT = RS.STCourseEtat
louis:SetAttribute("Pieces", 12450)
local Notif = RS.STCourseRemotes.Notif
Notif:FireClient(louis, { type = "bienvenue", secondes = 893 }); Notif:FireClient(louis, { type = "tuto" })
Demande:InvokeServer("acheter", "offreMega"); Demande:InvokeServer("code", "AVALANCHE")
avancer(6)
for _, g in ipairs(pg:GetChildren()) do if g.Name == "STChargement" then g:Destroy() end end
-- fermer les cartes de récompense
local function fermerCartes() for _, g in ipairs(pg:GetChildren()) do for _, f in ipairs(g:GetChildren()) do if f.ZIndex == 60 then f:Destroy() end end end end
fermerCartes()
snap("1-accueil-bienvenue")
avancer(6)
snap("2-tutoriel")
pg.STCourseHUD.Fenetre_tuto.Visible = false
local OM = RS.STCourseRemotes.OuvrirMenu
fermerCartes()
snap("3-lobby")
OM:Fire("boutique"); avancer(0.5); snap("4-boutique")
OM:Fire("roue"); avancer(0.5); snap("5-roue")
OM:Fire("calendrier"); Demande:InvokeServer("calendrier", 7); Demande:InvokeServer("calendrier", 3); avancer(0.5); fermerCartes(); snap("6-calendrier")
OM:Fire("sac"); avancer(0.5); snap("7-sac")
OM:Fire("sac")
-- course
for k = 1, 80 do
	avancer(1)
	for i, j in ipairs(__joueurs) do if not j:GetAttribute("Course") then j.Character.HumanoidRootPart.CFrame = CFrame.new(i * 4, 3, -560) end end
	if ETAT:GetAttribute("Phase") == "intro" then break end
end
fermerCartes()
avancer(1.2); snap("8-plus-recherche")
avancer(2.2); snap("9-compte-a-rebours")
for k = 1, 40 do avancer(0.2); if ETAT:GetAttribute("Phase") == "course" then break end end
avancer(0.6); snap("10-avalanche-arrive")
-- tout le monde court ; Louis 3e
for s = 1, 12 do
	avancer(1)
	for i, j in ipairs(__joueurs) do local h = j.Character.HumanoidRootPart; h.CFrame = CFrame.new(0, 3, h.Position.Z - (j == louis and 33 or (28 + i))) end
end
for i, j in ipairs(autres) do if i > 5 then j.Character.HumanoidRootPart.CFrame = CFrame.new(0, 3, -760) end end
avancer(1); snap("11-course")
-- Louis se fait rattraper
local hl = louis.Character.HumanoidRootPart
for s = 1, 30 do
	avancer(0.5)
	for i, j in ipairs(autres) do if i <= 5 then local h = j.Character.HumanoidRootPart; h.CFrame = CFrame.new(0, 3, h.Position.Z - 20) end end
	if louis:GetAttribute("Course") == "chance" then break end
end
avancer(1.4); snap("12-deuxieme-chance")
Demande:InvokeServer("deuxchance", false)
avancer(3.2); snap("13-enseveli")
