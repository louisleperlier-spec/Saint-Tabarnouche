-- STMaisonServeur : terrains, construction de maison, métiers, pièces, sauvegarde.
local Players = game:GetService("Players")
local RS = game:GetService("ReplicatedStorage")
local SSS = game:GetService("ServerScriptService")
local DSS = game:GetService("DataStoreService")
local PPS = game:GetService("ProximityPromptService")

local CAT = require(RS:WaitForChild("STMaisonCatalogue"))
local REM = RS:WaitForChild("STMaisonRemotes")
local Action, Notif = REM:WaitForChild("Action"), REM:WaitForChild("Notif")
local VILLE = workspace:WaitForChild("SaintTabarnoucheV5")
local TERRAINS = VILLE:WaitForChild("Terrains")
local MAISONS = VILLE:FindFirstChild("Maisons") or Instance.new("Folder")
MAISONS.Name = "Maisons"; MAISONS.Parent = VILLE

-- Si la v3 (STServeur) est installée, c'est elle qui garde les pièces. Sinon c'est nous.
local GERER_PIECES = SSS:FindFirstChild("STServeur") == nil
local store
pcall(function() store = DSS:GetDataStore("SaintTabarnouche_v5") end)

local NIVEAUX = { "Stagiaire", "Employé", "Expert", "Chef", "Patron" }
local QUARTS_PAR_NIVEAU = 5
local ATTENTE_METIER = 20 -- secondes entre deux quarts au même emploi

local donnees = {}   -- [joueur] = { maison = {...}, n = prochain numéro, metiers = {}, charge = bool }
local terrainDe = {} -- [joueur] = Part du terrain
local derniereAction = {}

local function pieces(j) return j:GetAttribute("Pieces") or 0 end
local function ajouter(j, n) j:SetAttribute("Pieces", math.floor(pieces(j) + n)) end
local function notif(j, txt) Notif:FireClient(j, txt) end

local function terrains()
	local t = {}
	for _, p in ipairs(TERRAINS:GetChildren()) do if p:IsA("BasePart") and p:GetAttribute("Numero") then t[p:GetAttribute("Numero")] = p end end
	return t
end
local TER = terrains()

local function pancarte(num, txt)
	local p = TERRAINS:FindFirstChild(string.format("Pancarte_%02d", num))
	if not p then return end
	for _, g in ipairs(p:GetChildren()) do
		if g:IsA("SurfaceGui") then local l = g:FindFirstChildOfClass("TextLabel"); if l then l.Text = txt end end
	end
end

local function dossierTerrain(t)
	local f = MAISONS:FindFirstChild(t.Name)
	if not f then f = Instance.new("Folder"); f.Name = t.Name; f.Parent = MAISONS end
	return f
end

local function cfObjet(t, e)
	local etage = math.clamp(math.floor(e.e or 0), 0, CAT.ETAGES - 1)
	return t.CFrame * CFrame.new(e.x, t.Size.Y / 2 + etage * CAT.HAUTEUR_ETAGE, e.z) * CFrame.Angles(0, (e.r % 4) * math.pi / 2, 0)
end

local function poserModele(j, t, uid, e)
	local o = CAT.PAR_ID[e.i]; if not o then return end
	local m = CAT.construire(o, e.c)
	m.Name = o.id .. "_" .. uid
	m:SetAttribute("Uid", uid); m:SetAttribute("Proprio", j.UserId); m:SetAttribute("Objet", o.id)
	m:PivotTo(cfObjet(t, e))
	m.Parent = dossierTerrain(t)
	return m
end

local function vider(t)
	local f = MAISONS:FindFirstChild(t.Name); if f then f:ClearAllChildren() end
end

local function relacher(j)
	local t = terrainDe[j]; if not t then return end
	vider(t); t:SetAttribute("Proprio", 0)
	pancarte(t:GetAttribute("Numero"), "🏡 TERRAIN " .. t:GetAttribute("Numero") .. " · À VENDRE")
	terrainDe[j] = nil; j:SetAttribute("Terrain", nil)
end

local function reclamer(j, num)
	local t = TER[num]
	local d = donnees[j]
	if not t or not d or not d.charge then return false, "Attends une seconde, ta sauvegarde charge." end
	if (t:GetAttribute("Proprio") or 0) ~= 0 then return false, "Ce terrain appartient déjà à quelqu'un." end
	relacher(j) -- on déménage : l'ancien terrain se libère, la maison suit
	terrainDe[j] = t; t:SetAttribute("Proprio", j.UserId); j:SetAttribute("Terrain", num)
	pancarte(num, "🏠 MAISON DE " .. string.upper(j.DisplayName))
	for uid, e in pairs(d.maison) do poserModele(j, t, uid, e) end
	return true
end

local function compter(d) local n = 0; for _ in pairs(d.maison) do n += 1 end; return n end

