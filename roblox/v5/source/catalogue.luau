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
