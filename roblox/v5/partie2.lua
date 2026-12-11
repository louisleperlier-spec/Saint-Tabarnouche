--[[ SAINT-TABARNOUCHE v5 — PARTIE 2 : CONSTRUIS TA MAISON (style Sims) + MÉTIERS
  À coller APRÈS la Partie 1, jeu ARRÊTÉ, dans « Execute a command » → Run.
  • 24 terrains à bâtir : va à la pancarte « À VENDRE » et appuie sur E pour le réclamer (gratuit)
  • Bouton « 🏠 Construire » : catalogue avec aperçu 3D de 57 objets en 7 catégories
    (murs, fenêtres, portes, planchers, escalier, toits / salon / cuisine / chambre / salle de bain / dehors / spécial Saint-T)
  • Vise sur ton terrain : fantôme VERT = tu peux payer, ROUGE = pas assez de pièces. Clique (ou ✅ Poser) pour acheter.
    R = tourner · 🎨 = couleur · ⬆⬇ = étage (3 étages) · 🗑️ = revendre (100 % remboursé) · Q/E ou ⟲⟳ = caméra · molette ou +/− = zoom
  • Métiers : devant chaque entreprise, maintiens E sur « Travailler » = salaire. Aux 5 quarts : PROMOTION (+25 % de paye)
    Stagiaire → Employé → Expert → Chef → Patron
  • Quincaillerie Saint-T et Meubles Ti-Gus : « Magasiner » ouvre le catalogue
  • Tout est sauvegardé (maison, métiers, pièces). Si tu changes de terrain, ta maison déménage avec toi.
  Sauvegarde : publier le jeu, puis Paramètres du jeu > Sécurité > « Enable Studio Access to API Services ».
  Prix et objets : ReplicatedStorage > STMaisonCatalogue. Re-coller = refait proprement. ]]
if game:GetService("RunService"):IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
local V = workspace:FindFirstChild("SaintTabarnoucheV5")
if not V then error("❌ Colle d'abord la Partie 1 (la ville v5).") end
local CHS = game:GetService("ChangeHistoryService"); CHS:SetWaypoint("Avant Partie 2 v5")
local RS = game:GetService("ReplicatedStorage")
local SSS = game:GetService("ServerScriptService")
local SPS = game:GetService("StarterPlayer"):WaitForChild("StarterPlayerScripts")
for _, paire in ipairs({ { RS, "STMaisonCatalogue" }, { RS, "STMaisonRemotes" }, { SSS, "STMaisonServeur" }, { SPS, "STMaisonClient" } }) do
	local o = paire[1]:FindFirstChild(paire[2]); if o then o:Destroy() end
end
local maisons = V:FindFirstChild("Maisons"); if maisons then maisons:ClearAllChildren() else maisons = Instance.new("Folder"); maisons.Name = "Maisons"; maisons.Parent = V end