---------------------------------------------------------------- SAUVEGARDE
local function charger(j)
	local d = { maison = {}, n = 1, metiers = {}, charge = false }
	donnees[j] = d
	local ok, data = true, nil
	if store then ok, data = pcall(function() return store:GetAsync("j_" .. j.UserId) end) end
	if not ok then
		d.erreur = true -- on ne sauvegardera pas par-dessus une sauvegarde qu'on n'a pas pu lire
		notif(j, "⚠️ Sauvegarde introuvable pour l'instant : ta maison ne sera pas sauvée cette partie.")
	end
	if type(data) == "table" then
		for _, e in ipairs(data.m or {}) do
			if CAT.PAR_ID[e.i] then d.maison[d.n] = { i = e.i, x = e.x, z = e.z, e = e.e or 0, r = e.r or 0, c = e.c }; d.n += 1 end
		end
		d.metiers = data.t or {}
	end
	if GERER_PIECES then
		j:SetAttribute("Pieces", (type(data) == "table" and data.p) or CAT.PIECES_DEPART)
	elseif j:GetAttribute("Pieces") == nil then
		task.delay(5, function() if j.Parent and j:GetAttribute("Pieces") == nil then j:SetAttribute("Pieces", CAT.PIECES_DEPART) end end)
	end
	d.charge = true
end

