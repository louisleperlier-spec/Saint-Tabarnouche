--[[ SAINT-TABARNOUCHE — PACK L : BOUCLE « CADEAUX ET BESTIOLES »
  À coller APRÈS la ville v3 + Packs (barre de commande, bouton Run, jeu ARRÊTÉ). Re-coller = remplace proprement.
  La boucle : frapper un cadeau → une bestiole québécoise sort (tirage 1 sur X, Or / Arc-en-ciel / Grande / Énorme)
  → pièces chaque seconde → meilleur outil, enclos, chance, vitesse → nouvelle zone avec de meilleures bestioles.
  • Monde des Cadeaux flottant (x 1400, y 400) : 5 zones (Rue Principale, Érablière, Château de glace,
    Forêt boréale, Pôle Nord) séparées par des barrières payantes. Téléport « 🎁 Monde des Cadeaux » ajouté.
  • 26 bestioles (5 nouvelles par cadeau + Memphré), chacune avec sa forme, sa danse et son cri.
  • Les 3 meilleures te suivent. Annonce à tout le serveur pour Légendaire, Mythique, Arc-en-ciel et Énorme.
  • SAUVEGARDE : nouveau DataStore séparé « SaintTabarnouche_Bestioles_v1 ». Le DataStore
    « SaintTabarnouche_v3 » (pièces, inventaire) et ses clés NE SONT PAS TOUCHÉS.
  • Tous les chiffres sont dans ReplicatedStorage.STBestiolesConfig (facile à modifier).
  • Cris : sons intégrés à Roblox avec une hauteur différente par bestiole. Pour un vrai cri, mets un ID audio
    de la Creator Store dans « son = { id = 123456 } » de la bestiole, dans STBestiolesConfig. ]]
if game:GetService("RunService"):IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
local RS = game:GetService("ReplicatedStorage")
local SSS = game:GetService("ServerScriptService")
local SP = game:GetService("StarterPlayer")
local spsc = SP:WaitForChild("StarterPlayerScripts")
if not RS:FindFirstChild("STRemotes") or not RS:FindFirstChild("STDestinations") then error("❌ Colle d'abord la ville v3 (Parties 1 et 2).") end
local CHS = game:GetService("ChangeHistoryService"); CHS:SetWaypoint("Avant Pack L")
print("🎁 Pack L : boucle Cadeaux et Bestioles...")

for _, p in ipairs({ { RS, "STBestiolesConfig" }, { RS, "STBestiolesModeles" }, { RS, "STBestiolesRemotes" }, { SSS, "STBestiolesServeur" }, { spsc, "STBestiolesClient" }, { workspace, "MondeDesCadeaux" } }) do
	local o = p[1]:FindFirstChild(p[2]); if o then o:Destroy() end
end
local vieuxDest = RS.STDestinations:FindFirstChild("🎁 Monde des Cadeaux"); if vieuxDest then vieuxDest:Destroy() end

-- =====================================================================
-- 1) CONFIG (tous les chiffres du plan)
-- =====================================================================
local config = Instance.new("ModuleScript"); config.Name = "STBestiolesConfig"
config.Source = [===[
local C3 = Color3.fromRGB
local C = {}
C.DATASTORE = "SaintTabarnouche_Bestioles_v1" -- NOUVEAU DataStore, séparé de SaintTabarnouche_v3
C.ORIGINE = Vector3.new(1400, 400, 0)        -- centre de la zone 1
C.ECART_ZONES = 170                           -- distance entre deux zones (axe X)
C.CADEAUX_PAR_ZONE = 10
C.BONUS_OUVERTURE = 2                         -- un cadeau ouvert donne aussi 2 x le revenu de base de sa zone
C.CADEAU_DORE_CHANCE = 1 / 100                -- trouvaille rare : toujours Rare ou mieux
C.CADEAU_DORE_VIE = 5
C.MAX_BESTIOLES = 300                         -- au-delà, la moins bonne est vendue automatiquement
C.VENTE_SECONDES = 30                         -- prix de vente auto = 30 s de son revenu
C.SUIVEURS = 3

C.ZONES = {
	{ nom = "Rue Principale", icone = "🏘️", cadeau = "Cadeau en carton", prix = 0, vie = 10, revenu = 1,
		boite = C3(196, 150, 98), ruban = C3(220, 40, 50), sol = C3(236, 240, 246), taille = 4 },
	{ nom = "Érablière", icone = "🍁", cadeau = "Cadeau d'érable", prix = 2500, vie = 200, revenu = 6,
		boite = C3(200, 60, 40), ruban = C3(255, 200, 60), sol = C3(232, 226, 214), taille = 4.6 },
	{ nom = "Château de glace", icone = "🏰", cadeau = "Cadeau de glace", prix = 120000, vie = 4000, revenu = 40,
		boite = C3(140, 210, 245), ruban = C3(245, 250, 255), sol = C3(200, 228, 245), taille = 5.2 },
	{ nom = "Forêt boréale", icone = "🌲", cadeau = "Cadeau en bois", prix = 3000000, vie = 25000, revenu = 300,
		boite = C3(110, 74, 44), ruban = C3(40, 140, 70), sol = C3(220, 230, 222), taille = 5.8 },
	{ nom = "Pôle Nord", icone = "🎅", cadeau = "Cadeau du Père Noël", prix = 60000000, vie = 400000, revenu = 2500,
		boite = C3(200, 30, 40), ruban = C3(255, 215, 80), sol = C3(250, 250, 255), taille = 6.6 },
}

C.OUTILS = {
	{ nom = "Pelle en plastique", icone = "🧹", puissance = 1, prix = 0 },
	{ nom = "Pelle à neige", icone = "❄️", puissance = 4, prix = 250 },
	{ nom = "Grattoir", icone = "🪒", puissance = 15, prix = 4000 },
	{ nom = "Hache de bûcheron", icone = "🪓", puissance = 60, prix = 60000 },
	{ nom = "Pic à glace", icone = "⛏️", puissance = 250, prix = 800000 },
	{ nom = "Souffleuse", icone = "🌪️", puissance = 1000, prix = 8000000 },
	{ nom = "Marteau en or", icone = "🔨", puissance = 4000, prix = 70000000 },
	{ nom = "Tuque magique", icone = "🧢", puissance = 15000, prix = 600000000 },
	{ nom = "Marteau Arc-en-ciel", icone = "🌈", puissance = 60000, prix = 5000000000 },
}

C.RARETES = {
	{ nom = "Commun", poids = 60, mult = 1, couleur = C3(200, 205, 215) },
	{ nom = "Peu commun", poids = 28, mult = 2, couleur = C3(90, 210, 110) },
	{ nom = "Rare", poids = 9, mult = 5, couleur = C3(70, 150, 255) },
	{ nom = "Épique", poids = 2.7, mult = 12, couleur = C3(180, 90, 255) },
	{ nom = "Légendaire", poids = 0.3, mult = 30, couleur = C3(255, 190, 40) },
	{ nom = "Mythique", poids = 0.02, mult = 80, couleur = C3(255, 60, 120) },
}
-- couleur : 1 normal, 2 Or, 3 Arc-en-ciel   |   taille : 1 normale, 2 Grande, 3 Énorme
C.COULEURS = { { nom = "", mult = 1 }, { nom = "Or", mult = 2, chance = 1 / 20 }, { nom = "Arc-en-ciel", mult = 4, chance = 1 / 200 } }
C.TAILLES = { { nom = "", mult = 1, echelle = 1 }, { nom = "Grande", mult = 3, chance = 1 / 50, echelle = 1.5 }, { nom = "Énorme", mult = 10, chance = 1 / 1000, echelle = 2.4 } }

C.ENCLOS_DEPART, C.ENCLOS_NIVEAUX, C.ENCLOS_PRIX, C.ENCLOS_FACTEUR = 4, 11, 500, 4
C.CHANCE_NIVEAUX, C.CHANCE_PAS, C.CHANCE_PRIX, C.CHANCE_FACTEUR = 10, 0.10, 1000, 5
C.VITESSES = { 4, 5, 6, 7, 8 }              -- coups par seconde
C.VITESSE_PRIX = { 2000, 20000, 200000, 2000000 }

-- son : f = fichier intégré, v = hauteur, n = répétitions ; ou id = ID audio de la Creator Store
-- anim : saut, sautrapide, bonds, dandine, tourne, debout, queue, flotte, trot, vole, plane, nage, ondule, ventre
-- type : quad (4 pattes), oiseau, marin, serpent
C.ESPECES = {
	-- Zone 1 : Cadeau en carton
	{ id = "ecureuil", nom = "Écureuil gris", zone = 1, rarete = 1, anim = "saut", son = { f = "ping", v = 2.4, n = 3 },
		type = "quad", t = { 1.4, 1.0, 0.9 }, c1 = C3(130, 130, 135), c2 = C3(225, 225, 225), oreilles = "pointues", queue = "touffue" },
	{ id = "suisse", nom = "Suisse", zone = 1, rarete = 2, anim = "sautrapide", son = { f = "ping", v = 3.2, n = 4 },
		type = "quad", t = { 1.1, 0.8, 0.7 }, c1 = C3(170, 110, 60), c2 = C3(245, 235, 220), oreilles = "rondes", queue = "fine", extras = { "rayures" } },
	{ id = "mouffette", nom = "Mouffette", zone = 1, rarete = 3, anim = "dandine", son = { f = "swim", v = 1.4, n = 1 },
		type = "quad", t = { 1.7, 1.1, 1.1 }, c1 = C3(25, 25, 30), c2 = C3(250, 250, 250), oreilles = "rondes", queue = "touffue", extras = { "bande" } },
	{ id = "raton", nom = "Raton laveur", zone = 1, rarete = 4, anim = "tourne", son = { f = "ping", v = 1.6, n = 2 },
		type = "quad", t = { 1.8, 1.2, 1.2 }, c1 = C3(120, 115, 110), c2 = C3(30, 30, 35), oreilles = "pointues", queue = "anneaux", extras = { "masque" } },
	{ id = "marmotte", nom = "Marmotte", zone = 1, rarete = 5, anim = "debout", son = { f = "ping", v = 4.0, n = 1 },
		type = "quad", t = { 1.9, 1.4, 1.4 }, c1 = C3(140, 95, 55), c2 = C3(200, 160, 110), oreilles = "rondes", queue = "courte", extras = { "dents" } },
	-- Zone 2 : Cadeau d'érable
	{ id = "lievre", nom = "Lièvre d'Amérique", zone = 2, rarete = 1, anim = "bonds", son = { f = "jump", v = 1.6, n = 2 },
		type = "quad", t = { 1.6, 1.2, 1.0 }, c1 = C3(240, 240, 245), c2 = C3(60, 50, 45), oreilles = "longues", queue = "courte" },
	{ id = "porcepic", nom = "Porc-épic", zone = 2, rarete = 2, anim = "dandine", son = { f = "lunge", v = 1.8, n = 2 },
		type = "quad", t = { 1.9, 1.3, 1.4 }, c1 = C3(70, 55, 45), c2 = C3(235, 230, 215), oreilles = "aucune", queue = "courte", extras = { "piquants" } },
	{ id = "castor", nom = "Castor", zone = 2, rarete = 3, anim = "queue", son = { f = "water", v = 1.2, n = 2 },
		type = "quad", t = { 2.0, 1.3, 1.4 }, c1 = C3(110, 70, 40), c2 = C3(60, 45, 40), oreilles = "rondes", queue = "plate", extras = { "dents" } },
	{ id = "huard", nom = "Huard", zone = 2, rarete = 4, anim = "flotte", son = { f = "uuh", v = 1.8, n = 1 },
		type = "oiseau", t = { 1.8, 1.3, 1.1 }, c1 = C3(25, 30, 35), c2 = C3(245, 245, 245), bec = C3(30, 30, 30), extras = { "collier", "points" } },
	{ id = "orignal", nom = "Orignal", zone = 2, rarete = 5, anim = "trot", son = { f = "uuh", v = 0.55, n = 1 },
		type = "quad", t = { 3.2, 2.2, 1.6 }, c1 = C3(80, 55, 35), c2 = C3(55, 40, 30), oreilles = "pointues", queue = "courte", pattes = 2.2, extras = { "panache", "barbiche" } },
	-- Zone 3 : Cadeau de glace
	{ id = "phoque", nom = "Phoque", zone = 3, rarete = 1, anim = "ventre", son = { f = "uuh", v = 2.2, n = 2 },
		type = "marin", t = { 2.4, 1.1, 1.1 }, c1 = C3(150, 160, 170), c2 = C3(220, 225, 230), extras = { "moustaches", "nageoires" } },
	{ id = "renard", nom = "Renard arctique", zone = 3, rarete = 2, anim = "saut", son = { f = "ping", v = 1.3, n = 3 },
		type = "quad", t = { 1.8, 1.2, 1.0 }, c1 = C3(245, 248, 252), c2 = C3(40, 40, 45), oreilles = "pointues", queue = "touffue" },
	{ id = "harfang", nom = "Harfang des neiges", zone = 3, rarete = 3, anim = "vole", son = { f = "uuh", v = 1.3, n = 2 },
		type = "oiseau", t = { 1.6, 1.8, 1.4 }, c1 = C3(250, 250, 252), c2 = C3(60, 60, 70), bec = C3(40, 40, 40), yeux = C3(255, 210, 40), extras = { "points" } },
	{ id = "morse", nom = "Morse", zone = 3, rarete = 4, anim = "dandine", son = { f = "uuh", v = 0.7, n = 2 },
		type = "marin", t = { 3.0, 1.7, 1.8 }, c1 = C3(165, 110, 85), c2 = C3(245, 240, 225), extras = { "defenses", "moustaches", "nageoires" } },
	{ id = "ourspolaire", nom = "Ours polaire", zone = 3, rarete = 5, anim = "debout", son = { f = "uuh", v = 0.45, n = 1 },
		type = "quad", t = { 3.2, 2.0, 2.0 }, c1 = C3(245, 245, 238), c2 = C3(30, 30, 35), oreilles = "rondes", queue = "courte", pattes = 1.4 },
	-- Zone 4 : Cadeau en bois
	{ id = "loup", nom = "Loup gris", zone = 4, rarete = 1, anim = "trot", son = { f = "uuh", v = 1.0, n = 1 },
		type = "quad", t = { 2.4, 1.5, 1.2 }, c1 = C3(120, 120, 125), c2 = C3(225, 225, 225), oreilles = "pointues", queue = "touffue", pattes = 1.3 },
	{ id = "lynx", nom = "Lynx", zone = 4, rarete = 2, anim = "bonds", son = { f = "lunge", v = 1.1, n = 1 },
		type = "quad", t = { 2.0, 1.4, 1.1 }, c1 = C3(185, 160, 120), c2 = C3(40, 35, 30), oreilles = "plumets", queue = "courte", pattes = 1.3, extras = { "favoris" } },
	{ id = "carcajou", nom = "Carcajou", zone = 4, rarete = 3, anim = "tourne", son = { f = "lunge", v = 0.8, n = 2 },
		type = "quad", t = { 2.0, 1.3, 1.4 }, c1 = C3(60, 40, 30), c2 = C3(200, 160, 100), oreilles = "rondes", queue = "touffue", extras = { "bande" } },
	{ id = "pygargue", nom = "Pygargue", zone = 4, rarete = 4, anim = "plane", son = { f = "ping", v = 0.9, n = 3 },
		type = "oiseau", t = { 1.6, 1.9, 1.3 }, c1 = C3(70, 45, 30), c2 = C3(250, 250, 250), bec = C3(255, 200, 40), extras = { "tetblanche", "grandesailes" } },
	{ id = "caribou", nom = "Caribou", zone = 4, rarete = 5, anim = "trot", son = { f = "uuh", v = 0.7, n = 1 },
		type = "quad", t = { 2.9, 1.9, 1.4 }, c1 = C3(120, 95, 70), c2 = C3(240, 236, 225), oreilles = "pointues", queue = "courte", pattes = 2.0, extras = { "bois", "criniere" } },
	-- Zone 5 : Cadeau du Père Noël
	{ id = "pingouin", nom = "Petit pingouin", zone = 5, rarete = 1, anim = "dandine", son = { f = "ping", v = 0.8, n = 2 },
		type = "oiseau", t = { 1.4, 1.8, 1.2 }, c1 = C3(25, 25, 30), c2 = C3(250, 250, 250), bec = C3(30, 30, 30), extras = { "ventre", "petitesailes" } },
	{ id = "narval", nom = "Narval", zone = 5, rarete = 2, anim = "nage", son = { f = "water", v = 1.6, n = 1 },
		type = "marin", t = { 3.0, 1.3, 1.3 }, c1 = C3(150, 160, 175), c2 = C3(240, 240, 235), extras = { "corne", "taches", "nageoires" } },
	{ id = "beluga", nom = "Béluga", zone = 5, rarete = 3, anim = "nage", son = { f = "ping", v = 0.6, n = 4 },
		type = "marin", t = { 3.2, 1.6, 1.6 }, c1 = C3(245, 248, 252), c2 = C3(210, 220, 230), extras = { "melon", "nageoires" } },
	{ id = "renne", nom = "Renne du Père Noël", zone = 5, rarete = 4, anim = "vole", son = { f = "rocket", v = 1.4, n = 1 },
		type = "quad", t = { 2.6, 1.7, 1.3 }, c1 = C3(140, 95, 60), c2 = C3(240, 230, 215), oreilles = "pointues", queue = "courte", pattes = 1.8, extras = { "bois", "nezrouge", "harnais" } },
	{ id = "baleine", nom = "Baleine à bosse", zone = 5, rarete = 5, anim = "nage", son = { f = "uuh", v = 0.3, n = 1 },
		type = "marin", t = { 5.0, 2.4, 2.4 }, c1 = C3(45, 60, 85), c2 = C3(230, 235, 240), extras = { "ventreraye", "grandesnageoires", "aileron" } },
	{ id = "memphre", nom = "Memphré", zone = 5, rarete = 6, anim = "ondule", son = { f = "rocket", v = 0.5, n = 2 },
		type = "serpent", t = { 6.0, 1.4, 1.4 }, c1 = C3(40, 120, 90), c2 = C3(240, 200, 60), extras = { "cornes", "crete" } },
}
C.PAR_ID = {}
for _, e in ipairs(C.ESPECES) do C.PAR_ID[e.id] = e end

-- poids des raretés dans le cadeau d'une zone (le Mythique n'existe qu'au Pôle Nord et prend sur le Commun)
function C.poidsZone(zone, chance)
	chance = chance or 1
	local liste, total = {}, 0
	for _, e in ipairs(C.ESPECES) do
		if e.zone == zone then
			local w = C.RARETES[e.rarete].poids
			if e.rarete == 1 then
				for _, m in ipairs(C.ESPECES) do if m.zone == zone and m.rarete == 6 then w -= C.RARETES[6].poids end end
			end
			if e.rarete >= 3 then w *= chance end
			table.insert(liste, { e = e, w = w }); total += w
		end
	end
	return liste, total
end
function C.valeur(id, couleur, taille)
	local e = C.PAR_ID[id]; if not e then return 0 end
	return C.ZONES[e.zone].revenu * C.RARETES[e.rarete].mult * C.COULEURS[couleur or 1].mult * C.TAILLES[taille or 1].mult
end
function C.unSur(id, couleur, taille) -- chance de base, sans amélioration
	local e = C.PAR_ID[id]; if not e then return 0 end
	local liste, total = C.poidsZone(e.zone, 1)
	local p = 0
	for _, x in ipairs(liste) do if x.e == e then p = x.w / total end end
	couleur, taille = couleur or 1, taille or 1
	if couleur == 2 then p *= C.COULEURS[2].chance elseif couleur == 3 then p *= C.COULEURS[3].chance end
	if taille == 2 then p *= C.TAILLES[2].chance elseif taille == 3 then p *= C.TAILLES[3].chance end
	return p > 0 and math.floor(1 / p + 0.5) or 0
end
function C.nomComplet(id, couleur, taille)
	local e = C.PAR_ID[id]; if not e then return "?" end
	local n = e.nom
	if taille and taille > 1 then n = C.TAILLES[taille].nom .. " " .. n end
	if couleur and couleur > 1 then n = n .. " " .. C.COULEURS[couleur].nom end
	return n
end
function C.prixEnclos(niv) return C.ENCLOS_PRIX * C.ENCLOS_FACTEUR ^ niv end
function C.prixChance(niv) return C.CHANCE_PRIX * C.CHANCE_FACTEUR ^ niv end
function C.centreZone(z) return C.ORIGINE + Vector3.new((z - 1) * C.ECART_ZONES, 0, 0) end
function C.court(n) -- 1 234 / 12,3 k / 4,5 M / 1,2 G
	n = math.floor(n)
	if n < 10000 then
		local s = tostring(n)
		return #s > 3 and (s:sub(1, #s - 3) .. " " .. s:sub(-3)) or s
	end
	for _, u in ipairs({ { 1e12, " T" }, { 1e9, " G" }, { 1e6, " M" }, { 1e3, " k" } }) do
		if n >= u[1] then
			local v = n / u[1]
			return (v >= 100 and tostring(math.floor(v)) or string.format("%.1f", v):gsub("%.", ",")) .. u[2]
		end
	end
	return tostring(n)
end
return C
]===]
config.Parent = RS

