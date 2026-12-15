--[[ SAINT-TABARNOUCHE v6 — PARTIE 2 : LE CERVEAU DE LA COURSE (serveur + réglages)
  Jeu ARRÊTÉ. Colle tout dans la barre de commande → Entrée. Attends « ✅ PARTIE 2 TERMINÉE ».
  Installe : ReplicatedStorage > STCourseConfig (TOUS les chiffres), STCourseUI (le style des écrans),
             STCourseRemotes, STCourseEtat ; ServerScriptService > STCourseServeur ]]
if game:GetService("RunService"):IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
local CHS = game:GetService("ChangeHistoryService"); CHS:SetWaypoint("Avant course v6 P2")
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

if not workspace:FindFirstChild("STCourse") then error("❌ Colle d'abord la Partie 1 (la piste)!") end
installer("ModuleScript", "STCourseConfig", RS, [==========[
-- STCourseConfig : TOUS les chiffres de « La Grosse Avalanche de Saint-T ».
-- Change un chiffre ici, clique Play, c'est appliqué partout (serveur + écrans).
local C = {}

---------------------------------------------------------------- LA PISTE (doit suivre la Partie 1)
C.DEPART_Z = -760          -- ligne de départ (la course va vers -Z, vers le nord)
C.ARRIVEE_Z = -2760        -- arche d'ARRIVÉE
C.PISTE_X = 28             -- demi-largeur de la piste
C.LOBBY_CENTRE = Vector3.new(0, 3, -520)     -- Place de la Course
C.LOBBY_MIN = Vector3.new(-135, -20, -660)   -- zone du lobby (qui est dedans = inscrit)
C.LOBBY_MAX = Vector3.new(135, 80, -390)
C.PRATIQUE_DEPART = Vector3.new(235, 3, -420)  -- aréna de pratique

---------------------------------------------------------------- LE RYTHME
C.ATTENTE = 60             -- secondes entre deux courses (« PROCHAINE COURSE DANS 59 »)
C.INTRO = 6                -- « Le plus recherché » + 3-2-1
C.DUREE_MAX = 150          -- une course ne dure jamais plus que ça
C.JOUEURS_MIN = 1          -- 1 = on peut tester tout seul dans Studio

---------------------------------------------------------------- L'AVALANCHE
C.AVALANCHE_RETARD = 4     -- secondes de chance au départ
C.AVALANCHE_RECUL = 70     -- elle part à 70 studs derrière la ligne
C.AVALANCHE_V0 = 18        -- vitesse de départ (studs/s)
C.AVALANCHE_ACCEL = 0.45   -- elle accélère de ça chaque seconde
C.AVALANCHE_VMAX = 44      -- plus vite que la vitesse max d'un coureur (40) : il FAUT dasher

-- Position de l'avalanche à un temps t depuis le départ (le serveur ET l'écran utilisent la même formule)
function C.avalancheZ(t)
	local z0 = C.DEPART_Z + C.AVALANCHE_RECUL
	if t <= C.AVALANCHE_RETARD then return z0 end
	local s = t - C.AVALANCHE_RETARD
	local tMax = (C.AVALANCHE_VMAX - C.AVALANCHE_V0) / C.AVALANCHE_ACCEL
	local d
	if s <= tMax then
		d = C.AVALANCHE_V0 * s + 0.5 * C.AVALANCHE_ACCEL * s * s
	else
		d = C.AVALANCHE_V0 * tMax + 0.5 * C.AVALANCHE_ACCEL * tMax * tMax + C.AVALANCHE_VMAX * (s - tMax)
	end
	return math.max(z0 - d, C.ARRIVEE_Z + 4)
end

---------------------------------------------------------------- LA VITESSE DU COUREUR (élan)
C.VITESSE_BASE = 18        -- WalkSpeed au départ
C.VITESSE_MAX = 40         -- élan au maximum
C.ELAN_GAIN = 2.2          -- vitesse gagnée par seconde quand tu cours sans rien frapper
C.ELAN_PERTE_OBSTACLE = 0.45  -- frapper un obstacle = tu gardes 45 % de ton élan
C.DASH_BONUS = 34          -- poussée du dash
C.DASH_DUREE = 0.45
C.DASH_RECHARGE = 2.5
C.GLISSE_DUREE = 0.9
C.GLISSE_RECHARGE = 1.2
C.SAUT = 52                -- JumpPower pendant la course

---------------------------------------------------------------- LES OBJETS (cadeaux mystère sur la piste)
C.OBJETS = {
	pelle = { nom = "Pelle à neige", emoji = "🪣", desc = "Bloque le prochain obstacle", poids = 30 },
	cafe = { nom = "Café Tabarnouche", emoji = "☕", desc = "+14 de vitesse pendant 3 s", poids = 30 },
	boule = { nom = "Boule de neige", emoji = "⚪", desc = "Gèle le coureur devant toi 1,5 s", poids = 25 },
	raquettes = { nom = "Raquettes", emoji = "🎿", desc = "Super saut", poids = 15 },
}

---------------------------------------------------------------- LES RÉCOMPENSES D'UNE COURSE
C.GAIN_PARTICIPATION = 20
C.GAIN_PAR_SECONDE = 1      -- pièces par seconde survécue
C.GAIN_PLACE = { 150, 100, 75 }   -- 1er, 2e, 3e
C.GAIN_ARRIVEE = 60          -- avoir passé l'arche
C.GAIN_RECHERCHE = 100       -- dépasser « le plus recherché »
C.XP_PARTICIPATION = 10
C.XP_PAR_PLACE = { 60, 40, 30 }
C.XP_ARRIVEE = 25
C.CLOCHETTES_COURSE = 1
C.CLOCHETTES_TOP3 = 3
function C.xpNiveau(niv) return 80 + niv * 40 end   -- XP pour passer au niveau suivant

---------------------------------------------------------------- BIENVENUE (2X les 15 premières minutes de la journée)
C.BIENVENUE_MINUTES = 15
C.DECALAGE_HEURE = -5        -- heure du Québec (UTC-5) pour « minuit »

---------------------------------------------------------------- DEUXIÈME CHANCE
C.CHOCOLATS_DEPART = 1
C.DEUXIEME_CHANCE_SECONDES = 5
C.DEUXIEME_CHANCE_AVANCE = 55   -- on te remet 55 studs devant l'avalanche

---------------------------------------------------------------- LES TRAÎNÉES (cosmétiques)
-- rarete : commune / rare / epique / legendaire ; clochettes = prix dans la boutique des clochettes (0 = pas en vente)
C.TRAINEES = {
	{ id = "flocons", nom = "Flocons", couleurs = { Color3.fromRGB(255, 255, 255), Color3.fromRGB(150, 210, 255) }, rarete = "commune", clochettes = 10 },
	{ id = "sapin", nom = "Sapin de Noël", couleurs = { Color3.fromRGB(40, 160, 80), Color3.fromRGB(220, 40, 50) }, rarete = "commune", clochettes = 15 },
	{ id = "erable", nom = "Sirop d'érable", couleurs = { Color3.fromRGB(240, 150, 40), Color3.fromRGB(120, 60, 20) }, rarete = "rare", clochettes = 25 },
	{ id = "fleurdelise", nom = "Fleurdelisé", couleurs = { Color3.fromRGB(0, 60, 200), Color3.fromRGB(255, 255, 255) }, rarete = "rare", clochettes = 30 },
	{ id = "poutine", nom = "Poutine", couleurs = { Color3.fromRGB(250, 220, 120), Color3.fromRGB(110, 60, 30) }, rarete = "rare", clochettes = 0 },
	{ id = "macaroni", nom = "Macaroni DY28", couleurs = { Color3.fromRGB(255, 200, 40), Color3.fromRGB(255, 140, 0) }, rarete = "epique", clochettes = 60 },
	{ id = "lutin", nom = "Petit lutin", couleurs = { Color3.fromRGB(60, 200, 90), Color3.fromRGB(255, 80, 80), Color3.fromRGB(255, 255, 255) }, rarete = "epique", clochettes = 0 },
	{ id = "aurore", nom = "Aurore boréale", couleurs = { Color3.fromRGB(60, 255, 170), Color3.fromRGB(80, 120, 255), Color3.fromRGB(200, 80, 255) }, rarete = "legendaire", clochettes = 0 },
	{ id = "arcenciel", nom = "Arc-en-ciel de Saint-T", couleurs = { Color3.fromRGB(255, 70, 70), Color3.fromRGB(255, 210, 60), Color3.fromRGB(70, 220, 120), Color3.fromRGB(70, 140, 255), Color3.fromRGB(190, 80, 255) }, rarete = "legendaire", clochettes = 0 },
}
C.COULEUR_RARETE = {
	commune = Color3.fromRGB(170, 180, 200), rare = Color3.fromRGB(70, 150, 255),
	epique = Color3.fromRGB(190, 80, 255), legendaire = Color3.fromRGB(255, 190, 40),
}

---------------------------------------------------------------- LA CAISSE CADEAU (ce qu'il y a dedans)
C.CAISSE = {
	{ type = "pieces", n = 150, poids = 34 },
	{ type = "pieces", n = 400, poids = 18 },
	{ type = "chocolat", n = 1, poids = 16 },
	{ type = "clochettes", n = 5, poids = 14 },
	{ type = "trainee", rarete = "commune", poids = 9 },
	{ type = "trainee", rarete = "rare", poids = 6 },
	{ type = "trainee", rarete = "epique", poids = 2.5 },
	{ type = "trainee", rarete = "legendaire", poids = 0.5 },
}

---------------------------------------------------------------- LA ROUE DU JOUR (8 pointes, dans l'ordre du cercle)
C.ROUE = {
	{ type = "pieces", n = 500, texte = "500", couleur = Color3.fromRGB(240, 90, 170), poids = 5 },
	{ type = "pieces", n = 50, texte = "50", couleur = Color3.fromRGB(235, 70, 70), poids = 22 },
	{ type = "pieces", n = 100, texte = "100", couleur = Color3.fromRGB(245, 150, 50), poids = 20 },
	{ type = "caisse", n = 1, texte = "CAISSE", couleur = Color3.fromRGB(250, 210, 60), poids = 10 },
	{ type = "pieces", n = 150, texte = "150", couleur = Color3.fromRGB(80, 190, 90), poids = 16 },
	{ type = "chocolat", n = 1, texte = "CHOCO", couleur = Color3.fromRGB(80, 190, 240), poids = 9 },
	{ type = "pieces", n = 250, texte = "250", couleur = Color3.fromRGB(70, 100, 230), poids = 11 },
	{ type = "caisse", n = 1, texte = "CAISSE", couleur = Color3.fromRGB(150, 80, 230), poids = 7 },
}
C.ROUE_PREMIUM = {
	{ type = "pieces", n = 5000, texte = "5000", couleur = Color3.fromRGB(255, 190, 40), poids = 4 },
	{ type = "pieces", n = 1000, texte = "1000", couleur = Color3.fromRGB(235, 70, 70), poids = 24 },
	{ type = "caisse", n = 3, texte = "3 CAISSES", couleur = Color3.fromRGB(150, 80, 230), poids = 18 },
	{ type = "chocolat", n = 3, texte = "3 CHOCOS", couleur = Color3.fromRGB(80, 190, 240), poids = 16 },
	{ type = "pieces", n = 2000, texte = "2000", couleur = Color3.fromRGB(245, 150, 50), poids = 14 },
	{ type = "trainee", rarete = "epique", texte = "ÉPIQUE", couleur = Color3.fromRGB(190, 80, 255), poids = 10 },
	{ type = "clochettes", n = 40, texte = "40 🔔", couleur = Color3.fromRGB(80, 190, 90), poids = 10 },
	{ type = "trainee", rarete = "legendaire", texte = "LÉGENDE", couleur = Color3.fromRGB(255, 120, 200), poids = 4 },
}

---------------------------------------------------------------- LE CALENDRIER DE L'AVENT (case = jour de décembre)
C.CALENDRIER = {}
for jour = 1, 25 do C.CALENDRIER[jour] = { type = "pieces", n = 100 + jour * 20 } end
C.CALENDRIER[3] = { type = "chocolat", n = 2 }
C.CALENDRIER[6] = { type = "trainee", id = "poutine" }
C.CALENDRIER[9] = { type = "clochettes", n = 15 }
C.CALENDRIER[12] = { type = "caisse", n = 2 }
C.CALENDRIER[15] = { type = "chocolat", n = 3 }
C.CALENDRIER[18] = { type = "clochettes", n = 25 }
C.CALENDRIER[19] = { type = "caisse", n = 5 }            -- 19 déc = SORTIE DU JEU
C.CALENDRIER[21] = { type = "clochettes", n = 30 }
C.CALENDRIER[22] = { type = "caisse", n = 3 }
C.CALENDRIER[24] = { type = "trainee", id = "lutin" }
C.CALENDRIER[25] = { type = "trainee", id = "aurore" }
-- l'ordre mélangé des cases sur l'écran (comme un vrai calendrier) ; 25 = la grosse case du milieu
C.ORDRE_CASES = { 7, 18, 3, 22, 11, 14, 1, 9, 24, 16, 5, 20, 13, 2, 17, 8, 23, 10, 19, 6, 12, 4, 21, 15 }

---------------------------------------------------------------- LES MISSIONS DE DÉPART (8, une à la fois)
C.MISSIONS_DEPART = {
	{ id = "course1", texte = "Joue ta première course", stat = "courses", but = 1, caisses = 1 },
	{ id = "dash", texte = "Fais 10 dash", stat = "dash", but = 10, caisses = 1 },
	{ id = "glisse", texte = "Glisse 10 fois", stat = "glisse", but = 10, caisses = 1 },
	{ id = "roue", texte = "Tourne la roue du jour", stat = "roue", but = 1, caisses = 1 },
	{ id = "objets", texte = "Ramasse 5 cadeaux mystère", stat = "objets", but = 5, caisses = 1 },
	{ id = "survie", texte = "Survis 60 secondes", stat = "survieMax", but = 60, caisses = 1 },
	{ id = "calendrier", texte = "Ouvre une case du calendrier", stat = "cases", but = 1, caisses = 1 },
	{ id = "top3", texte = "Finis dans le top 3", stat = "top3", but = 1, caisses = 2 },
}
C.MISSIONS_DEPART_BONUS = { caisses = 5, pieces = 1000 }
-- après les 8 : 3 missions du jour, tirées dans cette liste (changent à minuit)
C.MISSIONS_JOUR = {
	{ id = "j_courses", texte = "Joue 5 courses", stat = "courses", but = 5, pieces = 300 },
	{ id = "j_dash", texte = "Fais 30 dash", stat = "dash", but = 30, pieces = 200 },
	{ id = "j_glisse", texte = "Glisse 25 fois", stat = "glisse", but = 25, pieces = 200 },
	{ id = "j_arrivee", texte = "Passe l'arche d'arrivée 2 fois", stat = "arrivees", but = 2, pieces = 400 },
	{ id = "j_objets", texte = "Ramasse 10 cadeaux mystère", stat = "objets", but = 10, pieces = 250 },
	{ id = "j_top3", texte = "Finis 2 fois dans le top 3", stat = "top3", but = 2, pieces = 500 },
	{ id = "j_boules", texte = "Touche 3 coureurs avec une boule", stat = "touches", but = 3, pieces = 300 },
	{ id = "j_survie", texte = "Survis 90 secondes", stat = "survieMax", but = 90, pieces = 350 },
}

---------------------------------------------------------------- CODES (onglet CODES de la boutique)
C.CODES = {
	SAINTT = { pieces = 500 },
	DY28 = { caisses = 2 },
	NOEL2026 = { chocolats = 3 },
	AVALANCHE = { clochettes = 20 },
}

---------------------------------------------------------------- ROBUX
-- Mets ici les numéros (ID) de tes Produits de développeur et Passes (voir le LISEZ-MOI, étape 7).
-- 0 = pas encore créé : dans Studio l'achat est simulé (gratuit) pour tester ; en ligne le bouton dit « Bientôt ».
C.PRODUITS = {
	offreJour = { id = 0, robux = 39, nom = "Offre du jour", caisses = 2 },
	offreMega = { id = 0, robux = 79, nom = "Méga offre du jour", caisses = 4, chocolats = 3 },
	packTrainees = { id = 0, robux = 59, nom = "Pack de traînées", trainees = { "erable", "fleurdelise", "macaroni" } },
	pieces15 = { id = 0, robux = 9, nom = "2X pièces 15 min", boost = "pieces", minutes = 15 },
	pieces30 = { id = 0, robux = 15, nom = "2X pièces 30 min", boost = "pieces", minutes = 30 },
	pieces60 = { id = 0, robux = 25, nom = "2X pièces 1 h", boost = "pieces", minutes = 60 },
	xp15 = { id = 0, robux = 9, nom = "2X XP 15 min", boost = "xp", minutes = 15 },
	xp30 = { id = 0, robux = 15, nom = "2X XP 30 min", boost = "xp", minutes = 30 },
	xp60 = { id = 0, robux = 25, nom = "2X XP 1 h", boost = "xp", minutes = 60 },
	serveurPieces15 = { id = 0, robux = 49, nom = "2X pièces pour TOUT LE SERVEUR 15 min", boost = "pieces", minutes = 15, serveur = true },
	serveurPieces30 = { id = 0, robux = 79, nom = "2X pièces pour TOUT LE SERVEUR 30 min", boost = "pieces", minutes = 30, serveur = true },
	serveurPieces60 = { id = 0, robux = 129, nom = "2X pièces pour TOUT LE SERVEUR 1 h", boost = "pieces", minutes = 60, serveur = true },
	serveurXp15 = { id = 0, robux = 49, nom = "2X XP pour TOUT LE SERVEUR 15 min", boost = "xp", minutes = 15, serveur = true },
	serveurXp30 = { id = 0, robux = 79, nom = "2X XP pour TOUT LE SERVEUR 30 min", boost = "xp", minutes = 30, serveur = true },
	serveurXp60 = { id = 0, robux = 129, nom = "2X XP pour TOUT LE SERVEUR 1 h", boost = "xp", minutes = 60, serveur = true },
	chocolat1 = { id = 0, robux = 19, nom = "1 chocolat chaud", chocolats = 1 },
	chocolat5 = { id = 0, robux = 79, nom = "5 chocolats chauds", chocolats = 5 },
	piecesP = { id = 0, robux = 29, nom = "Sac de 1 000 pièces", pieces = 1000 },
	piecesM = { id = 0, robux = 99, nom = "Coffre de 5 000 pièces", pieces = 5000 },
	piecesG = { id = 0, robux = 249, nom = "Banque de 15 000 pièces", pieces = 15000 },
	rouePremium = { id = 0, robux = 25, nom = "1 tour de roue PREMIUM", tourPremium = 1 },
	calendrierTout = { id = 0, robux = 399, nom = "Ouvre toutes les cases", calendrierTout = true },
}
C.PASSES = {
	double = { id = 0, robux = 99, nom = "2X pièces pour toujours" },
	doubleRoue = { id = 0, robux = 49, nom = "Double tour (2 tours gratuits par jour)" },
	vip = { id = 0, robux = 199, nom = "VIP : 2X XP + tag doré + 1 chocolat chaud par jour" },
}

---------------------------------------------------------------- SONS (optionnel : colle un ID de la Boutique des créateurs)
C.SONS = {
	avalanche = "",   -- ex. "rbxassetid://1234567"
	depart = "",
	elimine = "",
	recompense = "",
}

return C
]==========])
installer("ModuleScript", "STCourseUI", RS, [==========[
-- STCourseUI : le style des écrans de Saint-Tabarnouche (fenêtres enneigées, gros boutons, textes contour noir).
-- Utilisé par STCourseClient et STCourseMenus.
local TweenService = game:GetService("TweenService")
local U = {}
local function rgb(r, g, b) return Color3.fromRGB(r, g, b) end
U.rgb = rgb
U.C = {
	fond = rgb(34, 22, 68), fond2 = rgb(56, 38, 108), fond3 = rgb(80, 56, 150),
	violet = rgb(130, 76, 230), bleu = rgb(56, 140, 245), cyan = rgb(70, 200, 230), vert = rgb(70, 200, 90),
	rouge = rgb(235, 64, 80), jaune = rgb(255, 196, 40), orange = rgb(250, 140, 40), rose = rgb(240, 90, 180),
	turquoise = rgb(40, 190, 170), blanc = rgb(255, 255, 255), noir = rgb(24, 18, 40), neige = rgb(244, 246, 255),
	gris = rgb(60, 56, 80),
}
U.TITRE = Enum.Font.LuckiestGuy
U.POLICE = Enum.Font.FredokaOne
U.ROBUX = utf8.char(0xE002)   -- le petit logo Robux dans les textes Roblox

function U.coin(o, r) local c = Instance.new("UICorner"); c.CornerRadius = UDim.new(0, r or 12); c.Parent = o; return c end
function U.contour(o, ep, coul)
	local s = Instance.new("UIStroke"); s.Thickness = ep or 3; s.Color = coul or U.C.noir; s.ApplyStrokeMode = Enum.ApplyStrokeMode.Border; s.Parent = o; return s
end
-- dégradé 2 couleurs (Roblox MULTIPLIE le dégradé par la couleur de fond : on met donc le fond/texte en blanc)
function U.degrade(o, c1, c2, rot)
	if o:IsA("TextLabel") then o.TextColor3 = Color3.new(1, 1, 1) else o.BackgroundColor3 = Color3.new(1, 1, 1) end
	local g = Instance.new("UIGradient"); g.Color = ColorSequence.new(c1, c2); g.Rotation = rot or 90; g.Parent = o; return g
end
-- ombrage (haut clair, bas plus foncé) qui marche avec n'importe quelle couleur, même si elle change
function U.ombrage(o)
	local g = Instance.new("UIGradient"); g.Color = ColorSequence.new(Color3.new(1, 1, 1), Color3.fromRGB(178, 178, 190)); g.Rotation = 90; g.Parent = o; return g
end
function U.plusFonce(c, f) f = f or 0.7; return Color3.new(c.R * f, c.G * f, c.B * f) end
function U.plusPale(c, f) f = f or 0.35; return c:Lerp(Color3.new(1, 1, 1), f) end

-- texte blanc, contour noir (comme les titres des vidéos Saint-T)
function U.texte(parent, props, epContour)
	local t = Instance.new("TextLabel")
	t.BackgroundTransparency = 1; t.Font = U.POLICE; t.TextScaled = true; t.TextColor3 = U.C.blanc
	t.Size = UDim2.fromScale(1, 1); t.Text = ""
	for k, v in pairs(props or {}) do (t :: any)[k] = v end
	local s = Instance.new("UIStroke"); s.Thickness = epContour or 2.5; s.Color = U.C.noir; s.Parent = t
	t.Parent = parent
	return t
end
function U.titre(parent, props, ep)
	local t = U.texte(parent, props, ep or 4)
	t.Font = U.TITRE
	return t
end
function U.emoji(parent, e, props)
	local t = Instance.new("TextLabel"); t.BackgroundTransparency = 1; t.Font = U.POLICE; t.TextScaled = true; t.Text = e
	t.Size = UDim2.fromScale(1, 1)
	for k, v in pairs(props or {}) do (t :: any)[k] = v end
	t.Parent = parent
	return t
end

-- petit « pop » quand ça apparaît
function U.pop(o, depart)
	local sc = o:FindFirstChildOfClass("UIScale")
	if not sc then sc = Instance.new("UIScale"); sc.Parent = o end
	local base = sc:GetAttribute("Base") or 1
	sc.Scale = base * (depart or 0.6)
	TweenService:Create(sc, TweenInfo.new(0.35, Enum.EasingStyle.Back, Enum.EasingDirection.Out), { Scale = base }):Play()
end
-- échelle de base (téléphone) qui reste compatible avec U.pop
function U.echelle(o, s)
	local sc = o:FindFirstChildOfClass("UIScale")
	if not sc then sc = Instance.new("UIScale"); sc.Parent = o end
	sc:SetAttribute("Base", s); sc.Scale = s
end
function U.tween(o, t, props, style)
	local tw = TweenService:Create(o, TweenInfo.new(t, style or Enum.EasingStyle.Quad, Enum.EasingDirection.Out), props); tw:Play(); return tw
end

-- gros bouton « bonbon » avec une ombre dessous (effet 3D) ; retourne le bouton et son texte
function U.bouton(parent, txt, coul, props, police)
	local b = Instance.new("TextButton"); b.AutoButtonColor = false; b.Text = ""; b.BackgroundColor3 = coul
	b.Size = UDim2.fromOffset(160, 48)
	for k, v in pairs(props or {}) do (b :: any)[k] = v end
	U.coin(b, 14); U.contour(b, 3)
	U.ombrage(b)
	local bas = Instance.new("Frame"); bas.Name = "Bas"; bas.BackgroundColor3 = U.plusFonce(coul, 0.6); bas.BackgroundTransparency = 0.2
	bas.Size = UDim2.new(1, -10, 0, 5); bas.AnchorPoint = Vector2.new(0.5, 1); bas.Position = UDim2.new(0.5, 0, 1, -2); bas.BorderSizePixel = 0; bas.Parent = b
	U.coin(bas, 3)
	local reflet = Instance.new("Frame"); reflet.Name = "Reflet"; reflet.BackgroundColor3 = U.C.blanc; reflet.BackgroundTransparency = 0.75
	reflet.Size = UDim2.new(1, -16, 0.28, 0); reflet.Position = UDim2.new(0, 8, 0, 4); reflet.BorderSizePixel = 0; reflet.Parent = b
	U.coin(reflet, 8)
	local t = U.texte(b, { Text = txt, Size = UDim2.new(1, -14, 1, -10), Position = UDim2.fromOffset(7, 5), ZIndex = b.ZIndex + 1 }, 2.5)
	if police then t.Font = police end
	local sc = Instance.new("UIScale"); sc.Parent = b
	b.Parent = parent
	b.MouseButton1Down:Connect(function() U.tween(sc, 0.08, { Scale = 0.93 }) end)
	b.MouseButton1Up:Connect(function() U.tween(sc, 0.15, { Scale = 1 }, Enum.EasingStyle.Back) end)
	b.MouseLeave:Connect(function() U.tween(sc, 0.15, { Scale = 1 }) end)
	return b, t
end

-- pastille rouge « ! » ou nombre sur un bouton
function U.pastille(parent, txt)
	local p = parent:FindFirstChild("Pastille")
	if not p then
		p = Instance.new("Frame"); p.Name = "Pastille"; p.BackgroundColor3 = U.C.rouge; p.Size = UDim2.fromOffset(24, 24)
		p.AnchorPoint = Vector2.new(0.5, 0.5); p.Position = UDim2.new(1, -4, 0, 4); p.ZIndex = 20; p.Parent = parent
		U.coin(p, 12); U.contour(p, 2, U.C.blanc)
		U.texte(p, { Name = "T", Size = UDim2.new(1, -6, 1, -6), Position = UDim2.fromOffset(3, 3), ZIndex = 21 }, 1.5)
	end
	p.Visible = txt ~= nil and txt ~= "" and txt ~= "0"
	if p.Visible then (p :: any).T.Text = tostring(txt) end
	return p
end

-- capuchon de neige qui « coule » sur le haut d'une fenêtre
function U.neige(parent, zi)
	local cap = Instance.new("Frame"); cap.Name = "Neige"; cap.BackgroundColor3 = U.C.neige; cap.Size = UDim2.new(1, 16, 0, 22)
	cap.Position = UDim2.fromOffset(-8, -10); cap.ZIndex = zi or 8; cap.BorderSizePixel = 0; cap.Parent = parent
	U.coin(cap, 11)
	local st = Instance.new("UIStroke"); st.Thickness = 2; st.Color = U.rgb(190, 196, 235); st.Parent = cap
	local r = Random.new(7)
	for i = 1, 9 do
		local d = Instance.new("Frame"); d.BackgroundColor3 = U.C.neige; d.BorderSizePixel = 0; d.ZIndex = cap.ZIndex
		local w = r:NextInteger(10, 22)
		d.Size = UDim2.fromOffset(w, r:NextInteger(14, 26)); d.Position = UDim2.new(i / 10, -w / 2, 0, 10); d.Parent = cap
		U.coin(d, w // 2)
	end
	return cap
end

-- FENÊTRE : titre + emoji, entête de couleur rayée, X rouge, neige sur le dessus
-- retourne { cadre, contenu, entete, titre, fermer }
U.fenetres = {}
function U.fenetre(gui, nom, titre, emoji, coul, largeur, hauteur)
	local f = Instance.new("Frame"); f.Name = "Fenetre_" .. nom; f.AnchorPoint = Vector2.new(0.5, 0.5); f.Position = UDim2.fromScale(0.5, 0.53)
	f.Size = UDim2.fromOffset(largeur, hauteur); f.BackgroundColor3 = U.plusFonce(coul, 0.42); f.Visible = false; f.ZIndex = 5; f.Parent = gui
	U.coin(f, 22); U.contour(f, 4)
	U.degrade(f, U.plusFonce(coul, 0.5), U.plusFonce(coul, 0.28), 90)
	local lim = Instance.new("UISizeConstraint"); lim.MaxSize = Vector2.new(largeur, hauteur); lim.Parent = f
	local ent = Instance.new("Frame"); ent.Name = "Entete"; ent.BackgroundColor3 = coul; ent.Size = UDim2.new(1, 0, 0, 74); ent.ZIndex = 6; ent.Parent = f
	U.coin(ent, 22)
	local g = U.degrade(ent, U.plusPale(coul, 0.2), coul, 0)
	g.Transparency = NumberSequence.new(0)
	-- rayures diagonales
	for i = 0, 5 do
		local r = Instance.new("Frame"); r.BackgroundColor3 = U.C.blanc; r.BackgroundTransparency = 0.86; r.BorderSizePixel = 0; r.ZIndex = 6
		r.Size = UDim2.new(0, 26, 1.4, 0); r.Position = UDim2.new(0.42 + i * 0.1, 0, -0.2, 0); r.Rotation = 24; r.Parent = ent
	end
	ent.ClipsDescendants = true
	local bas = Instance.new("Frame"); bas.BackgroundColor3 = coul; bas.BorderSizePixel = 0; bas.Size = UDim2.new(1, 0, 0, 20); bas.Position = UDim2.new(0, 0, 0, 56); bas.ZIndex = 6; bas.Parent = f
	U.neige(f, 9)
	local ico = U.emoji(f, emoji, { Size = UDim2.fromOffset(78, 78), Position = UDim2.fromOffset(10, -18), ZIndex = 12, Rotation = -8 })
	local t = U.titre(f, { Text = titre, Size = UDim2.new(0.6, 0, 0, 54), Position = UDim2.fromOffset(92, 12), TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 12 }, 4)
	local x = U.bouton(f, "X", U.C.rouge, { Size = UDim2.fromOffset(54, 54), AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -12, 0, 8), ZIndex = 13 }, U.TITRE)
	local contenu = Instance.new("Frame"); contenu.Name = "Contenu"; contenu.BackgroundTransparency = 1; contenu.Position = UDim2.fromOffset(16, 86)
	contenu.Size = UDim2.new(1, -32, 1, -100); contenu.ZIndex = 6; contenu.Parent = f
	local W = { cadre = f, contenu = contenu, entete = ent, titre = t, icone = ico, fermer = x, nom = nom }
	function W.ouvrir()
		for _, autre in pairs(U.fenetres) do if autre ~= W and autre.cadre.Visible then autre.cadre.Visible = false end end
		f.Visible = true; U.pop(f, 0.7)
		if W.surOuvrir then W.surOuvrir() end
	end
	function W.fermerFenetre() f.Visible = false; if W.surFermer then W.surFermer() end end
	x.MouseButton1Click:Connect(W.fermerFenetre)
	U.fenetres[nom] = W
	return W
end

-- onglets (comme CALENDRIER | CLOCHETTES | CODES)
function U.onglets(parent, liste, quand)
	local barre = Instance.new("Frame"); barre.BackgroundTransparency = 1; barre.Size = UDim2.new(1, 0, 0, 40); barre.ZIndex = 7; barre.Parent = parent
	local l = Instance.new("UIListLayout"); l.FillDirection = Enum.FillDirection.Horizontal; l.Padding = UDim.new(0, 6); l.Parent = barre
	local boutons = {}
	local function choisir(id)
		for k, b in pairs(boutons) do
			local actif = k == id
			b.BackgroundColor3 = actif and U.C.blanc or U.C.noir
			b.T.TextColor3 = actif and U.C.noir or U.C.blanc
		end
		quand(id)
	end
	for i, o in ipairs(liste) do
		local b = Instance.new("TextButton"); b.AutoButtonColor = false; b.Text = ""; b.LayoutOrder = i; b.ZIndex = 7
		b.Size = UDim2.fromOffset(o.largeur or 150, 38); b.BackgroundColor3 = U.C.noir; b.Parent = barre
		U.coin(b, 6); U.contour(b, 2, U.C.blanc)
		local t = Instance.new("TextLabel"); t.Name = "T"; t.BackgroundTransparency = 1; t.Size = UDim2.new(1, -12, 1, -10); t.Position = UDim2.fromOffset(6, 5)
		t.Font = U.POLICE; t.TextScaled = true; t.Text = o.texte; t.TextColor3 = U.C.blanc; t.ZIndex = 8; t.Parent = b
		b.MouseButton1Click:Connect(function() choisir(o.id) end)
		boutons[o.id] = b
	end
	return choisir, barre
end

function U.fmt(n)
	n = math.floor(n or 0)
	local s = tostring(math.abs(n)); local r = s:reverse():gsub("(%d%d%d)", "%1 "):reverse()
	r = r:gsub("^ ", "")
	return (n < 0 and "-" or "") .. r
end
function U.temps(s)
	s = math.max(0, math.floor(s))
	local h, m, sec = s // 3600, (s % 3600) // 60, s % 60
	if h > 0 then return string.format("%02d:%02d:%02d", h, m, sec) end
	return string.format("%d:%02d", m, sec)
end
function U.ordinal(n) return n == 1 and "1ER" or (tostring(n) .. "E") end

-- grosse carte « récompense » au milieu de l'écran
function U.recompense(gui, titre, lignes, coul)
	local f = Instance.new("Frame"); f.AnchorPoint = Vector2.new(0.5, 0.5); f.Position = UDim2.fromScale(0.5, 0.48); f.Size = UDim2.fromOffset(420, 120 + #lignes * 40)
	f.BackgroundColor3 = U.plusFonce(coul or U.C.violet, 0.45); f.ZIndex = 60; f.Parent = gui
	U.coin(f, 22); U.contour(f, 4)
	U.degrade(f, U.plusFonce(coul or U.C.violet, 0.6), U.plusFonce(coul or U.C.violet, 0.3))
	U.neige(f, 61)
	-- rayons qui tournent derrière
	local rayons = Instance.new("Frame"); rayons.AnchorPoint = Vector2.new(0.5, 0.5); rayons.Position = UDim2.fromScale(0.5, 0.5); rayons.Size = UDim2.fromOffset(700, 700)
	rayons.BackgroundTransparency = 1; rayons.ZIndex = 59; rayons.Parent = f
	for i = 0, 7 do
		local r = Instance.new("Frame"); r.AnchorPoint = Vector2.new(0.5, 0.5); r.Position = UDim2.fromScale(0.5, 0.5); r.Size = UDim2.new(0, 60, 1, 0)
		r.Rotation = i * 22.5; r.BackgroundColor3 = U.C.jaune; r.BackgroundTransparency = 0.82; r.BorderSizePixel = 0; r.ZIndex = 59; r.Parent = rayons
	end
	U.tween(rayons, 6, { Rotation = 180 }, Enum.EasingStyle.Linear)
	U.titre(f, { Text = titre, Size = UDim2.new(1, -30, 0, 56), Position = UDim2.fromOffset(15, 18), ZIndex = 62, TextColor3 = U.C.jaune }, 4)
	for i, l in ipairs(lignes) do
		U.texte(f, { Text = l, Size = UDim2.new(1, -40, 0, 34), Position = UDim2.fromOffset(20, 76 + (i - 1) * 40), ZIndex = 62 }, 2.5)
	end
	local ok = U.bouton(f, "SUPER!", U.C.vert, { AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -14), Size = UDim2.fromOffset(170, 44), ZIndex = 62 }, U.TITRE)
	U.pop(f, 0.4)
	local fini = false
	local function fermer() if fini then return end; fini = true; f:Destroy() end
	ok.MouseButton1Click:Connect(fermer)
	task.delay(6, fermer)
	return f
end

return U
]==========])
local vieuxR = RS:FindFirstChild("STCourseRemotes"); if vieuxR then vieuxR:Destroy() end
local R = Instance.new("Folder"); R.Name = "STCourseRemotes"; R.Parent = RS
for _, n in ipairs({ "Donnees", "Notif", "Action" }) do local e = Instance.new("RemoteEvent"); e.Name = n; e.Parent = R end
local f = Instance.new("RemoteFunction"); f.Name = "Demande"; f.Parent = R
local b = Instance.new("BindableEvent"); b.Name = "OuvrirMenu"; b.Parent = R
local vieuxE = RS:FindFirstChild("STCourseEtat"); if vieuxE then vieuxE:Destroy() end
local E = Instance.new("Folder"); E.Name = "STCourseEtat"; E:SetAttribute("Phase", "attente"); E:SetAttribute("Fin", 0); E.Parent = RS
installer("Script", "STCourseServeur", SSS, [==========[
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
]==========])

print("✅ PARTIE 2 TERMINÉE : le serveur de la course est installé. Colle maintenant la Partie 3.")
CHS:SetWaypoint("Course v6 Partie 2")