local function sauver(j)
	local d = donnees[j]
	if not store or not d or not d.charge or d.erreur then return end
	local liste = {}
	for _, e in pairs(d.maison) do liste[#liste + 1] = { i = e.i, x = e.x, z = e.z, e = e.e, r = e.r, c = e.c } end
	local paquet = { m = liste, t = d.metiers, v = 1 }
	if GERER_PIECES then paquet.p = pieces(j) end
	pcall(function() store:SetAsync("j_" .. j.UserId, paquet) end)
end

---------------------------------------------------------------- ACTIONS DU JOUEUR
local function etat(j)
	local d = donnees[j]
	return { pieces = pieces(j), terrain = j:GetAttribute("Terrain"), objets = d and compter(d) or 0, max = CAT.MAX_OBJETS }
end

local function nombre(v) return type(v) == "number" and v == v and v ~= math.huge and v ~= -math.huge end

local ACTIONS = {}
function ACTIONS.Etat(j) return true, etat(j) end
function ACTIONS.Reclamer(j, num)
	if not nombre(num) then return false, "?" end
	local ok, err = reclamer(j, num)
	if ok then sauver(j) end
	return ok, err or etat(j)
end
function ACTIONS.MaMaison(j)
	local t = terrainDe[j]
	local hrp = j.Character and j.Character:FindFirstChild("HumanoidRootPart")
	if not hrp then return false, "Pas de personnage." end
	if t then
		j.Character:PivotTo(t.CFrame * CFrame.new(0, 5, 38) * CFrame.Angles(0, math.pi, 0))
		return true
	end
	-- pas encore de terrain : on l'amène au premier terrain libre
	for n = 1, #TER do
		local tt = TER[n]
		if tt and (tt:GetAttribute("Proprio") or 0) == 0 then
			j.Character:PivotTo(tt.CFrame * CFrame.new(-22, 5, 40)); return true, "libre"
		end
	end
	return false, "Tous les terrains sont pris!"
end
function ACTIONS.Poser(j, e)
	local d, t = donnees[j], terrainDe[j]
	if not t then return false, "Réclame d'abord un terrain (pancarte « À VENDRE »)." end
	if type(e) ~= "table" then return false, "?" end
	local o = CAT.PAR_ID[e.i]
	if not o or not nombre(e.x) or not nombre(e.z) or not nombre(e.e) or not nombre(e.r) then return false, "?" end
	local r, et = math.floor(e.r) % 4, math.floor(e.e)
	if et < 0 or et >= CAT.ETAGES then return false, "Étage invalide." end
	local hx, hz = CAT.demiTaille(o, r)
	local demi = t.Size.X / 2
	if math.abs(e.x) + hx > demi + 0.05 or math.abs(e.z) + hz > demi + 0.05 then return false, "Ça dépasse de ton terrain." end
	if compter(d) >= CAT.MAX_OBJETS then return false, "Maximum " .. CAT.MAX_OBJETS .. " objets par maison." end
	if pieces(j) < o.prix then return false, "Il te manque " .. (o.prix - pieces(j)) .. " 🪙. Va travailler en ville!" end
	local c = nombre(e.c) and math.clamp(math.floor(e.c), 1, #CAT.COULEURS) or nil
	ajouter(j, -o.prix)
	local uid = d.n; d.n += 1
	local entree = { i = o.id, x = math.floor(e.x * 10 + 0.5) / 10, z = math.floor(e.z * 10 + 0.5) / 10, e = et, r = r, c = c }
	d.maison[uid] = entree
	poserModele(j, t, uid, entree)
	d.modifie = true
	return true, etat(j)
end
function ACTIONS.Retirer(j, uid)
	local d, t = donnees[j], terrainDe[j]
	if not t or not nombre(uid) then return false, "?" end
	local e = d.maison[uid]; if not e then return false, "Objet introuvable." end
	local o = CAT.PAR_ID[e.i]
	d.maison[uid] = nil
	local f = MAISONS:FindFirstChild(t.Name)
	if f then for _, m in ipairs(f:GetChildren()) do if m:GetAttribute("Uid") == uid then m:Destroy() end end end
	if o then ajouter(j, math.floor(o.prix * CAT.REMBOURSEMENT)) end
	d.modifie = true
	return true, etat(j)
end

Action.OnServerInvoke = function(j, quoi, arg)
	local maintenant = os.clock()
	if derniereAction[j] and maintenant - derniereAction[j] < 0.08 then return false, "Doucement!" end
	derniereAction[j] = maintenant
	local f = ACTIONS[quoi]
	if not f or not donnees[j] then return false, "?" end
	local ok, a, b = pcall(f, j, arg)
	if not ok then warn("[STMaison] " .. tostring(a)); return false, "Oups, erreur." end
	return a, b
end

---------------------------------------------------------------- PANCARTES « RÉCLAMER » + BOUTIQUES
for num, t in pairs(TER) do
	local p = TERRAINS:FindFirstChild(string.format("Pancarte_%02d", num))
	if p then
		local pr = Instance.new("ProximityPrompt"); pr.Name = "Reclamer"; pr.ActionText = "Réclamer ce terrain"; pr.ObjectText = "Terrain " .. num
		pr.HoldDuration = 0.6; pr.MaxActivationDistance = 14; pr.RequiresLineOfSight = false; pr.Parent = p
		pr.Triggered:Connect(function(j)
			if terrainDe[j] == t then notif(j, "🏠 C'est déjà ta maison! Appuie sur « Construire »."); return end
			local ok, err = reclamer(j, num)
			if ok then sauver(j); notif(j, "🎉 Terrain " .. num .. " à toi! Appuie sur « 🏠 Construire » pour bâtir ta maison."); REM.Ouvrir:FireClient(j)
			else notif(j, "❌ " .. tostring(err)) end
		end)
	end
end
for _, nom in ipairs({ "Quincaillerie", "MeublesTiGus" }) do
	local b = VILLE:FindFirstChild(nom, true)
	local porte = b and b:FindFirstChild("Porte")
	if porte then
		local pr = Instance.new("ProximityPrompt"); pr.Name = "Catalogue"; pr.ActionText = "Magasiner"; pr.ObjectText = "Catalogue de construction"
		pr.MaxActivationDistance = 12; pr.RequiresLineOfSight = false; pr.Parent = porte
		pr.Triggered:Connect(function(j)
			if terrainDe[j] then REM.Ouvrir:FireClient(j)
			else notif(j, "🏡 Réclame d'abord un terrain au sud (Terrains à bâtir), puis magasine!") end
		end)
	end
end

---------------------------------------------------------------- MÉTIERS : « Travailler »
local dernierQuart = {}
PPS.PromptTriggered:Connect(function(pr, j)
	local id = pr:GetAttribute("Metier"); if not id then return end
	local d = donnees[j]; if not d or not d.charge then return end
	dernierQuart[j] = dernierQuart[j] or {}
	local attente = ATTENTE_METIER - (os.clock() - (dernierQuart[j][id] or -999))
	if attente > 0 then notif(j, ("⏳ Pause café! Reviens travailler dans %d s."):format(math.ceil(attente))); return end
	dernierQuart[j][id] = os.clock()
	local q = (d.metiers[id] or 0) + 1
	d.metiers[id] = q
	local niveau = math.min(#NIVEAUX, 1 + math.floor((q - 1) / QUARTS_PAR_NIVEAU))
	local paye = math.floor((pr:GetAttribute("Salaire") or 20) * (1 + 0.25 * (niveau - 1)))
	ajouter(j, paye)
	local titre = NIVEAUX[niveau] .. " · " .. (pr:GetAttribute("Titre") or "Employé")
	j:SetAttribute("Emploi", titre)
	if (q - 1) % QUARTS_PAR_NIVEAU == 0 and niveau > 1 then
		notif(j, "🎉 PROMOTION! Tu es maintenant " .. titre .. " (+" .. paye .. " 🪙 par quart)")
	else
		notif(j, "💼 " .. titre .. " : +" .. paye .. " 🪙")
	end
	d.modifie = true
end)

---------------------------------------------------------------- ENTRÉES / SORTIES
Players.PlayerAdded:Connect(charger)
for _, j in ipairs(Players:GetPlayers()) do task.spawn(charger, j) end
Players.PlayerRemoving:Connect(function(j)
	sauver(j); relacher(j)
	donnees[j] = nil; derniereAction[j] = nil; dernierQuart[j] = nil
end)
task.spawn(function()
	while true do
		task.wait(60)
		for _, j in ipairs(Players:GetPlayers()) do task.spawn(sauver, j) end
	end
end)
game:BindToClose(function()
	for _, j in ipairs(Players:GetPlayers()) do task.spawn(sauver, j) end
	task.wait(3)
end)
print("✅ STMaisonServeur prêt (" .. #CAT.OBJETS .. " objets, pièces gérées ici : " .. tostring(GERER_PIECES) .. ")")
