-- STCourseServeur : la course « La Grosse Avalanche », les données du joueur, la boutique, la roue,
-- le calendrier, les missions et les caisses. (Saint-Tabarnouche v6)
local Players = game:GetService("Players")
local RS = game:GetService("ReplicatedStorage")
local SSS = game:GetService("ServerScriptService")
local DSS = game:GetService("DataStoreService")
local MPS = game:GetService("MarketplaceService")
local RunService = game:GetService("RunService")

local CFG = require(RS:WaitForChild("STCourseConfig"))
local COURSE = workspace:WaitForChild("STCourse")
local REM = RS:WaitForChild("STCourseRemotes")
local Donnees, Notif, Action, Demande = REM.Donnees, REM.Notif, REM.Action, REM.Demande
local ETAT = RS:WaitForChild("STCourseEtat")

local function maintenant() return workspace:GetServerTimeNow() end

---------------------------------------------------------------- DATES (heure du Québec)
local function dateQc(decalage)
	return os.date("!*t", os.time() + CFG.DECALAGE_HEURE * 3600 + (decalage or 0))
end
local function aujourdhui()
	local d = dateQc(); return string.format("%04d-%02d-%02d", d.year, d.month, d.day)
end
local function secondesAvantMinuit()
	local d = dateQc(); return 86400 - (d.hour * 3600 + d.min * 60 + d.sec)
end
local function jourCalendrier()   -- jusqu'à quelle case on peut ouvrir
	local d = dateQc()
	if d.month == 12 then return math.min(d.day, 25) end
	if d.month == 1 and d.day <= 7 then return 25 end
	return 0
end

---------------------------------------------------------------- DONNÉES
local store, classementV, classementN
pcall(function()
	store = DSS:GetDataStore("SaintTabarnouche_Course_v1")
	classementV = DSS:GetOrderedDataStore("STCourse_Victoires_v1")
	classementN = DSS:GetOrderedDataStore("STCourse_Niveaux_v1")
end)
local V5_PIECES = SSS:FindFirstChild("STMaisonServeur") ~= nil or SSS:FindFirstChild("STServeur") ~= nil

local STATS = { "courses", "dash", "glisse", "roue", "objets", "survieMax", "cases", "top3", "arrivees", "touches" }
local function statsVides() local t = {}; for _, s in ipairs(STATS) do t[s] = 0 end; return t end
local function defaut()
	return {
		xp = 0, niveau = 1, victoires = 0, chocolats = CFG.CHOCOLATS_DEPART, caisses = 0, clochettes = 0,
		trainees = {}, trainee = nil, roueJour = "", roueTours = 0, toursPremium = 0, cal = {},
		stats = statsVides(), jour = { date = "", stats = statsVides(), faites = {} },
		missionDep = 1, codes = {}, boostPieces = 0, boostXP = 0, bienvenueJour = "", bienvenueFin = 0,
		tuto = false, vipJour = "", pieces = nil, recus = {},
	}
end
local profils = {}      -- [joueur] = profil
local chargeOk = {}     -- [joueur] = true si on peut sauvegarder

local function fusion(d, base)
	for k, v in pairs(base) do
		if d[k] == nil then d[k] = v elseif type(v) == "table" and type(d[k]) == "table" and k ~= "trainees" and k ~= "cal" and k ~= "codes" and k ~= "recus" then fusion(d[k], v) end
	end
	return d
end

local function pieces(j) return j:GetAttribute("Pieces") or 0 end
local function ajouterPieces(j, n) j:SetAttribute("Pieces", math.floor(pieces(j) + n)) end

local function possedePasse(j, cle) return j:GetAttribute("Passe_" .. cle) == true end
local function multPieces(j, P)
	local m = 1
	if possedePasse(j, "double") then m *= 2 end
	if P.boostPieces > os.time() or (ETAT:GetAttribute("BoostServeurPieces") or 0) > maintenant() then m *= 2 end
	if P.bienvenueFin > os.time() then m *= 2 end
	return m
end
local function multXP(j, P)
	local m = 1
	if possedePasse(j, "vip") then m *= 2 end
	if P.boostXP > os.time() or (ETAT:GetAttribute("BoostServeurXP") or 0) > maintenant() then m *= 2 end
	if P.bienvenueFin > os.time() then m *= 2 end
	return m
end

