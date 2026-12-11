-- Test du serveur dans le faux Roblox : réclamer, poser, revendre, travailler, sauvegarder, déménager
local horloge = 1000
local _os = os; os = setmetatable({ clock = function() return horloge end }, { __index = _os })
local RS = game:GetService("ReplicatedStorage")
local SSS = game:GetService("ServerScriptService")
local CAT = require(RS.STMaisonCatalogue)
assert(#CAT.OBJETS >= 50, "catalogue")
-- tous les objets se construisent
for _, o in ipairs(CAT.OBJETS) do local m = CAT.construire(o, 3); assert(#m:GetChildren() > 0, o.id) end

local Players = game:GetService("Players")
local function nouveauJoueur(id, nom)
	local j = Instance.new("Player"); j.Name = nom; j.UserId = id; j.DisplayName = nom
	local ch = Instance.new("Model"); local hrp = Instance.new("Part"); hrp.Name = "HumanoidRootPart"; hrp.Parent = ch; j.Character = ch
	j.Parent = Players
	return j
end
__joueurs = {}
assert(loadstring(SSS.STMaisonServeur.Source, "serveur"))()
local Action = RS.STMaisonRemotes.Action
local function act(j, quoi, arg) return Action.OnServerInvoke(j, quoi, arg) end

local louis = nouveauJoueur(1, "Louis"); table.insert(__joueurs, louis); Players.PlayerAdded:Fire(louis)
assert(louis:GetAttribute("Pieces") == 1000, "pièces de départ " .. tostring(louis:GetAttribute("Pieces")))
local ok, err = act(louis, "Poser", { i = "mur", x = 0, z = 0, e = 0, r = 0 })
assert(not ok and err:find("Réclame"), "doit réclamer avant")
horloge += 1
-- réclamer via la pancarte
local pan = workspace.SaintTabarnoucheV5.Terrains.Pancarte_03
pan.Reclamer.Triggered:Fire(louis)
assert(louis:GetAttribute("Terrain") == 3, "terrain 3")
assert(workspace.SaintTabarnoucheV5.Terrains.Terrain_03:GetAttribute("Proprio") == 1)
-- poser
local function poser(i, x, z, e, r, c) horloge += 1; return act(louis, "Poser", { i = i, x = x, z = z, e = e or 0, r = r or 0, c = c }) end
assert(poser("mur", -8, -12), "mur")
assert(poser("murFenetre", 0, -12, 0, 0, 4))
assert(poser("sofa", 0, 0, 0, 2))
assert(louis:GetAttribute("Pieces") == 1000 - 30 - 45 - 250, "prix " .. louis:GetAttribute("Pieces"))
ok, err = poser("mur", 30, 0); assert(not ok and err:find("dépasse"), "hors terrain: " .. tostring(err))
ok, err = poser("mur", 28, 0, 0, 1); assert(ok, "mur tourné au bord: " .. tostring(err))
ok, err = poser("fontaineMac", 0, 10); assert(not ok and err:find("manque"), "trop cher")
ok, err = poser("mur", 0, 0, 5); assert(not ok, "étage invalide")
ok, err = poser("pasunobjet", 0, 0); assert(not ok)
ok, err = poser("mur", 0 / 0, 0); assert(not ok, "NaN refusé")
local dossier = workspace.SaintTabarnoucheV5.Maisons.Terrain_03
assert(#dossier:GetChildren() == 4, "4 objets posés " .. #dossier:GetChildren())
-- revendre le sofa (uid 3)
local avant = louis:GetAttribute("Pieces")
horloge += 1; assert(act(louis, "Retirer", 3))
assert(louis:GetAttribute("Pieces") == avant + 250, "remboursé")
assert(#dossier:GetChildren() == 3)
-- anti-spam
ok, err = act(louis, "Etat"); ok, err = act(louis, "Etat"); assert(not ok and err == "Doucement!", "anti-spam")
-- métiers : 6 quarts à la boulangerie -> promotion
local cpt
for _, d in ipairs(workspace.SaintTabarnoucheV5:GetDescendants()) do
	if d._class == "ProximityPrompt" and d:GetAttribute("Metier") == "boulangerie" then cpt = d end
end
assert(cpt, "prompt boulangerie")
local PPS = game:GetService("ProximityPromptService")
avant = louis:GetAttribute("Pieces")
PPS.PromptTriggered:Fire(cpt, louis)
assert(louis:GetAttribute("Pieces") == avant + 28, "salaire 28")
PPS.PromptTriggered:Fire(cpt, louis) -- trop tôt
assert(louis:GetAttribute("Pieces") == avant + 28, "pause café")
for k = 1, 5 do horloge += 21; PPS.PromptTriggered:Fire(cpt, louis) end
assert(louis:GetAttribute("Pieces") == avant + 28 * 5 + 35, "promotion au 6e quart: " .. (louis:GetAttribute("Pieces") - avant))
assert(louis:GetAttribute("Emploi"):find("Employé"), louis:GetAttribute("Emploi"))
-- déménager au terrain 10 : la maison suit
horloge += 1; assert(act(louis, "Reclamer", 10))
assert(#workspace.SaintTabarnoucheV5.Maisons.Terrain_03:GetChildren() == 0)
assert(#workspace.SaintTabarnoucheV5.Maisons.Terrain_10:GetChildren() == 3)
assert(workspace.SaintTabarnoucheV5.Terrains.Terrain_03:GetAttribute("Proprio") == 0)
-- un 2e joueur ne peut pas prendre le terrain 10
local ami = nouveauJoueur(2, "Ami"); table.insert(__joueurs, ami); Players.PlayerAdded:Fire(ami)
horloge += 1; ok, err = act(ami, "Reclamer", 10); assert(not ok, "terrain pris")
-- départ + retour : sauvegarde
local pieces = louis:GetAttribute("Pieces")
Players.PlayerRemoving:Fire(louis)
assert(workspace.SaintTabarnoucheV5.Terrains.Terrain_10:GetAttribute("Proprio") == 0, "libéré")
assert(__ds and __ds["j_1"], "sauvé")
local louis2 = nouveauJoueur(1, "Louis"); Players.PlayerAdded:Fire(louis2)
assert(louis2:GetAttribute("Pieces") == pieces, "pièces restaurées")
horloge += 1; assert(act(louis2, "Reclamer", 5))
assert(#workspace.SaintTabarnoucheV5.Maisons.Terrain_05:GetChildren() == 3, "maison restaurée")
horloge += 1; assert(act(louis2, "MaMaison"))
print("✅ TESTS SERVEUR OK (" .. #CAT.OBJETS .. " objets, notifs: " .. #(__notifs or {}) .. ")")
