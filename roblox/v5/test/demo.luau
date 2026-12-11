-- Maison de démo bâtie avec le vrai serveur (comme un joueur) + planche du catalogue
local horloge = 0; local _os = os; os = setmetatable({ clock = function() horloge += 1; return horloge end }, { __index = _os })
local Players = game:GetService("Players")
local j = Instance.new("Player"); j.UserId = 9; j.DisplayName = "Louis"; j.Parent = Players
__joueurs = { j }
local RS = game:GetService("ReplicatedStorage")
assert(loadstring(game:GetService("ServerScriptService").STMaisonServeur.Source, "serveur"))()
local A = RS.STMaisonRemotes.Action
local function act(...) local ok, e = A.OnServerInvoke(j, ...); if not ok then error(tostring(e)) end end
j:SetAttribute("Pieces", 999999)
act("Reclamer", 4)
local function P(i, x, z, e, r, c) act("Poser", { i = i, x = x, z = z, e = e or 0, r = r or 0, c = c }) end
for e = 0, 1 do
	for _, x in ipairs({ -8, 0, 8 }) do for _, z in ipairs({ -8, 0 }) do
		if not (e == 1 and x == -8 and z == 0) then P("plancherBois", x, z, e) end
	end end
	-- façade (z = 4), arrière (z = -12), côtés (x = ±12)
	P("murFenetre", -8, 4.5, e, 0, 3); P(e == 0 and "murPorte" or "murFenetre", 0, 4.5, e, 0, 3); P("murFenetre", 8, 4.5, e, 0, 3)
	P("murFenetre", -8, -12.5, e, 0, 3); P("mur", 0, -12.5, e, 0, 3); P("murFenetre", 8, -12.5, e, 0, 3)
	for _, sx in ipairs({ -12.5, 12.5 }) do P("murFenetre", sx, -8, e, 1, 3); P("mur", sx, 0, e, 1, 3) end
end
-- toit (au-dessus de l'étage 1 : étage 2)
for _, x in ipairs({ -8, 0, 8 }) do P("toitPente", x, -8, 2, 0, 9); P("toitPente", x, 0, 2, 2, 9) end
-- intérieur rez
P("sofa", 4, -2, 0, 2, 4); P("tele", 4, -10, 0, 0); P("tapis", 4, -5, 0, 0, 3); P("foyer", 10, -6, 0, 3)
P("tableCuisine", -6, -7, 0, 0); P("frigo", -10, -10, 0, 0); P("cuisiniere", -6, -10, 0, 0, 1); P("evier", -2, -10, 0, 0)
P("escalier", -10, -2, 0, 2); P("sapinNoel", 9, 1, 0, 0)
-- étage
P("litDouble", 6, -7, 1, 0, 7); P("tableNuit", 1, -10, 1, 0); P("commode", 6, 1, 1, 2); P("bain", -4, -8, 1, 1); P("toilette", -1, 1, 1, 2)
-- terrain
for _, x in ipairs({ -28, -20, -12, 12, 20, 28 }) do P("cloture", x, 31, 0, 0, 1) end
for z = 8, 28, 4 do P("allee", 0, z, 0) end
P("sapin", -24, -22); P("sapin", 24, -24); P("sapin", -26, 6); P("bonhomme", -14, 18); P("lampadaire", 4, 26)
P("spa", 22, -2, 0, 0); P("motoneige", 22, 16, 0, 1, 3); P("drapeau", -6, 26); P("patinoireCour", -16, -24, 0, 0); P("feuCamp", 16, 26)
P("banc", -20, 26, 0, 2, 3); P("statueMaire", 22, -24)
print("demo objets:", #workspace.SaintTabarnoucheV5.Maisons.Terrain_04:GetChildren(), "pièces dépensées:", 999999 - j:GetAttribute("Pieces"))
-- planche du catalogue (loin de la ville, y = 0, x = 2000)
local CAT = require(RS.STMaisonCatalogue)
local planche = Instance.new("Folder"); planche.Name = "Planche"; planche.Parent = workspace
local sol = Instance.new("Part"); sol.Size = Vector3.new(200, 1, 140); sol.CFrame = CFrame.new(2000 + 70, -0.5, 50); sol.Color = Color3.fromRGB(226, 222, 244); sol.Parent = planche
local col, lig = 0, 0
local derniereCat = nil
for _, o in ipairs(CAT.OBJETS) do
	if o.cat ~= derniereCat then if derniereCat then lig += 1 end; col = 0; derniereCat = o.cat end
	if col >= 10 then col = 0; lig += 1 end
	local m = CAT.construire(o, o.c)
	for _, p in ipairs(m:GetChildren()) do
		if p._props.CFrame then p._props.CFrame = CFrame.new(2000 + col * 16, 0, lig * 16) * CFrame.Angles(0, math.rad(200), 0) * p._props.CFrame end
	end
	m.Parent = planche
	col += 1
end
print("@@JSON@@" .. __export(workspace))