-- =====================================================================
-- 2) MODÈLES DES BESTIOLES (construits côté client, pour l'affichage)
-- =====================================================================
local modeles = Instance.new("ModuleScript"); modeles.Name = "STBestiolesModeles"
modeles.Source = [===[
local C = require(script.Parent:WaitForChild("STBestiolesConfig"))
local M = {}
local NOIR, BLANC = Color3.fromRGB(15, 15, 20), Color3.fromRGB(250, 250, 250)

local function part(m, nom, taille, cf, coul, forme)
	local p = Instance.new("Part"); p.Name = nom; p.Size = taille; p.CFrame = cf; p.Color = coul
	p.Anchored = true; p.CanCollide = false; p.CanQuery = false; p.CanTouch = false; p.CastShadow = false
	p.Material = Enum.Material.SmoothPlastic; p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
	if forme == "ovale" then
		local sm = Instance.new("SpecialMesh"); sm.MeshType = Enum.MeshType.Sphere; sm.Parent = p
	elseif forme == "boule" then p.Shape = Enum.PartType.Ball
	elseif forme == "cyl" then p.Shape = Enum.PartType.Cylinder
	elseif forme == "coin" then
		local sm = Instance.new("SpecialMesh"); sm.MeshType = Enum.MeshType.Wedge; sm.Parent = p
	end
	p.Parent = m; return p
end
local function oeil(m, cf, d, coul)
	part(m, "Oeil", Vector3.new(d, d, d), cf, coul or NOIR, "boule")
	part(m, "Oeil", Vector3.new(d * 0.35, d * 0.35, d * 0.35), cf * CFrame.new(d * 0.15, d * 0.15, -d * 0.35), BLANC, "boule")
end
local function has(e, x) if not e.extras then return false end for _, v in ipairs(e.extras) do if v == x then return true end end return false end

-- Tête commune : retourne le CFrame du centre de la tête
local function tete(m, e, cf, r)
	local c1, c2 = e.c1, e.c2
	part(m, "Tete", Vector3.new(r * 2, r * 1.8, r * 2), cf, c1, "ovale")
	local avant = cf * CFrame.new(0, 0, -r * 0.85)
	-- museau
	part(m, "Museau", Vector3.new(r * 0.9, r * 0.7, r * 0.8), cf * CFrame.new(0, -r * 0.3, -r * 0.85), has(e, "masque") and c1 or c2, "ovale")
	part(m, "Nez", Vector3.new(r * 0.32, r * 0.25, r * 0.25), cf * CFrame.new(0, -r * 0.15, -r * 1.22), has(e, "nezrouge") and Color3.fromRGB(255, 40, 40) or NOIR, "boule")
	if has(e, "nezrouge") then
		local n = m:FindFirstChild("Nez") :: Part; n.Material = Enum.Material.Neon
		local l = Instance.new("PointLight"); l.Color = Color3.fromRGB(255, 60, 60); l.Range = 6; l.Parent = n
	end
	if has(e, "masque") then part(m, "Masque", Vector3.new(r * 2.05, r * 0.5, r * 1.2), cf * CFrame.new(0, r * 0.2, -r * 0.5), c2, "ovale") end
	oeil(m, cf * CFrame.new(-r * 0.45, r * 0.25, -r * 0.8), r * 0.38, e.yeux)
	oeil(m, cf * CFrame.new(r * 0.45, r * 0.25, -r * 0.8), r * 0.38, e.yeux)
	if has(e, "dents") then part(m, "Dents", Vector3.new(r * 0.35, r * 0.3, r * 0.1), cf * CFrame.new(0, -r * 0.65, -r * 1.12), BLANC) end
	if has(e, "barbiche") then part(m, "Barbiche", Vector3.new(r * 0.3, r * 0.8, r * 0.3), cf * CFrame.new(0, -r * 1.1, -r * 0.6), e.c2, "ovale") end
	if has(e, "favoris") then
		for s = -1, 1, 2 do part(m, "Favori", Vector3.new(r * 0.5, r * 0.7, r * 0.2), cf * CFrame.new(s * r * 0.9, -r * 0.5, -r * 0.2) * CFrame.Angles(0, 0, s * 0.5), c2, "coin") end
	end
	if has(e, "moustaches") then
		for s = -1, 1, 2 do for k = -1, 1 do
			part(m, "Moustache", Vector3.new(r * 1.1, 0.05, 0.05), cf * CFrame.new(s * r * 0.6, -r * 0.35 + k * 0.08, -r * 1.05) * CFrame.Angles(0, s * 0.3, k * 0.15), BLANC)
		end end
	end
	if has(e, "defenses") then
		for s = -1, 1, 2 do part(m, "Defense", Vector3.new(r * 1.4, r * 0.18, r * 0.18), cf * CFrame.new(s * r * 0.25, -r * 1.2, -r * 1.0) * CFrame.Angles(0, 0, math.pi / 2 + 0.15 * s), BLANC, "cyl") end
	end
	if has(e, "corne") then
		local base = cf * CFrame.new(0, 0, -r * 1.1)
		for k = 0, 5 do
			part(m, "Corne", Vector3.new(r * (0.3 - k * 0.04), r * (0.3 - k * 0.04), r * 0.55), base * CFrame.new(0, 0, -k * r * 0.5) * CFrame.Angles(0, 0, k * 0.6), Color3.fromRGB(245, 240, 220))
		end
	end
	if has(e, "cornes") then
		for s = -1, 1, 2 do part(m, "Corne", Vector3.new(r * 0.3, r * 0.9, r * 0.3), cf * CFrame.new(s * r * 0.5, r * 1.0, r * 0.2) * CFrame.Angles(-0.4, 0, -s * 0.3), e.c2, "ovale") end
	end
	if has(e, "melon") then part(m, "Melon", Vector3.new(r * 1.6, r * 1.2, r * 1.2), cf * CFrame.new(0, r * 0.4, -r * 0.5), e.c1, "ovale") end
	if has(e, "tetblanche") then part(m, "Tete", Vector3.new(r * 2.05, r * 1.85, r * 2.05), cf, BLANC, "ovale"); m:FindFirstChild("Tete"):Destroy() end
	-- oreilles
	local o = e.oreilles
	for s = -1, 1, 2 do
		if o == "pointues" or o == "plumets" then
			part(m, "Oreille", Vector3.new(r * 0.2, r * 0.8, r * 0.55), cf * CFrame.new(s * r * 0.6, r * 1.05, 0) * CFrame.Angles(0, math.pi / 2, s * 0.2), c1, "coin")
			if o == "plumets" then part(m, "Plumet", Vector3.new(0.08, r * 0.6, 0.08), cf * CFrame.new(s * r * 0.62, r * 1.7, 0), NOIR) end
		elseif o == "rondes" then
			part(m, "Oreille", Vector3.new(r * 0.55, r * 0.55, r * 0.25), cf * CFrame.new(s * r * 0.7, r * 0.85, r * 0.1), c1, "ovale")
		elseif o == "longues" then
			part(m, "Oreille", Vector3.new(r * 0.45, r * 1.8, r * 0.25), cf * CFrame.new(s * r * 0.4, r * 1.6, r * 0.2) * CFrame.Angles(-0.2, 0, -s * 0.15), c1, "ovale")
			part(m, "Oreille", Vector3.new(r * 0.12, r * 0.4, r * 0.27), cf * CFrame.new(s * r * 0.47, r * 2.35, r * 0.05), NOIR, "ovale")
		end
	end
	-- bois / panache
	if has(e, "panache") then
		for s = -1, 1, 2 do
			part(m, "Panache", Vector3.new(r * 2.2, r * 0.25, r * 1.3), cf * CFrame.new(s * r * 1.6, r * 1.3, r * 0.2) * CFrame.Angles(0, 0, s * 0.35), Color3.fromRGB(215, 195, 160), "ovale")
			for k = 0, 3 do part(m, "Pointe", Vector3.new(r * 0.15, r * 0.6, r * 0.15), cf * CFrame.new(s * r * (1.2 + k * 0.35), r * (1.7 + k * 0.12), r * (k * 0.2 - 0.2)), Color3.fromRGB(225, 205, 170)) end
		end
	elseif has(e, "bois") then
		for s = -1, 1, 2 do
			local b = cf * CFrame.new(s * r * 0.5, r * 0.9, r * 0.2)
			part(m, "Bois", Vector3.new(0.15, r * 1.8, 0.15), b * CFrame.Angles(-0.3, 0, -s * 0.35) * CFrame.new(0, r * 0.9, 0), Color3.fromRGB(210, 190, 150))
			for k = 1, 3 do part(m, "Bois", Vector3.new(0.12, r * 0.7, 0.12), b * CFrame.new(s * r * 0.25 * k, r * 0.5 * k, -r * 0.15) * CFrame.Angles(-0.8, 0, -s * 0.9), Color3.fromRGB(210, 190, 150)) end
		end
	end
	return avant
end

local function quad(m, e)
	local L, H, W = e.t[1], e.t[2], e.t[3]
	local hp = (e.pattes or 1) * 0.45 * H
	local corpsCF = CFrame.new(0, hp + H / 2, 0)
	part(m, "Corps", Vector3.new(W, H, L), corpsCF, e.c1, "ovale")
	part(m, "Ventre", Vector3.new(W * 0.7, H * 0.6, L * 0.7), corpsCF * CFrame.new(0, -H * 0.2, 0), e.c2, "ovale")
	for sx = -1, 1, 2 do for sz = -1, 1, 2 do
		part(m, "Patte", Vector3.new(W * 0.24, hp + H * 0.2, W * 0.24), CFrame.new(sx * W * 0.28, (hp + H * 0.2) / 2, sz * L * 0.3), e.c1)
	end end
	local r = math.max(W, H) * 0.42
	local teteCF = corpsCF * CFrame.new(0, H * 0.45, -L * 0.5)
	if has(e, "criniere") then part(m, "Criniere", Vector3.new(W * 0.8, H * 0.8, L * 0.35), corpsCF * CFrame.new(0, -H * 0.05, -L * 0.38), e.c2, "ovale") end
	tete(m, e, teteCF, r)
	-- queue
	local q = e.queue
	local arr = corpsCF * CFrame.new(0, 0, L / 2)
	if q == "touffue" or q == "anneaux" then
		part(m, "Queue", Vector3.new(W * 0.6, H * 1.3, L * 0.45), arr * CFrame.new(0, H * 0.55, L * 0.1) * CFrame.Angles(0.5, 0, 0), e.c1, "ovale")
		if q == "anneaux" then for k = -1, 1 do part(m, "Anneau", Vector3.new(W * 0.62, H * 0.15, L * 0.47), arr * CFrame.new(0, H * (0.55 + k * 0.3), L * 0.1 + k * H * 0.17) * CFrame.Angles(0.5, 0, 0), e.c2, "ovale") end
		else part(m, "Bout", Vector3.new(W * 0.4, H * 0.4, L * 0.3), arr * CFrame.new(0, H * 1.1, L * 0.35), e.c2, "ovale") end
	elseif q == "plate" then
		part(m, "Queue", Vector3.new(W * 0.7, 0.2, L * 0.6), arr * CFrame.new(0, -H * 0.3, L * 0.3), Color3.fromRGB(50, 40, 40), "ovale")
	elseif q == "fine" then
		part(m, "Queue", Vector3.new(0.15, 0.15, L * 0.7), arr * CFrame.new(0, H * 0.2, L * 0.3) * CFrame.Angles(0.6, 0, 0), e.c1)
	elseif q == "courte" then
		part(m, "Queue", Vector3.new(W * 0.3, W * 0.3, W * 0.3), arr, e.c2, "boule")
	end
	if has(e, "rayures") then
		for s = -1, 1 do part(m, "Rayure", Vector3.new(0.12, H * 0.2, L * 0.9), corpsCF * CFrame.new(s * W * 0.18, H * 0.45, 0), s == 0 and Color3.fromRGB(40, 30, 25) or e.c2) end
	end
	if has(e, "bande") then part(m, "Bande", Vector3.new(W * 0.35, H * 0.25, L * 0.95), corpsCF * CFrame.new(0, H * 0.4, 0), e.c2, "ovale") end
	if has(e, "piquants") then
		for k = 1, 14 do
			local a = (k / 14) * math.pi
			part(m, "Piquant", Vector3.new(0.12, H * 0.7, 0.12), corpsCF * CFrame.new(math.cos(a) * W * 0.4, H * 0.35 + math.sin(a) * H * 0.2, ((k % 5) - 2) * L * 0.15) * CFrame.Angles(0.5, 0, (a - math.pi / 2) * -0.8), k % 2 == 0 and e.c2 or Color3.fromRGB(40, 35, 30))
		end
	end
	if has(e, "harnais") then
		part(m, "Harnais", Vector3.new(W * 1.05, H * 0.25, L * 0.2), corpsCF * CFrame.new(0, 0, -L * 0.15), Color3.fromRGB(200, 30, 40), "ovale")
		part(m, "Clochette", Vector3.new(0.4, 0.4, 0.4), corpsCF * CFrame.new(0, -H * 0.15, -L * 0.48), Color3.fromRGB(255, 210, 60), "boule")
	end
end

local function oiseau(m, e)
	local L, H, W = e.t[1], e.t[2], e.t[3]
	local corpsCF = CFrame.new(0, H * 0.25 + H / 2, 0) * CFrame.Angles(0.25, 0, 0)
	part(m, "Corps", Vector3.new(W, H, L * 0.8), corpsCF, e.c1, "ovale")
	if has(e, "ventre") then part(m, "Ventre", Vector3.new(W * 0.8, H * 0.85, L * 0.5), corpsCF * CFrame.new(0, -H * 0.05, -L * 0.18), e.c2, "ovale") end
	if has(e, "collier") then part(m, "Collier", Vector3.new(W * 0.75, H * 0.12, L * 0.6), corpsCF * CFrame.new(0, H * 0.35, -L * 0.1), e.c2, "ovale") end
	if has(e, "points") then for k = 1, 8 do part(m, "Point", Vector3.new(0.15, 0.15, 0.15), corpsCF * CFrame.new(((k % 3) - 1) * W * 0.4, ((k % 4) - 1.5) * H * 0.15, L * 0.2), e.c2, "boule") end end
	local r = W * 0.42
	local teteCF = corpsCF * CFrame.new(0, H * 0.55, -L * 0.15) * CFrame.Angles(-0.25, 0, 0)
	part(m, "Tete", Vector3.new(r * 2, r * 2, r * 2), teteCF, has(e, "tetblanche") and BLANC or e.c1, "ovale")
	part(m, "Bec", Vector3.new(r * 0.45, r * 0.45, r * 0.9), teteCF * CFrame.new(0, -r * 0.1, -r * 1.2) * CFrame.Angles(0, math.pi, 0), e.bec or Color3.fromRGB(255, 160, 40), "coin")
	oeil(m, teteCF * CFrame.new(-r * 0.45, r * 0.2, -r * 0.78), r * 0.42, e.yeux)
	oeil(m, teteCF * CFrame.new(r * 0.45, r * 0.2, -r * 0.78), r * 0.42, e.yeux)
	local ail = has(e, "grandesailes") and 1.8 or (has(e, "petitesailes") and 0.6 or 1.1)
	for s = -1, 1, 2 do
		part(m, s < 0 and "AileG" or "AileD", Vector3.new(0.25, H * 0.7, L * 0.6 * ail), corpsCF * CFrame.new(s * W * 0.52, 0, 0.1) * CFrame.Angles(0, 0, s * 0.15), e.c1, "ovale")
		part(m, "Patte", Vector3.new(0.18, H * 0.35, 0.18), CFrame.new(s * W * 0.2, H * 0.17, 0), Color3.fromRGB(240, 160, 40))
	end
	part(m, "QueuePlume", Vector3.new(W * 0.6, 0.2, L * 0.45), corpsCF * CFrame.new(0, -H * 0.35, L * 0.45) * CFrame.Angles(0.4, 0, 0), e.c1, "coin")
end

local function marin(m, e)
	local L, H, W = e.t[1], e.t[2], e.t[3]
	local corpsCF = CFrame.new(0, H / 2, 0)
	part(m, "Corps", Vector3.new(W, H, L), corpsCF, e.c1, "ovale")
	part(m, "Ventre", Vector3.new(W * 0.85, H * 0.6, L * 0.85), corpsCF * CFrame.new(0, -H * 0.18, 0), e.c2, "ovale")
	if has(e, "ventreraye") then for k = -3, 3 do part(m, "Raie", Vector3.new(W * 0.5, 0.08, 0.15), corpsCF * CFrame.new(0, -H * 0.47, k * L * 0.08), Color3.fromRGB(150, 160, 175)) end end
	if has(e, "taches") then for k = 1, 9 do part(m, "Tache", Vector3.new(0.3, 0.3, 0.3), corpsCF * CFrame.new(((k % 3) - 1) * W * 0.35, H * 0.4, ((k % 5) - 2) * L * 0.15), Color3.fromRGB(90, 100, 110), "boule") end end
	local r = math.min(W, H) * 0.48
	local teteCF = corpsCF * CFrame.new(0, H * 0.08, -L * 0.42)
	tete(m, e, teteCF, r)
	-- queue nageoire
	local q = corpsCF * CFrame.new(0, 0, L * 0.5)
	local nq = has(e, "grandesnageoires") and 1.5 or 1
	for s = -1, 1, 2 do part(m, "Nageoire", Vector3.new(W * 0.9 * nq, 0.2, L * 0.25), q * CFrame.new(s * W * 0.35 * nq, 0, L * 0.1) * CFrame.Angles(0, s * 0.5, 0), e.c1, "ovale") end
	if has(e, "nageoires") or has(e, "grandesnageoires") then
		for s = -1, 1, 2 do part(m, "Nageoire", Vector3.new(W * 0.8 * nq, 0.2, L * 0.18 * nq), corpsCF * CFrame.new(s * W * 0.6, -H * 0.3, -L * 0.15) * CFrame.Angles(0, 0, s * -0.4), e.c1, "ovale") end
	end
	if has(e, "aileron") then part(m, "Aileron", Vector3.new(0.2, H * 0.4, L * 0.15), corpsCF * CFrame.new(0, H * 0.55, L * 0.2), e.c1, "coin") end
end

local function serpent(m, e)
	local L, H = e.t[1], e.t[2]
	local n = 7
	for k = 0, n - 1 do
		local s = H * (1 - k * 0.09)
		local cf = CFrame.new(0, H * 0.6 + math.sin(k * 1.1) * H * 0.5, k * L / n)
		part(m, "Anneau", Vector3.new(s, s, s * 1.3), cf, e.c1, "ovale")
		part(m, "Ecaille", Vector3.new(s * 0.7, s * 0.4, s * 0.9), cf * CFrame.new(0, -s * 0.3, 0), e.c2, "ovale")
		if has(e, "crete") then part(m, "Crete", Vector3.new(0.15, s * 0.6, s * 0.5), cf * CFrame.new(0, s * 0.55, 0), e.c2, "coin") end
	end
	local teteCF = CFrame.new(0, H * 1.5, -L * 0.12)
	part(m, "Cou", Vector3.new(H * 0.8, H * 1.4, H * 0.8), CFrame.new(0, H * 0.95, -L * 0.04), e.c1, "ovale")
	tete(m, e, teteCF, H * 0.55)
end

-- construit le modèle. couleur 1/2/3, taille 1/2/3. Retourne un Model avec PrimaryPart « Racine » (aux pieds)
function M.construire(id, couleur, taille)
	local e = C.PAR_ID[id]; if not e then return nil end
	local m = Instance.new("Model"); m.Name = id
	local racine = part(m, "Racine", Vector3.new(0.2, 0.2, 0.2), CFrame.new(), BLANC); racine.Transparency = 1
	m.PrimaryPart = racine
	if e.type == "quad" then quad(m, e) elseif e.type == "oiseau" then oiseau(m, e) elseif e.type == "marin" then marin(m, e) else serpent(m, e) end
	couleur = couleur or 1
	if couleur == 2 then
		for _, p in ipairs(m:GetDescendants()) do
			if p:IsA("BasePart") and p.Name ~= "Oeil" and p ~= racine then
				p.Color = p.Color:Lerp(Color3.fromRGB(255, 200, 50), 0.7); p.Material = Enum.Material.Foil; p.Reflectance = 0.25
			end
		end
		local s = Instance.new("Sparkles"); s.SparkleColor = Color3.fromRGB(255, 220, 90); s.Parent = m:FindFirstChild("Corps") or m:FindFirstChild("Anneau")
	elseif couleur == 3 then
		m:SetAttribute("ArcEnCiel", true)
		local i = 0
		for _, p in ipairs(m:GetDescendants()) do
			if p:IsA("BasePart") and p.Name ~= "Oeil" and p ~= racine then
				i += 1; p:SetAttribute("Teinte", (i * 0.09) % 1)
				p.Color = Color3.fromHSV((i * 0.09) % 1, 0.75, 1); p.Material = Enum.Material.Neon
			end
		end
	end
	local ech = C.TAILLES[taille or 1].echelle
	if ech ~= 1 then m:ScaleTo(ech) end
	return m
end

-- cri de la bestiole
local FICHIERS = {
	ping = "rbxasset://sounds/electronicpingshort.wav", jump = "rbxasset://sounds/action_jump.mp3",
	swim = "rbxasset://sounds/action_swim.mp3", water = "rbxasset://sounds/impact_water.mp3",
	uuh = "rbxasset://sounds/uuhhh.mp3", lunge = "rbxasset://sounds/swordlunge.wav",
	rocket = "rbxasset://sounds/Rocket shot.wav",
}
function M.cri(id, parent, volume)
	local e = C.PAR_ID[id]; if not e then return end
	local s = e.son or {}
	task.spawn(function()
		for k = 1, (s.n or 1) do
			local snd = Instance.new("Sound")
			snd.SoundId = s.id and ("rbxassetid://" .. tostring(s.id)) or (FICHIERS[s.f] or FICHIERS.ping)
			snd.PlaybackSpeed = s.id and 1 or ((s.v or 1) * (1 + (k - 1) * 0.06))
			snd.Volume = volume or 0.6
			snd.Parent = parent or workspace
			snd:Play()
			game:GetService("Debris"):AddItem(snd, 4)
			task.wait(0.14)
		end
	end)
end
return M
]===]
modeles.Parent = RS

-- =====================================================================
-- 3) REMOTES
-- =====================================================================
local rem = Instance.new("Folder"); rem.Name = "STBestiolesRemotes"
for _, n in ipairs({ "Coup", "Eclosion", "Etat", "Annonce", "Retour" }) do local x = Instance.new("RemoteEvent"); x.Name = n; x.Parent = rem end
local fa = Instance.new("RemoteFunction"); fa.Name = "Acheter"; fa.Parent = rem
local fe = Instance.new("RemoteFunction"); fe.Name = "DemanderEtat"; fe.Parent = rem
rem.Parent = RS