-- missions du jour : 3 tirées au hasard (mais pareilles pour tout le monde) selon la date
local function missionsDuJour(date)
	local graine = 0
	for i = 1, #date do graine = (graine * 31 + string.byte(date, i)) % 2147483647 end
	local r = Random.new(graine)
	local pool = table.clone(CFG.MISSIONS_JOUR)
	local choix = {}
	for _ = 1, 3 do table.insert(choix, table.remove(pool, r:NextInteger(1, #pool))) end
	return choix
end
local function verifierJour(P)
	local d = aujourdhui()
	if P.jour.date ~= d then P.jour = { date = d, stats = statsVides(), faites = {} } end
end

local envoiPrevu = {}
local function envoyer(j)
	local P = profils[j]; if not P or envoiPrevu[j] then return end
	envoiPrevu[j] = true
	task.defer(function()
		envoiPrevu[j] = nil
		if not j.Parent or not profils[j] then return end
		verifierJour(P)
		local dispo = 0
		local jc = jourCalendrier()
		for n = 1, 25 do if not P.cal[tostring(n)] and n <= jc then dispo += 1 end end
		local toursMax = possedePasse(j, "doubleRoue") and 2 or 1
		local toursFaits = (P.roueJour == aujourdhui()) and P.roueTours or 0
		local mj = {}
		for _, m in ipairs(missionsDuJour(P.jour.date)) do
			table.insert(mj, { id = m.id, texte = m.texte, but = m.but, pieces = m.pieces, n = P.jour.stats[m.stat] or 0, faite = P.jour.faites[m.id] == true })
		end
		local md = CFG.MISSIONS_DEPART[P.missionDep]
		Donnees:FireClient(j, {
			xp = P.xp, niveau = P.niveau, xpBut = CFG.xpNiveau(P.niveau), victoires = P.victoires, courses = P.stats.courses,
			chocolats = P.chocolats, caisses = P.caisses, clochettes = P.clochettes, trainees = P.trainees, trainee = P.trainee,
			rouesRestantes = math.max(0, toursMax - toursFaits), toursPremium = P.toursPremium, cal = P.cal, jourCal = jc, casesDispo = dispo,
			missionDep = P.missionDep, missionDepN = md and (P.stats[md.stat] or 0) or 0, missionsJour = mj,
			boostPieces = math.max(0, P.boostPieces - os.time()), boostXP = math.max(0, P.boostXP - os.time()),
			bienvenue = math.max(0, P.bienvenueFin - os.time()), avantMinuit = secondesAvantMinuit(), tuto = P.tuto, codes = P.codes,
			multPieces = multPieces(j, P), multXP = multXP(j, P), statsVie = P.stats,
		})
	end)
end

local function inc(j, stat, n)
	local P = profils[j]; if not P then return end
	verifierJour(P)
	if stat == "survieMax" then
		P.stats.survieMax = math.max(P.stats.survieMax, n); P.jour.stats.survieMax = math.max(P.jour.stats.survieMax, n)
	else
		P.stats[stat] = (P.stats[stat] or 0) + (n or 1); P.jour.stats[stat] = (P.jour.stats[stat] or 0) + (n or 1)
	end
	envoyer(j)
end

local function majTag(j)
	local P = profils[j]; local ch = j.Character; if not P or not ch then return end
	local tete = ch:FindFirstChild("Head"); if not tete then return end
	local bb = tete:FindFirstChild("STTag")
	if not bb then
		bb = Instance.new("BillboardGui"); bb.Name = "STTag"; bb.Size = UDim2.fromOffset(160, 26); bb.StudsOffset = Vector3.new(0, 2.6, 0)
		bb.MaxDistance = 90; bb.Parent = tete
		local t = Instance.new("TextLabel"); t.Name = "T"; t.BackgroundTransparency = 1; t.Size = UDim2.fromScale(1, 1); t.Font = Enum.Font.FredokaOne
		t.TextScaled = true; t.TextColor3 = Color3.new(1, 1, 1); t.Parent = bb
		local s = Instance.new("UIStroke"); s.Thickness = 2; s.Parent = t
	end
	local vip = possedePasse(j, "vip")
	bb.T.Text = (vip and "⭐ VIP · " or "") .. "Niv " .. P.niveau .. "  🏆 " .. P.victoires
	bb.T.TextColor3 = vip and Color3.fromRGB(255, 210, 60) or Color3.new(1, 1, 1)
end

local function trouverTrainee(id) for _, t in ipairs(CFG.TRAINEES) do if t.id == id then return t end end end
local function appliquerTrainee(j)
	local P = profils[j]; local ch = j.Character; if not P or not ch then return end
	local hrp = ch:FindFirstChild("HumanoidRootPart"); if not hrp then return end
	for _, o in ipairs(hrp:GetChildren()) do if o.Name:sub(1, 10) == "STTrainee" then o:Destroy() end end
	local T = P.trainee and trouverTrainee(P.trainee); if not T then return end
	local a0 = Instance.new("Attachment"); a0.Name = "STTraineeA0"; a0.Position = Vector3.new(0, 0.9, 0.4); a0.Parent = hrp
	local a1 = Instance.new("Attachment"); a1.Name = "STTraineeA1"; a1.Position = Vector3.new(0, -1.2, 0.4); a1.Parent = hrp
	local tr = Instance.new("Trail"); tr.Name = "STTraineeT"; tr.Attachment0 = a0; tr.Attachment1 = a1; tr.Lifetime = 0.55
	tr.LightEmission = 0.5; tr.FaceCamera = true
	local pts = {}
	for i, c in ipairs(T.couleurs) do table.insert(pts, ColorSequenceKeypoint.new((i - 1) / math.max(1, #T.couleurs - 1), c)) end
	if #pts == 1 then table.insert(pts, ColorSequenceKeypoint.new(1, T.couleurs[1])) end
	tr.Color = ColorSequence.new(pts); tr.Transparency = NumberSequence.new(0.1, 1); tr.WidthScale = NumberSequence.new(1, 0.3)
	tr.Parent = hrp
end

---------------------------------------------------------------- RÉCOMPENSES (pièces, caisses, traînées…)
local function choisirPoids(liste)
	local total = 0; for _, e in ipairs(liste) do total += e.poids end
	local x = math.random() * total
	for i, e in ipairs(liste) do x -= e.poids; if x <= 0 then return i, e end end
	return #liste, liste[#liste]
end
local function nomTrainee(id) local t = trouverTrainee(id); return t and t.nom or id end
-- donne une récompense { type, n, id, rarete } et retourne un texte pour l'écran
local function donner(j, r)
	local P = profils[j]; if not P then return "" end
	if r.type == "pieces" then ajouterPieces(j, r.n); return "🪙 " .. r.n .. " pièces"
	elseif r.type == "chocolat" then P.chocolats += r.n; return "☕ " .. r.n .. " chocolat" .. (r.n > 1 and "s chauds" or " chaud")
	elseif r.type == "caisse" then P.caisses += r.n; return "🎁 " .. r.n .. " caisse" .. (r.n > 1 and "s" or "")
	elseif r.type == "clochettes" then P.clochettes += r.n; return "🔔 " .. r.n .. " clochettes"
	elseif r.type == "trainee" then
		local id = r.id
		if not id then
			local libres = {}
			for _, t in ipairs(CFG.TRAINEES) do if t.rarete == r.rarete and not P.trainees[t.id] then table.insert(libres, t.id) end end
			if #libres == 0 then
				local n = ({ commune = 10, rare = 20, epique = 40, legendaire = 80 })[r.rarete] or 10
				P.clochettes += n; return "🔔 " .. n .. " clochettes (traînée déjà à toi)"
			end
			id = libres[math.random(1, #libres)]
		end
		if P.trainees[id] then P.clochettes += 15; return "🔔 15 clochettes (" .. nomTrainee(id) .. " déjà à toi)" end
		P.trainees[id] = true
		if not P.trainee then P.trainee = id; appliquerTrainee(j) end
		return "✨ Traînée « " .. nomTrainee(id) .. " »"
	end
	return ""
end
local function donnerXP(j, n)
	local P = profils[j]; if not P then return end
	P.xp += n
	local monte = false
	while P.xp >= CFG.xpNiveau(P.niveau) do P.xp -= CFG.xpNiveau(P.niveau); P.niveau += 1; monte = true end
	if monte then
		Notif:FireClient(j, { type = "niveau", niveau = P.niveau })
		P.chocolats += 1
		majTag(j)
	end
end

---------------------------------------------------------------- CHARGER / SAUVER
local function sauver(j)
	local P = profils[j]; if not P or not chargeOk[j] then return end
	if not V5_PIECES then P.pieces = pieces(j) end
	if store then pcall(function() store:SetAsync("c_" .. j.UserId, P) end) end
	if classementV then pcall(function() classementV:SetAsync(tostring(j.UserId), P.victoires) end) end
	if classementN then pcall(function() classementN:SetAsync(tostring(j.UserId), P.niveau) end) end
end

local function verifierPasses(j)
	for cle, pa in pairs(CFG.PASSES) do
		local a = false
		if pa.id and pa.id > 0 then pcall(function() a = MPS:UserOwnsGamePassAsync(j.UserId, pa.id) end) end
		j:SetAttribute("Passe_" .. cle, a)
	end
end

local function charger(j)
	local data, ok = nil, true
	if store then
		ok = pcall(function() data = store:GetAsync("c_" .. j.UserId) end)
	end
	local P = fusion(type(data) == "table" and data or {}, defaut())
	profils[j] = P
	chargeOk[j] = ok
	if not V5_PIECES then
		j:SetAttribute("Pieces", P.pieces or (j:GetAttribute("Pieces") or 1000))
	elseif j:GetAttribute("Pieces") == nil then
		task.delay(6, function() if j.Parent and j:GetAttribute("Pieces") == nil then j:SetAttribute("Pieces", 1000) end end)
	end
	verifierPasses(j)
	local d = aujourdhui()
	if P.bienvenueJour ~= d then P.bienvenueJour = d; P.bienvenueFin = os.time() + CFG.BIENVENUE_MINUTES * 60 end
	if possedePasse(j, "vip") and P.vipJour ~= d then P.vipJour = d; P.chocolats += 1 end
	j:SetAttribute("Niveau", P.niveau)
	envoyer(j)
	if P.bienvenueFin > os.time() then
		Notif:FireClient(j, { type = "bienvenue", secondes = P.bienvenueFin - os.time() })
	end
	if not P.tuto then Notif:FireClient(j, { type = "tuto" }) end
end

---------------------------------------------------------------- TÉLÉPORTER
local function hrpDe(j) local ch = j.Character; return ch and ch:FindFirstChild("HumanoidRootPart") end
local function humDe(j) local ch = j.Character; return ch and ch:FindFirstChildOfClass("Humanoid") end
local function teleporter(j, pos)
	local ch = j.Character; if not ch then return end
	local hrp = hrpDe(j); if hrp then hrp.Anchored = false; hrp.AssemblyLinearVelocity = Vector3.zero end
	ch:PivotTo(CFrame.new(pos) * CFrame.Angles(0, 0, 0))
end
local function auLobby(j)
	local c = CFG.LOBBY_CENTRE
	teleporter(j, c + Vector3.new(math.random(-30, 30), 0, math.random(-20, 40)))
	j:SetAttribute("Pratique", false)
end
local function dansLobby(j)
	local hrp = hrpDe(j); if not hrp then return false end
	local p, a, b = hrp.Position, CFG.LOBBY_MIN, CFG.LOBBY_MAX
	return p.X >= a.X and p.X <= b.X and p.Y >= a.Y and p.Y <= b.Y and p.Z >= a.Z and p.Z <= b.Z
end

---------------------------------------------------------------- LES CADEAUX MYSTÈRE (objets)
local OBJETS_LISTE = {}
for id, o in pairs(CFG.OBJETS) do table.insert(OBJETS_LISTE, { id = id, poids = o.poids }) end
table.sort(OBJETS_LISTE, function(a, b) return a.id < b.id end)
local function brancherCadeau(c)
	if not c:IsA("BasePart") then return end
	local pris = false
	c.Touched:Connect(function(hit)
		if pris then return end
		local ch = hit.Parent; local j = ch and Players:GetPlayerFromCharacter(ch)
		if not j or j:GetAttribute("Objet") then return end
		local etat = j:GetAttribute("Course")
		if etat ~= "court" and not j:GetAttribute("Pratique") then return end
		pris = true
		local _, e = choisirPoids(OBJETS_LISTE)
		j:SetAttribute("Objet", e.id)
		inc(j, "objets", 1)
		Notif:FireClient(j, { type = "objetPris", objet = e.id })
		for _, o in ipairs(c:GetDescendants()) do if o:IsA("BasePart") then o.LocalTransparencyModifier = 0; o.Transparency = 1 end end
		c.Transparency = 1
		local bb = c:FindFirstChildOfClass("BillboardGui"); if bb then bb.Enabled = false end
		task.delay(5, function()
			for _, o in ipairs(c:GetDescendants()) do if o:IsA("BasePart") then o.Transparency = 0 end end
			c.Transparency = 0; if bb then bb.Enabled = true end
			pris = false
		end)
	end)
end
for _, c in ipairs(COURSE:WaitForChild("CadeauxMystere"):GetChildren()) do brancherCadeau(c) end

-- RECOMMENCER dans l'arène de pratique
for _, o in ipairs(COURSE:GetDescendants()) do
	if o:IsA("BasePart") and o:GetAttribute("RetourPratique") then
		o.Touched:Connect(function(hit)
			local j = Players:GetPlayerFromCharacter(hit.Parent)
			if j and j:GetAttribute("Pratique") then teleporter(j, CFG.PRATIQUE_DEPART) end
		end)
	end
end

---------------------------------------------------------------- LA COURSE
local coureurs = {}     -- [joueur] = { etat, debut, fin, place, arrive, chanceFin }
local ordreArrivee = 0
local T0 = 0
local porte = nil
for _, o in ipairs(COURSE:GetDescendants()) do if o:GetAttribute("PorteDepart") then porte = o end end
local placesDepart = COURSE.Piste:FindFirstChild("PlacesDepart")

local function nbEnVie()
	local n = 0
	for _, c in pairs(coureurs) do if c.etat == "court" or c.etat == "chance" then n += 1 end end
	return n
end
local function nbArrives() local n = 0; for _, c in pairs(coureurs) do if c.etat == "arrive" then n += 1 end end; return n end
local function majCompte()
	local total = 0; for _ in pairs(coureurs) do total += 1 end
	ETAT:SetAttribute("Restants", nbEnVie() + nbArrives()); ETAT:SetAttribute("Total", total)
end

local function eliminer(j, raison)
	local c = coureurs[j]; if not c or c.etat == "elimine" or c.etat == "arrive" then return end
	c.etat = "elimine"; c.fin = maintenant() - T0
	c.place = nbEnVie() + nbArrives() + 1
	j:SetAttribute("Course", "elimine")
	local hrp = hrpDe(j); if hrp then hrp.Anchored = false end
	Notif:FireClient(j, { type = "elimine", place = c.place, total = ETAT:GetAttribute("Total") or 1, raison = raison })
	majCompte()
end
local function arrive(j)
	local c = coureurs[j]; if not c or c.etat ~= "court" then return end
	ordreArrivee += 1
	c.etat = "arrive"; c.arrive = true; c.place = ordreArrivee; c.fin = maintenant() - T0
	j:SetAttribute("Course", "arrive")
	Notif:FireClient(j, { type = "arrive", place = c.place })
	Notif:FireAllClients({ type = "annonce", texte = "🏆 " .. j.DisplayName .. " a passé l'arche! (" .. c.place .. (c.place == 1 and "er" or "e") .. ")" })
	majCompte()
end
local function attraper(j)
	local c = coureurs[j]; if not c or c.etat ~= "court" then return end
	local P = profils[j]
	local hrp = hrpDe(j)
	c.etat = "chance"; c.chanceFin = maintenant() + CFG.DEUXIEME_CHANCE_SECONDES
	j:SetAttribute("Course", "chance")
	if hrp then hrp.Anchored = true end
	Notif:FireClient(j, { type = "deuxchance", restants = nbEnVie() - 1 + nbArrives(), chocolats = P and P.chocolats or 0, secondes = CFG.DEUXIEME_CHANCE_SECONDES })
end
local function sauverDeLaNeige(j)
	local c = coureurs[j]; local P = profils[j]
	if not c or c.etat ~= "chance" or not P or P.chocolats <= 0 then return false end
	P.chocolats -= 1
	c.etat = "court"; j:SetAttribute("Course", "court")
	local avZ = CFG.avalancheZ(maintenant() - T0)
	local z = math.max(avZ - CFG.DEUXIEME_CHANCE_AVANCE, CFG.ARRIVEE_Z + 12)
	local hrp = hrpDe(j)
	local x = hrp and math.clamp(hrp.Position.X, -CFG.PISTE_X + 4, CFG.PISTE_X - 4) or 0
	teleporter(j, Vector3.new(x, 4, z))
	envoyer(j)
	Notif:FireClient(j, { type = "sauve" })
	return true
end

local function placesActuelles()
	-- classement en direct : arrivés (ordre), puis ceux qui courent (le plus loin devant = mieux)
	local liste = {}
	for j, c in pairs(coureurs) do
		if c.etat == "court" or c.etat == "chance" then
			local hrp = hrpDe(j)
			table.insert(liste, { j = j, z = hrp and hrp.Position.Z or 0 })
		end
	end
	table.sort(liste, function(a, b) return a.z < b.z end)
	local base = nbArrives()
	for i, e in ipairs(liste) do e.j:SetAttribute("Place", base + i) end
	for j, c in pairs(coureurs) do if c.etat == "arrive" or c.etat == "elimine" then j:SetAttribute("Place", c.place) end end
	return liste
end

local function recompenser(j, c, total, rechercheJ)
	local P = profils[j]; if not P then return end
	local survie = math.floor(c.fin or (maintenant() - T0))
	local mP, mX = multPieces(j, P), multXP(j, P)
	local pcs = CFG.GAIN_PARTICIPATION + survie * CFG.GAIN_PAR_SECONDE
	local xp = CFG.XP_PARTICIPATION
	local cloch = CFG.CLOCHETTES_COURSE
	local place = c.place or total
	if CFG.GAIN_PLACE[place] then pcs += CFG.GAIN_PLACE[place]; xp += CFG.XP_PAR_PLACE[place]; cloch += CFG.CLOCHETTES_TOP3 end
	if c.arrive then pcs += CFG.GAIN_ARRIVEE; xp += CFG.XP_ARRIVEE end
	local recherche = false
	if rechercheJ and rechercheJ ~= j and coureurs[rechercheJ] and (coureurs[rechercheJ].place or 99) > place then
		pcs += CFG.GAIN_RECHERCHE; recherche = true
	end
	pcs *= mP; xp *= mX
	ajouterPieces(j, pcs); donnerXP(j, xp); P.clochettes += cloch
	inc(j, "courses", 1); inc(j, "survieMax", survie)
	if place <= 3 then inc(j, "top3", 1) end
	if c.arrive then inc(j, "arrivees", 1) end
	local gagne = place == 1 and (total >= 2 or c.arrive)
	if gagne then P.victoires += 1 end
	majTag(j)
	Notif:FireClient(j, { type = "resultat", place = place, total = total, pieces = pcs, xp = xp, clochettes = cloch, survie = survie,
		arrive = c.arrive == true, recherche = recherche, gagne = gagne, multPieces = mP })
	envoyer(j)
end

local function attendre(fin, verif)
	while maintenant() < fin do
		if verif and verif() then return true end
		task.wait(0.1)
	end
	return false
end

local function boucle()
	while true do
		-- 1) ATTENTE
		coureurs = {}
		ETAT:SetAttribute("Phase", "attente"); ETAT:SetAttribute("Fin", maintenant() + CFG.ATTENTE)
		ETAT:SetAttribute("Coureurs", ""); ETAT:SetAttribute("Recherche", 0)
		for _, j in ipairs(Players:GetPlayers()) do j:SetAttribute("Course", nil); j:SetAttribute("Place", nil) end
		if porte then porte.CanCollide = true; porte.Transparency = 0.45 end
		attendre(ETAT:GetAttribute("Fin"))
		local inscrits = {}
		for _, j in ipairs(Players:GetPlayers()) do
			local h = humDe(j)
			if profils[j] and h and h.Health > 0 and not j:GetAttribute("AFK") and dansLobby(j) then table.insert(inscrits, j) end
		end
		if #inscrits < CFG.JOUEURS_MIN then
			Notif:FireAllClients({ type = "annonce", texte = "⏳ Pas assez de coureurs sur la Place de la Course. On recommence!" })
			continue
		end
		-- 2) INTRO : placer les coureurs + « le plus recherché »
		ordreArrivee = 0
		local ids = {}
		local recherche, meilleur = nil, -1
		for i, j in ipairs(inscrits) do
			coureurs[j] = { etat = "court" }
			j:SetAttribute("Course", "court"); j:SetAttribute("Objet", nil)
			local place = placesDepart and placesDepart:FindFirstChild("Place" .. ((i - 1) % 12 + 1))
			local pos = place and place.Position or Vector3.new(0, 0, CFG.DEPART_Z + 10)
			teleporter(j, pos + Vector3.new(0, 3.5, (math.floor((i - 1) / 12)) * 6))
			table.insert(ids, tostring(j.UserId))
			local P = profils[j]
			local score = P and (P.victoires * 1000 + P.niveau) or 0
			if score > meilleur then meilleur = score; recherche = j end
		end
		ETAT:SetAttribute("Coureurs", table.concat(ids, ","))
		ETAT:SetAttribute("Recherche", recherche and recherche.UserId or 0)
		majCompte()
		ETAT:SetAttribute("Phase", "intro"); ETAT:SetAttribute("Fin", maintenant() + CFG.INTRO)
		attendre(ETAT:GetAttribute("Fin"))
		-- 3) COURSE
		T0 = maintenant()
		ETAT:SetAttribute("T0", T0); ETAT:SetAttribute("Phase", "course"); ETAT:SetAttribute("Fin", T0 + CFG.DUREE_MAX)
		if porte then porte.CanCollide = false; porte.Transparency = 1 end
		local total = #inscrits
		local dernierClassement = 0
		while true do
			local t = maintenant() - T0
			local avZ = CFG.avalancheZ(t)
			for j, c in pairs(coureurs) do
				if not j.Parent then
					coureurs[j] = nil
				elseif c.etat == "court" then
					local hrp, h = hrpDe(j), humDe(j)
					if not hrp or not h or h.Health <= 0 then
						eliminer(j, "tombé")
					elseif hrp.Position.Z <= CFG.ARRIVEE_Z then
						arrive(j)
					elseif hrp.Position.Z >= avZ - 1.5 or hrp.Position.Y < -40 then
						attraper(j)
					end
				elseif c.etat == "chance" and maintenant() > c.chanceFin then
					eliminer(j, "avalanche")
				end
			end
			if t - dernierClassement > 0.5 then dernierClassement = t; placesActuelles() end
			local enVie = nbEnVie()
			if enVie == 0 then break end
			if total >= 2 and enVie == 1 and nbArrives() == 0 then
				-- le dernier debout gagne!
				for j, c in pairs(coureurs) do
					if c.etat == "court" or c.etat == "chance" then
						c.etat = "arrive"; c.place = 1; c.fin = t; j:SetAttribute("Course", "arrive")
						local hrp = hrpDe(j); if hrp then hrp.Anchored = false end
						Notif:FireClient(j, { type = "arrive", place = 1, dernier = true })
						Notif:FireAllClients({ type = "annonce", texte = "👑 " .. j.DisplayName .. " est le dernier debout!" })
					end
				end
				break
			end
			if t > CFG.DUREE_MAX then
				for _, e in ipairs(placesActuelles()) do
					local c = coureurs[e.j]; c.etat = "arrive"; c.place = e.j:GetAttribute("Place"); c.fin = t
				end
				break
			end
			task.wait(0.1)
		end
		-- 4) FIN : récompenses
		placesActuelles()
		local rechercheJ = nil
		for j in pairs(coureurs) do if j.UserId == ETAT:GetAttribute("Recherche") then rechercheJ = j end end
		for j, c in pairs(coureurs) do
			if j.Parent then recompenser(j, c, total, rechercheJ) end
		end
		ETAT:SetAttribute("Phase", "fin"); ETAT:SetAttribute("Fin", maintenant() + 7)
		attendre(ETAT:GetAttribute("Fin"))
		for j in pairs(coureurs) do
			if j.Parent then
				local hrp = hrpDe(j); if hrp then hrp.Anchored = false end
				auLobby(j); j:SetAttribute("Objet", nil)
			end
		end
	end
end

---------------------------------------------------------------- ACTIONS PENDANT LA COURSE
local derniereAction = {}
Action.OnServerEvent:Connect(function(j, quoi)
	local k = tostring(j.UserId) .. tostring(quoi)
	if derniereAction[k] and os.clock() - derniereAction[k] < 0.25 then return end
	derniereAction[k] = os.clock()
	if quoi == "dash" then inc(j, "dash", 1)
	elseif quoi == "glisse" then inc(j, "glisse", 1)
	elseif quoi == "objet" then
		local o = j:GetAttribute("Objet"); if not o then return end
		j:SetAttribute("Objet", nil)
		if o == "boule" then
			-- vise le coureur juste devant
			local moi = hrpDe(j); local cible, meilleure = nil, math.huge
			if moi then
				for autre, c in pairs(coureurs) do
					local h = hrpDe(autre)
					if autre ~= j and c.etat == "court" and h then
						local d = moi.Position.Z - h.Position.Z
						if d > 0 and d < meilleure and d < 150 then meilleure = d; cible = autre end
					end
				end
			end
			if cible then
				Notif:FireClient(cible, { type = "gele", secondes = 1.5, par = j.DisplayName })
				Notif:FireClient(j, { type = "annonce", texte = "⚪ Pow! T'as gelé " .. cible.DisplayName .. "!" })
				inc(j, "touches", 1)
			else
				Notif:FireClient(j, { type = "annonce", texte = "⚪ Personne devant toi… la boule est perdue!" })
			end
		end
		Notif:FireClient(j, { type = "effet", objet = o })
	end
end)

---------------------------------------------------------------- BOUTIQUE (Robux)
local produitParId = {}
for cle, p in pairs(CFG.PRODUITS) do if p.id and p.id > 0 then produitParId[p.id] = cle end end

local function ouvrirCase(j, n)
	local P = profils[j]; if not P or P.cal[tostring(n)] then return nil end
	P.cal[tostring(n)] = true
	inc(j, "cases", 1)
	return donner(j, CFG.CALENDRIER[n])
end

local function accorder(j, cle)
	local P = profils[j]; local pr = CFG.PRODUITS[cle]; if not P or not pr then return false end
	local morceaux = {}
	if pr.caisses then table.insert(morceaux, donner(j, { type = "caisse", n = pr.caisses })) end
	if pr.chocolats then table.insert(morceaux, donner(j, { type = "chocolat", n = pr.chocolats })) end
	if pr.pieces then table.insert(morceaux, donner(j, { type = "pieces", n = pr.pieces })) end
	if pr.trainees then for _, id in ipairs(pr.trainees) do table.insert(morceaux, donner(j, { type = "trainee", id = id })) end end
	if pr.tourPremium then P.toursPremium += pr.tourPremium; table.insert(morceaux, "🎡 " .. pr.tourPremium .. " tour PREMIUM") end
	if pr.calendrierTout then
		for n = 1, 25 do local t = ouvrirCase(j, n); if t then table.insert(morceaux, t) end end
	end
	if pr.boost then
		local secondes = pr.minutes * 60
		if pr.serveur then
			local att = pr.boost == "pieces" and "BoostServeurPieces" or "BoostServeurXP"
			ETAT:SetAttribute(att, math.max(maintenant(), ETAT:GetAttribute(att) or 0) + secondes)
			Notif:FireAllClients({ type = "annonce", texte = "🎉 " .. j.DisplayName .. " offre 2X " .. (pr.boost == "pieces" and "PIÈCES" or "XP") .. " à TOUT LE SERVEUR!" })
			for _, autre in ipairs(Players:GetPlayers()) do envoyer(autre) end
		elseif pr.boost == "pieces" then P.boostPieces = math.max(os.time(), P.boostPieces) + secondes
		else P.boostXP = math.max(os.time(), P.boostXP) + secondes end
		table.insert(morceaux, "⚡ " .. pr.nom)
	end
	Notif:FireClient(j, { type = "recompense", titre = "MERCI! 🎉", lignes = morceaux })
	envoyer(j)
	task.spawn(sauver, j)
	return true
end

MPS.ProcessReceipt = function(recu)
	local j = Players:GetPlayerByUserId(recu.PlayerId)
	local cle = produitParId[recu.ProductId]
	if not j or not cle or not profils[j] then return Enum.ProductPurchaseDecision.NotProcessedYet end
	local P = profils[j]
	for _, id in ipairs(P.recus) do if id == recu.PurchaseId then return Enum.ProductPurchaseDecision.PurchaseGranted end end
	if not accorder(j, cle) then return Enum.ProductPurchaseDecision.NotProcessedYet end
	table.insert(P.recus, recu.PurchaseId); while #P.recus > 40 do table.remove(P.recus, 1) end
	return Enum.ProductPurchaseDecision.PurchaseGranted
end
MPS.PromptGamePassPurchaseFinished:Connect(function(j, id, achete)
	if not achete then return end
	for cle, pa in pairs(CFG.PASSES) do
		if pa.id == id then j:SetAttribute("Passe_" .. cle, true); Notif:FireClient(j, { type = "recompense", titre = "MERCI! 🎉", lignes = { "✅ " .. pa.nom } }) end
	end
	majTag(j); envoyer(j)
end)

---------------------------------------------------------------- DEMANDES DES MENUS
local function nettoyerCode(t) return (string.upper(tostring(t or "")):gsub("%s", "")) end
Demande.OnServerInvoke = function(j, quoi, arg)
	local P = profils[j]; if not P then return { ok = false, msg = "Chargement…" } end
	verifierJour(P)
	if quoi == "roue" then
		local premium = arg == "premium"
		if premium then
			if P.toursPremium <= 0 then return { ok = false, msg = "Pas de tour PREMIUM" } end
			P.toursPremium -= 1
		else
			local d = aujourdhui()
			if P.roueJour ~= d then P.roueJour = d; P.roueTours = 0 end
			local max = possedePasse(j, "doubleRoue") and 2 or 1
			if P.roueTours >= max then return { ok = false, msg = "Reviens demain pour un autre tour!" } end
			P.roueTours += 1
			inc(j, "roue", 1)
		end
		local i, e = choisirPoids(premium and CFG.ROUE_PREMIUM or CFG.ROUE)
		local txt = donner(j, e)
		envoyer(j)
		return { ok = true, index = i, texte = txt }
	elseif quoi == "calendrier" then
		local n = tonumber(arg)
		if not n or n < 1 or n > 25 or n ~= math.floor(n) then return { ok = false } end
		if P.cal[tostring(n)] then return { ok = false, msg = "Déjà ouverte" } end
		if n > jourCalendrier() then return { ok = false, msg = "Patience! Cette case s'ouvre le " .. n .. " décembre." } end
		local txt = ouvrirCase(j, n)
		envoyer(j)
		return { ok = true, texte = txt }
	elseif quoi == "caisse" then
		if P.caisses <= 0 then return { ok = false, msg = "Pas de caisse. Fais des missions!" } end
		P.caisses -= 1
		local _, e = choisirPoids(CFG.CAISSE)
		local txt = donner(j, e)
		envoyer(j)
		return { ok = true, texte = txt, type = e.type, rarete = e.rarete }
	elseif quoi == "equiper" then
		if arg == nil or arg == "" then P.trainee = nil elseif P.trainees[arg] then P.trainee = arg else return { ok = false } end
		appliquerTrainee(j); envoyer(j)
		return { ok = true }
	elseif quoi == "acheterTrainee" then
		local T = trouverTrainee(arg)
		if not T or T.clochettes <= 0 then return { ok = false, msg = "Pas en vente" } end
		if P.trainees[T.id] then return { ok = false, msg = "Déjà à toi" } end
		if P.clochettes < T.clochettes then return { ok = false, msg = "Pas assez de clochettes 🔔" } end
		P.clochettes -= T.clochettes
		donner(j, { type = "trainee", id = T.id })
		P.trainee = T.id; appliquerTrainee(j); envoyer(j)
		return { ok = true }
	elseif quoi == "mission" then
		if arg == "depart" then
			local m = CFG.MISSIONS_DEPART[P.missionDep]
			if not m or (P.stats[m.stat] or 0) < m.but then return { ok = false, msg = "Pas encore finie!" } end
			local lignes = { donner(j, { type = "caisse", n = m.caisses }) }
			P.missionDep += 1
			if P.missionDep > #CFG.MISSIONS_DEPART then
				local b = CFG.MISSIONS_DEPART_BONUS
				table.insert(lignes, donner(j, { type = "caisse", n = b.caisses }))
				table.insert(lignes, donner(j, { type = "pieces", n = b.pieces }))
			end
			envoyer(j)
			return { ok = true, lignes = lignes }
		else
			for _, m in ipairs(missionsDuJour(P.jour.date)) do
				if m.id == arg then
					if P.jour.faites[m.id] or (P.jour.stats[m.stat] or 0) < m.but then return { ok = false, msg = "Pas encore finie!" } end
					P.jour.faites[m.id] = true
					local txt = donner(j, { type = "pieces", n = m.pieces })
					envoyer(j)
					return { ok = true, lignes = { txt } }
				end
			end
			return { ok = false }
		end
	elseif quoi == "code" then
		local c = nettoyerCode(arg)
		local r = CFG.CODES[c]
		if not r then return { ok = false, msg = "Code invalide" } end
		if P.codes[c] then return { ok = false, msg = "Déjà utilisé" } end
		P.codes[c] = true
		local lignes = {}
		if r.pieces then table.insert(lignes, donner(j, { type = "pieces", n = r.pieces })) end
		if r.caisses then table.insert(lignes, donner(j, { type = "caisse", n = r.caisses })) end
		if r.chocolats then table.insert(lignes, donner(j, { type = "chocolat", n = r.chocolats })) end
		if r.clochettes then table.insert(lignes, donner(j, { type = "clochettes", n = r.clochettes })) end
		envoyer(j)
		return { ok = true, lignes = lignes }
	elseif quoi == "acheter" then
		local pr = CFG.PRODUITS[arg]; if not pr then return { ok = false } end
		if pr.id and pr.id > 0 then MPS:PromptProductPurchase(j, pr.id); return { ok = true, attente = true } end
		if RunService:IsStudio() then accorder(j, arg); return { ok = true, simule = true } end
		return { ok = false, msg = "Bientôt disponible!" }
	elseif quoi == "acheterPasse" then
		local pa = CFG.PASSES[arg]; if not pa then return { ok = false } end
		if possedePasse(j, arg) then return { ok = false, msg = "Tu l'as déjà!" } end
		if pa.id and pa.id > 0 then MPS:PromptGamePassPurchase(j, pa.id); return { ok = true, attente = true } end
		if RunService:IsStudio() then
			j:SetAttribute("Passe_" .. arg, true); majTag(j); envoyer(j)
			Notif:FireClient(j, { type = "recompense", titre = "MERCI! 🎉", lignes = { "✅ " .. pa.nom .. " (test Studio)" } })
			return { ok = true, simule = true }
		end
		return { ok = false, msg = "Bientôt disponible!" }
	elseif quoi == "deuxchance" then
		if arg == true then return { ok = sauverDeLaNeige(j) } end
		if coureurs[j] and coureurs[j].etat == "chance" then eliminer(j, "avalanche") end
		return { ok = true }
	elseif quoi == "afk" then
		j:SetAttribute("AFK", arg == true); return { ok = true }
	elseif quoi == "pratique" then
		if j:GetAttribute("Course") == "court" then return { ok = false, msg = "Finis ta course d'abord!" } end
		teleporter(j, CFG.PRATIQUE_DEPART); j:SetAttribute("Pratique", true); return { ok = true }
	elseif quoi == "lobby" then
		if j:GetAttribute("Course") == "court" then return { ok = false, msg = "Finis ta course d'abord!" } end
		auLobby(j); return { ok = true }
	elseif quoi == "tuto" then
		if P.tuto then return { ok = false } end
		P.tuto = true
		local lignes = { donner(j, { type = "pieces", n = 250 }), donner(j, { type = "chocolat", n = 2 }) }
		envoyer(j)
		return { ok = true, lignes = lignes }
	elseif quoi == "tutoPasser" then
		P.tuto = true; envoyer(j); return { ok = true }
	elseif quoi == "rafraichir" then
		envoyer(j); return { ok = true }
	end
	return { ok = false }
end

---------------------------------------------------------------- TABLEAUX DES MEILLEURS
local nomsCache = {}
local function nomDe(uid)
	if nomsCache[uid] then return nomsCache[uid] end
	local ok, n = pcall(function() return Players:GetNameFromUserIdAsync(uid) end)
	nomsCache[uid] = ok and n or ("#" .. uid)
	return nomsCache[uid]
end
local function remplirTableau(nom, ods, champ)
	local b = COURSE.Lobby:FindFirstChild(nom); if not b then return end
	local liste = b.TableauGui.Liste
	for _, o in ipairs(liste:GetChildren()) do if o:IsA("TextLabel") then o:Destroy() end end
	local lignes = {}
	local ok = ods and pcall(function()
		local page = ods:GetSortedAsync(false, 10):GetCurrentPage()
		for _, e in ipairs(page) do table.insert(lignes, { nom = nomDe(tonumber(e.key)), v = e.value }) end
	end)
	if not ok or #lignes == 0 then
		lignes = {}
		for j, P in pairs(profils) do table.insert(lignes, { nom = j.Name, v = P[champ] }) end
		table.sort(lignes, function(a, c) return a.v > c.v end)
	end
	for i = 1, math.min(10, #lignes) do
		local t = Instance.new("TextLabel"); t.BackgroundTransparency = 1; t.Size = UDim2.new(1, 0, 0, 52); t.Font = Enum.Font.FredokaOne
		t.TextScaled = true; t.TextXAlignment = Enum.TextXAlignment.Left; t.LayoutOrder = i
		t.TextColor3 = (i == 1 and Color3.fromRGB(230, 160, 0)) or (i == 2 and Color3.fromRGB(120, 120, 140)) or (i == 3 and Color3.fromRGB(190, 110, 40)) or Color3.fromRGB(50, 40, 80)
		t.Text = i .. ".  " .. lignes[i].nom .. "   ·   " .. lignes[i].v; t.Parent = liste
	end
end
task.spawn(function()
	while true do
		task.wait(8)
		remplirTableau("TableauVictoires", classementV, "victoires")
		remplirTableau("TableauNiveaux", classementN, "niveau")
		task.wait(82)
	end
end)

---------------------------------------------------------------- JOUEURS
local function surPersonnage(j, ch)
	task.wait(0.3)
	majTag(j); appliquerTrainee(j)
	local h = ch:WaitForChild("Humanoid", 5)
	if h then h.Died:Connect(function() if coureurs[j] and coureurs[j].etat == "court" then eliminer(j, "tombé") end end) end
end
Players.PlayerAdded:Connect(function(j)
	j.CharacterAdded:Connect(function(ch) surPersonnage(j, ch) end)
	charger(j)
	if j.Character then task.spawn(surPersonnage, j, j.Character) end
end)
for _, j in ipairs(Players:GetPlayers()) do
	task.spawn(function()
		j.CharacterAdded:Connect(function(ch) surPersonnage(j, ch) end)
		charger(j)
		if j.Character then surPersonnage(j, j.Character) end
	end)
end
Players.PlayerRemoving:Connect(function(j)
	if coureurs[j] then coureurs[j] = nil; majCompte() end
	sauver(j); profils[j] = nil; chargeOk[j] = nil
end)
game:BindToClose(function()
	for _, j in ipairs(Players:GetPlayers()) do task.spawn(sauver, j) end
	task.wait(2)
end)
task.spawn(function() while true do task.wait(120); for _, j in ipairs(Players:GetPlayers()) do sauver(j) end end end)
-- toutes les minutes : on renvoie les minuteurs (boosts, minuit)
task.spawn(function() while true do task.wait(60); for _, j in ipairs(Players:GetPlayers()) do envoyer(j) end end end)

task.spawn(boucle)
print("✅ STCourseServeur prêt : La Grosse Avalanche roule!")