local mod = Instance.new("ModuleScript"); mod.Name = "STMaisonCatalogue"
mod.Source = [====[
-- STMaisonCatalogue : tous les objets à acheter pour bâtir ta maison (prix, tailles, formes).
-- Pour changer un prix : cherche le nom de l'objet et change « prix = ».
local M = {}
local MAT = Enum.Material
local BALL, CYL = Enum.PartType.Ball, Enum.PartType.Cylinder
local function rgb(r, g, b) return Color3.fromRGB(r, g, b) end
local rad = math.rad

M.HAUTEUR_ETAGE = 12
M.ETAGES = 3            -- rez-de-chaussée + 2 étages
M.PIECES_DEPART = 1000
M.MAX_OBJETS = 400
M.REMBOURSEMENT = 1     -- 1 = on te redonne 100 % quand tu vends un objet

M.COULEURS = {
	{ nom = "Blanc", c = rgb(246, 244, 238) }, { nom = "Crème", c = rgb(240, 226, 196) }, { nom = "Rouge", c = rgb(206, 58, 60) },
	{ nom = "Bleu", c = rgb(70, 120, 210) }, { nom = "Vert", c = rgb(70, 150, 96) }, { nom = "Jaune", c = rgb(250, 204, 80) },
	{ nom = "Rose", c = rgb(240, 150, 190) }, { nom = "Mauve", c = rgb(140, 100, 210) }, { nom = "Gris", c = rgb(120, 120, 135) },
	{ nom = "Bois", c = rgb(150, 100, 60) }, { nom = "Noir", c = rgb(40, 38, 46) }, { nom = "Bleu ciel", c = rgb(150, 205, 240) },
}

M.CATEGORIES = {
	{ id = "structure", nom = "Murs et toits", emoji = "🧱", coul = rgb(230, 120, 50) },
	{ id = "salon", nom = "Salon", emoji = "🛋️", coul = rgb(110, 90, 190) },
	{ id = "cuisine", nom = "Cuisine", emoji = "🍳", coul = rgb(60, 160, 90) },
	{ id = "chambre", nom = "Chambre", emoji = "🛏️", coul = rgb(70, 120, 210) },
	{ id = "bain", nom = "Salle de bain", emoji = "🛁", coul = rgb(60, 170, 190) },
	{ id = "dehors", nom = "Dehors", emoji = "🌲", coul = rgb(46, 120, 70) },
	{ id = "saintt", nom = "Spécial Saint-T", emoji = "⭐", coul = rgb(240, 170, 30) },
}

local BLANC, NOIR, BOIS, BOISP = rgb(246, 244, 238), rgb(36, 34, 42), rgb(126, 82, 48), rgb(196, 150, 100)
local INOX, VITRE, CHAUD, NEIGE = rgb(196, 200, 208), rgb(170, 215, 255), rgb(255, 212, 140), rgb(240, 242, 255)
local VERT, VERTF, PIERRE, OR = rgb(46, 130, 70), rgb(30, 96, 56), rgb(140, 134, 146), rgb(250, 196, 60)
local T = "T" -- = la couleur choisie par le joueur

-- b(taille X, Y, Z, position X, Y, Z (centre, 0 = plancher), couleur, matériau, forme, extra)
-- extra : ry/rx/rz (degrés), t (transparence), nc (on passe au travers), neon, lum (portée lumière), feu
local function b(sx, sy, sz, ox, oy, oz, c, m, f, x) return { s = Vector3.new(sx, sy, sz), o = Vector3.new(ox, oy, oz), c = c, m = m, f = f, x = x } end

local O = {}
local function objet(def) O[#O + 1] = def end

---------------------------------------------------------------- MURS ET TOITS (grille de 4)
objet({ id = "mur", nom = "Mur", emoji = "🧱", cat = "structure", prix = 30, grille = 4, taille = Vector3.new(8, 12, 1), c = 2,
	parts = { b(8, 12, 1, 0, 6, 0, T), b(8.2, 0.6, 1.2, 0, 0.3, 0, BOIS) } })
objet({ id = "murFenetre", nom = "Mur avec fenêtre", emoji = "🪟", cat = "structure", prix = 45, grille = 4, taille = Vector3.new(8, 12, 1), c = 2,
	parts = { b(2, 12, 1, -3, 6, 0, T), b(2, 12, 1, 3, 6, 0, T), b(4, 4, 1, 0, 2, 0, T), b(4, 3, 1, 0, 10.5, 0, T),
		b(4, 5, 0.3, 0, 6.5, 0, VITRE, MAT.Glass, nil, { t = 0.5 }), b(0.3, 5, 0.5, 0, 6.5, 0, BLANC), b(4.6, 0.5, 1.6, 0, 4.1, 0, BLANC), b(8.2, 0.6, 1.2, 0, 0.3, 0, BOIS) } })
objet({ id = "murPorte", nom = "Mur avec porte", emoji = "🚪", cat = "structure", prix = 45, grille = 4, taille = Vector3.new(8, 12, 1), c = 2,
	parts = { b(2, 12, 1, -3, 6, 0, T), b(2, 12, 1, 3, 6, 0, T), b(4, 3, 1, 0, 10.5, 0, T), b(4.6, 0.6, 1.3, 0, 9, 0, BLANC),
		b(0.3, 9, 1.3, -2.15, 4.5, 0, BLANC), b(0.3, 9, 1.3, 2.15, 4.5, 0, BLANC) } })
objet({ id = "murVitre", nom = "Baie vitrée", emoji = "🔲", cat = "structure", prix = 70, grille = 4, taille = Vector3.new(8, 12, 1), c = 1,
	parts = { b(8, 11, 0.3, 0, 6, 0, VITRE, MAT.Glass, nil, { t = 0.55 }), b(8, 0.6, 1, 0, 0.3, 0, T), b(8, 0.6, 1, 0, 11.7, 0, T),
		b(0.6, 12, 1, -3.7, 6, 0, T), b(0.6, 12, 1, 3.7, 6, 0, T), b(0.4, 11, 0.6, 0, 6, 0, T) } })
objet({ id = "murDemi", nom = "Muret / rampe", emoji = "➖", cat = "structure", prix = 15, grille = 4, taille = Vector3.new(8, 4, 1), c = 1,
	parts = { b(8, 3.4, 0.8, 0, 1.7, 0, T), b(8.4, 0.6, 1.2, 0, 3.7, 0, BOIS) } })
objet({ id = "poteau", nom = "Poteau", emoji = "🏛️", cat = "structure", prix = 8, grille = 4, taille = Vector3.new(1.2, 12, 1.2), c = 1,
	parts = { b(1.2, 12, 1.2, 0, 6, 0, T) } })
objet({ id = "plancherBois", nom = "Plancher de bois", emoji = "🟫", cat = "structure", prix = 12, grille = 4, taille = Vector3.new(8, 0.4, 8),
	parts = { b(8, 0.4, 8, 0, 0.2, 0, BOISP, MAT.WoodPlanks) } })
objet({ id = "plancherTuile", nom = "Carrelage", emoji = "⬜", cat = "structure", prix = 14, grille = 4, taille = Vector3.new(8, 0.4, 8), c = 1,
	parts = { b(8, 0.4, 8, 0, 0.2, 0, T, MAT.Marble) } })
objet({ id = "moquette", nom = "Moquette", emoji = "🟪", cat = "structure", prix = 10, grille = 4, taille = Vector3.new(8, 0.4, 8), c = 8,
	parts = { b(8, 0.4, 8, 0, 0.2, 0, T, MAT.Fabric) } })
objet({ id = "escalier", nom = "Escalier (1 étage)", emoji = "🪜", cat = "structure", prix = 80, grille = 4, taille = Vector3.new(4, 12, 12),
	parts = (function()
		local t = {}
		for i = 1, 6 do t[#t + 1] = b(4, 2, 2, 0, i * 2 - 1, 7 - i * 2, BOISP, MAT.WoodPlanks) end
		for i = 1, 6 do t[#t + 1] = b(4, i * 2 - 2 + 0.01, 2, 0, (i * 2 - 2) / 2, 7 - i * 2, BOIS) end
		t[#t + 1] = b(0.4, 12, 12, 2.1, 6, 0, BLANC, nil, nil, { t = 0.9, nc = false })
		return t
	end)() })
objet({ id = "toitPignon", nom = "Toit en pointe", emoji = "🏠", cat = "structure", prix = 40, grille = 4, taille = Vector3.new(8, 4, 8), c = 3,
	parts = { b(8.4, 4, 4.2, 0, 2, -2.1, T, nil, "coin"), b(8.4, 4, 4.2, 0, 2, 2.1, T, nil, "coin", { ry = 180 }),
		b(8.6, 4, 4.2, 0, 2.7, -2.3, NEIGE, MAT.Snow, "coin", { nc = true }), b(8.6, 4, 4.2, 0, 2.7, 2.3, NEIGE, MAT.Snow, "coin", { ry = 180, nc = true }) } })
objet({ id = "toitPente", nom = "Toit en pente", emoji = "📐", cat = "structure", prix = 25, grille = 4, taille = Vector3.new(8, 4, 8), c = 3,
	parts = { b(8.4, 4, 8.4, 0, 2, 0, T, nil, "coin"), b(8.6, 4, 8.4, 0, 2.7, -0.3, NEIGE, MAT.Snow, "coin", { nc = true }) } })
objet({ id = "toitPlat", nom = "Toit plat enneigé", emoji = "⬛", cat = "structure", prix = 20, grille = 4, taille = Vector3.new(8, 1.4, 8), c = 9,
	parts = { b(8, 0.8, 8, 0, 0.4, 0, T), b(7.6, 0.6, 7.6, 0, 1.1, 0, NEIGE, MAT.Snow) } })

---------------------------------------------------------------- SALON
objet({ id = "sofa", nom = "Sofa", emoji = "🛋️", cat = "salon", prix = 250, grille = 1, taille = Vector3.new(8, 4, 3.6), c = 4,
	parts = { b(8, 1.6, 3.4, 0, 1.2, 0.1, T, MAT.Fabric), b(8, 3, 1, 0, 2.9, -1.3, T, MAT.Fabric), b(1, 2.4, 3.6, -3.6, 2, 0, T, MAT.Fabric), b(1, 2.4, 3.6, 3.6, 2, 0, T, MAT.Fabric),
		b(3, 0.6, 2.4, -1.6, 2.2, 0.4, BLANC, MAT.Fabric), b(3, 0.6, 2.4, 1.6, 2.2, 0.4, BLANC, MAT.Fabric), b(7.6, 0.4, 3, 0, 0.2, 0, BOIS) } })
objet({ id = "fauteuil", nom = "Fauteuil", emoji = "🪑", cat = "salon", prix = 150, grille = 1, taille = Vector3.new(4, 4, 4), c = 3,
	parts = { b(4, 1.6, 3.6, 0, 1.2, 0.2, T, MAT.Fabric), b(4, 3.2, 1, 0, 2.8, -1.5, T, MAT.Fabric), b(0.8, 2.4, 3.8, -1.6, 2, 0, T, MAT.Fabric), b(0.8, 2.4, 3.8, 1.6, 2, 0, T, MAT.Fabric),
		b(2.4, 0.5, 2.6, 0, 2.2, 0.4, BLANC, MAT.Fabric) } })
objet({ id = "tableBasse", nom = "Table basse", emoji = "🟤", cat = "salon", prix = 80, grille = 1, taille = Vector3.new(5, 1.8, 3),
	parts = { b(5, 0.4, 3, 0, 1.6, 0, BOISP, MAT.Wood), b(0.4, 1.4, 0.4, -2.2, 0.7, -1.2, BOIS), b(0.4, 1.4, 0.4, 2.2, 0.7, -1.2, BOIS), b(0.4, 1.4, 0.4, -2.2, 0.7, 1.2, BOIS), b(0.4, 1.4, 0.4, 2.2, 0.7, 1.2, BOIS),
		b(1, 0.8, 1, 1.2, 2.2, 0, rgb(240, 120, 60), nil, nil, { nc = true }) } })
objet({ id = "tele", nom = "Télé géante", emoji = "📺", cat = "salon", prix = 400, grille = 1, taille = Vector3.new(7, 6.4, 2),
	parts = { b(7, 2, 2, 0, 1, 0, BOIS, MAT.Wood), b(6.4, 3.8, 0.4, 0, 4.3, -0.2, NOIR), b(5.8, 3.2, 0.1, 0, 4.3, 0.05, rgb(80, 170, 255), MAT.Neon, nil, { nc = true, lum = 10 }) } })
objet({ id = "foyer", nom = "Foyer en pierre", emoji = "🔥", cat = "salon", prix = 600, grille = 1, taille = Vector3.new(8, 11, 3),
	parts = { b(8, 11, 2, 0, 5.5, -0.5, PIERRE, MAT.Cobblestone), b(4, 3.4, 1, 0, 1.9, 0.6, NOIR), b(8.6, 0.6, 3, 0, 4.2, 0, BOIS, MAT.Wood),
		b(2.4, 1.2, 0.8, 0, 1, 0.6, rgb(255, 140, 40), MAT.Neon, nil, { nc = true, lum = 18, feu = true }), b(3, 0.6, 0.8, 0, 0.4, 0.6, BOIS, MAT.Wood, nil, { nc = true }) } })
objet({ id = "lampe", nom = "Lampe sur pied", emoji = "💡", cat = "salon", prix = 90, grille = 1, taille = Vector3.new(2, 7, 2), c = 2,
	parts = { b(1.6, 0.3, 1.6, 0, 0.15, 0, NOIR, MAT.Metal), b(0.3, 5.6, 0.3, 0, 3, 0, NOIR, MAT.Metal), b(2, 1.6, 2, 0, 6.2, 0, T, MAT.Fabric), b(1.4, 0.6, 1.4, 0, 5.5, 0, CHAUD, MAT.Neon, nil, { nc = true, lum = 16 }) } })
objet({ id = "bibliotheque", nom = "Bibliothèque", emoji = "📚", cat = "salon", prix = 220, grille = 1, taille = Vector3.new(6, 10, 2),
	parts = (function()
		local t = { b(6, 10, 0.4, 0, 5, -0.8, BOIS, MAT.Wood), b(0.4, 10, 2, -2.8, 5, 0, BOIS, MAT.Wood), b(0.4, 10, 2, 2.8, 5, 0, BOIS, MAT.Wood) }
		local cs = { rgb(200, 60, 60), rgb(60, 120, 200), rgb(240, 190, 60), rgb(70, 150, 90), rgb(150, 90, 190) }
		for e = 0, 3 do
			t[#t + 1] = b(5.6, 0.3, 2, 0, 0.3 + e * 2.4, 0, BOIS, MAT.Wood)
			for k = 0, 4 do t[#t + 1] = b(0.7, 1.8, 1.4, -2 + k * 1, 1.4 + e * 2.4, 0.1, cs[(k + e) % 5 + 1], nil, nil, { nc = true }) end
		end
		return t
	end)() })
objet({ id = "tapis", nom = "Tapis", emoji = "🟥", cat = "salon", prix = 60, grille = 1, taille = Vector3.new(8, 0.2, 6), c = 3,
	parts = { b(8, 0.15, 6, 0, 0.08, 0, T, MAT.Fabric, nil, { nc = true }), b(7, 0.17, 5, 0, 0.09, 0, BLANC, MAT.Fabric, nil, { nc = true, t = 0.6 }) } })
objet({ id = "plante", nom = "Plante", emoji = "🪴", cat = "salon", prix = 45, grille = 1, taille = Vector3.new(2, 4.6, 2),
	parts = { b(1.8, 1.8, 1.8, 0, 0.9, 0, rgb(200, 110, 70), MAT.Slate), b(2.6, 2.6, 2.6, 0, 3, 0, VERT, MAT.Grass, BALL, { nc = true }) } })
objet({ id = "sapinNoel", nom = "Sapin de Noël décoré", emoji = "🎄", cat = "salon", prix = 300, grille = 1, taille = Vector3.new(5, 10, 5),
	parts = { b(1, 1.4, 1, 0, 0.7, 0, BOIS), b(5, 2.6, 5, 0, 2.6, 0, VERT), b(3.8, 2.4, 3.8, 0, 4.9, 0, VERTF, nil, nil, { ry = 20 }), b(2.6, 2.2, 2.6, 0, 7, 0, VERT, nil, nil, { ry = 40 }),
		b(1.2, 1.2, 0.4, 0, 8.8, 0, OR, MAT.Neon, nil, { lum = 10, rz = 45, nc = true }),
		b(0.7, 0.7, 0.7, 2.5, 2.4, 0, rgb(255, 70, 70), MAT.Neon, BALL, { nc = true }), b(0.7, 0.7, 0.7, -1.9, 4.6, 0.6, rgb(90, 160, 255), MAT.Neon, BALL, { nc = true }),
		b(0.7, 0.7, 0.7, 0.4, 6.8, 1.3, OR, MAT.Neon, BALL, { nc = true }), b(1.6, 1.4, 1.6, 2, 0.7, 2, rgb(206, 58, 60), nil, nil, { nc = true }) } })

---------------------------------------------------------------- CUISINE
objet({ id = "frigo", nom = "Frigo", emoji = "🧊", cat = "cuisine", prix = 350, grille = 1, taille = Vector3.new(4, 9, 3.6), c = 1,
	parts = { b(4, 9, 3.4, 0, 4.5, 0, T), b(3.9, 0.15, 0.1, 0, 5.8, 1.72, INOX), b(0.3, 2.4, 0.3, 1.5, 7.2, 1.85, INOX, MAT.Metal), b(0.3, 2.4, 0.3, 1.5, 3.4, 1.85, INOX, MAT.Metal) } })
objet({ id = "cuisiniere", nom = "Cuisinière", emoji = "🍳", cat = "cuisine", prix = 300, grille = 1, taille = Vector3.new(4, 4, 3.6), c = 1,
	parts = { b(4, 3.8, 3.4, 0, 1.9, 0, T), b(4, 0.2, 3.4, 0, 3.9, 0, NOIR), b(3, 1.8, 0.1, 0, 1.6, 1.72, NOIR, MAT.Glass),
		b(0.1, 1, 1, -1, 4.02, -0.7, rgb(220, 60, 40), MAT.Neon, CYL, { rz = 90, nc = true }), b(0.1, 1, 1, 1, 4.02, 0.7, rgb(80, 80, 90), nil, CYL, { rz = 90, nc = true }) } })
objet({ id = "comptoir", nom = "Comptoir", emoji = "🗄️", cat = "cuisine", prix = 120, grille = 1, taille = Vector3.new(4, 4, 3.6), c = 10,
	parts = { b(4, 3.6, 3.2, 0, 1.8, -0.1, T, MAT.Wood), b(4.1, 0.4, 3.6, 0, 3.8, 0, rgb(230, 230, 236), MAT.Marble), b(1.6, 0.25, 0.3, 0, 3, 1.55, INOX, MAT.Metal) } })
objet({ id = "evier", nom = "Évier", emoji = "🚰", cat = "cuisine", prix = 160, grille = 1, taille = Vector3.new(4, 5.4, 3.6), c = 10,
	parts = { b(4, 3.6, 3.2, 0, 1.8, -0.1, T, MAT.Wood), b(4.1, 0.4, 3.6, 0, 3.8, 0, rgb(230, 230, 236), MAT.Marble), b(2.6, 0.2, 2, 0, 3.92, 0.2, INOX, MAT.Metal),
		b(0.3, 1.6, 0.3, 0, 4.6, -1.2, INOX, MAT.Metal), b(0.3, 0.3, 1, 0, 5.4, -0.8, INOX, MAT.Metal) } })
objet({ id = "tableCuisine", nom = "Table et 4 chaises", emoji = "🍽️", cat = "cuisine", prix = 260, grille = 1, taille = Vector3.new(8, 4.6, 7), c = 10,
	parts = (function()
		local t = { b(6, 0.4, 4, 0, 3.4, 0, T, MAT.Wood) }
		for _, p in ipairs({ { -2.6, -1.6 }, { 2.6, -1.6 }, { -2.6, 1.6 }, { 2.6, 1.6 } }) do t[#t + 1] = b(0.4, 3.2, 0.4, p[1], 1.6, p[2], BOIS) end
		for _, p in ipairs({ { -1.5, -3, 0 }, { 1.5, -3, 0 }, { -1.5, 3, 180 }, { 1.5, 3, 180 } }) do
			t[#t + 1] = b(1.8, 0.3, 1.8, p[1], 2, p[2], BOISP, MAT.Wood)
			t[#t + 1] = b(1.8, 2.4, 0.3, p[1], 3.2, p[2] + (p[3] == 0 and -0.8 or 0.8), BOISP, MAT.Wood)
		end
		t[#t + 1] = b(1.2, 0.5, 1.2, 0, 3.85, 0, rgb(240, 160, 60), nil, BALL, { nc = true })
		return t
	end)() })
objet({ id = "chaise", nom = "Chaise", emoji = "🪑", cat = "cuisine", prix = 50, grille = 1, taille = Vector3.new(2, 4.6, 2), c = 10,
	parts = { b(1.8, 0.3, 1.8, 0, 2, 0, T, MAT.Wood), b(1.8, 2.4, 0.3, 0, 3.2, -0.8, T, MAT.Wood), b(0.3, 2, 0.3, -0.7, 1, 0.7, BOIS), b(0.3, 2, 0.3, 0.7, 1, 0.7, BOIS), b(0.3, 2, 0.3, -0.7, 1, -0.7, BOIS), b(0.3, 2, 0.3, 0.7, 1, -0.7, BOIS) } })
objet({ id = "friteuse", nom = "Friteuse à poutine", emoji = "🍟", cat = "cuisine", prix = 180, grille = 1, taille = Vector3.new(3, 5, 3),
	parts = { b(3, 3.8, 3, 0, 1.9, 0, INOX, MAT.Metal), b(2.4, 0.3, 2.4, 0, 3.9, 0, rgb(240, 190, 60), MAT.Neon, nil, { nc = true }), b(1.6, 1, 1.6, 0, 4.4, 0, rgb(250, 210, 90), nil, nil, { nc = true }) } })

---------------------------------------------------------------- CHAMBRE
objet({ id = "litSimple", nom = "Lit simple", emoji = "🛏️", cat = "chambre", prix = 200, grille = 1, taille = Vector3.new(4, 4, 8), c = 4,
	parts = { b(4, 1.4, 8, 0, 0.9, 0, BOIS, MAT.Wood), b(3.8, 0.8, 7.6, 0, 2, 0, BLANC, MAT.Fabric), b(3.9, 0.4, 5, 0, 2.5, 1.3, T, MAT.Fabric), b(2.6, 0.6, 1.4, 0, 2.6, -3, BLANC, MAT.Fabric), b(4.2, 4, 0.6, 0, 2, -4.1, BOIS, MAT.Wood) } })
objet({ id = "litDouble", nom = "Lit double", emoji = "🛌", cat = "chambre", prix = 350, grille = 1, taille = Vector3.new(7, 5, 8), c = 3,
	parts = { b(7, 1.4, 8, 0, 0.9, 0, BOIS, MAT.Wood), b(6.8, 0.8, 7.6, 0, 2, 0, BLANC, MAT.Fabric), b(6.9, 0.4, 5, 0, 2.5, 1.3, T, MAT.Fabric), b(2.6, 0.6, 1.4, -1.6, 2.6, -3, BLANC, MAT.Fabric),
		b(2.6, 0.6, 1.4, 1.6, 2.6, -3, BLANC, MAT.Fabric), b(7.2, 5, 0.6, 0, 2.5, -4.1, T, MAT.Fabric) } })
objet({ id = "commode", nom = "Commode", emoji = "🗄️", cat = "chambre", prix = 140, grille = 1, taille = Vector3.new(5, 4, 2.4), c = 10,
	parts = { b(5, 4, 2.2, 0, 2, 0, T, MAT.Wood), b(4.4, 0.1, 0.1, 0, 2.7, 1.12, NOIR), b(4.4, 0.1, 0.1, 0, 1.4, 1.12, NOIR), b(0.8, 0.3, 0.3, 0, 3.4, 1.2, OR, MAT.Metal), b(0.8, 0.3, 0.3, 0, 2, 1.2, OR, MAT.Metal), b(0.8, 0.3, 0.3, 0, 0.7, 1.2, OR, MAT.Metal) } })
objet({ id = "tableNuit", nom = "Table de nuit + lampe", emoji = "🛋️", cat = "chambre", prix = 70, grille = 1, taille = Vector3.new(2, 4.4, 2), c = 10,
	parts = { b(2, 2.4, 2, 0, 1.2, 0, T, MAT.Wood), b(0.6, 0.8, 0.6, 0, 2.8, 0, NOIR), b(1.4, 1, 1.4, 0, 3.7, 0, CHAUD, MAT.Neon, nil, { lum = 10, nc = true }) } })
objet({ id = "bureau", nom = "Bureau gamer", emoji = "🖥️", cat = "chambre", prix = 280, grille = 1, taille = Vector3.new(6, 6, 3), c = 11,
	parts = { b(6, 0.4, 3, 0, 3.2, 0, T), b(0.4, 3, 2.6, -2.7, 1.5, 0, T), b(0.4, 3, 2.6, 2.7, 1.5, 0, T), b(3.4, 2.2, 0.3, 0, 4.8, -0.8, NOIR),
		b(3, 1.8, 0.1, 0, 4.8, -0.6, rgb(150, 90, 255), MAT.Neon, nil, { nc = true, lum = 8 }), b(2.4, 0.15, 0.8, 0, 3.5, 0.4, NOIR, nil, nil, { nc = true }) } })
objet({ id = "coffreJouets", nom = "Coffre à jouets", emoji = "🧸", cat = "chambre", prix = 60, grille = 1, taille = Vector3.new(3, 2.2, 2), c = 7,
	parts = { b(3, 1.8, 2, 0, 0.9, 0, T, MAT.Wood), b(3.1, 0.4, 2.1, 0, 2, 0, BOIS, MAT.Wood) } })

---------------------------------------------------------------- SALLE DE BAIN
objet({ id = "toilette", nom = "Toilette", emoji = "🚽", cat = "bain", prix = 120, grille = 1, taille = Vector3.new(2, 3.6, 3),
	parts = { b(1.6, 1.6, 2, 0, 0.8, 0.3, BLANC), b(1.8, 0.3, 2.2, 0, 1.75, 0.3, BLANC), b(2, 2.2, 0.8, 0, 2.5, -1.1, BLANC) } })
objet({ id = "bain", nom = "Bain", emoji = "🛁", cat = "bain", prix = 300, grille = 1, taille = Vector3.new(4, 2.6, 8),
	parts = { b(4, 2.6, 0.5, 0, 1.3, -3.75, BLANC), b(4, 2.6, 0.5, 0, 1.3, 3.75, BLANC), b(0.5, 2.6, 8, -1.75, 1.3, 0, BLANC), b(0.5, 2.6, 8, 1.75, 1.3, 0, BLANC),
		b(3, 0.4, 7, 0, 0.2, 0, BLANC), b(3, 0.2, 7, 0, 1.8, 0, rgb(120, 200, 255), MAT.Glass, nil, { t = 0.3, nc = true }), b(0.3, 1, 0.3, 0, 3, -3.5, INOX, MAT.Metal) } })
objet({ id = "douche", nom = "Douche vitrée", emoji = "🚿", cat = "bain", prix = 260, grille = 1, taille = Vector3.new(4, 10, 4),
	parts = { b(4, 0.4, 4, 0, 0.2, 0, BLANC), b(4, 9.6, 0.2, 0, 5, 1.9, VITRE, MAT.Glass, nil, { t = 0.6 }), b(0.2, 9.6, 4, 1.9, 5, 0, VITRE, MAT.Glass, nil, { t = 0.6 }),
		b(4, 9.6, 0.3, 0, 5, -1.85, rgb(220, 230, 240), MAT.Marble), b(0.3, 0.3, 1.4, 0, 8.6, -1.2, INOX, MAT.Metal) } })
objet({ id = "lavabo", nom = "Lavabo + miroir", emoji = "🪞", cat = "bain", prix = 110, grille = 1, taille = Vector3.new(3, 7, 2),
	parts = { b(2.8, 3, 1.8, 0, 1.5, 0, BLANC), b(2, 0.3, 1.2, 0, 3.1, 0.1, INOX, MAT.Metal), b(2.4, 2.6, 0.15, 0, 5.4, -0.85, VITRE, MAT.Glass, nil, { t = 0.1 }) } })

---------------------------------------------------------------- DEHORS
objet({ id = "sapin", nom = "Sapin enneigé", emoji = "🌲", cat = "dehors", prix = 40, grille = 1, taille = Vector3.new(6, 14, 6),
	parts = { b(1.4, 3, 1.4, 0, 1.5, 0, BOIS), b(6, 3, 6, 0, 4, 0, VERT), b(6.1, 0.6, 6.1, 0, 5.7, 0, NEIGE, MAT.Snow, nil, { nc = true }), b(4.4, 3, 4.4, 0, 7.4, 0, VERTF, nil, nil, { ry = 25 }),
		b(4.5, 0.6, 4.5, 0, 9.1, 0, NEIGE, MAT.Snow, nil, { ry = 25, nc = true }), b(2.8, 3, 2.8, 0, 10.8, 0, VERT, nil, nil, { ry = 45 }), b(2.9, 0.8, 2.9, 0, 12.6, 0, NEIGE, MAT.Snow, nil, { ry = 45, nc = true }) } })
objet({ id = "bonhomme", nom = "Bonhomme de neige", emoji = "⛄", cat = "dehors", prix = 90, grille = 1, taille = Vector3.new(4, 8, 4),
	parts = { b(4, 4, 4, 0, 2, 0, NEIGE, MAT.Snow, BALL), b(3, 3, 3, 0, 5, 0, NEIGE, MAT.Snow, BALL), b(2.2, 2.2, 2.2, 0, 7, 0, NEIGE, MAT.Snow, BALL),
		b(0.3, 0.3, 1.2, 0, 7, 1.4, rgb(250, 130, 40)), b(1.8, 1.2, 1.8, 0, 8.4, 0, NOIR), b(2.6, 0.5, 2.6, 0, 7.9, 0, NOIR), b(2.6, 0.6, 2.6, 0, 6, 0, rgb(206, 58, 60), MAT.Fabric, nil, { nc = true }) } })
objet({ id = "cloture", nom = "Clôture blanche", emoji = "🚧", cat = "dehors", prix = 20, grille = 4, taille = Vector3.new(8, 3.4, 0.6), c = 1,
	parts = (function()
		local t = { b(8, 0.4, 0.3, 0, 1, 0, T), b(8, 0.4, 0.3, 0, 2.4, 0, T) }
		for x = -3.5, 3.5, 1 do t[#t + 1] = b(0.6, 3.2, 0.4, x, 1.6, 0.1, T) end
		return t
	end)() })
objet({ id = "haie", nom = "Haie", emoji = "🟩", cat = "dehors", prix = 25, grille = 4, taille = Vector3.new(8, 3, 2),
	parts = { b(8, 3, 2, 0, 1.5, 0, VERT, MAT.Grass), b(8, 0.5, 1.8, 0, 3.1, 0, NEIGE, MAT.Snow, nil, { nc = true }) } })
objet({ id = "allee", nom = "Allée de pavés", emoji = "🧱", cat = "dehors", prix = 6, grille = 4, taille = Vector3.new(4, 0.3, 4),
	parts = { b(4, 0.3, 4, 0, 0.15, 0, rgb(150, 140, 150), MAT.Cobblestone) } })
objet({ id = "lampadaire", nom = "Lampadaire", emoji = "🏮", cat = "dehors", prix = 120, grille = 1, taille = Vector3.new(2, 12, 2),
	parts = { b(0.7, 11, 0.7, 0, 5.5, 0, NOIR, MAT.Metal), b(1.8, 2.2, 1.8, 0, 11.2, 0, CHAUD, MAT.Neon, nil, { lum = 24, nc = true }), b(2.2, 0.5, 2.2, 0, 12.5, 0, NEIGE, MAT.Snow, nil, { nc = true }) } })
objet({ id = "banc", nom = "Banc de parc", emoji = "🪵", cat = "dehors", prix = 80, grille = 1, taille = Vector3.new(6, 4, 2.4), c = 3,
	parts = { b(6, 0.4, 2, 0, 1.8, 0, T, MAT.Wood), b(6, 1.6, 0.3, 0, 3, -0.9, T, MAT.Wood), b(0.4, 1.8, 2, -2.6, 0.9, 0, NOIR, MAT.Metal), b(0.4, 1.8, 2, 2.6, 0.9, 0, NOIR, MAT.Metal) } })
objet({ id = "spa", nom = "Spa chaud", emoji = "♨️", cat = "dehors", prix = 900, grille = 1, taille = Vector3.new(8, 3, 8),
	parts = { b(8, 2.6, 8, 0, 1.3, 0, BOIS, MAT.WoodPlanks), b(7, 0.3, 7, 0, 2.5, 0, rgb(90, 200, 255), MAT.Neon, nil, { t = 0.2, nc = true, lum = 12 }), b(8.4, 0.4, 8.4, 0, 2.8, 0, BOISP, MAT.Wood, nil, { t = 0.7, nc = true }) } })
objet({ id = "feuCamp", nom = "Feu de camp", emoji = "🔥", cat = "dehors", prix = 150, grille = 1, taille = Vector3.new(5, 2, 5),
	parts = { b(1, 5, 5, 0, 0.5, 0, PIERRE, MAT.Slate, CYL, { rz = 90 }), b(1.8, 1.6, 1.8, 0, 1.4, 0, rgb(255, 140, 40), MAT.Neon, nil, { nc = true, lum = 20, feu = true }), b(3, 0.6, 0.6, 0, 1, 0, BOIS, MAT.Wood, nil, { ry = 45, nc = true }) } })
objet({ id = "motoneige", nom = "Motoneige", emoji = "🛷", cat = "dehors", prix = 1500, grille = 1, taille = Vector3.new(3, 3.6, 8), c = 3,
	parts = { b(3, 1.6, 6, 0, 1.6, 0, T), b(2.4, 1.2, 2.4, 0, 2.6, 2, T, nil, "coin", { ry = 180 }), b(2.2, 0.8, 2.6, 0, 2.6, -0.8, NOIR, MAT.Fabric), b(2.4, 1.4, 0.2, 0, 3.4, 2.9, VITRE, MAT.Glass, nil, { t = 0.4, rx = -30 }),
		b(0.4, 0.3, 4, -1.4, 0.2, 2.4, INOX, MAT.Metal), b(0.4, 0.3, 4, 1.4, 0.2, 2.4, INOX, MAT.Metal), b(2, 1, 3.4, 0, 0.6, -1.8, NOIR, MAT.Rubber) } })
objet({ id = "patinoireCour", nom = "Patinoire de cour", emoji = "⛸️", cat = "dehors", prix = 200, grille = 4, taille = Vector3.new(16, 2, 12),
	parts = { b(16, 0.3, 12, 0, 0.15, 0, rgb(180, 225, 255), MAT.Ice), b(16, 1.6, 0.6, 0, 0.8, -6, BLANC), b(16, 1.6, 0.6, 0, 0.8, 6, BLANC), b(0.6, 1.6, 12, -8, 0.8, 0, BLANC), b(0.6, 1.6, 12, 8, 0.8, 0, BLANC) } })

---------------------------------------------------------------- SPÉCIAL SAINT-T
objet({ id = "drapeau", nom = "Drapeau de Saint-T", emoji = "🚩", cat = "saintt", prix = 250, grille = 1, taille = Vector3.new(6, 16, 2),
	parts = { b(0.5, 16, 0.5, -2.6, 8, 0, BLANC, MAT.Metal), b(5, 3.2, 0.2, 0, 14, 0, rgb(0, 60, 165), MAT.Fabric), b(5, 0.6, 0.25, 0, 14, 0, BLANC, MAT.Fabric), b(0.6, 3.2, 0.25, 0, 14, 0, BLANC, MAT.Fabric) } })
objet({ id = "statueMaire", nom = "Statue du maire", emoji = "🗽", cat = "saintt", prix = 2500, grille = 1, taille = Vector3.new(6, 16, 6),
	parts = { b(6, 3, 6, 0, 1.5, 0, PIERRE, MAT.Marble), b(2.6, 4, 1.6, 0, 6, 0, OR, MAT.Metal), b(1.2, 3.6, 1.2, -0.7, 2.2 + 3, 0, OR, MAT.Metal), b(1.2, 3.6, 1.2, 0.7, 2.2 + 3, 0, OR, MAT.Metal),
		b(0.9, 3.6, 0.9, -1.8, 6.4, 0, OR, MAT.Metal), b(0.9, 3.6, 0.9, 1.8, 7.6, 0, OR, MAT.Metal, nil, { rz = -150 }), b(2, 2, 2, 0, 9, 0, OR, MAT.Metal), b(1.6, 2, 1.6, 0, 11, 0, OR, MAT.Metal), b(2.6, 0.3, 2.6, 0, 10.1, 0, OR, MAT.Metal) } })
objet({ id = "fontaineMac", nom = "Fontaine de macaroni", emoji = "🧀", cat = "saintt", prix = 5000, grille = 1, taille = Vector3.new(10, 8, 10),
	parts = { b(1.6, 10, 10, 0, 0.8, 0, PIERRE, MAT.Slate, CYL, { rz = 90 }), b(0.3, 9, 9, 0, 1.5, 0, rgb(255, 196, 60), nil, CYL, { rz = 90, nc = true }), b(1.6, 5, 1.6, 0, 3.5, 0, PIERRE, MAT.Slate),
		b(1.2, 4, 4, 0, 6.4, 0, BLANC, nil, CYL, { rz = 90 }), b(1.8, 0.8, 0.8, 0.6, 7.2, 0.4, rgb(255, 196, 60), nil, CYL, { ry = 30 }), b(1.8, 0.8, 0.8, -0.5, 7.2, -0.6, rgb(255, 196, 60), nil, CYL, { ry = 110 }) } })
objet({ id = "cabaneSucre", nom = "Mini cabane à sucre", emoji = "🍁", cat = "saintt", prix = 3000, grille = 4, taille = Vector3.new(12, 11, 10),
	parts = { b(12, 7, 10, 0, 3.5, 0, rgb(150, 95, 55), MAT.WoodPlanks), b(12.6, 4, 5.4, 0, 9, -2.7, rgb(160, 40, 40), nil, "coin"), b(12.6, 4, 5.4, 0, 9, 2.7, rgb(160, 40, 40), nil, "coin", { ry = 180 }),
		b(12.8, 4, 5.4, 0, 9.7, -2.9, NEIGE, MAT.Snow, "coin", { nc = true }), b(12.8, 4, 5.4, 0, 9.7, 2.9, NEIGE, MAT.Snow, "coin", { ry = 180, nc = true }),
		b(3, 5, 0.3, 0, 2.5, 5.05, BOIS, MAT.Wood), b(2.4, 2.4, 0.3, 3.6, 4, 5.05, CHAUD, MAT.Neon, nil, { lum = 12 }), b(1.6, 4, 1.6, -4, 12, 0, PIERRE, MAT.Brick) } })
objet({ id = "pullGeant", nom = "Pull Saint-T en vitrine", emoji = "👕", cat = "saintt", prix = 1200, grille = 1, taille = Vector3.new(5, 8, 3), c = 4,
	parts = { b(4, 0.6, 3, 0, 0.3, 0, BOIS, MAT.Wood), b(0.5, 3, 0.5, 0, 1.8, 0, NOIR, MAT.Metal), b(4, 3.6, 1.6, 0, 5, 0, T, MAT.Fabric), b(1.2, 3, 1.2, -2.5, 4.8, 0, T, MAT.Fabric, nil, { rz = 15 }),
		b(1.2, 3, 1.2, 2.5, 4.8, 0, T, MAT.Fabric, nil, { rz = -15 }), b(1.6, 1.4, 1.2, 0, 7.4, -0.2, T, MAT.Fabric), b(2, 1.2, 0.1, 0, 5.4, 0.82, BLANC, nil, nil, { nc = true }) } })
objet({ id = "orignal", nom = "Statue d'orignal", emoji = "🫎", cat = "saintt", prix = 2000, grille = 1, taille = Vector3.new(4, 12, 10),
	parts = { b(3.4, 3.6, 7, 0, 6, 0, rgb(110, 70, 40)), b(0.9, 4.4, 0.9, -1.1, 2.2, -2.6, rgb(90, 58, 34)), b(0.9, 4.4, 0.9, 1.1, 2.2, -2.6, rgb(90, 58, 34)), b(0.9, 4.4, 0.9, -1.1, 2.2, 2.6, rgb(90, 58, 34)), b(0.9, 4.4, 0.9, 1.1, 2.2, 2.6, rgb(90, 58, 34)),
		b(2, 2.4, 2.2, 0, 8.6, 3.8, rgb(110, 70, 40)), b(1.6, 1.6, 2.6, 0, 8, 5.4, rgb(90, 58, 34)), b(4.6, 0.6, 1.6, -2.6, 10.6, 3.6, rgb(235, 220, 180), nil, nil, { rz = 20 }), b(4.6, 0.6, 1.6, 2.6, 10.6, 3.6, rgb(235, 220, 180), nil, nil, { rz = -20 }) } })

M.OBJETS = O
M.PAR_ID = {}
for i, o in ipairs(O) do o.ordre = i; M.PAR_ID[o.id] = o end

-- Fabrique le modèle 3D d'un objet. Origine = centre du plancher de l'objet. ci = numéro de couleur.
function M.construire(o, ci)
	local mod = Instance.new("Model"); mod.Name = o.id
	local teinte = (M.COULEURS[ci or o.c or 1] or M.COULEURS[1]).c
	for _, s in ipairs(o.parts) do
		local p
		if s.f == "coin" then p = Instance.new("WedgePart") else p = Instance.new("Part"); if s.f then p.Shape = s.f end end
		local cf = CFrame.new(s.o)
		local x = s.x
		if x and (x.rx or x.ry or x.rz) then cf = cf * CFrame.Angles(rad(x.rx or 0), rad(x.ry or 0), rad(x.rz or 0)) end
		p.Size = s.s; p.CFrame = cf
		p.Color = s.c == T and teinte or s.c
		p.Material = s.m or MAT.SmoothPlastic
		p.Anchored = true; p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
		if x then
			if x.t then p.Transparency = x.t end
			if x.nc then p.CanCollide = false end
			if x.lum then local l = Instance.new("PointLight"); l.Range = x.lum; l.Brightness = 1.2; l.Color = p.Color; l.Parent = p end
			if x.feu then local f = Instance.new("Fire"); f.Size = 3; f.Heat = 6; f.Parent = p end
		end
		p.Parent = mod
	end
	mod.WorldPivot = CFrame.new()
	return mod
end

-- demi-taille au sol selon la rotation (r = 0 à 3, quarts de tour)
function M.demiTaille(o, r)
	if r % 2 == 0 then return o.taille.X / 2, o.taille.Z / 2 end
	return o.taille.Z / 2, o.taille.X / 2
end

return M

]====]
mod.Parent = RS

local rem = Instance.new("Folder"); rem.Name = "STMaisonRemotes"
local a = Instance.new("RemoteFunction"); a.Name = "Action"; a.Parent = rem
local n = Instance.new("RemoteEvent"); n.Name = "Notif"; n.Parent = rem
local ou = Instance.new("RemoteEvent"); ou.Name = "Ouvrir"; ou.Parent = rem
rem.Parent = RS

local srv = Instance.new("Script"); srv.Name = "STMaisonServeur"
srv.Source = [====[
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

]====]
srv.Parent = SSS

local cli = Instance.new("LocalScript"); cli.Name = "STMaisonClient"
cli.Source = [====[
-- STMaisonClient : bouton « Construire », catalogue façon Sims, fantôme vert/rouge, caméra de construction.
local Players = game:GetService("Players")
local RS = game:GetService("ReplicatedStorage")
local UIS = game:GetService("UserInputService")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")

local joueur = Players.LocalPlayer
local CAT = require(RS:WaitForChild("STMaisonCatalogue"))
local REM = RS:WaitForChild("STMaisonRemotes")
local Action, Notif, Ouvrir = REM:WaitForChild("Action"), REM:WaitForChild("Notif"), REM:WaitForChild("Ouvrir")
local VILLE = workspace:WaitForChild("SaintTabarnoucheV5")
local TERRAINS = VILLE:WaitForChild("Terrains")
local MAISONS = VILLE:WaitForChild("Maisons", 10)
local cam = workspace.CurrentCamera

local function rgb(r, g, b) return Color3.fromRGB(r, g, b) end
local FOND, FOND2, BLANC, NOIR = rgb(42, 32, 74), rgb(64, 50, 110), rgb(255, 255, 255), rgb(26, 20, 40)
local VERT, ROUGE, OR = rgb(70, 190, 100), rgb(220, 70, 70), rgb(255, 196, 60)

---------------------------------------------------------------- petits outils d'interface (style des vidéos)
local function coin(o, r) local c = Instance.new("UICorner"); c.CornerRadius = UDim.new(0, r or 12); c.Parent = o end
local function contour(o, ep, coul) local s = Instance.new("UIStroke"); s.Thickness = ep or 3; s.Color = coul or NOIR; s.ApplyStrokeMode = Enum.ApplyStrokeMode.Border; s.Parent = o; return s end
local function txt(parent, props)
	local t = Instance.new("TextLabel"); t.BackgroundTransparency = 1; t.Font = Enum.Font.FredokaOne; t.TextColor3 = BLANC; t.TextScaled = true
	for k, v in pairs(props) do t[k] = v end
	local s = Instance.new("UIStroke"); s.Thickness = 2; s.Color = NOIR; s.Parent = t
	t.Parent = parent; return t
end
local function bouton(parent, texte, coul, props)
	local b = Instance.new("TextButton"); b.AutoButtonColor = true; b.BackgroundColor3 = coul or FOND2; b.Text = ""; b.Parent = parent
	for k, v in pairs(props or {}) do b[k] = v end
	coin(b, 12); contour(b, 3)
	local t = txt(b, { Size = UDim2.new(1, -8, 1, -6), Position = UDim2.fromOffset(4, 3), Text = texte, ZIndex = (b.ZIndex or 1) + 1 })
	return b, t
end

local gui = Instance.new("ScreenGui"); gui.Name = "STMaisonUI"; gui.ResetOnSpawn = false; gui.ZIndexBehavior = Enum.ZIndexBehavior.Sibling
gui.Parent = joueur:WaitForChild("PlayerGui")

-- toast (notifications)
local toast = Instance.new("Frame"); toast.AnchorPoint = Vector2.new(0.5, 0); toast.Position = UDim2.new(0.5, 0, 0, 110); toast.Size = UDim2.fromOffset(460, 46)
toast.BackgroundColor3 = FOND; toast.Visible = false; toast.Parent = gui; coin(toast, 14); contour(toast, 3)
local toastTxt = txt(toast, { Size = UDim2.new(1, -16, 1, -8), Position = UDim2.fromOffset(8, 4), Text = "" })
local toastId = 0
local function montrer(t)
	toastId += 1; local id = toastId
	toastTxt.Text = t; toast.Visible = true
	task.delay(3.2, function() if toastId == id then toast.Visible = false end end)
end
Notif.OnClientEvent:Connect(montrer)

-- pièces + emploi (en haut au centre, sous la barre Roblox)
local pill = Instance.new("Frame"); pill.AnchorPoint = Vector2.new(0.5, 0); pill.Position = UDim2.new(0.5, 0, 0, 58); pill.Size = UDim2.fromOffset(230, 40)
pill.BackgroundColor3 = FOND; pill.Parent = gui; coin(pill, 20); contour(pill, 3)
local pillTxt = txt(pill, { Size = UDim2.new(1, -14, 1, -8), Position = UDim2.fromOffset(7, 4), Text = "🪙 0" })
local function fmt(n) local s = tostring(math.floor(n)); local r = s:reverse():gsub("(%d%d%d)", "%1 "):reverse(); return (r:gsub("^ ", "")) end
local function majPieces()
	local e = joueur:GetAttribute("Emploi")
	pillTxt.Text = "🪙 " .. fmt(joueur:GetAttribute("Pieces") or 0) .. (e and ("  ·  " .. e) or "")
	pill.Size = UDim2.fromOffset(e and 380 or 200, 40)
end
joueur:GetAttributeChangedSignal("Pieces"):Connect(majPieces)
joueur:GetAttributeChangedSignal("Emploi"):Connect(majPieces)
majPieces()

-- boutons de droite : Construire / Ma maison
local colonne = Instance.new("Frame"); colonne.BackgroundTransparency = 1; colonne.AnchorPoint = Vector2.new(1, 0.5); colonne.Position = UDim2.new(1, -12, 0.42, 0)
colonne.Size = UDim2.fromOffset(150, 120); colonne.Parent = gui
local lst = Instance.new("UIListLayout"); lst.Padding = UDim.new(0, 8); lst.Parent = colonne
local bConstruire = bouton(colonne, "🏠 Construire", rgb(230, 120, 50), { Size = UDim2.fromOffset(150, 54) })
local bMaison = bouton(colonne, "📍 Ma maison", rgb(70, 120, 210), { Size = UDim2.fromOffset(150, 48) })

---------------------------------------------------------------- panneau de construction
local panneau = Instance.new("Frame"); panneau.AnchorPoint = Vector2.new(0.5, 1); panneau.Position = UDim2.new(0.5, 0, 1, -6)
panneau.Size = UDim2.new(1, -24, 0, 214); panneau.BackgroundTransparency = 1; panneau.Visible = false; panneau.Parent = gui
local maxL = Instance.new("UISizeConstraint"); maxL.MaxSize = Vector2.new(1100, 214); maxL.Parent = panneau

-- barre d'outils (au-dessus du catalogue)
local outils = Instance.new("Frame"); outils.BackgroundTransparency = 1; outils.Size = UDim2.new(1, 0, 0, 46); outils.Parent = panneau
local ol = Instance.new("UIListLayout"); ol.FillDirection = Enum.FillDirection.Horizontal; ol.Padding = UDim.new(0, 6); ol.HorizontalAlignment = Enum.HorizontalAlignment.Center; ol.Parent = outils
local function outil(texte, coul, largeur) return bouton(outils, texte, coul, { Size = UDim2.fromOffset(largeur or 56, 44) }) end
local bTourner = outil("↻", FOND2)
local bCouleur, tCouleur = outil("🎨", FOND2)
local bEtMoins = outil("⬇", FOND2, 44)
local etTxtF = Instance.new("Frame"); etTxtF.Size = UDim2.fromOffset(84, 44); etTxtF.BackgroundColor3 = FOND; etTxtF.Parent = outils; coin(etTxtF); contour(etTxtF, 3)
local etTxt = txt(etTxtF, { Size = UDim2.new(1, -8, 1, -8), Position = UDim2.fromOffset(4, 4), Text = "Rez" })
local bEtPlus = outil("⬆", FOND2, 44)
local bVendre, tVendre = outil("🗑️", FOND2)
local bCamG = outil("⟲", FOND2, 44)
local bCamD = outil("⟳", FOND2, 44)
local bZoomM = outil("−", FOND2, 44)
local bZoomP = outil("+", FOND2, 44)
local bPoser = outil("✅ Poser", VERT, 104)
local bQuitter = outil("✖", ROUGE, 50)

-- catalogue : onglets + cartes
local cadre = Instance.new("Frame"); cadre.Position = UDim2.fromOffset(0, 52); cadre.Size = UDim2.new(1, 0, 1, -52); cadre.BackgroundColor3 = FOND; cadre.Parent = panneau
coin(cadre, 16); contour(cadre, 3)
local onglets = Instance.new("ScrollingFrame"); onglets.BackgroundTransparency = 1; onglets.Position = UDim2.fromOffset(8, 6); onglets.Size = UDim2.new(1, -16, 0, 34)
onglets.ScrollBarThickness = 0; onglets.ScrollingDirection = Enum.ScrollingDirection.X; onglets.AutomaticCanvasSize = Enum.AutomaticSize.X; onglets.CanvasSize = UDim2.new(); onglets.Parent = cadre
local tl = Instance.new("UIListLayout"); tl.FillDirection = Enum.FillDirection.Horizontal; tl.Padding = UDim.new(0, 6); tl.Parent = onglets
local cartes = Instance.new("ScrollingFrame"); cartes.BackgroundTransparency = 1; cartes.Position = UDim2.fromOffset(8, 44); cartes.Size = UDim2.new(1, -16, 1, -50)
cartes.ScrollBarThickness = 6; cartes.ScrollingDirection = Enum.ScrollingDirection.X; cartes.AutomaticCanvasSize = Enum.AutomaticSize.X; cartes.CanvasSize = UDim2.new(); cartes.Parent = cadre
local cl = Instance.new("UIListLayout"); cl.FillDirection = Enum.FillDirection.Horizontal; cl.Padding = UDim.new(0, 8); cl.Parent = cartes
local infoTxt = txt(cadre, { AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -12, 0, 8), Size = UDim2.fromOffset(300, 26), TextXAlignment = Enum.TextXAlignment.Right, Text = "" })

---------------------------------------------------------------- état de la construction
local actif = false
local choix = nil        -- objet du catalogue
local rot, etage, couleur = 0, 0, nil
local vendre = false
local fantome, surbrillance = nil, nil
local cible = nil        -- { x, z } local au terrain
local visee = nil        -- modèle visé en mode vendre
local pointeur = nil     -- Vector2 écran (souris ou dernier toucher)
local pointeurViewport = true
local camYaw, camDist = 0, 78
local camCentre = nil

local function monTerrain()
	local n = joueur:GetAttribute("Terrain"); if not n then return nil end
	return TERRAINS:FindFirstChild(string.format("Terrain_%02d", n))
end

local function majEtage()
	etTxt.Text = etage == 0 and "Rez" or ("Étage " .. etage)
end
local function majCouleur()
	local c = CAT.COULEURS[couleur or (choix and choix.c) or 1]
	bCouleur.BackgroundColor3 = c and c.c or FOND2
end

local function enleverFantome()
	if fantome then fantome:Destroy(); fantome = nil end
end
local function faireFantome()
	enleverFantome()
	if not choix then return end
	fantome = CAT.construire(choix, couleur or choix.c)
	for _, p in ipairs(fantome:GetDescendants()) do
		if p:IsA("BasePart") then p.CanCollide = false; p.CanQuery = false; p.CanTouch = false; p.Transparency = math.max(p.Transparency, 0.35); p.CastShadow = false
		elseif p:IsA("Fire") or p:IsA("PointLight") then p:Destroy() end
	end
	surbrillance = Instance.new("Highlight"); surbrillance.FillTransparency = 0.6; surbrillance.OutlineTransparency = 0; surbrillance.Parent = fantome
	fantome.Parent = workspace
end

local function choisir(o)
	choix = o; vendre = false; tVendre.Text = "🗑️"; couleur = nil
	faireFantome(); majCouleur()
	infoTxt.Text = o.emoji .. " " .. o.nom .. " · " .. fmt(o.prix) .. " 🪙"
end

-- cartes avec aperçu 3D (ViewportFrame) comme le catalogue des Sims
local function carte(o)
	local b = Instance.new("TextButton"); b.Size = UDim2.fromOffset(104, 112); b.BackgroundColor3 = FOND2; b.Text = ""; b.AutoButtonColor = true; b.Parent = cartes
	coin(b, 12); contour(b, 3)
	local vf = Instance.new("ViewportFrame"); vf.BackgroundColor3 = rgb(210, 205, 240); vf.Position = UDim2.fromOffset(6, 6); vf.Size = UDim2.fromOffset(92, 62); vf.Parent = b; coin(vf, 8)
	vf.Ambient = rgb(200, 200, 210); vf.LightColor = rgb(255, 245, 230); vf.LightDirection = Vector3.new(-1, -2, -1)
	local m = CAT.construire(o, o.c); m.Parent = vf
	local vc = Instance.new("Camera"); vc.FieldOfView = 40; vc.Parent = vf; vf.CurrentCamera = vc
	local t = o.taille; local d = math.max(t.X, t.Y, t.Z)
	vc.CFrame = CFrame.lookAt(Vector3.new(d * 1.15, t.Y * 0.5 + d * 0.9, d * 1.5), Vector3.new(0, t.Y * 0.45, 0))
	txt(b, { Position = UDim2.fromOffset(4, 70), Size = UDim2.new(1, -8, 0, 20), Text = o.nom })
	txt(b, { Position = UDim2.fromOffset(4, 90), Size = UDim2.new(1, -8, 0, 18), Text = fmt(o.prix) .. " 🪙", TextColor3 = OR })
	b.MouseButton1Click:Connect(function() choisir(o) end)
end

local ongletBoutons = {}
local function montrerCategorie(cid)
	for _, c in ipairs(cartes:GetChildren()) do if c:IsA("GuiObject") then c:Destroy() end end
	for _, o in ipairs(CAT.OBJETS) do if o.cat == cid then carte(o) end end
	cartes.CanvasPosition = Vector2.new()
	for id, b in pairs(ongletBoutons) do b.BackgroundTransparency = id == cid and 0 or 0.55 end
end
for _, c in ipairs(CAT.CATEGORIES) do
	local b = bouton(onglets, c.emoji .. " " .. c.nom, c.coul, { Size = UDim2.fromOffset(150, 32) })
	ongletBoutons[c.id] = b
	b.MouseButton1Click:Connect(function() montrerCategorie(c.id) end)
end

---------------------------------------------------------------- caméra de construction
local ancienneCam
local function majCamera(dt)
	local t = monTerrain(); if not t then return end
	local centre = t.Position + Vector3.new(0, t.Size.Y / 2 + etage * CAT.HAUTEUR_ETAGE, 0)
	camCentre = camCentre and camCentre:Lerp(centre, math.min(1, dt * 6)) or centre
	local dir = (t.CFrame * CFrame.Angles(0, math.rad(camYaw), 0)).LookVector
	local pos = camCentre - dir * camDist * 0.72 + Vector3.new(0, camDist * 0.7, 0)
	cam.CFrame = cam.CFrame:Lerp(CFrame.lookAt(pos, camCentre), math.min(1, dt * 8))
end

local function quitter()
	if not actif then return end
	actif = false; panneau.Visible = false; colonne.Visible = true
	enleverFantome(); choix = nil; vendre = false
	if visee then local h = visee:FindFirstChild("STVisee"); if h then h:Destroy() end; visee = nil end
	cam.CameraType = Enum.CameraType.Custom
	local hum = joueur.Character and joueur.Character:FindFirstChildOfClass("Humanoid")
	if hum then cam.CameraSubject = hum end
end

local function entrer()
	if actif then return end
	if not monTerrain() then
		montrer("🏡 Choisis d'abord un terrain : je t'amène aux Terrains à bâtir!")
		Action:InvokeServer("MaMaison"); return
	end
	actif = true; panneau.Visible = true; colonne.Visible = false
	camYaw = 180; camDist = 78; camCentre = nil
	cam.CameraType = Enum.CameraType.Scriptable
	montrerCategorie(CAT.CATEGORIES[1].id); majEtage(); majCouleur()
	infoTxt.Text = "Choisis un objet ⬇"
	montrer("🏠 Mode construction : choisis un objet, vise, puis clique (ou ✅ Poser). R = tourner.")
end

---------------------------------------------------------------- viser sur le terrain
local function rayon()
	if not pointeur then
		local v = cam.ViewportSize; return cam:ViewportPointToRay(v.X / 2, v.Y * 0.45)
	end
	if pointeurViewport then return cam:ViewportPointToRay(pointeur.X, pointeur.Y) end
	return cam:ScreenPointToRay(pointeur.X, pointeur.Y)
end

local function majVisee()
	local t = monTerrain(); if not t then return end
	local r = rayon()
	if vendre then
		local params = RaycastParams.new(); params.FilterType = Enum.RaycastFilterType.Include
		local f = MAISONS and MAISONS:FindFirstChild(t.Name)
		params.FilterDescendantsInstances = f and { f } or {}
		local res = workspace:Raycast(r.Origin, r.Direction * 600, params)
		local m = res and res.Instance and res.Instance:FindFirstAncestorOfClass("Model")
		while m and not m:GetAttribute("Uid") do m = m.Parent and m.Parent:FindFirstAncestorOfClass("Model") end
		if m ~= visee then
			if visee then local h = visee:FindFirstChild("STVisee"); if h then h:Destroy() end end
			visee = m
			if m then
				local h = Instance.new("Highlight"); h.Name = "STVisee"; h.FillColor = ROUGE; h.OutlineColor = ROUGE; h.FillTransparency = 0.5; h.Parent = m
				local o = CAT.PAR_ID[m:GetAttribute("Objet")]
				infoTxt.Text = "Vendre " .. (o and o.nom or "?") .. " : +" .. fmt(o and o.prix * CAT.REMBOURSEMENT or 0) .. " 🪙"
			else infoTxt.Text = "🗑️ Vise un objet de ta maison" end
		end
		return
	end
	if not (choix and fantome) then return end
	local y0 = t.Position.Y + t.Size.Y / 2 + etage * CAT.HAUTEUR_ETAGE
	if math.abs(r.Direction.Y) < 1e-4 then return end
	local k = (y0 - r.Origin.Y) / r.Direction.Y
	if k < 0 then return end
	local monde = r.Origin + r.Direction * k
	local loc = t.CFrame:PointToObjectSpace(monde)
	local g = choix.grille or 1
	local hx, hz = CAT.demiTaille(choix, rot)
	local demi = t.Size.X / 2
	local x = math.floor(loc.X / g + 0.5) * g
	local z = math.floor(loc.Z / g + 0.5) * g
	x = math.clamp(x, -demi + hx, demi - hx); z = math.clamp(z, -demi + hz, demi - hz)
	cible = { x = x, z = z }
	fantome:PivotTo(t.CFrame * CFrame.new(x, t.Size.Y / 2 + etage * CAT.HAUTEUR_ETAGE, z) * CFrame.Angles(0, rot * math.pi / 2, 0))
	local assez = (joueur:GetAttribute("Pieces") or 0) >= choix.prix
	surbrillance.FillColor = assez and VERT or ROUGE; surbrillance.OutlineColor = assez and VERT or ROUGE
end

local enCours = false
local function poser()
	if enCours or not actif then return end
	if vendre then
		if not visee then return end
		enCours = true
		local ok, err = Action:InvokeServer("Retirer", visee:GetAttribute("Uid"))
		enCours = false; visee = nil
		if not ok then montrer("❌ " .. tostring(err)) end
		return
	end
	if not (choix and cible) then montrer("Choisis un objet dans le catalogue ⬇"); return end
	enCours = true
	local ok, err = Action:InvokeServer("Poser", { i = choix.id, x = cible.x, z = cible.z, e = etage, r = rot, c = couleur })
	enCours = false
	if not ok then montrer("❌ " .. tostring(err)) end
end

---------------------------------------------------------------- boutons
bConstruire.MouseButton1Click:Connect(entrer)
bMaison.MouseButton1Click:Connect(function()
	local ok, err = Action:InvokeServer("MaMaison")
	if ok and err == "libre" then montrer("🏡 Voici un terrain libre : appuie sur E à la pancarte pour le réclamer!")
	elseif not ok then montrer("❌ " .. tostring(err)) end
end)
bQuitter.MouseButton1Click:Connect(quitter)
bPoser.MouseButton1Click:Connect(poser)
bTourner.MouseButton1Click:Connect(function() rot = (rot + 1) % 4 end)
bCouleur.MouseButton1Click:Connect(function()
	couleur = ((couleur or (choix and choix.c) or 1) % #CAT.COULEURS) + 1
	majCouleur(); if choix then faireFantome() end
	montrer("🎨 Couleur : " .. CAT.COULEURS[couleur].nom)
end)
bEtPlus.MouseButton1Click:Connect(function() etage = math.min(CAT.ETAGES - 1, etage + 1); majEtage() end)
bEtMoins.MouseButton1Click:Connect(function() etage = math.max(0, etage - 1); majEtage() end)
local function basculerVendre()
	vendre = not vendre; tVendre.Text = vendre and "🔨" or "🗑️"
	if vendre then enleverFantome(); choix = nil; infoTxt.Text = "🗑️ Vise un objet de ta maison"
	else if visee then local h = visee:FindFirstChild("STVisee"); if h then h:Destroy() end; visee = nil end; infoTxt.Text = "Choisis un objet ⬇" end
end
bVendre.MouseButton1Click:Connect(basculerVendre)
bCamG.MouseButton1Click:Connect(function() camYaw -= 45 end)
bCamD.MouseButton1Click:Connect(function() camYaw += 45 end)
bZoomM.MouseButton1Click:Connect(function() camDist = math.clamp(camDist + 14, 30, 150) end)
bZoomP.MouseButton1Click:Connect(function() camDist = math.clamp(camDist - 14, 30, 150) end)
Ouvrir.OnClientEvent:Connect(entrer)

UIS.InputBegan:Connect(function(input, gp)
	if not actif then return end
	if input.UserInputType == Enum.UserInputType.MouseButton1 and not gp then poser()
	elseif input.UserInputType == Enum.UserInputType.Touch and not gp then pointeur = Vector2.new(input.Position.X, input.Position.Y); pointeurViewport = false
	elseif input.KeyCode == Enum.KeyCode.R then rot = (rot + 1) % 4
	elseif input.KeyCode == Enum.KeyCode.Q then camYaw -= 45
	elseif input.KeyCode == Enum.KeyCode.E then camYaw += 45
	elseif input.KeyCode == Enum.KeyCode.X then basculerVendre()
	elseif input.KeyCode == Enum.KeyCode.PageUp then etage = math.min(CAT.ETAGES - 1, etage + 1); majEtage()
	elseif input.KeyCode == Enum.KeyCode.PageDown then etage = math.max(0, etage - 1); majEtage()
	elseif input.KeyCode == Enum.KeyCode.Escape or input.KeyCode == Enum.KeyCode.B then quitter() end
end)
UIS.InputChanged:Connect(function(input, gp)
	if not actif then return end
	if input.UserInputType == Enum.UserInputType.MouseMovement then
		local m = UIS:GetMouseLocation(); pointeur = Vector2.new(m.X, m.Y); pointeurViewport = true
	elseif input.UserInputType == Enum.UserInputType.MouseWheel and not gp then
		camDist = math.clamp(camDist - input.Position.Z * 8, 30, 150)
	end
end)

RunService.RenderStepped:Connect(function(dt)
	if not actif then return end
	if not monTerrain() then quitter(); return end
	majCamera(dt); majVisee()
end)
joueur.CharacterAdded:Connect(function() if actif then quitter() end end)

]====]
cli.Parent = SPS

CHS:SetWaypoint("Partie 2 v5 installée")
print("✅ PARTIE 2 TERMINÉE : terrains, construction de maison (57 objets) et métiers installés. Appuie sur Play!")