-- =====================================================================
-- 4) LE MONDE DES CADEAUX (construit maintenant, dans Workspace)
-- =====================================================================
local C = require(config)
local MAT = Enum.Material
local function rgb(r, g, b) return Color3.fromRGB(r, g, b) end
local monde = Instance.new("Folder"); monde.Name = "MondeDesCadeaux"
local nb = 0
local function P(parent, nom, taille, cf, coul, mat, forme)
	local p = Instance.new("Part"); p.Name = nom; p.Size = taille; p.CFrame = cf; p.Color = coul
	p.Material = mat or MAT.SmoothPlastic; p.Anchored = true
	p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
	if forme then p.Shape = forme end
	p.Parent = parent; nb += 1; return p
end
local function D(...) local p = P(...); p.CanCollide = false; p.CastShadow = false; return p end
local function ecrire(part, t, coul, face)
	local g = Instance.new("SurfaceGui"); g.Face = face or Enum.NormalId.Front; g.LightInfluence = 0
	g.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud; g.PixelsPerStud = 30; g.Parent = part
	local l = Instance.new("TextLabel"); l.Size = UDim2.fromScale(1, 1); l.BackgroundTransparency = 1; l.Text = t
	l.TextScaled = true; l.Font = Enum.Font.FredokaOne; l.TextColor3 = coul or Color3.new(1, 1, 1)
	l.TextStrokeTransparency = 0.2; l.TextStrokeColor3 = rgb(10, 30, 70); l.Parent = g
	return l
