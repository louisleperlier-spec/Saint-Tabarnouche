--[[ SAINT-TABARNOUCHE — PACK G : DÉTAILS RÉALISTES + VRAIS PULLS
  À coller APRÈS les Packs A à F. Barre de commande, bouton Run (jeu arrêté).
  • TOUTES les fenêtres : cadre blanc, croisillons, linteau de pierre (+ jardinière avec sapinage sur les maisons)
  • Maisons : planches de coin, déclin de bois sur les côtés, fenêtres de côté, galerie avec poteaux,
    petit toit enneigé, rampe, marches, lanterne, poignée dorée, boîte aux lettres
  • Commerces : pilastres, corniche à denticules, coins en pierre, lanternes de porte, gouttières,
    fenêtres de côté, climatiseurs et ventilations sur les toits plats
  • Église en pierre avec clocher, flèche et HORLOGE QUI MARCHE (suit l'heure du jeu)
  • Grue de chantier qui tourne + chantier, drapeaux du Québec sur les lampadaires
  • PULLS DÉTAILLÉS dans le jeu (Pull Bleu / Pull Rose) : capuchon, poche kangourou, cordons,
    poignets côtelés, logo « Bienvenue à Saint Tabarnouche » devant, ⚜ sur les manches, texte dans le dos
    → Pour le VRAI dessin de ton chandail : mets l'ID de ton Shirt (create.roblox.com) dans CHANDAIL_ID plus bas.
  Re-coller = refait le pack proprement. Ctrl+Z annule. ]]
if game:GetService("RunService"):IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
local V = workspace:FindFirstChild("SaintTabarnouche")
if not V then error("❌ Colle d'abord la Partie 1 (la ville v3) dans une place vide.") end
local CHS = game:GetService("ChangeHistoryService"); CHS:SetWaypoint("Avant Pack G")
local vieux = V:FindFirstChild("PackG_Details"); if vieux then vieux:Destroy() end
for _, o in ipairs(V:GetDescendants()) do if o:GetAttribute("Pack") == "G" then o:Destroy() end end
local Z = Instance.new("Model"); Z.Name = "PackG_Details"; Z.Parent = V

-- ===== RÉGLAGES DES PULLS =====
-- Quand tu auras téléversé ton chandail (Shirt) sur create.roblox.com, mets son numéro ici (0 = pull en 3D seulement)
local CHANDAIL_ID = { PullBleu = 0, PullRose = 0 }
-- Numéro de l'image du logo (Decal) si tu le téléverses, sinon le texte est écrit
local LOGO_ID = 0

-- ===== OUTILS =====
local MAT = Enum.Material
local CYL, BALL = Enum.PartType.Cylinder, Enum.PartType.Ball
local function rgb(r, g, b) return Color3.fromRGB(r, g, b) end
local BLANC, NEIGE, CREME, PIERRE = rgb(240, 242, 246), rgb(242, 246, 252), rgb(236, 228, 210), rgb(178, 172, 160)
local BOIS, FONCE, OR, CHAUD = rgb(90, 52, 24), rgb(45, 40, 38), rgb(212, 170, 60), rgb(255, 214, 150)
local SAPINAGE = rgb(40, 95, 55)
local nParts = 0
local function P(parent, nom, taille, cf, coul, mat, forme)
	local p = Instance.new("Part"); p.Name = nom; p.Size = taille; p.CFrame = cf; p.Color = coul
	p.Material = mat or MAT.SmoothPlastic; p.Anchored = true
	p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
	if forme then p.Shape = forme end; p.Parent = parent; nParts += 1; return p
end
local function deco(p) p.CanCollide = false; p.CastShadow = false; return p end
local function D(parent, nom, taille, cf, coul, mat, forme) return deco(P(parent, nom, taille, cf, coul, mat, forme)) end
local function cylDebout(parent, nom, diam, h, pos, coul, mat)
	return P(parent, nom, Vector3.new(h, diam, diam), CFrame.new(pos) * CFrame.Angles(0, 0, math.pi / 2), coul, mat, CYL)
end
local function lumiere(p, coul, portee, force)
	local l = Instance.new("PointLight"); l.Color = coul or CHAUD; l.Range = portee or 14; l.Brightness = force or 1.2; l.Shadows = false; l.Parent = p; return l
end
local function texte(part, t, coul, face, police)
	local g = Instance.new("SurfaceGui"); g.Face = face or Enum.NormalId.Front; g.LightInfluence = 0
	g.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud; g.PixelsPerStud = 40; g.Parent = part
	local l = Instance.new("TextLabel"); l.Size = UDim2.fromScale(1, 1); l.BackgroundTransparency = 1
	l.Text = t; l.TextScaled = true; l.TextColor3 = coul or BLANC; l.Font = police or Enum.Font.FredokaOne; l.Parent = g
	return g
end
local function fonce(c, k) return c:Lerp(rgb(0, 0, 0), k or 0.2) end
-- toit à deux versants : arête le long de X du repère cf, largeur w (X), profondeur d (Z), hauteur ht
local function toit2(parent, cf, w, d, ht, coul, mat)
	for s = -1, 1, 2 do
		local wd = Instance.new("WedgePart"); wd.Name = "Versant"; wd.Anchored = true; wd.Color = coul; wd.Material = mat or MAT.SmoothPlastic
		wd.Size = Vector3.new(w, ht, d / 2)
		wd.CFrame = cf * CFrame.new(0, ht / 2, s * d / 4) * (s == 1 and CFrame.Angles(0, math.pi, 0) or CFrame.new())
		wd.Parent = parent; nParts += 1
	end
end

-- ============ 1. TOUTES LES FENÊTRES : cadre, croisillons, linteau, jardinière ============
local nFen = 0
local function detaillerFenetre(f, estMaison)
	local s = f.Size
	if s.Z > 0.6 or s.X > 7 or s.Y > 7 or s.X < 1.5 then return end
	local m = f.Parent
	local cf = f.CFrame
	local w, h = s.X, s.Y
	local cadre = BLANC
	for sx = -1, 1, 2 do D(m, "CadreFen", Vector3.new(0.35, h + 0.7, 0.5), cf * CFrame.new(sx * (w / 2 + 0.17), 0, -0.05), cadre, MAT.Wood) end
	D(m, "CadreFen", Vector3.new(w + 0.7, 0.35, 0.5), cf * CFrame.new(0, -h / 2 - 0.17, -0.05), cadre, MAT.Wood)
	-- croisillons (4 carreaux)
	D(m, "Croisillon", Vector3.new(0.16, h, 0.42), cf * CFrame.new(0, 0, -0.06), cadre, MAT.Wood)
	D(m, "Croisillon", Vector3.new(w, 0.16, 0.42), cf * CFrame.new(0, h * 0.12, -0.06), cadre, MAT.Wood)
	-- linteau de pierre avec clé de voûte
	D(m, "LinteauPierre", Vector3.new(w + 1.1, 0.55, 0.6), cf * CFrame.new(0, h / 2 + 0.45, -0.1), PIERRE, MAT.Slate)
	D(m, "CleDeVoute", Vector3.new(0.6, 0.8, 0.7), cf * CFrame.new(0, h / 2 + 0.5, -0.15), CREME, MAT.Slate)
	D(m, "NeigeLinteau", Vector3.new(w + 1.1, 0.18, 0.6), cf * CFrame.new(0, h / 2 + 0.82, -0.1), NEIGE, MAT.Snow)
	if estMaison then
		-- jardinière avec sapinage, baies rouges et neige
		local j = cf * CFrame.new(0, -h / 2 - 0.75, -0.75)
		D(m, "Jardiniere", Vector3.new(w + 0.4, 0.8, 0.9), j, rgb(120, 70, 40), MAT.WoodPlanks)
		for k = 0, math.floor(w / 0.7) do
			local x = -w / 2 + 0.2 + k * 0.7
			D(m, "Sapinage", Vector3.new(0.7, 0.6, 0.7), j * CFrame.new(x, 0.55, 0) * CFrame.Angles(0, k, 0.3), SAPINAGE, MAT.Grass)
			if k % 2 == 0 then D(m, "Baie", Vector3.new(0.25, 0.25, 0.25), j * CFrame.new(x + 0.2, 0.75, -0.3), rgb(200, 25, 35), MAT.SmoothPlastic, BALL) end
		end
		D(m, "NeigeJardiniere", Vector3.new(w + 0.2, 0.2, 0.8), j * CFrame.new(0, 0.95, 0.1), NEIGE, MAT.Snow)
	end
	nFen += 1
end
for _, f in ipairs(V:GetDescendants()) do
	if f:IsA("BasePart") and f.Name == "Fenetre" and not f:IsDescendantOf(Z) then
		detaillerFenetre(f, f:FindFirstAncestor("Maisons") ~= nil)
	end
end

-- petite fenêtre complète (pour les murs de côté qui étaient vides)
local function fenetre(parent, cf, w, h, estMaison)
	local f = P(parent, "Fenetre", Vector3.new(w, h, 0.3), cf, rgb(255, 212, 140), MAT.Neon)
	f.CanCollide = false; f.Transparency = 0.1; f:SetAttribute("Pack", "G")
	detaillerFenetre(f, estMaison)
	for sx = -1, 1, 2 do D(parent, "Volet", Vector3.new(1.1, h + 0.4, 0.2), cf * CFrame.new(sx * (w / 2 + 1), 0, -0.1), rgb(40, 60, 110), MAT.WoodPlanks):SetAttribute("Pack", "G") end
end
local function marque(m) for _, o in ipairs(m:GetDescendants()) do if o:IsA("BasePart") and not o:GetAttribute("Pack") then o:SetAttribute("Pack", "G") end end end

-- ============ 2. MAISONS : coins, déclin, galerie, fenêtres de côté ============
local nMaisons = 0
local DM = V:FindFirstChild("Maisons", true)
if DM then
	for _, m in ipairs(DM:GetChildren()) do
		local corps = m:FindFirstChild("Corps")
		if corps then
			local G = Instance.new("Model"); G.Name = "DetailsG"; G.Parent = m
			local w, h, d = corps.Size.X, corps.Size.Y, corps.Size.Z
			local b = corps.CFrame * CFrame.new(0, -h / 2, 0)
			local function L(x, y, z) return b * CFrame.new(x, y, z) end
			local coul = corps.Color
			local trim = (coul.R + coul.G + coul.B > 2.2) and rgb(40, 60, 110) or BLANC
			-- planches de coin
			for sx = -1, 1, 2 do for sz = -1, 1, 2 do
				D(G, "PlancheCoin", Vector3.new(0.9, h, 0.9), L(sx * (w / 2 + 0.05), h / 2, sz * (d / 2 + 0.05)), trim, MAT.Wood)
			end end
			-- planche de rive sous le toit (devant / derrière)
			for sz = -1, 1, 2 do D(G, "Rive", Vector3.new(w + 1, 0.6, 0.4), L(0, h - 0.3, sz * (d / 2 + 0.2)), trim, MAT.Wood) end
			-- déclin de bois sur les côtés et l'arrière
			for y = 2.2, h - 1, 1.3 do
				for sx = -1, 1, 2 do D(G, "Declin", Vector3.new(0.16, 0.22, d - 1), L(sx * (w / 2 + 0.08), y, 0), fonce(coul, 0.18), MAT.WoodPlanks) end
				D(G, "Declin", Vector3.new(w - 1, 0.22, 0.16), L(0, y, d / 2 + 0.08), fonce(coul, 0.18), MAT.WoodPlanks)
			end
			-- fenêtres de côté (1 par étage)
			for sx = -1, 1, 2 do
				for r = 0, (h > 13 and 1 or 0) do
					local cf = b * CFrame.new(sx * (w / 2 + 0.2), 4.5 + r * 6, 0) * CFrame.Angles(0, -sx * math.pi / 2, 0)
					fenetre(G, cf, 2.6, 3.4, true)
				end
			end
			-- porte : cadre, imposte, poignée
			local zf = -d / 2 - 0.3
			for sx = -1, 1, 2 do D(G, "CadrePorte", Vector3.new(0.5, 7.4, 0.5), L(sx * 2, 4.1, zf), trim, MAT.Wood) end
			D(G, "Imposte", Vector3.new(3.4, 0.9, 0.2), L(0, 7.6, zf + 0.05), rgb(255, 212, 140), MAT.Neon)
			D(G, "CadrePorte", Vector3.new(4.6, 0.5, 0.6), L(0, 8.3, zf), trim, MAT.Wood)
			D(G, "Poignee", Vector3.new(0.35, 0.35, 0.35), L(1.1, 3.6, zf - 0.15), OR, MAT.Metal, BALL)
			for k = 0, 1 do D(G, "PanneauPorte", Vector3.new(2.4, 2.2, 0.1), L(0, 2.2 + k * 2.8, -d / 2 - 0.28), fonce(rgb(70, 40, 25), 0.25), MAT.Wood) end
			-- galerie : marches, poteaux, petit toit enneigé, rampes, lanterne
			local zg = -d / 2 - 1.5
			for k = 1, 2 do P(G, "Marche", Vector3.new(4, 0.4, 1), L(0, 1.2 - k * 0.4, zg - 1.5 - (k - 1)), rgb(110, 75, 45), MAT.WoodPlanks) end
			for sx = -1, 1, 2 do
				P(G, "PoteauGalerie", Vector3.new(0.5, 7.5, 0.5), L(sx * 2.7, 4.95, zg - 1.2), trim, MAT.Wood)
				D(G, "Rampe", Vector3.new(0.3, 0.3, 2.6), L(sx * 2.7, 3.2, zg), trim, MAT.Wood)
				for k = 0, 3 do D(G, "Barreau", Vector3.new(0.18, 2, 0.18), L(sx * 2.7, 2.1, zg - 1 + k * 0.65), trim, MAT.Wood) end
			end
			toit2(G, L(0, 8.7, zg - 0.3), 7, 4, 1.6, rgb(170, 40, 40), MAT.Metal)
			D(G, "NeigeAuvent", Vector3.new(7, 0.3, 4.2), L(0, 9.75, zg - 0.3), NEIGE, MAT.Snow)
			local lant = D(G, "LanterneGalerie", Vector3.new(0.6, 0.9, 0.6), L(-2.1, 6.4, zf - 0.3), CHAUD, MAT.Neon)
			lumiere(lant, CHAUD, 12, 1)
			D(G, "Tapis", Vector3.new(2.6, 0.08, 1.4), L(0, 1.25, zg + 0.4), rgb(140, 30, 35), MAT.Fabric)
			-- boîte aux lettres au bord de la rue
			local bx = L(-w / 2 + 1, 0, -d / 2 - 9)
			P(G, "PoteauBoite", Vector3.new(0.4, 3.6, 0.4), bx * CFrame.new(0, 1.8, 0), BOIS, MAT.Wood)
			D(G, "BoiteLettres", Vector3.new(1, 1, 1.8), bx * CFrame.new(0, 4, 0), rgb(40, 60, 110), MAT.Metal)
			D(G, "Drapeau", Vector3.new(0.1, 0.8, 0.4), bx * CFrame.new(0.55, 4.3, 0.4), rgb(200, 30, 35))
			D(G, "NeigeBoite", Vector3.new(1, 0.25, 1.8), bx * CFrame.new(0, 4.6, 0), NEIGE, MAT.Snow)
			nMaisons += 1
		end
	end
end

-- ============ 3. COMMERCES (Partie 1) + BÂTISSES (Pack E) ============
local nCom = 0
local function quoins(G, L, x, z, h, y0)
	for k = 0, math.floor(h / 1.4) - 1 do
		local large = k % 2 == 0
		D(G, "Quoin", Vector3.new(large and 1.9 or 1.2, 1.2, large and 1.9 or 1.2), L(x, y0 + 0.7 + k * 1.4, z), PIERRE, MAT.Slate)
	end
end
local function toitPlat(G, L, w, d, top)
	for k = 0, 1 do
		local c = L(-w / 4 + k * w / 2.4, top + 1.6, d / 6)
		P(G, "Climatiseur", Vector3.new(4, 2.4, 3), c, rgb(170, 172, 178), MAT.DiamondPlate)
		D(G, "Ventilateur", Vector3.new(0.3, 2.2, 2.2), c * CFrame.new(0, 1.25, 0) * CFrame.Angles(0, 0, math.pi / 2), rgb(60, 62, 66), MAT.Metal, CYL)
		D(G, "NeigeClim", Vector3.new(4, 0.25, 3), c * CFrame.new(0, 1.35, 0), NEIGE, MAT.Snow)
	end
	for k = 0, 2 do
		local c = L(w / 3 - k * 2.4, top + 1.2, -d / 5)
		D(G, "Ventilation", Vector3.new(1.6, 0.9, 0.9), c, rgb(140, 142, 148), MAT.Metal, CYL).CFrame = c * CFrame.Angles(0, 0, math.pi / 2)
	end
	D(G, "Lanterneau", Vector3.new(6, 0.8, 4), L(0, top + 0.9, d / 4), rgb(170, 210, 235), MAT.Glass).Transparency = 0.3
end
local function gouttiere(G, L, x, z, h)
	D(G, "Gouttiere", Vector3.new(h, 0.45, 0.45), L(x, h / 2, z) * CFrame.Angles(0, 0, math.pi / 2), rgb(120, 122, 128), MAT.Metal, CYL)
	D(G, "Coude", Vector3.new(0.6, 0.5, 1.2), L(x, 0.6, z - 0.4), rgb(120, 122, 128), MAT.Metal)
end
local function lanterneMurale(G, cf)
	D(G, "Support", Vector3.new(0.2, 0.2, 0.8), cf * CFrame.new(0, 0.6, 0.3), FONCE, MAT.Metal)
	local l = D(G, "LanterneMurale", Vector3.new(0.7, 1, 0.7), cf, CHAUD, MAT.Neon)
	D(G, "ChapeauLanterne", Vector3.new(0.95, 0.25, 0.95), cf * CFrame.new(0, 0.6, 0), FONCE, MAT.Metal)
	lumiere(l, CHAUD, 12, 1)
end

for _, m in ipairs(V:GetDescendants()) do
	if m:IsA("Model") and not m:IsDescendantOf(Z) then
		local plancher, arr = m:FindFirstChild("Plancher"), m:FindFirstChild("MurArriere")
		local murs, fond = m:FindFirstChild("Murs"), m:FindFirstChild("Fondation")
		if plancher and arr and plancher:IsA("BasePart") then
			-- bâtiment générique de la Partie 1 (façade vers -Z local)
			local G = Instance.new("Model"); G.Name = "DetailsG"; G.Parent = m
			local w, d, h = plancher.Size.X, plancher.Size.Z, arr.Size.Y
			local b = plancher.CFrame * CFrame.new(0, -0.3, 0)
			local function L(x, y, z) return b * CFrame.new(x, y, z) end
			local fz = -d / 2 - 0.2
			for sx = -1, 1, 2 do
				D(G, "Pilastre", Vector3.new(1.4, h, 0.6), L(sx * (w / 2 - 0.2), h / 2, fz - 0.2), CREME, MAT.Slate)
				D(G, "BasePilastre", Vector3.new(2, 1.4, 1), L(sx * (w / 2 - 0.2), 0.7, fz - 0.3), PIERRE, MAT.Slate)
				quoins(G, L, sx * (w / 2 + 0.2), d / 2 - 0.4, h, 0)
				gouttiere(G, L, sx * (w / 2 + 0.4), fz + 0.6, h)
				lanterneMurale(G, L(sx * 5.2, 7.2, fz - 1))
				-- fenêtres de côté à l'étage
				if h > 14 then
					for k = 1, math.max(1, math.floor(d / 12)) do
						local z = -d / 2 + k * d / (math.floor(d / 12) + 1)
						fenetre(G, b * CFrame.new(sx * (w / 2 + 0.2), h - 5, z) * CFrame.Angles(0, -sx * math.pi / 2, 0), 3, 3.8, false)
					end
				end
			end
			-- corniche à denticules
			D(G, "Bandeau", Vector3.new(w, 0.5, 0.9), L(0, h - 2.4, fz - 0.45), CREME, MAT.Slate)
			for x = -w / 2 + 1, w / 2 - 1, 1.6 do D(G, "Denticule", Vector3.new(0.7, 0.7, 0.7), L(x, h - 2.0, fz - 0.6), CREME, MAT.Slate) end
			-- tapis + marche de pierre à la porte
			P(G, "MarchePorte", Vector3.new(9, 0.4, 2.4), L(0, 0.2, fz - 1.4), PIERRE, MAT.Slate)
			D(G, "Paillasson", Vector3.new(4, 0.06, 1.6), L(0, 0.43, fz - 1.4), rgb(150, 30, 35), MAT.Fabric)
			if m:FindFirstChild("Toit") then toitPlat(G, L, w, d, h + 1) end
			nCom += 1
		elseif murs and fond and murs:IsA("BasePart") and m:FindFirstAncestor("PackE_Communaute") then
			-- bâtisse du Pack E
			local G = Instance.new("Model"); G.Name = "DetailsG"; G.Parent = m
			local w, h, d = murs.Size.X, murs.Size.Y, murs.Size.Z
			local b = murs.CFrame * CFrame.new(0, -h / 2 - 1, 0)
			local function L(x, y, z) return b * CFrame.new(x, y, z) end
			for sx = -1, 1, 2 do
				quoins(G, L, sx * (w / 2 + 0.2), -d / 2 - 0.2, h, 1)
				gouttiere(G, L, sx * (w / 2 + 0.4), -d / 2 + 0.8, h + 1)
				for k = 1, math.max(1, math.floor(d / 10)) do
					local z = -d / 2 + k * d / (math.floor(d / 10) + 1)
					fenetre(G, b * CFrame.new(sx * (w / 2 + 0.2), 1 + h * 0.6, z) * CFrame.Angles(0, -sx * math.pi / 2, 0), 2.8, 3.4, false)
				end
			end
			D(G, "Bandeau", Vector3.new(w, 0.45, 0.6), L(0, 1 + h * 0.45, -d / 2 - 0.3), CREME, MAT.Slate)
			P(G, "MarchePorte", Vector3.new(7, 0.4, 2), L(0, 1.2, -d / 2 - 1.3), PIERRE, MAT.Slate)
			nCom += 1
		end
	end
end

-- ============ 4. TROUVER UNE PLACE LIBRE (pour l'église et la grue) ============
local boites = {}
for _, p in ipairs(workspace:GetDescendants()) do
	if p:IsA("BasePart") and not p:IsDescendantOf(Z) then
		local cf, s = p.CFrame, p.Size / 2
		local r, u, l = cf.RightVector, cf.UpVector, cf.LookVector
		local ex = math.abs(r.X) * s.X + math.abs(u.X) * s.Y + math.abs(l.X) * s.Z
		local ey = math.abs(r.Y) * s.X + math.abs(u.Y) * s.Y + math.abs(l.Y) * s.Z
		local ez = math.abs(r.Z) * s.X + math.abs(u.Z) * s.Y + math.abs(l.Z) * s.Z
		local pos = cf.Position
		local route = p.Name == "Rue" or p.Name == "Trottoir" or p.Name == "Pieton" or p.Name == "Rail" or p.Name == "Pave"
		if pos.Y - ey < 40 and (ex > 1 or ez > 1) and ex < 250 and ez < 250 and (route or pos.Y + ey > 1.8) then
			table.insert(boites, { pos.X - ex, pos.X + ex, pos.Z - ez, pos.Z + ez })
		end
	end
end
local function libre(cx, cz, r)
	for _, bx in ipairs(boites) do
		if bx[2] > cx - r and bx[1] < cx + r and bx[4] > cz - r and bx[3] < cz + r then return false end
	end
	return true
end
local function trouverPlace(prefX, prefZ, r)
	local cases = {}
	for x = -320, 320, 12 do for z = -320, 320, 12 do table.insert(cases, { x, z, (x - prefX) ^ 2 + (z - prefZ) ^ 2 }) end end
	table.sort(cases, function(a, c) return a[3] < c[3] end)
	for i = 1, math.min(#cases, 1500) do
		local c = cases[i]
		if libre(c[1], c[2], r) then return Vector3.new(c[1], 0.6, c[2]) end
	end
	return nil
end

-- ============ 5. ÉGLISE AVEC CLOCHER ET HORLOGE ============
local posEglise = trouverPlace(-100, -230, 36)
if posEglise then
	local E = Instance.new("Model"); E.Name = "EgliseSaintTabarnouche"; E.Parent = Z
	local b = CFrame.lookAt(posEglise, Vector3.new(0, posEglise.Y, 0))
	local function L(x, y, z) return b * CFrame.new(x, y, z) end
	local w, d, h = 26, 44, 22
	local MUR = rgb(196, 190, 176)
	P(E, "Parvis", Vector3.new(34, 1, 60), L(0, 0.5, -4), PIERRE, MAT.Cobblestone)
	P(E, "Nef", Vector3.new(w, h, d), L(0, 1 + h / 2, 4), MUR, MAT.Slate)
	P(E, "Socle", Vector3.new(w + 1, 2, d + 1), L(0, 2, 4), fonce(MUR, 0.2), MAT.Cobblestone)
	-- toit de la nef (arête le long de Z → repère tourné de 90°)
	toit2(E, L(0, 1 + h, 4) * CFrame.Angles(0, math.pi / 2, 0), d + 2, w + 3, 11, rgb(60, 110, 100), MAT.Metal)
	-- contreforts et vitraux sur les côtés
	local VIT = { rgb(200, 40, 50), rgb(40, 90, 200), rgb(250, 190, 50), rgb(60, 160, 90) }
	for sx = -1, 1, 2 do
		for k = 0, 4 do
			local z = 4 - d / 2 + 4 + k * 9
			P(E, "Contrefort", Vector3.new(2, h * 0.75, 2.4), L(sx * (w / 2 + 1), 1 + h * 0.375, z), fonce(MUR, 0.1), MAT.Slate)
			if k < 4 then
				local vz = z + 4.5
				local v = D(E, "Vitrail", Vector3.new(0.3, 9, 3), L(sx * (w / 2 + 0.1), 11, vz), VIT[k % 4 + 1], MAT.Neon); v.Transparency = 0.15
				D(E, "Arc", Vector3.new(0.4, 3, 3), L(sx * (w / 2 + 0.1), 15.5, vz) * CFrame.Angles(0, 0, math.pi / 2), VIT[(k + 1) % 4 + 1], MAT.Neon, CYL).Transparency = 0.15
				D(E, "Plomb", Vector3.new(0.4, 9, 0.2), L(sx * (w / 2 + 0.15), 11, vz), FONCE, MAT.Metal)
				D(E, "Plomb", Vector3.new(0.4, 0.2, 3), L(sx * (w / 2 + 0.15), 11, vz), FONCE, MAT.Metal)
			end
		end
	end
	-- clocher à l'avant
	local tz = 4 - d / 2 - 6
	local tw, th = 14, 40
	P(E, "Clocher", Vector3.new(tw, th, tw), L(0, 1 + th / 2, tz), MUR, MAT.Slate)
	quoins(E, L, tw / 2, tz - tw / 2, th, 1); quoins(E, L, -tw / 2, tz - tw / 2, th, 1)
	-- grande porte en arc
	P(E, "Porte", Vector3.new(6, 9, 0.6), L(0, 5.5, tz - tw / 2 - 0.2), rgb(90, 50, 25), MAT.Wood)
	D(E, "ArcPorte", Vector3.new(0.6, 6, 6), L(0, 10, tz - tw / 2 - 0.2) * CFrame.Angles(0, math.pi / 2, 0), rgb(90, 50, 25), MAT.Wood, CYL)
	D(E, "ContourArc", Vector3.new(0.5, 7.4, 7.4), L(0, 10, tz - tw / 2 - 0.1) * CFrame.Angles(0, math.pi / 2, 0), CREME, MAT.Slate, CYL)
	for sx = -1, 1, 2 do D(E, "Ferrure", Vector3.new(2.6, 0.3, 0.2), L(sx * 1.4, 4 + (sx + 1) * 1.5, tz - tw / 2 - 0.55), FONCE, MAT.Metal) end
	for k = 1, 3 do P(E, "Marche", Vector3.new(12, 0.5, 1.2), L(0, 1 - k * 0.25 + 0.5, tz - tw / 2 - 0.6 - k * 1.2), PIERRE, MAT.Slate) end
	-- rosace
	D(E, "Rosace", Vector3.new(0.4, 6, 6), L(0, 19, tz - tw / 2 - 0.15) * CFrame.Angles(0, math.pi / 2, 0), rgb(40, 90, 200), MAT.Neon, CYL).Transparency = 0.1
	for k = 0, 7 do D(E, "RayonRosace", Vector3.new(0.25, 2.7, 0.3), L(0, 19, tz - tw / 2 - 0.4) * CFrame.Angles(0, 0, k * math.pi / 4) * CFrame.new(0, 1.4, 0), FONCE, MAT.Metal) end
	-- beffroi (cloche visible) + horloge 4 faces
	local by = 1 + th + 5
	for sx = -1, 1, 2 do for sz = -1, 1, 2 do P(E, "PilierBeffroi", Vector3.new(2, 10, 2), L(sx * (tw / 2 - 1), by, tz + sz * (tw / 2 - 1)), MUR, MAT.Slate) end end
	P(E, "DalleBeffroi", Vector3.new(tw + 1, 1.2, tw + 1), L(0, by + 5.6, tz), CREME, MAT.Slate)
	local cloche = D(E, "Cloche", Vector3.new(4, 4, 4), L(0, by - 0.5, tz), OR, MAT.Metal, BALL)
	D(E, "BaseCloche", Vector3.new(0.6, 5, 5), L(0, by - 2, tz) * CFrame.Angles(0, 0, math.pi / 2), OR, MAT.Metal, CYL)
	local aiguilles = {}
	for k = 0, 3 do
		local f = L(0, 1 + th - 6, tz) * CFrame.Angles(0, k * math.pi / 2, 0) * CFrame.new(0, 0, -tw / 2 - 0.2)
		local cad = D(E, "Horloge", Vector3.new(0.4, 8, 8), f * CFrame.Angles(0, math.pi / 2, 0), BLANC, MAT.SmoothPlastic, CYL)
		D(E, "ContourHorloge", Vector3.new(0.3, 9, 9), f * CFrame.new(0, 0, 0.1) * CFrame.Angles(0, math.pi / 2, 0), OR, MAT.Metal, CYL)
		local plaque = D(E, "CadranGui", Vector3.new(7, 7, 0.1), f * CFrame.new(0, 0, -0.25), BLANC); plaque.Transparency = 1
		local g = Instance.new("SurfaceGui"); g.Face = Enum.NormalId.Front; g.CanvasSize = Vector2.new(400, 400); g.LightInfluence = 0; g.Parent = plaque
		for n = 1, 12 do
			local a = n * math.pi / 6
			local t = Instance.new("TextLabel"); t.BackgroundTransparency = 1; t.Size = UDim2.fromOffset(60, 60); t.AnchorPoint = Vector2.new(0.5, 0.5)
			t.Position = UDim2.fromOffset(200 + math.sin(a) * 160, 200 - math.cos(a) * 160)
			t.Text = ({ "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII" })[n]; t.Font = Enum.Font.Garamond; t.TextScaled = true; t.TextColor3 = FONCE; t.Parent = g
		end
		for i, spec in ipairs({ { 10, 110, "Heures" }, { 6, 160, "Minutes" } }) do
			-- conteneur centré (une Frame tourne autour de son centre) : seule la moitié du haut est visible
			local a = Instance.new("Frame"); a.Name = spec[3]; a.AnchorPoint = Vector2.new(0.5, 0.5); a.Position = UDim2.fromOffset(200, 200)
			a.Size = UDim2.fromOffset(spec[1], spec[2] * 2); a.BackgroundTransparency = 1; a.Parent = g
			local vis = Instance.new("Frame"); vis.Size = UDim2.fromScale(1, 0.5); vis.BackgroundColor3 = FONCE; vis.BorderSizePixel = 0; vis.Parent = a
			table.insert(aiguilles, a)
		end
		local centre = Instance.new("Frame"); centre.AnchorPoint = Vector2.new(0.5, 0.5); centre.Position = UDim2.fromOffset(200, 200); centre.Size = UDim2.fromOffset(22, 22)
		centre.BackgroundColor3 = OR; centre.Parent = g; Instance.new("UICorner", centre).CornerRadius = UDim.new(1, 0)
	end
	local s = Instance.new("Script"); s.Name = "HorlogeQuiTourne"
	s.Source = [[
local L = game:GetService("Lighting")
local m = script.Parent
while true do
	local t = L.ClockTime
	local hr, mn = (t % 12) * 30, (t % 1) * 360
	for _, g in ipairs(m:GetDescendants()) do
		if g:IsA("Frame") and g.Name == "Heures" then g.Rotation = hr elseif g:IsA("Frame") and g.Name == "Minutes" then g.Rotation = mn end
	end
	task.wait(1)
end]]
	s.Parent = E
	-- flèche en pierre « voxel » : blocs qui rapetissent, tournés en alternance
	local y = by + 6.2
	local larg = tw - 2
	for k = 0, 11 do
		local hh = 3.2
		P(E, "Fleche", Vector3.new(larg, hh, larg), L(0, y + hh / 2, tz) * CFrame.Angles(0, (k % 2) * math.pi / 4, 0), k % 3 == 2 and rgb(60, 110, 100) or rgb(70, 125, 115), MAT.Metal)
		y += hh; larg *= 0.8
	end
	P(E, "CroixV", Vector3.new(0.6, 5, 0.6), L(0, y + 2.5, tz), OR, MAT.Metal)
	P(E, "CroixH", Vector3.new(3, 0.6, 0.6), L(0, y + 3.4, tz), OR, MAT.Metal)
	-- clochetons aux 4 coins
	for sx = -1, 1, 2 do for sz = -1, 1, 2 do
		local c = L(sx * (tw / 2 - 1), by + 6.2, tz + sz * (tw / 2 - 1))
		P(E, "Clocheton", Vector3.new(1.6, 4, 1.6), c * CFrame.new(0, 2, 0), MUR, MAT.Slate)
		D(E, "PointeClocheton", Vector3.new(0.8, 2, 0.8), c * CFrame.new(0, 5, 0) * CFrame.Angles(0, math.pi / 4, 0), rgb(60, 110, 100), MAT.Metal)
	end end
	-- neige sur le toit + lumières chaudes à l'intérieur + couronne + sapins
	for sx = -1, 1, 2 do D(E, "NeigeToit", Vector3.new(d + 2, 0.4, 4), L(sx * (w / 2 - 1.5), 1 + h + 1.8, 4), NEIGE, MAT.Snow) end
	lumiere(D(E, "LumiereNef", Vector3.new(1, 1, 1), L(0, h - 2, 4), CHAUD, MAT.Neon), CHAUD, 40, 1.5)
	D(E, "CouronnePorte", Vector3.new(0.6, 3, 3), L(0, 16, tz - tw / 2 - 0.5) * CFrame.Angles(0, math.pi / 2, 0), SAPINAGE, MAT.Grass, CYL)
	for sx = -1, 1, 2 do
		local sp = L(sx * 14, 1, tz - tw / 2 - 4).Position
		for k = 0, 3 do D(E, "Sapin", Vector3.new(6 - k * 1.4, 2.4, 6 - k * 1.4), CFrame.new(sp + Vector3.new(0, 1.5 + k * 2, 0)) * CFrame.Angles(0, k * 0.6, 0), SAPINAGE, MAT.Grass) end
		lanterneMurale(E, L(sx * 4.5, 8, tz - tw / 2 - 0.6))
	end
	-- destination pour le menu Téléport
	local dest = game:GetService("ReplicatedStorage"):FindFirstChild("STDestinations") or V:FindFirstChild("STDestinations", true)
	if dest then
		local v = dest:FindFirstChild("Église") or Instance.new("Vector3Value"); v.Name = "Église"; v.Value = L(0, 4, tz - tw / 2 - 8).Position; v:SetAttribute("Icone", "⛪"); v:SetAttribute("Pack", "G"); v.Parent = dest
	end
	print("⛪ Église placée à " .. tostring(posEglise))
else
	warn("Pas trouvé de place libre pour l'église")
end

-- ============ 6. GRUE DE CHANTIER QUI TOURNE ============
local posGrue = trouverPlace(posEglise and posEglise.X + 70 or 120, posEglise and posEglise.Z or -240, 16)
if posGrue then
	local G = Instance.new("Model"); G.Name = "GrueDeChantier"; G.Parent = Z
	local JAUNE = rgb(250, 190, 30)
	local x0, z0 = posGrue.X, posGrue.Z
	local H = 90
	P(G, "Socle", Vector3.new(10, 2, 10), CFrame.new(x0, 1.6, z0), rgb(130, 130, 135), MAT.Concrete)
	for sx = -1, 1, 2 do for sz = -1, 1, 2 do P(G, "Montant", Vector3.new(0.6, H, 0.6), CFrame.new(x0 + sx * 2, 2.6 + H / 2, z0 + sz * 2), JAUNE, MAT.Metal) end end
	for y = 6, H, 4 do
		for k = 0, 3 do
			local a = k * math.pi / 2
			local c = CFrame.new(x0, 2.6 + y, z0) * CFrame.Angles(0, a, 0) * CFrame.new(0, 0, -2)
			D(G, "Traverse", Vector3.new(4, 0.35, 0.35), c, JAUNE, MAT.Metal)
			D(G, "Diagonale", Vector3.new(5.6, 0.3, 0.3), c * CFrame.new(0, -2, 0) * CFrame.Angles(0, 0, math.rad(45)), JAUNE, MAT.Metal)
		end
	end
	-- partie qui tourne (flèche, contre-flèche, cabine, crochet)
	local T = Instance.new("Model"); T.Name = "Tournante"; T.Parent = G
	local top = 2.6 + H
	local pivot = P(T, "Pivot", Vector3.new(5, 2, 5), CFrame.new(x0, top + 1, z0), JAUNE, MAT.Metal)
	T.PrimaryPart = pivot
	local cab = P(T, "Cabine", Vector3.new(4, 3.5, 4), CFrame.new(x0 + 3.5, top + 1.2, z0), JAUNE, MAT.Metal)
	D(T, "VitreCabine", Vector3.new(4.1, 2, 3.6), cab.CFrame * CFrame.new(0.1, 0.4, 0), rgb(150, 200, 230), MAT.Glass).Transparency = 0.3
	P(T, "Mat", Vector3.new(1.2, 12, 1.2), CFrame.new(x0, top + 8, z0), JAUNE, MAT.Metal)
	for k = 0, 13 do
		local x = x0 + 3 + k * 4
		for sz = -1, 1, 2 do D(T, "Fleche", Vector3.new(4, 0.4, 0.4), CFrame.new(x, top + 2, z0 + sz * 1.2), JAUNE, MAT.Metal) end
		D(T, "FlecheHaut", Vector3.new(4, 0.4, 0.4), CFrame.new(x, top + 4, z0), JAUNE, MAT.Metal)
		D(T, "Treillis", Vector3.new(4.4, 0.25, 0.25), CFrame.new(x, top + 3, z0) * CFrame.Angles(0, 0, math.rad(k % 2 == 0 and 30 or -30)), JAUNE, MAT.Metal)
	end
	for k = 0, 4 do
		for sz = -1, 1, 2 do D(T, "ContreFleche", Vector3.new(4, 0.4, 0.4), CFrame.new(x0 - 3 - k * 4, top + 2, z0 + sz * 1.2), JAUNE, MAT.Metal) end
	end
	P(T, "ContrePoids", Vector3.new(5, 4, 3.6), CFrame.new(x0 - 19, top + 0.5, z0), rgb(130, 130, 135), MAT.Concrete)
	D(T, "Hauban", Vector3.new(0.2, 0.2, 1), CFrame.lookAt(Vector3.new(x0, top + 14, z0):Lerp(Vector3.new(x0 + 50, top + 4, z0), 0.5), Vector3.new(x0 + 50, top + 4, z0)) * CFrame.new(), FONCE, MAT.Metal).Size = Vector3.new(0.2, 0.2, (Vector3.new(x0, top + 14, z0) - Vector3.new(x0 + 50, top + 4, z0)).Magnitude)
	D(T, "Hauban", Vector3.new(0.2, 0.2, 1), CFrame.lookAt(Vector3.new(x0, top + 14, z0):Lerp(Vector3.new(x0 - 19, top + 3, z0), 0.5), Vector3.new(x0 - 19, top + 3, z0)), FONCE, MAT.Metal).Size = Vector3.new(0.2, 0.2, (Vector3.new(x0, top + 14, z0) - Vector3.new(x0 - 19, top + 3, z0)).Magnitude)
	local cable = 50
	D(T, "Chariot", Vector3.new(2, 1, 2.6), CFrame.new(x0 + 38, top + 1.3, z0), rgb(200, 40, 40), MAT.Metal)
	D(T, "Cable", Vector3.new(0.15, cable, 0.15), CFrame.new(x0 + 38, top + 1 - cable / 2, z0), FONCE, MAT.Metal)
	D(T, "Crochet", Vector3.new(1.2, 1.4, 1.2), CFrame.new(x0 + 38, top - cable, z0), rgb(200, 40, 40), MAT.Metal)
	for k = 0, 2 do D(T, "Poutre", Vector3.new(10, 0.8, 0.8), CFrame.new(x0 + 38, top - cable - 2, z0 - 1 + k), rgb(120, 80, 45), MAT.WoodPlanks) end
	local feu = D(T, "FeuRouge", Vector3.new(0.8, 0.8, 0.8), CFrame.new(x0, top + 14.5, z0), rgb(255, 30, 30), MAT.Neon, BALL)
	lumiere(feu, rgb(255, 40, 40), 16, 2)
	local s = Instance.new("Script"); s.Name = "GrueTourne"
	s.Source = [[
local T = script.Parent:WaitForChild("Tournante")
local base = T:GetPivot()
local a = 0
while true do
	local dt = task.wait(0.05)
	a += dt * 0.08
	T:PivotTo(base * CFrame.Angles(0, math.sin(a) * 1.4, 0))
end]]
	s.Parent = G
	-- chantier : clôture orange, cônes, matériaux, roulotte
	for k = 0, 7 do
		local a = k * math.pi / 4
		local c = posGrue + Vector3.new(math.cos(a) * 13, 1.6, math.sin(a) * 13)
		P(G, "Cloture", Vector3.new(9.5, 3, 0.2), CFrame.lookAt(c, posGrue + Vector3.new(0, 1.6, 0)), rgb(255, 110, 20), MAT.Fabric).Transparency = 0.2
	end
	for k = 0, 5 do
		local c = posGrue + Vector3.new(-16 + k * 1.8, 0, -15)
		D(G, "Cone", Vector3.new(1, 1.6, 1), CFrame.new(c + Vector3.new(0, 1.4, 0)), rgb(255, 110, 20), MAT.SmoothPlastic)
		D(G, "BandeCone", Vector3.new(1.05, 0.3, 1.05), CFrame.new(c + Vector3.new(0, 1.5, 0)), BLANC, MAT.SmoothPlastic)
	end
	local pan = P(G, "PanneauChantier", Vector3.new(8, 4, 0.3), CFrame.new(posGrue + Vector3.new(0, 4, -14)), rgb(255, 200, 40), MAT.SmoothPlastic)
	texte(pan, "🚧 BIENTÔT ICI : ta prochaine idée!", FONCE, Enum.NormalId.Front)
	texte(pan, "🚧 BIENTÔT ICI : ta prochaine idée!", FONCE, Enum.NormalId.Back)
	print("🏗️ Grue placée à " .. tostring(posGrue))
end

-- ============ 7. DRAPEAUX DU QUÉBEC SUR LES LAMPADAIRES ============
local nDrap = 0
local BLEU_QC = rgb(0, 62, 165)
for _, p in ipairs(V:GetDescendants()) do
	if p:IsA("BasePart") and p.Name == "Poteau" and math.abs(p.Size.Y - 11) < 0.1 and not p:IsDescendantOf(Z) then
		nDrap += 1
		if nDrap % 2 == 0 then
			local c = CFrame.new(p.Position + Vector3.new(0, 2.2, 0))
			D(Z, "TigeDrapeau", Vector3.new(0.2, 0.2, 2.6), c * CFrame.new(0, 0, -1.3), rgb(30, 34, 44), MAT.Metal)
			local dr = D(Z, "DrapeauQC", Vector3.new(0.1, 2.6, 3.6), c * CFrame.new(0, -1.2, -1.8) * CFrame.Angles(0, math.pi / 2, 0), BLEU_QC, MAT.Fabric)
			dr.Size = Vector3.new(3.6, 2.4, 0.1)
			dr.CFrame = c * CFrame.new(0, -1.3, -2.6) * CFrame.Angles(0, math.pi / 2, 0)
			D(Z, "CroixQC", Vector3.new(3.6, 0.45, 0.14), dr.CFrame, BLANC, MAT.Fabric)
			D(Z, "CroixQC", Vector3.new(0.45, 2.4, 0.14), dr.CFrame, BLANC, MAT.Fabric)
			for qx = -1, 1, 2 do for qy = -1, 1, 2 do
				local f = D(Z, "LysCase", Vector3.new(1.4, 1, 0.12), dr.CFrame * CFrame.new(qx * 1.0, qy * 0.68, 0), BLEU_QC, MAT.Fabric); f.Transparency = 1
				texte(f, "⚜", BLANC, Enum.NormalId.Front); texte(f, "⚜", BLANC, Enum.NormalId.Back)
			end end
		end
	end
end

-- ============ 8. PULLS DÉTAILLÉS SUR LES JOUEURS ============
local SSS = game:GetService("ServerScriptService")
local vieuxS = SSS:FindFirstChild("STPullsG"); if vieuxS then vieuxS:Destroy() end
local sp = Instance.new("Script"); sp.Name = "STPullsG"
local ids = string.format("local CHANDAIL_ID = { PullBleu = %d, PullRose = %d }\nlocal LOGO_ID = %d\n", CHANDAIL_ID.PullBleu, CHANDAIL_ID.PullRose, LOGO_ID)
sp.Source = ids .. [[
-- Pull détaillé (Pack G) : s'ajoute par-dessus la couleur du torse donnée par la Partie 2
local Players = game:GetService("Players")
local COUL = { PullBleu = Color3.fromRGB(150, 205, 240), PullRose = Color3.fromRGB(255, 170, 205) }
local function piece(m, nom, taille, cf, coul, mat, forme)
	local p = Instance.new("Part"); p.Name = nom; p.Size = taille; p.CFrame = cf; p.Color = coul
	p.Material = mat or Enum.Material.Fabric; p.CanCollide = false; p.CanQuery = false; p.CanTouch = false; p.Massless = true
	p.CastShadow = false; p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
	if forme then p.Shape = forme end; p.Parent = m; return p
end
local function souder(a, b) local w = Instance.new("WeldConstraint"); w.Part0 = a; w.Part1 = b; w.Parent = b end
local function ecrire(part, face, t, coul, police)
	local g = Instance.new("SurfaceGui"); g.Face = face; g.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud; g.PixelsPerStud = 120; g.Parent = part
	local l = Instance.new("TextLabel"); l.Size = UDim2.fromScale(1, 1); l.BackgroundTransparency = 1; l.Text = t; l.TextScaled = true
	l.Font = police or Enum.Font.FredokaOne; l.TextColor3 = coul or Color3.fromRGB(30, 60, 140); l.TextStrokeTransparency = 0.6; l.Parent = g
	return g
end
local function habiller(j)
	local perso = j.Character; if not perso then return end
	local vieux = perso:FindFirstChild("PullG"); if vieux then vieux:Destroy() end
	local id = j:GetAttribute("Pull")
	local c = id and COUL[id]
	if not c then return end
	local hum = perso:FindFirstChildOfClass("Humanoid"); if not hum then return end
	local r15 = hum.RigType == Enum.HumanoidRigType.R15
	local torse = perso:WaitForChild(r15 and "UpperTorso" or "Torso", 5); if not torse then return end
	local tete = perso:FindFirstChild("Head")
	local m = Instance.new("Model"); m.Name = "PullG"
	local fonce = c:Lerp(Color3.new(0, 0, 0), 0.18)
	local s = torse.Size
	-- vrai chandail (Shirt) si un ID est donné
	if CHANDAIL_ID[id] and CHANDAIL_ID[id] > 0 then
		local sh = perso:FindFirstChildOfClass("Shirt") or Instance.new("Shirt", perso)
		sh.ShirtTemplate = "rbxassetid://" .. CHANDAIL_ID[id]
	end
	-- coque du corps (tissu par-dessus le torse)
	local corps = piece(m, "CorpsPull", s + Vector3.new(0.12, 0.06, 0.14), torse.CFrame, c)
	souder(torse, corps)
	-- logo devant
	local logo = piece(m, "LogoPull", Vector3.new(s.X * 0.72, s.Y * 0.42, 0.05), torse.CFrame * CFrame.new(0, s.Y * 0.14, -s.Z / 2 - 0.08), c)
	logo.Transparency = 1; souder(torse, logo)
	if LOGO_ID > 0 then
		local g = Instance.new("SurfaceGui"); g.Face = Enum.NormalId.Front; g.Parent = logo
		local im = Instance.new("ImageLabel"); im.Size = UDim2.fromScale(1, 1); im.BackgroundTransparency = 1; im.Image = "rbxassetid://" .. LOGO_ID; im.ScaleType = Enum.ScaleType.Fit; im.Parent = g
	else
		ecrire(logo, Enum.NormalId.Front, "Bienvenue à\nSAINT\nTABARNOUCHE ⚜", Color3.fromRGB(25, 55, 140))
	end
	-- texte dans le dos
	local dos = piece(m, "DosPull", Vector3.new(s.X * 0.8, s.Y * 0.3, 0.05), torse.CFrame * CFrame.new(0, s.Y * 0.05, s.Z / 2 + 0.08), c)
	dos.Transparency = 1; souder(torse, dos)
	ecrire(dos, Enum.NormalId.Back, "⚜ SAINT-T ⚜", Color3.fromRGB(25, 55, 140))
	-- poche kangourou
	local poche = piece(m, "Poche", Vector3.new(s.X * 0.62, s.Y * 0.26, 0.08), torse.CFrame * CFrame.new(0, -s.Y * 0.3, -s.Z / 2 - 0.1), fonce)
	souder(torse, poche)
	-- bande côtelée du bas
	local bande = piece(m, "BandeBas", Vector3.new(s.X + 0.16, 0.22, s.Z + 0.18), torse.CFrame * CFrame.new(0, -s.Y / 2 + 0.08, 0), fonce)
	souder(torse, bande)
	-- capuchon dans le dos + col
	local cap = piece(m, "Capuchon", Vector3.new(s.X * 0.68, 0.55, 0.5), torse.CFrame * CFrame.new(0, s.Y / 2 + 0.05, s.Z / 2 + 0.05) * CFrame.Angles(math.rad(-20), 0, 0), c)
	souder(torse, cap)
	local col = piece(m, "Col", Vector3.new(s.X * 0.55, 0.18, s.Z * 0.9), torse.CFrame * CFrame.new(0, s.Y / 2 + 0.06, 0), fonce)
	souder(torse, col)
	-- cordons blancs
	for sx = -1, 1, 2 do
		local cord = piece(m, "Cordon", Vector3.new(0.07, s.Y * 0.32, 0.07), torse.CFrame * CFrame.new(sx * 0.18, s.Y * 0.3, -s.Z / 2 - 0.12), Color3.new(1, 1, 1))
		souder(torse, cord)
		local bout = piece(m, "BoutCordon", Vector3.new(0.11, 0.14, 0.11), cord.CFrame * CFrame.new(0, -s.Y * 0.16 - 0.05, 0), Color3.fromRGB(220, 220, 225), Enum.Material.Metal)
		souder(torse, bout)
	end
	-- manches : coque, ⚜ sur le haut du bras, poignets côtelés
	local bras = r15 and { "LeftUpperArm", "RightUpperArm", "LeftLowerArm", "RightLowerArm" } or { "Left Arm", "Right Arm" }
	for _, nom in ipairs(bras) do
		local b = perso:FindFirstChild(nom)
		if b then
			local bs = b.Size
			local coque = piece(m, "Manche", bs + Vector3.new(0.1, 0.02, 0.1), b.CFrame, c); souder(b, coque)
			local gauche = string.find(nom, "Left") ~= nil
			if string.find(nom, "Upper") or not r15 then
				local lys = piece(m, "LysManche", Vector3.new(0.05, bs.Y * 0.4, bs.Z * 0.8), b.CFrame * CFrame.new((gauche and -1 or 1) * (bs.X / 2 + 0.07), r15 and 0 or bs.Y * 0.25, 0), c)
				lys.Transparency = 1; souder(b, lys)
				ecrire(lys, gauche and Enum.NormalId.Left or Enum.NormalId.Right, "⚜", Color3.fromRGB(25, 55, 140))
			end
			if string.find(nom, "Lower") or not r15 then
				local poignet = piece(m, "Poignet", Vector3.new(bs.X + 0.14, 0.2, bs.Z + 0.14), b.CFrame * CFrame.new(0, -bs.Y / 2 + (r15 and 0.12 or 0.1), 0), fonce)
				souder(b, poignet)
			end
		end
	end
	m.Parent = perso
end
local function suivre(j)
	j:GetAttributeChangedSignal("Pull"):Connect(function() habiller(j) end)
	j.CharacterAppearanceLoaded:Connect(function() task.wait(0.5); habiller(j) end)
	if j.Character then task.defer(habiller, j) end
end
Players.PlayerAdded:Connect(suivre)
for _, j in ipairs(Players:GetPlayers()) do suivre(j) end
]]
sp.Parent = SSS

-- ============ FIN ============
CHS:SetWaypoint("Après Pack G")
print(string.format("✅ PACK G TERMINÉ : %d fenêtres détaillées, %d maisons, %d commerces, %d drapeaux, %d pièces ajoutées", nFen, nMaisons, nCom, math.floor(nDrap / 2), nParts))
