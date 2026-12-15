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