end
local function sapin(parent, base, h, couleur, deco)
	D(parent, "Tronc", Vector3.new(h * 0.08, h * 0.2, h * 0.08), CFrame.new(base + Vector3.new(0, h * 0.1, 0)), rgb(95, 62, 34), MAT.Wood)
	for k = 0, 3 do
		local y = h * (0.22 + k * 0.19); local w = h * (0.55 - k * 0.12)
		for a = 0, 1 do D(parent, "Etage", Vector3.new(w, h * 0.2, w), CFrame.new(base + Vector3.new(0, y, 0)) * CFrame.Angles(0, a * math.pi / 4 + k * 0.3, 0), couleur, MAT.Grass) end
		D(parent, "Neige", Vector3.new(w * 0.8, h * 0.04, w * 0.8), CFrame.new(base + Vector3.new(0, y + h * 0.1, 0)) * CFrame.Angles(0, k * 0.3, 0), rgb(245, 248, 252), MAT.Snow)
	end
	if deco then
		local e = D(parent, "Etoile", Vector3.new(h * 0.1, h * 0.1, h * 0.1), CFrame.new(base + Vector3.new(0, h * 0.98, 0)), rgb(255, 210, 60), MAT.Neon, Enum.PartType.Ball)
		local l = Instance.new("PointLight"); l.Color = rgb(255, 214, 150); l.Range = 14; l.Parent = e
	end
end
local DECOR = {
	[1] = function(z, c) -- Rue Principale : lampadaires et bancs de neige
		for k = -2, 2 do
			for s = -1, 1, 2 do
				local b = c + Vector3.new(k * 30, 0, s * 52)
				P(z, "Poteau", Vector3.new(0.8, 14, 0.8), CFrame.new(b + Vector3.new(0, 7, 0)), rgb(30, 40, 60), MAT.Metal)
				local f = D(z, "Fanal", Vector3.new(2, 2, 2), CFrame.new(b + Vector3.new(0, 14.5, 0)), rgb(255, 214, 150), MAT.Neon)
				local l = Instance.new("PointLight"); l.Color = rgb(255, 214, 150); l.Range = 22; l.Parent = f
				D(z, "BancNeige", Vector3.new(14, 3, 5), CFrame.new(b + Vector3.new(15, 1, 0)), rgb(245, 248, 252), MAT.Snow)
			end
		end
	end,
	[2] = function(z, c) -- Érablière : érables rouges, chaudières, cabane
		for k = 1, 10 do
			local a = k / 10 * math.pi * 2
			local b = c + Vector3.new(math.cos(a) * 62, 0, math.sin(a) * 46)
			P(z, "Tronc", Vector3.new(2, 12, 2), CFrame.new(b + Vector3.new(0, 6, 0)), rgb(90, 60, 40), MAT.Wood)
			for j = 1, 3 do D(z, "Feuilles", Vector3.new(9, 6, 9), CFrame.new(b + Vector3.new((j - 2) * 2.5, 13 + j, (j % 2) * 2)), ({ rgb(200, 50, 30), rgb(230, 110, 30), rgb(250, 170, 40) })[j], MAT.Grass, Enum.PartType.Ball) end
			D(z, "Chaudiere", Vector3.new(1, 1.2, 1), CFrame.new(b + Vector3.new(0, 3, -1.3)), rgb(180, 185, 195), MAT.Metal)
		end
		local cab = P(z, "Cabane", Vector3.new(16, 9, 12), CFrame.new(c + Vector3.new(-55, 4.5, -38)), rgb(130, 80, 45), MAT.WoodPlanks)
		ecrire(P(z, "Enseigne", Vector3.new(12, 3, 0.5), CFrame.new(cab.Position + Vector3.new(0, 6.5, 6.3)), rgb(90, 55, 30), MAT.Wood), "🍁 Cabane à sucre", nil, Enum.NormalId.Back)
	end,
	[3] = function(z, c) -- Château de glace : cristaux
		for k = 1, 14 do
			local a = k / 14 * math.pi * 2
			local b = c + Vector3.new(math.cos(a) * 64, 0, math.sin(a) * 48)
			local h = 8 + (k % 4) * 4
			local p = P(z, "Cristal", Vector3.new(3, h, 3), CFrame.new(b + Vector3.new(0, h / 2, 0)) * CFrame.Angles(0, k, 0.15), rgb(170, 225, 255), MAT.Glass)
			p.Transparency = 0.25
		end
		for s = -1, 1, 2 do
			local t = P(z, "Tour", Vector3.new(10, 26, 10), CFrame.new(c + Vector3.new(s * 40, 13, -50)), rgb(200, 235, 255), MAT.Ice)
			D(z, "Toit", Vector3.new(12, 10, 12), CFrame.new(t.Position + Vector3.new(0, 17, 0)) * CFrame.Angles(0, math.pi / 4, 0), rgb(120, 190, 240), MAT.Ice)
		end
	end,
	[4] = function(z, c) -- Forêt boréale : grands sapins foncés, bûches
		for k = 1, 16 do
			local a = k / 16 * math.pi * 2
			sapin(z, c + Vector3.new(math.cos(a) * 66, 0, math.sin(a) * 50), 18 + (k % 3) * 6, rgb(20, 70, 45), false)
		end
		for k = 1, 4 do P(z, "Buche", Vector3.new(8, 1.6, 1.6), CFrame.new(c + Vector3.new(-30 + k * 12, 0.8, 40)) * CFrame.Angles(0, k, 0), rgb(110, 75, 45), MAT.Wood, Enum.PartType.Cylinder) end
	end,
	[5] = function(z, c) -- Pôle Nord : cannes de bonbon, atelier
		for k = 1, 12 do
			local a = k / 12 * math.pi * 2
			local b = c + Vector3.new(math.cos(a) * 62, 0, math.sin(a) * 46)
			for j = 0, 5 do D(z, "Canne", Vector3.new(1.4, 2, 1.4), CFrame.new(b + Vector3.new(0, 1 + j * 2, 0)), j % 2 == 0 and rgb(220, 30, 40) or rgb(250, 250, 250), MAT.SmoothPlastic, Enum.PartType.Cylinder) end
		end
		local at = P(z, "Atelier", Vector3.new(26, 12, 14), CFrame.new(c + Vector3.new(0, 6, -50)), rgb(160, 40, 40), MAT.Brick)
		D(z, "Toit", Vector3.new(28, 2, 16), CFrame.new(at.Position + Vector3.new(0, 7, 0)), rgb(245, 248, 252), MAT.Snow)
		ecrire(P(z, "Enseigne", Vector3.new(18, 3, 0.5), CFrame.new(at.Position + Vector3.new(0, 3, 7.3)), rgb(30, 90, 50), MAT.Wood), "🎅 Atelier du Père Noël", nil, Enum.NormalId.Back)
		sapin(z, c + Vector3.new(-6, 0, 42), 22, rgb(30, 100, 60), true)
	end,
}
for zi, zc in ipairs(C.ZONES) do
	local z = Instance.new("Folder"); z.Name = "Zone" .. zi; z.Parent = monde
	local c = C.centreZone(zi)
	local sol = P(z, "Sol", Vector3.new(C.ECART_ZONES, 6, 120), CFrame.new(c + Vector3.new(0, -3, 0)), zc.sol, MAT.Snow)
	P(z, "Dessous", Vector3.new(C.ECART_ZONES - 10, 30, 110), CFrame.new(c + Vector3.new(0, -20, 0)), rgb(120, 130, 150), MAT.Slate)
	-- garde-fous (murets de neige) au nord et au sud
	for s = -1, 1, 2 do
		P(z, "Muret", Vector3.new(C.ECART_ZONES, 4, 3), CFrame.new(c + Vector3.new(0, 2, s * 59)), rgb(240, 244, 250), MAT.Snow)
		local inv = P(z, "MurInvisible", Vector3.new(C.ECART_ZONES, 40, 1), CFrame.new(c + Vector3.new(0, 20, s * 61)), rgb(255, 255, 255)); inv.Transparency = 1
	end
	if zi == 1 then
		local inv = P(z, "MurInvisible", Vector3.new(1, 40, 120), CFrame.new(c + Vector3.new(-C.ECART_ZONES / 2 - 1, 20, 0)), rgb(255, 255, 255)); inv.Transparency = 1
		P(z, "Muret", Vector3.new(3, 4, 120), CFrame.new(c + Vector3.new(-C.ECART_ZONES / 2 + 1.5, 2, 0)), rgb(240, 244, 250), MAT.Snow)
		-- point d'arrivée + portail de retour
		local sp = P(z, "Arrivee", Vector3.new(12, 0.4, 12), CFrame.new(c + Vector3.new(-60, 0.2, 0)), rgb(25, 60, 160), MAT.SmoothPlastic)
		sp.Transparency = 0.3
		local porte = P(z, "PortailVille", Vector3.new(1, 12, 10), CFrame.new(c + Vector3.new(-78, 6, 0)), rgb(80, 200, 255), MAT.Neon); porte.Transparency = 0.4; porte.CanCollide = false
		ecrire(porte, "🏠 Retour en ville", nil, Enum.NormalId.Right)
		local pp = Instance.new("ProximityPrompt"); pp.ActionText = "Retour en ville"; pp.ObjectText = "Portail"; pp.HoldDuration = 0.3; pp.MaxActivationDistance = 12; pp.Parent = porte
		local acc = P(z, "Accueil", Vector3.new(30, 7, 0.6), CFrame.new(c + Vector3.new(-60, 12, -20)), rgb(20, 40, 90), MAT.SmoothPlastic)
		ecrire(acc, "🎁 Clique sur les cadeaux pour les ouvrir!", nil, Enum.NormalId.Back)
	else
		if zi == #C.ZONES then
			local inv = P(z, "MurInvisible", Vector3.new(1, 40, 120), CFrame.new(c + Vector3.new(C.ECART_ZONES / 2 + 1, 20, 0)), rgb(255, 255, 255)); inv.Transparency = 1
			P(z, "Muret", Vector3.new(3, 4, 120), CFrame.new(c + Vector3.new(C.ECART_ZONES / 2 - 1.5, 2, 0)), rgb(240, 244, 250), MAT.Snow)
		end
		-- barrière payante à l'entrée de la zone
		local bx = c.X - C.ECART_ZONES / 2
		local bar = P(z, "Barriere", Vector3.new(2, 30, 124), CFrame.new(Vector3.new(bx, c.Y + 15, c.Z)), zc.ruban, MAT.ForceField)
		bar.Transparency = 0.2; bar:SetAttribute("Zone", zi)
		for _, face in ipairs({ Enum.NormalId.Left, Enum.NormalId.Right }) do
			local pan = P(z, "Panneau", Vector3.new(1, 8, 34), CFrame.new(Vector3.new(bx + (face == Enum.NormalId.Left and -1.6 or 1.6), c.Y + 9, c.Z)), rgb(20, 40, 90))
			pan.CanCollide = false; pan:SetAttribute("Zone", zi)
			ecrire(pan, zc.icone .. " " .. zc.nom .. "\n🔒 " .. C.court(zc.prix) .. " 🪙", rgb(255, 230, 120), face)
		end
		local pp = Instance.new("ProximityPrompt"); pp.ActionText = "Ouvrir (" .. C.court(zc.prix) .. " 🪙)"; pp.ObjectText = zc.nom
		pp.HoldDuration = 0.4; pp.MaxActivationDistance = 16; pp.RequiresLineOfSight = false; pp.Parent = bar
	end
	-- arche avec le nom de la zone
	for s = -1, 1, 2 do P(z, "Pilier", Vector3.new(3, 20, 3), CFrame.new(c + Vector3.new(-C.ECART_ZONES / 2 + 8, 10, s * 22)), zc.ruban, MAT.SmoothPlastic) end
	local arche = P(z, "Arche", Vector3.new(3, 5, 47), CFrame.new(c + Vector3.new(-C.ECART_ZONES / 2 + 8, 21, 0)), zc.boite, MAT.SmoothPlastic)
	ecrire(arche, zc.icone .. " " .. zc.nom, nil, Enum.NormalId.Left)
	ecrire(arche, zc.icone .. " " .. zc.nom, nil, Enum.NormalId.Right)
	-- emplacements des cadeaux
	local spots = Instance.new("Folder"); spots.Name = "Emplacements"; spots.Parent = z
	for ix = -2, 2 do for iz = -1, 1 do
		local p = P(spots, "Spot", Vector3.new(1, 1, 1), CFrame.new(c + Vector3.new(ix * 24 + 6, 0, iz * 26)), rgb(255, 255, 255))
		p.Transparency = 1; p.CanCollide = false; p.CanQuery = false
	end end
	local cad = Instance.new("Folder"); cad.Name = "Cadeaux"; cad.Parent = z
	DECOR[zi](z, c)
end
monde.Parent = workspace

local dv = Instance.new("Vector3Value"); dv.Name = "🎁 Monde des Cadeaux"; dv.Value = C.centreZone(1) + Vector3.new(-60, 3, 0)
dv:SetAttribute("Icone", "🎁"); dv:SetAttribute("Ordre", 1); dv.Parent = RS.STDestinations

-- =====================================================================
-- 5) SERVEUR
-- =====================================================================
local srv = Instance.new("Script"); srv.Name = "STBestiolesServeur"
srv.Source = [===[
local Players = game:GetService("Players")
local RS = game:GetService("ReplicatedStorage")
local DSS = game:GetService("DataStoreService")
local C = require(RS:WaitForChild("STBestiolesConfig"))
local R = RS:WaitForChild("STBestiolesRemotes")
local MONDE = workspace:WaitForChild("MondeDesCadeaux")
local alea = Random.new()

-- ---------- sauvegarde (DataStore SÉPARÉ, jamais celui de la ville) ----------
local store
pcall(function() store = DSS:GetDataStore(C.DATASTORE) end)
local D = {}        -- données par joueur
local charge = {}   -- true seulement si le chargement a réussi (sinon on ne sauvegarde PAS, pour ne rien écraser)
local dernierCoup = {}

local function neuf() return { v = 1, b = {}, outil = 1, zone = 1, enclos = 0, chance = 0, vitesse = 1, index = {}, nid = 0 } end
local function nettoyer(d)
	local n = neuf()
	if typeof(d) ~= "table" then return n end
	for k, v in pairs(d) do n[k] = v end
	local propre = {}
	for _, b in ipairs(typeof(n.b) == "table" and n.b or {}) do
		if typeof(b) == "table" and C.PAR_ID[b.e] then
			table.insert(propre, { k = b.k or 0, e = b.e, c = math.clamp(tonumber(b.c) or 1, 1, 3), t = math.clamp(tonumber(b.t) or 1, 1, 3) })
		end
	end
	n.b = propre
	n.outil = math.clamp(tonumber(n.outil) or 1, 1, #C.OUTILS)
	n.zone = math.clamp(tonumber(n.zone) or 1, 1, #C.ZONES)
	n.enclos = math.clamp(tonumber(n.enclos) or 0, 0, C.ENCLOS_NIVEAUX)
	n.chance = math.clamp(tonumber(n.chance) or 0, 0, C.CHANCE_NIVEAUX)
	n.vitesse = math.clamp(tonumber(n.vitesse) or 1, 1, #C.VITESSES)
	if typeof(n.index) ~= "table" then n.index = {} end
	n.nid = tonumber(n.nid) or #n.b
	return n
end
local function charger(j)
	if not store then D[j] = neuf(); charge[j] = false; return end
	for essai = 1, 3 do
		local ok, data = pcall(function() return store:GetAsync("b_" .. j.UserId) end)
		if ok then D[j] = nettoyer(data); charge[j] = true; return end
		task.wait(2 * essai)
	end
	D[j] = neuf(); charge[j] = false
	R.Annonce:FireClient(j, "⚠️ Sauvegarde des bestioles indisponible pour l'instant : tes nouvelles bestioles ne seront pas gardées.", Color3.fromRGB(255, 120, 80))
end
local function sauver(j)
	if not store or not charge[j] or not D[j] then return end
	local d = D[j]
	pcall(function()
		store:UpdateAsync("b_" .. j.UserId, function() return { v = 1, b = d.b, outil = d.outil, zone = d.zone, enclos = d.enclos, chance = d.chance, vitesse = d.vitesse, index = d.index, nid = d.nid } end)
	end)
end

-- ---------- calculs ----------
local function chanceMult(d) return 1 + d.chance * C.CHANCE_PAS end
local function places(d) return C.ENCLOS_DEPART + d.enclos end
local function trier(d) table.sort(d.b, function(a, b) return C.valeur(a.e, a.c, a.t) > C.valeur(b.e, b.c, b.t) end) end
local function revenu(d)
	local s = 0
	for i = 1, math.min(places(d), #d.b) do local b = d.b[i]; s += C.valeur(b.e, b.c, b.t) end
	return s
end
local function pieces(j) return j:GetAttribute("Pieces") or 0 end
local function ajouterPieces(j, n) j:SetAttribute("Pieces", math.floor(pieces(j) + n)) end

local function envoyerEtat(j)
	local d = D[j]; if not d then return end
	trier(d)
	local rv = revenu(d)
	j:SetAttribute("RevenuBestioles", rv)
	j:SetAttribute("ZoneCadeaux", d.zone)
	local s = {}
	for i = 1, math.min(C.SUIVEURS, #d.b) do local b = d.b[i]; table.insert(s, b.e .. ":" .. b.c .. ":" .. b.t) end
	j:SetAttribute("Suiveurs", table.concat(s, ","))
	R.Etat:FireClient(j, { outil = d.outil, zone = d.zone, enclos = d.enclos, chance = d.chance, vitesse = d.vitesse, revenu = rv, places = places(d), b = d.b, index = d.index, sauvegarde = charge[j] == true })
end

-- ---------- tirage ----------
local function tirer(zone, chance, dore)
	local liste, total = C.poidsZone(zone, chance)
	if dore then
		local l2, t2 = {}, 0
		for _, x in ipairs(liste) do if x.e.rarete >= 3 then table.insert(l2, x); t2 += x.w end end
		liste, total = l2, t2
	end
	local r = alea:NextNumber() * total
	local esp = liste[#liste].e
	for _, x in ipairs(liste) do r -= x.w; if r <= 0 then esp = x.e; break end end
	local couleur, taille = 1, 1
	local rc = alea:NextNumber()
	if rc < C.COULEURS[3].chance * chance then couleur = 3 elseif rc < (C.COULEURS[3].chance + C.COULEURS[2].chance) * chance then couleur = 2 end
	local rt = alea:NextNumber()
	if rt < C.TAILLES[3].chance * chance then taille = 3 elseif rt < (C.TAILLES[3].chance + C.TAILLES[2].chance) * chance then taille = 2 end
	return esp, couleur, taille
end

local function ajouterBestiole(j, e, couleur, taille)
	local d = D[j]
	d.nid += 1
	table.insert(d.b, { k = d.nid, e = e.id, c = couleur, t = taille })
	local nouveau = not d.index[e.id]
	d.index[e.id] = true
	if #d.b > C.MAX_BESTIOLES then
		trier(d)
		local pire = table.remove(d.b)
		ajouterPieces(j, C.valeur(pire.e, pire.c, pire.t) * C.VENTE_SECONDES)
	end
	return nouveau
end

-- ---------- cadeaux ----------
local degats = {} -- [cadeau] = { [joueur] = dégâts }
local apparaitre
local function construireCadeau(zi, spot, dore)
	local zc = C.ZONES[zi]
	local t = zc.taille
	local m = Instance.new("Model"); m.Name = dore and "CadeauDore" or "Cadeau"
	local boite = Instance.new("Part"); boite.Name = "Boite"; boite.Size = Vector3.new(t, t * 0.85, t)
	boite.CFrame = CFrame.new(spot.Position + Vector3.new(0, t * 0.425, 0)) * CFrame.Angles(0, alea:NextNumber() * math.pi, 0)
	boite.Color = dore and Color3.fromRGB(255, 200, 50) or zc.boite
	boite.Material = dore and Enum.Material.Foil or Enum.Material.SmoothPlastic
	boite.Anchored = true; boite.Parent = m
	local function deco(nom, taille, cf, mat)
		local p = Instance.new("Part"); p.Name = nom; p.Size = taille; p.CFrame = cf; p.Color = dore and Color3.fromRGB(220, 40, 60) or zc.ruban
		p.Material = mat or Enum.Material.SmoothPlastic; p.Anchored = true; p.CanCollide = false; p.Parent = m
		return p
	end
	deco("Ruban", Vector3.new(t * 1.02, t * 0.87, t * 0.18), boite.CFrame)
	deco("Ruban", Vector3.new(t * 0.18, t * 0.87, t * 1.02), boite.CFrame)
	local haut = boite.CFrame * CFrame.new(0, t * 0.5, 0)
	for s = -1, 1, 2 do
		local n = deco("Noeud", Vector3.new(t * 0.4, t * 0.25, t * 0.25), haut * CFrame.new(s * t * 0.18, 0, 0) * CFrame.Angles(0, 0, s * 0.5))
		local sm = Instance.new("SpecialMesh"); sm.MeshType = Enum.MeshType.Sphere; sm.Parent = n
	end
	if dore then
		local s = Instance.new("Sparkles"); s.SparkleColor = Color3.fromRGB(255, 230, 120); s.Parent = boite
		local l = Instance.new("PointLight"); l.Color = Color3.fromRGB(255, 210, 80); l.Range = 16; l.Brightness = 2; l.Parent = boite
	end
	m.PrimaryPart = boite
	m:SetAttribute("Zone", zi)
	m:SetAttribute("Vie", zc.vie * (dore and C.CADEAU_DORE_VIE or 1))
	m:SetAttribute("Dore", dore == true)
	local cd = Instance.new("ClickDetector"); cd.MaxActivationDistance = 40; cd.Parent = boite
	m.Parent = MONDE["Zone" .. zi].Cadeaux
	degats[m] = {}
	cd.MouseClick:Connect(function(j)
		local d = D[j]; if not d or not m.Parent then return end
		if d.zone < zi then R.Annonce:FireClient(j, "🔒 Débloque d'abord cette zone!", Color3.fromRGB(255, 120, 80)); return end
		local maintenant = os.clock()
		local delai = 1 / C.VITESSES[d.vitesse]
		if dernierCoup[j] and maintenant - dernierCoup[j] < delai * 0.85 then return end
		dernierCoup[j] = maintenant
		local racine = j.Character and j.Character:FindFirstChild("HumanoidRootPart")
		if not racine or (racine.Position - boite.Position).Magnitude > 45 then return end
		local vie = m:GetAttribute("Vie")
		local fait = (degats[m][j] or 0) + C.OUTILS[d.outil].puissance
		degats[m][j] = fait
		R.Coup:FireClient(j, m, math.min(fait, vie), vie, C.OUTILS[d.outil].puissance)
		if fait >= vie then
			-- le cadeau s'ouvre pour ce joueur
			local esp, couleur, taille = tirer(zi, chanceMult(d), m:GetAttribute("Dore"))
			local nouveau = ajouterBestiole(j, esp, couleur, taille)
			local bonus = C.ZONES[zi].revenu * C.BONUS_OUVERTURE
			ajouterPieces(j, bonus)
			R.Eclosion:FireClient(j, esp.id, couleur, taille, nouveau, bonus, m:GetAttribute("Dore"), boite.Position)
			if esp.rarete >= 5 or couleur == 3 or taille == 3 then
				local coul = C.RARETES[esp.rarete].couleur
				R.Annonce:FireAllClients("🎉 " .. j.DisplayName .. " a trouvé : " .. C.nomComplet(esp.id, couleur, taille) .. " (1 sur " .. C.court(C.unSur(esp.id, couleur, taille)) .. ")!", coul)
			end
			envoyerEtat(j)
			degats[m] = nil
			local spot2 = spot
			m:Destroy()
			task.delay(1.5, function() apparaitre(zi, spot2) end)
		end
	end)
	return m
end
local occupe = {}
apparaitre = function(zi, ancien)
	if ancien then occupe[ancien] = nil end
	local libres = {}
	for _, s in ipairs(MONDE["Zone" .. zi].Emplacements:GetChildren()) do if not occupe[s] then table.insert(libres, s) end end
	if #libres == 0 then return end
	local s = libres[alea:NextInteger(1, #libres)]
	occupe[s] = true
	construireCadeau(zi, s, alea:NextNumber() < C.CADEAU_DORE_CHANCE)
end
for zi = 1, #C.ZONES do for _ = 1, C.CADEAUX_PAR_ZONE do apparaitre(zi) end end

-- ---------- achats ----------
local function acheter(j, quoi)
	local d = D[j]; if not d then return false, "Attends un peu..." end
	local prix, faire, nom
	if quoi == "outil" then
		if d.outil >= #C.OUTILS then return false, "Tu as déjà le meilleur outil!" end
		local o = C.OUTILS[d.outil + 1]; prix, nom = o.prix, o.icone .. " " .. o.nom
		faire = function() d.outil += 1 end
	elseif quoi == "zone" then
		if d.zone >= #C.ZONES then return false, "Toutes les zones sont ouvertes!" end
		local z = C.ZONES[d.zone + 1]; prix, nom = z.prix, z.icone .. " " .. z.nom
		faire = function() d.zone += 1 end
	elseif quoi == "enclos" then
		if d.enclos >= C.ENCLOS_NIVEAUX then return false, "Enclos au maximum!" end
		prix, nom = C.prixEnclos(d.enclos), "🏡 Enclos +1 place"
		faire = function() d.enclos += 1 end
	elseif quoi == "chance" then
		if d.chance >= C.CHANCE_NIVEAUX then return false, "Chance au maximum!" end
		prix, nom = C.prixChance(d.chance), "🍀 Chance +10 %"
		faire = function() d.chance += 1 end
	elseif quoi == "vitesse" then
		if d.vitesse >= #C.VITESSES then return false, "Vitesse au maximum!" end
		prix, nom = C.VITESSE_PRIX[d.vitesse], "⚡ Vitesse " .. C.VITESSES[d.vitesse + 1] .. " coups/s"
		faire = function() d.vitesse += 1 end
	else
		return false, "?"
	end
	if pieces(j) < prix then return false, "Pas assez de pièces 🪙 (" .. C.court(prix) .. ")" end
	ajouterPieces(j, -prix)
	faire()
	envoyerEtat(j)
	return true, nom .. " débloqué!"
end
R.Acheter.OnServerInvoke = acheter
R.DemanderEtat.OnServerInvoke = function(j) envoyerEtat(j); return true end

-- barrières : ouvrir avec E
for zi = 2, #C.ZONES do
	local bar = MONDE["Zone" .. zi]:FindFirstChild("Barriere")
	local pp = bar and bar:FindFirstChildOfClass("ProximityPrompt")
	if pp then pp.Triggered:Connect(function(j)
		local d = D[j]; if not d then return end
		if d.zone >= zi then return end
		if d.zone < zi - 1 then R.Annonce:FireClient(j, "🔒 Ouvre d'abord " .. C.ZONES[zi - 1].nom .. "!", Color3.fromRGB(255, 120, 80)); return end
		local ok, msg = acheter(j, "zone")
		R.Annonce:FireClient(j, (ok and "🎉 " or "❌ ") .. msg, ok and Color3.fromRGB(90, 220, 120) or Color3.fromRGB(255, 120, 80))
	end) end
end
-- portail de retour en ville
local porte = MONDE.Zone1:FindFirstChild("PortailVille")
if porte then
	porte:FindFirstChildOfClass("ProximityPrompt").Triggered:Connect(function(j)
		local dest = RS:FindFirstChild("STDestinations")
		local v = dest and (dest:FindFirstChild("Place centrale") or dest:FindFirstChildWhichIsA("Vector3Value"))
		if v and j.Character then j.Character:PivotTo(CFrame.new(v.Value + Vector3.new(0, 3, 0))) end
	end)
end
R.Retour.OnServerEvent:Connect(function(j)
	if j.Character then j.Character:PivotTo(CFrame.new(C.centreZone(1) + Vector3.new(-60, 4, 0))) end
end)

-- ---------- joueurs ----------
Players.PlayerAdded:Connect(function(j)
	charger(j)
	envoyerEtat(j)
end)
for _, j in ipairs(Players:GetPlayers()) do task.spawn(function() charger(j); envoyerEtat(j) end) end
Players.PlayerRemoving:Connect(function(j)
	sauver(j)
	D[j] = nil; charge[j] = nil; dernierCoup[j] = nil
	for _, t in pairs(degats) do t[j] = nil end
end)
game:BindToClose(function() for _, j in ipairs(Players:GetPlayers()) do sauver(j) end end)
task.spawn(function() while true do task.wait(120) for _, j in ipairs(Players:GetPlayers()) do sauver(j) end end end)

-- ---------- revenu chaque seconde ----------
task.spawn(function()
	while true do
		task.wait(1)
		for _, j in ipairs(Players:GetPlayers()) do
			local d = D[j]
			if d and j:GetAttribute("Pieces") ~= nil then
				local rv = j:GetAttribute("RevenuBestioles") or 0
				if rv > 0 then ajouterPieces(j, rv) end
			end
		end
	end
end)
]===]
srv.Parent = SSS

-- =====================================================================
-- 6) CLIENT : interface, coups, ouverture, bestioles qui suivent
-- =====================================================================
local cli = Instance.new("LocalScript"); cli.Name = "STBestiolesClient"
cli.Source = [===[
local Players = game:GetService("Players")
local RS = game:GetService("ReplicatedStorage")
local TS = game:GetService("TweenService")
local RunService = game:GetService("RunService")
local C = require(RS:WaitForChild("STBestiolesConfig"))
local M = require(RS:WaitForChild("STBestiolesModeles"))
local R = RS:WaitForChild("STBestiolesRemotes")
local joueur = Players.LocalPlayer
local MONDE = workspace:WaitForChild("MondeDesCadeaux")
local etat = { outil = 1, zone = 1, enclos = 0, chance = 0, vitesse = 1, revenu = 0, places = C.ENCLOS_DEPART, b = {}, index = {} }

local function rgb(r, g, b) return Color3.fromRGB(r, g, b) end
local NUIT, NUIT2, BLANC, OR, VERT, ROUGE = rgb(20, 30, 62), rgb(32, 46, 92), rgb(245, 248, 255), rgb(255, 205, 60), rgb(60, 210, 110), rgb(235, 70, 80)
local POLICE = Enum.Font.FredokaOne
local function cree(c, props, parent) local o = Instance.new(c); for k, v in pairs(props) do o[k] = v end; o.Parent = parent; return o end
local function coins(o, r) cree("UICorner", { CornerRadius = UDim.new(0, r or 12) }, o) end
local function bord(o, c, e) cree("UIStroke", { Color = c, Thickness = e or 2, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }, o) end
local function txt(parent, t, props)
	local l = cree("TextLabel", { BackgroundTransparency = 1, Text = t, Font = POLICE, TextScaled = true, TextColor3 = BLANC }, parent)
	for k, v in pairs(props or {}) do l[k] = v end
	return l
end
local function bouton(parent, t, coul, props)
	local b = cree("TextButton", { Text = t, Font = POLICE, TextScaled = true, TextColor3 = BLANC, BackgroundColor3 = coul, AutoButtonColor = true }, parent)
	coins(b, 10); bord(b, BLANC, 2)
	cree("UIPadding", { PaddingTop = UDim.new(0, 4), PaddingBottom = UDim.new(0, 4), PaddingLeft = UDim.new(0, 6), PaddingRight = UDim.new(0, 6) }, b)
	for k, v in pairs(props or {}) do b[k] = v end
	return b
end
local function son(id, vitesse, vol)
	local s = Instance.new("Sound"); s.SoundId = id; s.PlaybackSpeed = vitesse or 1; s.Volume = vol or 0.5; s.Parent = workspace; s:Play()
	game:GetService("Debris"):AddItem(s, 3)
end

local gui = cree("ScreenGui", { Name = "STBestiolesUI", ResetOnSpawn = false, IgnoreGuiInset = false, ZIndexBehavior = Enum.ZIndexBehavior.Sibling }, joueur:WaitForChild("PlayerGui"))

-- ===== colonne de gauche : revenu + boutons =====
local gauche = cree("Frame", { AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 12, 0.5, 0), Size = UDim2.new(0, 190, 0, 210), BackgroundTransparency = 1 }, gui)
cree("UIListLayout", { Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }, gauche)
local carteRev = cree("Frame", { Size = UDim2.new(1, 0, 0, 58), BackgroundColor3 = NUIT, LayoutOrder = 1 }, gauche)
coins(carteRev, 14); bord(carteRev, OR, 2)
local lRev = txt(carteRev, "🪙 +0 /s", { Position = UDim2.new(0, 8, 0, 4), Size = UDim2.new(1, -16, 0, 28), TextColor3 = OR })
local lOutil = txt(carteRev, "🧹 Pelle en plastique", { Position = UDim2.new(0, 8, 0, 33), Size = UDim2.new(1, -16, 0, 18), TextColor3 = rgb(190, 210, 255) })
local bBest = bouton(gauche, "🐾 Bestioles", rgb(150, 80, 230), { Size = UDim2.new(1, 0, 0, 42), LayoutOrder = 2 })
local bAmel = bouton(gauche, "⬆️ Améliorer", rgb(40, 170, 90), { Size = UDim2.new(1, 0, 0, 42), LayoutOrder = 3 })
local bAller = bouton(gauche, "🎁 Monde des Cadeaux", rgb(230, 120, 30), { Size = UDim2.new(1, 0, 0, 42), LayoutOrder = 4 })

-- ===== annonces =====
local annonces = cree("Frame", { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 110), Size = UDim2.new(0, 560, 0, 200), BackgroundTransparency = 1 }, gui)
cree("UIListLayout", { Padding = UDim.new(0, 6), HorizontalAlignment = Enum.HorizontalAlignment.Center }, annonces)
local function annonce(t, coul)
	local f = cree("TextLabel", { Size = UDim2.new(1, 0, 0, 38), BackgroundColor3 = NUIT, Text = t, Font = POLICE, TextScaled = true, TextColor3 = coul or BLANC }, annonces)
	coins(f, 12); bord(f, coul or BLANC, 2)
	cree("UIPadding", { PaddingLeft = UDim.new(0, 10), PaddingRight = UDim.new(0, 10), PaddingTop = UDim.new(0, 5), PaddingBottom = UDim.new(0, 5) }, f)
	task.delay(5, function() TS:Create(f, TweenInfo.new(0.4), { BackgroundTransparency = 1, TextTransparency = 1 }):Play(); task.wait(0.45); f:Destroy() end)
end
R.Annonce.OnClientEvent:Connect(function(t, c) annonce(t, c); if string.sub(t, 1, 4) == "🎉" then son("rbxasset://sounds/electronicpingshort.wav", 0.8, 0.7) end end)

-- ===== fenêtre =====
local fen = cree("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0.5, 0), Size = UDim2.fromScale(0.94, 0.82), BackgroundColor3 = NUIT, Visible = false, ZIndex = 5 }, gui)
coins(fen, 20); bord(fen, BLANC, 3)
cree("UISizeConstraint", { MaxSize = Vector2.new(620, 430) }, fen)
cree("UIAspectRatioConstraint", { AspectRatio = 620 / 430 }, fen)
local fenTitre = txt(fen, "", { Position = UDim2.new(0, 16, 0, 8), Size = UDim2.new(1, -80, 0, 36), TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 6 })
local fermer = bouton(fen, "✕", ROUGE, { Position = UDim2.new(1, -52, 0, 8), Size = UDim2.new(0, 40, 0, 36), ZIndex = 6 })
local onglets = cree("Frame", { Position = UDim2.new(0, 12, 0, 50), Size = UDim2.new(1, -24, 0, 34), BackgroundTransparency = 1, ZIndex = 6 }, fen)
cree("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 6) }, onglets)
local contenu = cree("ScrollingFrame", { Position = UDim2.new(0, 12, 0, 92), Size = UDim2.new(1, -24, 1, -104), BackgroundColor3 = NUIT2, ScrollBarThickness = 8, CanvasSize = UDim2.new(), AutomaticCanvasSize = Enum.AutomaticSize.Y, ZIndex = 6 }, fen)
coins(contenu, 12)
cree("UIPadding", { PaddingTop = UDim.new(0, 8), PaddingLeft = UDim.new(0, 8), PaddingRight = UDim.new(0, 8), PaddingBottom = UDim.new(0, 8) }, contenu)
fermer.Activated:Connect(function() fen.Visible = false end)

local page = "bestioles"
local function vider() for _, o in ipairs(contenu:GetChildren()) do if o:IsA("GuiObject") then o:Destroy() end end end
local function apercu(parent, id, c, t, z)
	local vp = cree("ViewportFrame", { BackgroundTransparency = 1, Size = UDim2.new(1, 0, 1, 0), ZIndex = z or 7, Ambient = rgb(200, 200, 210), LightColor = rgb(255, 255, 255) }, parent)
	local m = M.construire(id, c, t); if not m then return vp end
	m.Parent = vp
	local cf, taille = m:GetBoundingBox()
	local cam = Instance.new("Camera"); cam.FieldOfView = 40; cam.Parent = vp; vp.CurrentCamera = cam
	local d = math.max(taille.X, taille.Y, taille.Z) * 1.6
	cam.CFrame = CFrame.lookAt(cf.Position + Vector3.new(d * 0.55, d * 0.35, -d * 0.85), cf.Position)
	return vp, m
end
local function carte(parent, ordre, haut)
	local f = cree("Frame", { BackgroundColor3 = NUIT, LayoutOrder = ordre, ZIndex = 7 }, parent)
	coins(f, 12); bord(f, haut or rgb(90, 110, 160), 2)
	return f
end

local PAGES = {}
PAGES.bestioles = function()
	fenTitre.Text = "🐾 Mes bestioles (" .. #etat.b .. ")  •  🏡 " .. math.min(#etat.b, etat.places) .. "/" .. etat.places .. " rapportent"
	cree("UIGridLayout", { CellSize = UDim2.new(0, 132, 0, 150), CellPadding = UDim2.new(0, 8, 0, 8), SortOrder = Enum.SortOrder.LayoutOrder }, contenu)
	if #etat.b == 0 then
		txt(contenu, "Va au 🎁 Monde des Cadeaux et clique sur un cadeau!", { Size = UDim2.new(0, 500, 0, 40), ZIndex = 7 })
	end
	for i, b in ipairs(etat.b) do
		if i > 120 then break end
		local e = C.PAR_ID[b.e]
		local rar = C.RARETES[e.rarete]
		local f = carte(contenu, i, i <= etat.places and rar.couleur or rgb(70, 80, 110))
		local zoneVp = cree("Frame", { Size = UDim2.new(1, 0, 0, 84), BackgroundTransparency = 1, ZIndex = 7 }, f)
		if i <= 40 then apercu(zoneVp, b.e, b.c, b.t) else txt(zoneVp, "🐾", { ZIndex = 7 }) end
		txt(f, C.nomComplet(b.e, b.c, b.t), { Position = UDim2.new(0, 4, 0, 84), Size = UDim2.new(1, -8, 0, 22), TextColor3 = rar.couleur, ZIndex = 8 })
		txt(f, "🪙 " .. C.court(C.valeur(b.e, b.c, b.t)) .. "/s", { Position = UDim2.new(0, 4, 0, 106), Size = UDim2.new(1, -8, 0, 18), TextColor3 = OR, ZIndex = 8 })
		txt(f, i <= etat.places and "✓ dans l'enclos" or "au repos", { Position = UDim2.new(0, 4, 0, 126), Size = UDim2.new(1, -8, 0, 16), TextColor3 = i <= etat.places and VERT or rgb(150, 160, 190), ZIndex = 8 })
	end
end
local function ligneAchat(ordre, titre, detail, prix, quoi, coul)
	local f = carte(contenu, ordre, coul)
	f.Size = UDim2.new(1, -4, 0, 62)
	txt(f, titre, { Position = UDim2.new(0, 12, 0, 6), Size = UDim2.new(1, -190, 0, 28), TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 8 })
	txt(f, detail, { Position = UDim2.new(0, 12, 0, 34), Size = UDim2.new(1, -190, 0, 20), TextXAlignment = Enum.TextXAlignment.Left, TextColor3 = rgb(180, 195, 235), ZIndex = 8 })
	if prix then
		local b = bouton(f, "🪙 " .. C.court(prix), (joueur:GetAttribute("Pieces") or 0) >= prix and VERT or rgb(90, 100, 130), { AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -10, 0.5, 0), Size = UDim2.new(0, 160, 0, 44), ZIndex = 8 })
		b.Activated:Connect(function()
			local ok, msg = R.Acheter:InvokeServer(quoi)
			annonce((ok and "✅ " or "❌ ") .. msg, ok and VERT or ROUGE)
			son("rbxasset://sounds/electronicpingshort.wav", ok and 1.4 or 0.6)
		end)
	else
		txt(f, "MAX ✓", { AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -10, 0.5, 0), Size = UDim2.new(0, 120, 0, 32), TextColor3 = VERT, ZIndex = 8 })
	end
end
PAGES.ameliorations = function()
	fenTitre.Text = "⬆️ Améliorations"
	cree("UIListLayout", { Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }, contenu)
	local o, on = C.OUTILS[etat.outil], C.OUTILS[etat.outil + 1]
	ligneAchat(1, on and (on.icone .. " " .. on.nom) or (o.icone .. " " .. o.nom),
		on and ("Puissance " .. C.court(o.puissance) .. " → " .. C.court(on.puissance) .. " par coup") or "Le meilleur outil!", on and on.prix, "outil", OR)
	local z, zn = C.ZONES[etat.zone], C.ZONES[etat.zone + 1]
	ligneAchat(2, zn and ("🔓 " .. zn.icone .. " " .. zn.nom) or "🗺️ Toutes les zones",
		zn and ("Revenu de base x" .. math.floor(zn.revenu / z.revenu) .. " • cadeaux de " .. C.court(zn.vie) .. " PV") or "Tout est ouvert!", zn and zn.prix, "zone", rgb(80, 200, 255))
	ligneAchat(3, "🏡 Enclos : " .. etat.places .. " places", "Plus de bestioles qui rapportent en même temps",
		etat.enclos < C.ENCLOS_NIVEAUX and C.prixEnclos(etat.enclos) or nil, "enclos", rgb(150, 80, 230))
	ligneAchat(4, "🍀 Chance x" .. string.format("%.1f", 1 + etat.chance * C.CHANCE_PAS):gsub("%.", ","), "Plus de Rare et mieux, d'Or, d'Arc-en-ciel et d'Énormes",
		etat.chance < C.CHANCE_NIVEAUX and C.prixChance(etat.chance) or nil, "chance", VERT)
	ligneAchat(5, "⚡ Vitesse : " .. C.VITESSES[etat.vitesse] .. " coups/s", "Frappe les cadeaux plus vite",
		C.VITESSE_PRIX[etat.vitesse], "vitesse", rgb(255, 140, 60))
end
PAGES.index = function()
	local total, trouve = #C.ESPECES, 0
	for _, e in ipairs(C.ESPECES) do if etat.index[e.id] then trouve += 1 end end
	fenTitre.Text = "📖 Index : " .. trouve .. "/" .. total .. " bestioles trouvées"
	cree("UIGridLayout", { CellSize = UDim2.new(0, 132, 0, 140), CellPadding = UDim2.new(0, 8, 0, 8), SortOrder = Enum.SortOrder.LayoutOrder }, contenu)
	for i, e in ipairs(C.ESPECES) do
		local rar = C.RARETES[e.rarete]
		local vu = etat.index[e.id]
		local f = carte(contenu, i, vu and rar.couleur or rgb(60, 70, 100))
		local zv = cree("Frame", { Size = UDim2.new(1, 0, 0, 80), BackgroundTransparency = 1, ZIndex = 7 }, f)
		if vu then apercu(zv, e.id, 1, 1) else txt(zv, "❓", { ZIndex = 7 }) end
		txt(f, vu and e.nom or "???", { Position = UDim2.new(0, 4, 0, 80), Size = UDim2.new(1, -8, 0, 20), TextColor3 = rar.couleur, ZIndex = 8 })
		txt(f, rar.nom .. " • " .. C.ZONES[e.zone].icone, { Position = UDim2.new(0, 4, 0, 100), Size = UDim2.new(1, -8, 0, 16), TextColor3 = rgb(180, 195, 235), ZIndex = 8 })
		txt(f, "1 sur " .. C.court(C.unSur(e.id, 1, 1)), { Position = UDim2.new(0, 4, 0, 118), Size = UDim2.new(1, -8, 0, 16), TextColor3 = OR, ZIndex = 8 })
	end
end
local function afficher(p)
	page = p; vider()
	for _, o in ipairs(contenu:GetChildren()) do if o:IsA("UIGridLayout") or o:IsA("UIListLayout") then o:Destroy() end end
	PAGES[p]()
	for _, b in ipairs(onglets:GetChildren()) do if b:IsA("TextButton") then b.BackgroundColor3 = b.Name == p and rgb(80, 150, 255) or NUIT2 end end
	fen.Visible = true
end
for i, o in ipairs({ { "bestioles", "🐾 Bestioles" }, { "ameliorations", "⬆️ Améliorer" }, { "index", "📖 Index" } }) do
	local b = bouton(onglets, o[2], NUIT2, { Name = o[1], Size = UDim2.new(0, 150, 1, 0), LayoutOrder = i, ZIndex = 7 })
	b.Activated:Connect(function() afficher(o[1]) end)
end
bBest.Activated:Connect(function() if fen.Visible and page == "bestioles" then fen.Visible = false else afficher("bestioles") end end)
bAmel.Activated:Connect(function() if fen.Visible and page == "ameliorations" then fen.Visible = false else afficher("ameliorations") end end)
local function dansMonde()
	local r = joueur.Character and joueur.Character:FindFirstChild("HumanoidRootPart")
	return r and r.Position.X > C.ORIGINE.X - 200 and r.Position.Y > C.ORIGINE.Y - 100
end
bAller.Activated:Connect(function()
	local T = RS:FindFirstChild("STRemotes") and RS.STRemotes:FindFirstChild("Teleport")
	if dansMonde() then
		if T then T:FireServer("Place centrale") end
	else
		R.Retour:FireServer()
	end
end)

-- ===== état =====
local function majBarrieres()
	for zi = 2, #C.ZONES do
		local z = MONDE:FindFirstChild("Zone" .. zi)
		if z then
			for _, p in ipairs(z:GetChildren()) do
				if (p.Name == "Barriere" or p.Name == "Panneau") and p:IsA("BasePart") then
					local ouvert = etat.zone >= zi
					p.CanCollide = (p.Name == "Barriere") and not ouvert
					p.Transparency = ouvert and 1 or (p.Name == "Barriere" and 0.2 or 0)
					for _, g in ipairs(p:GetChildren()) do if g:IsA("SurfaceGui") then g.Enabled = not ouvert end; if g:IsA("ProximityPrompt") then g.Enabled = not ouvert end end
				end
			end
		end
	end
end
R.Etat.OnClientEvent:Connect(function(e)
	etat = e
	lRev.Text = "🪙 +" .. C.court(e.revenu) .. " /s"
	local o = C.OUTILS[e.outil]; lOutil.Text = o.icone .. " " .. o.nom .. " (" .. C.court(o.puissance) .. ")"
	majBarrieres()
	if fen.Visible then afficher(page) end
end)
task.spawn(function() R.DemanderEtat:InvokeServer() end)
task.spawn(function()
	while true do
		task.wait(0.5)
		bAller.Text = dansMonde() and "🏠 Retour en ville" or "🎁 Monde des Cadeaux"
		-- tombé de l'île? on revient à l'arrivée
		local r = joueur.Character and joueur.Character:FindFirstChild("HumanoidRootPart")
		if r and r.Position.X > C.ORIGINE.X - 200 and r.Position.Y < C.ORIGINE.Y - 80 and r.Position.Y > C.ORIGINE.Y - 400 then R.Retour:FireServer() end
	end
end)

-- ===== coups sur les cadeaux =====
local barres = {}
R.Coup.OnClientEvent:Connect(function(m, fait, vie, puissance)
	if not m or not m.PrimaryPart then return end
	local boite = m.PrimaryPart
	son("rbxasset://sounds/swordslash.wav", 1.2 + math.random() * 0.3, 0.35)
	-- secousse
	local orig = m:GetPivot()
	task.spawn(function()
		for k = 1, 3 do
			if not m.Parent then return end
			m:PivotTo(orig * CFrame.Angles(0, 0, (k % 2 == 0 and 1 or -1) * 0.08) * CFrame.new(0, 0.15, 0)); task.wait(0.03)
		end
		if m.Parent then m:PivotTo(orig) end
	end)
	-- barre de vie (à moi seulement)
	local bb = barres[m]
	if not bb or not bb.Parent then
		bb = cree("BillboardGui", { Size = UDim2.new(0, 120, 0, 18), StudsOffset = Vector3.new(0, boite.Size.Y + 1.5, 0), AlwaysOnTop = true, Adornee = boite }, joueur.PlayerGui)
		local fond = cree("Frame", { Name = "Fond", Size = UDim2.new(1, 0, 1, 0), BackgroundColor3 = NUIT }, bb); coins(fond, 6); bord(fond, BLANC, 1.5)
		cree("Frame", { Name = "Plein", Size = UDim2.new(1, 0, 1, 0), BackgroundColor3 = VERT }, fond).Parent = fond
		coins(fond.Plein, 6)
		barres[m] = bb
		m.Destroying:Connect(function() if bb then bb:Destroy() end end)
	end
	local reste = math.max(0, 1 - fait / vie)
	TS:Create(bb.Fond.Plein, TweenInfo.new(0.1), { Size = UDim2.new(reste, 0, 1, 0), BackgroundColor3 = VERT:Lerp(ROUGE, 1 - reste) }):Play()
	-- chiffre qui saute
	local nbb = cree("BillboardGui", { Size = UDim2.new(0, 90, 0, 30), StudsOffset = Vector3.new(math.random(-15, 15) / 10, boite.Size.Y, 0), AlwaysOnTop = true, Adornee = boite }, joueur.PlayerGui)
	local l = txt(nbb, "-" .. C.court(puissance), { Size = UDim2.new(1, 0, 1, 0), TextColor3 = OR, TextStrokeTransparency = 0 })
	TS:Create(nbb, TweenInfo.new(0.6), { StudsOffset = nbb.StudsOffset + Vector3.new(0, 3, 0) }):Play()
	TS:Create(l, TweenInfo.new(0.6), { TextTransparency = 1, TextStrokeTransparency = 1 }):Play()
	game:GetService("Debris"):AddItem(nbb, 0.7)
end)

-- ===== ouverture d'un cadeau : animation =====
local voile = cree("TextButton", { Text = "", AutoButtonColor = false, Size = UDim2.new(1, 0, 1, 0), BackgroundColor3 = rgb(0, 0, 0), BackgroundTransparency = 1, Visible = false, ZIndex = 20 }, gui)
local rev = cree("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0.45, 0), Size = UDim2.new(0, 360, 0, 380), BackgroundTransparency = 1, ZIndex = 21 }, voile)
local revRayons = cree("ImageLabel", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0.4, 0), Size = UDim2.new(0, 300, 0, 300), BackgroundTransparency = 0.3, BackgroundColor3 = OR, ZIndex = 21 }, rev)
coins(revRayons, 150)
local revVue = cree("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0.4, 0), Size = UDim2.new(0, 260, 0, 260), BackgroundTransparency = 1, ZIndex = 22 }, rev)
local revCadeau = txt(rev, "🎁", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0.4, 0), Size = UDim2.new(0, 160, 0, 160), ZIndex = 23 })
local revNom = txt(rev, "", { Position = UDim2.new(0, 0, 0.78, 0), Size = UDim2.new(1, 0, 0, 40), ZIndex = 23, TextStrokeTransparency = 0 })
local revInfo = txt(rev, "", { Position = UDim2.new(0, 0, 0.78, 42), Size = UDim2.new(1, 0, 0, 26), ZIndex = 23, TextColor3 = OR, TextStrokeTransparency = 0 })
local revNouveau = txt(rev, "", { Position = UDim2.new(0, 0, 0, -10), Size = UDim2.new(1, 0, 0, 30), ZIndex = 23, TextColor3 = VERT, TextStrokeTransparency = 0 })
local file, enCours = {}, false
local function montrer(id, couleur, taille, nouveau, bonus, dore)
	enCours = true
	local e = C.PAR_ID[id]; local rar = C.RARETES[e.rarete]
	for _, o in ipairs(revVue:GetChildren()) do o:Destroy() end
	voile.Visible = true; voile.BackgroundTransparency = 1
	TS:Create(voile, TweenInfo.new(0.2), { BackgroundTransparency = 0.45 }):Play()
	revCadeau.Visible = true; revCadeau.Text = dore and "🎁✨" or "🎁"; revCadeau.Rotation = 0
	revNom.Text = ""; revInfo.Text = ""; revNouveau.Text = ""
	revRayons.BackgroundColor3 = rar.couleur; revRayons.BackgroundTransparency = 1
	-- le cadeau tremble de plus en plus
	for k = 1, 10 do
		revCadeau.Rotation = (k % 2 == 0 and 1 or -1) * (4 + k * 1.5)
		son("rbxasset://sounds/swordslash.wav", 0.8 + k * 0.05, 0.25)
		task.wait(0.07 + (e.rarete >= 4 and 0.03 or 0))
	end
	revCadeau.Visible = false
	son("rbxasset://sounds/Rocket shot.wav", 1.6, 0.4)
	TS:Create(revRayons, TweenInfo.new(0.3), { BackgroundTransparency = 0.25 }):Play()
	local _, m = apercu(revVue, id, couleur, taille, 22)
	if m then M.cri(id, workspace, 0.7) end
	revNom.Text = C.nomComplet(id, couleur, taille); revNom.TextColor3 = rar.couleur
	revInfo.Text = rar.nom .. " • 1 sur " .. C.court(C.unSur(id, couleur, taille)) .. " • 🪙 " .. C.court(C.valeur(id, couleur, taille)) .. "/s  (+" .. C.court(bonus) .. ")"
	revNouveau.Text = nouveau and "⭐ NOUVELLE BESTIOLE! ⭐" or ""
	-- la bestiole tourne
	local t0 = os.clock()
	local con
	if m then con = RunService.RenderStepped:Connect(function()
		local t = os.clock() - t0
		m:PivotTo(CFrame.Angles(0, t * 1.5, 0) * CFrame.new(0, math.abs(math.sin(t * 5)) * 0.4, 0))
		revRayons.Rotation = t * 40
	end) end
	local fin = os.clock() + (e.rarete >= 4 and 3 or 1.8)
	local clic = false
	local c2 = voile.Activated:Connect(function() clic = true end)
	while os.clock() < fin and not clic do task.wait(0.05) end
	c2:Disconnect(); if con then con:Disconnect() end
	voile.Visible = false
	enCours = false
end
R.Eclosion.OnClientEvent:Connect(function(id, couleur, taille, nouveau, bonus, dore)
	table.insert(file, { id, couleur, taille, nouveau, bonus, dore })
	if enCours then return end
	while #file > 0 do
		local x = table.remove(file, 1)
		-- une bestiole commune non nouvelle : petit message au lieu de la grande animation
		local e = C.PAR_ID[x[1]]
		if e.rarete <= 2 and x[2] == 1 and x[3] == 1 and not x[4] then
			annonce("🎁 " .. e.nom .. " • 🪙 " .. C.court(C.valeur(x[1], 1, 1)) .. "/s", C.RARETES[e.rarete].couleur)
			M.cri(x[1], workspace, 0.4)
		else
			montrer(table.unpack(x))
		end
	end
end)

-- ===== bestioles qui suivent (tous les joueurs) =====
local suiveurs = {} -- [joueur] = { cle = "...", modeles = { {m, id} } }
local OFFSETS = { Vector3.new(-4, 0, 4), Vector3.new(4, 0, 4), Vector3.new(0, 0, 8) }
local ANIM = {}
local function majSuiveurs(j)
	local cle = j:GetAttribute("Suiveurs") or ""
	local s = suiveurs[j]
	if s and s.cle == cle then return end
	if s then for _, x in ipairs(s.modeles) do x.m:Destroy() end end
	s = { cle = cle, modeles = {} }; suiveurs[j] = s
	local i = 0
	for bloc in string.gmatch(cle, "[^,]+") do
		local id, c, t = string.match(bloc, "([^:]+):(%d):(%d)")
		if id and C.PAR_ID[id] then
			i += 1
			local m = M.construire(id, tonumber(c), tonumber(t))
			if m then
				m.Parent = workspace
				table.insert(s.modeles, { m = m, id = id, i = i, pos = nil, ph = math.random() * 6 })
			end
		end
	end
end
local function brancher(j)
	j:GetAttributeChangedSignal("Suiveurs"):Connect(function() majSuiveurs(j) end)
	majSuiveurs(j)
end
for _, j in ipairs(Players:GetPlayers()) do brancher(j) end
Players.PlayerAdded:Connect(brancher)
Players.PlayerRemoving:Connect(function(j) local s = suiveurs[j]; if s then for _, x in ipairs(s.modeles) do x.m:Destroy() end end; suiveurs[j] = nil end)

local VOLANTS = { vole = 5, plane = 7, nage = 3.5, ondule = 3, flotte = 0 }
RunService.RenderStepped:Connect(function(dt)
	local t = os.clock()
	for j, s in pairs(suiveurs) do
		local r = j.Character and j.Character:FindFirstChild("HumanoidRootPart")
		local hum = j.Character and j.Character:FindFirstChildOfClass("Humanoid")
		for _, x in ipairs(s.modeles) do
			if not r or not hum then x.m.Parent = nil else
				x.m.Parent = workspace
				local e = C.PAR_ID[x.id]
				local sol = r.Position.Y - hum.HipHeight - r.Size.Y / 2
				local cible = (r.CFrame * CFrame.new(OFFSETS[x.i] or Vector3.new(0, 0, 10))).Position
				cible = Vector3.new(cible.X, sol + (VOLANTS[e.anim] or 0), cible.Z)
				x.pos = x.pos and x.pos:Lerp(cible, math.min(1, dt * 6)) or cible
				local dir = r.CFrame.LookVector
				local base = CFrame.lookAt(x.pos, x.pos + Vector3.new(dir.X, 0, dir.Z))
				local p = t * 1 + x.ph
				local a = e.anim
				local o
				if a == "saut" then o = CFrame.new(0, math.abs(math.sin(p * 6)) * 1.2, 0)
				elseif a == "sautrapide" then o = CFrame.new(0, math.abs(math.sin(p * 11)) * 0.7, 0)
				elseif a == "bonds" then local s2 = math.sin(p * 4); o = CFrame.new(0, math.abs(s2) * 2.4, 0) * CFrame.Angles(-s2 * 0.3, 0, 0)
				elseif a == "dandine" then o = CFrame.Angles(0, 0, math.sin(p * 5) * 0.28) * CFrame.new(0, math.abs(math.sin(p * 5)) * 0.2, 0)
				elseif a == "tourne" then o = CFrame.Angles(0, (p % 4 < 1) and (p % 1) * math.pi * 2 or 0, 0) * CFrame.new(0, math.abs(math.sin(p * 7)) * 0.4, 0)
				elseif a == "debout" then local d = math.clamp(math.sin(p * 0.8) * 2, 0, 1); o = CFrame.new(0, d * 0.6, 0) * CFrame.Angles(d * 0.9, 0, 0)
				elseif a == "queue" then o = CFrame.Angles(math.sin(p * 8) * 0.12, 0, 0)
				elseif a == "flotte" then local d = math.sin(p * 1.2); o = CFrame.new(0, d > 0.9 and -0.8 or math.sin(p * 2) * 0.2, 0) * CFrame.Angles(d > 0.9 and 0.5 or 0, 0, math.sin(p * 2) * 0.08)
				elseif a == "trot" then o = CFrame.new(0, math.abs(math.sin(p * 8)) * 0.45, 0) * CFrame.Angles(math.sin(p * 8) * 0.04, 0, 0)
				elseif a == "vole" then o = CFrame.new(0, math.sin(p * 3) * 1.0, 0) * CFrame.Angles(math.sin(p * 3) * 0.12, 0, math.sin(p * 1.5) * 0.15)
				elseif a == "plane" then o = CFrame.Angles(0, p * 0.8, 0) * CFrame.new(5, math.sin(p * 2) * 0.8, 0) * CFrame.Angles(0, 0, -0.35)
				elseif a == "nage" then o = CFrame.new(0, math.sin(p * 2) * 0.9, 0) * CFrame.Angles(math.cos(p * 2) * 0.22, 0, 0)
				elseif a == "ondule" then o = CFrame.new(0, math.sin(p * 3) * 1.2, 0) * CFrame.Angles(0, math.sin(p * 3) * 0.4, math.sin(p * 1.5) * 0.1)
				elseif a == "ventre" then o = CFrame.new(0, math.abs(math.sin(p * 5)) * 0.6, 0) * CFrame.Angles(0.15, 0, 0)
				else o = CFrame.new() end
				x.m:PivotTo(base * o)
				if x.m:GetAttribute("ArcEnCiel") then
					local h = (t * 0.25) % 1
					for _, pt in ipairs(x.m:GetChildren()) do
						if pt:IsA("BasePart") and pt:GetAttribute("Teinte") then pt.Color = Color3.fromHSV((h + pt:GetAttribute("Teinte")) % 1, 0.75, 1) end
					end
				end
			end
		end
	end
end)
-- un petit cri de temps en temps
task.spawn(function()
	while true do
		task.wait(math.random(9, 16))
		local s = suiveurs[joueur]
		if s and #s.modeles > 0 then local x = s.modeles[math.random(1, #s.modeles)]; M.cri(x.id, x.m.PrimaryPart, 0.3) end
	end
end)
]===]
cli.Parent = spsc

print(("✅ PACK L TERMINÉ! Monde des Cadeaux construit (%d pièces), %d bestioles, %d zones. Fais Play, puis Téléport → 🎁 Monde des Cadeaux."):format(nb, #C.ESPECES, #C.ZONES))
