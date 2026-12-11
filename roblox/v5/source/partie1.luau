--[[ SAINT-TABARNOUCHE v5 — PARTIE 1 : LA VILLE COMPLÈTE EN SECTIONS (style blocs d'hiver)
  Place VIDE (Fichier > Nouveau > Baseplate), jeu ARRÊTÉ. Colle tout dans « Execute a command » → Run.
  Construit workspace.SaintTabarnoucheV5 :
   • CENTRE-VILLE : place du Sapin géant, Hôtel de ville, église, banque, patinoire, Mur des OG,
     Quincaillerie Saint-T, Meubles Ti-Gus, Chez Jo, Casse-croûte La Poutine, Café, Dépanneur,
     Fontaine de macaroni à DY28, Trottoir des gifts (40 noms)
   • QUARTIER DES ENTREPRISES (nord) : 12 entreprises avec un métier chacune (bouton « Travailler »)
   • TERRAINS À BÂTIR (sud) : 24 terrains vides pour construire ta maison (Partie 2)
   • QUARTIER DES HABITANTS (ouest) : maisons de ROYAL, P-Y, CORA, SEB, SLIMCLIM, DYLAN, PAQUIN, JAY
   • PARC DU MONT (est) : lac gelé, Château de glace, Mont-Tabarnouche, cabane à sucre, fusée NASTA
  Style : gros blocs bien carrés, couleurs vives, neige sur tous les toits, fenêtres dorées,
  lumières de Noël, enseignes en bois avec texte blanc contour noir, ciel violet du soir.
  Re-coller = refait la ville proprement. Ctrl+Z annule. ]]
if game:GetService("RunService"):IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
local CHS = game:GetService("ChangeHistoryService"); CHS:SetWaypoint("Avant ville v5")
local Lighting = game:GetService("Lighting")
local SS = game:GetService("ServerStorage")
local MAT = Enum.Material
local CYL, BALL = Enum.PartType.Cylinder, Enum.PartType.Ball
local function rgb(r, g, b) return Color3.fromRGB(r, g, b) end
local rad = math.rad

local vieux = workspace:FindFirstChild("SaintTabarnoucheV5"); if vieux then vieux:Destroy() end
local V = Instance.new("Folder"); V.Name = "SaintTabarnoucheV5"; V.Parent = workspace
local function dossier(nom, parent) local f = Instance.new("Folder"); f.Name = nom; f.Parent = parent or V; return f end
-- la Baseplate de départ est rangée (pas effacée)
local bp = workspace:FindFirstChild("Baseplate"); if bp then bp.Parent = SS end

-- PALETTE (même esprit que les vidéos : couleurs franches, neige lavande, or chaud)
local C = {
	neige = rgb(240, 242, 255), neigeOmbre = rgb(214, 212, 240), route = rgb(78, 74, 96), trottoir = rgb(170, 166, 190),
	bois = rgb(126, 78, 44), boisClair = rgb(196, 140, 86), blanc = rgb(248, 246, 240), noir = rgb(34, 30, 40),
	vitre = rgb(255, 208, 120), sapin = rgb(46, 120, 70), sapinFonce = rgb(30, 92, 56), pierre = rgb(130, 126, 140),
	rouge = rgb(214, 52, 56), vert = rgb(60, 160, 90), jaune = rgb(255, 200, 60), bleu = rgb(60, 120, 220),
	glace = rgb(170, 220, 255), macaroni = rgb(255, 196, 60),
}
local LUMIERES = { rgb(255, 70, 70), rgb(80, 230, 110), rgb(255, 210, 70), rgb(90, 160, 255) }

local nParts = 0
local function P(nom, taille, cf, coul, mat, forme, parent)
	local p
	if forme == "coin" then p = Instance.new("WedgePart") else p = Instance.new("Part"); if forme then p.Shape = forme end end
	p.Name = nom; p.Size = taille; p.CFrame = cf; p.Color = coul; p.Material = mat or MAT.SmoothPlastic
	p.Anchored = true; p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
	p.Parent = parent or V; nParts += 1; return p
end
local function deco(p) p.CanCollide = false; p.CastShadow = false; return p end
local function lumiere(p, coul, portee, force)
	local l = Instance.new("PointLight"); l.Color = coul or C.vitre; l.Range = portee or 16; l.Brightness = force or 1.2; l.Parent = p; return l
end
-- texte blanc contour noir sur une face (comme les titres des vidéos)
local function texte(part, face, txt, coulTexte, taillePx)
	local g = Instance.new("SurfaceGui"); g.Face = face or Enum.NormalId.Front; g.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
	g.PixelsPerStud = 30; g.LightInfluence = 0; g.Parent = part
	local t = Instance.new("TextLabel"); t.BackgroundTransparency = 1; t.Size = UDim2.fromScale(1, 1); t.Text = txt
	t.Font = Enum.Font.FredokaOne; t.TextScaled = true; t.TextColor3 = coulTexte or C.blanc; t.Parent = g
	if taillePx then local lim = Instance.new("UITextSizeConstraint"); lim.MaxTextSize = taillePx; lim.Parent = t end
	local s = Instance.new("UIStroke"); s.Thickness = 3; s.Color = C.noir; s.Parent = t
	local pad = Instance.new("UIPadding"); pad.PaddingLeft = UDim.new(0.04, 0); pad.PaddingRight = UDim.new(0.04, 0); pad.Parent = t
	return g
end
local seed = 2812
local function rnd() seed = seed * 16807 % 2147483647; return seed / 2147483647 end

------------------------------------------------------------------ 1. CIEL VIOLET DU SOIR
Lighting.ClockTime = 18.3; Lighting.Brightness = 2; Lighting.GeographicLatitude = 46
Lighting.Ambient = rgb(92, 84, 130); Lighting.OutdoorAmbient = rgb(150, 138, 200)
Lighting.EnvironmentDiffuseScale = 0.4; Lighting.EnvironmentSpecularScale = 0.2
for _, o in ipairs(Lighting:GetChildren()) do
	if o:IsA("Atmosphere") or o:IsA("BloomEffect") or o:IsA("ColorCorrectionEffect") or o:IsA("Sky") then o:Destroy() end
end
local atm = Instance.new("Atmosphere"); atm.Density = 0.3; atm.Offset = 0.1; atm.Color = rgb(196, 176, 236); atm.Decay = rgb(90, 70, 150); atm.Glare = 0.3; atm.Haze = 1.4; atm.Parent = Lighting
local bloom = Instance.new("BloomEffect"); bloom.Intensity = 0.6; bloom.Size = 20; bloom.Threshold = 1.4; bloom.Parent = Lighting
local cc = Instance.new("ColorCorrectionEffect"); cc.Saturation = 0.18; cc.Contrast = 0.06; cc.TintColor = rgb(246, 238, 255); cc.Parent = Lighting

------------------------------------------------------------------ 2. SOL, RUES ET TROTTOIRS
local SOL = dossier("Sol")
P("Neige", Vector3.new(1400, 2, 1400), CFrame.new(0, -1, 0), C.neige, MAT.Snow, nil, SOL)
local RUES = dossier("Rues")
local function rue(nom, x1, z1, x2, z2)
	local horiz = math.abs(x2 - x1) > math.abs(z2 - z1)
	local L = horiz and math.abs(x2 - x1) or math.abs(z2 - z1)
	local cx, cz = (x1 + x2) / 2, (z1 + z2) / 2
	local taille = horiz and Vector3.new(L, 0.3, 28) or Vector3.new(28, 0.3, L)
	local r = P(nom, taille, CFrame.new(cx, 0.15, cz), C.route, MAT.Asphalt, nil, RUES)
	r:SetAttribute("NomRue", nom)
	-- trottoirs + bancs de neige
	for _, s in ipairs({ -1, 1 }) do
		local off = s * 17
		local tt = horiz and Vector3.new(L, 0.6, 6) or Vector3.new(6, 0.6, L)
		local cf = horiz and CFrame.new(cx, 0.3, cz + off) or CFrame.new(cx + off, 0.3, cz)
		P("Trottoir", tt, cf, C.trottoir, MAT.Concrete, nil, RUES)
		local bt = horiz and Vector3.new(L, 1.4, 2.4) or Vector3.new(2.4, 1.4, L)
		local bcf = horiz and CFrame.new(cx, 0.7, cz + s * 21) or CFrame.new(cx + s * 21, 0.7, cz)
		deco(P("BancDeNeige", bt, bcf, C.neigeOmbre, MAT.Snow, nil, RUES))
	end
	-- ligne pointillée jaune
	for d = -L / 2 + 6, L / 2 - 6, 14 do
		local cf = horiz and CFrame.new(cx + d, 0.32, cz) or CFrame.new(cx, 0.32, cz + d)
		deco(P("Ligne", horiz and Vector3.new(6, 0.05, 0.6) or Vector3.new(0.6, 0.05, 6), cf, C.jaune, MAT.SmoothPlastic, nil, RUES))
	end
	-- plaque de rue (panneau vert québécois)
	local px, pz = horiz and (x1 + 10) or (cx + 18), horiz and (cz + 18) or (z1 + 10)
	P("PoteauRue", Vector3.new(0.6, 10, 0.6), CFrame.new(px, 5, pz), C.noir, MAT.Metal, nil, RUES)
	local pl = P("PlaqueRue", Vector3.new(14, 2.4, 0.4), CFrame.new(px, 10.5, pz) * CFrame.Angles(0, horiz and 0 or rad(90), 0), rgb(30, 110, 60), MAT.SmoothPlastic, nil, RUES)
	texte(pl, Enum.NormalId.Front, nom); texte(pl, Enum.NormalId.Back, nom)
end
rue("La rue principale", -560, 0, 560, 0)
rue("Avenue du Maire", 0, -560, 0, 560)
rue("Boulevard des Métiers", -560, -250, 560, -250)
rue("Rue des Terrains", -290, 270, 290, 270)
rue("Rue des Bâtisseurs", -290, 470, 290, 470)
rue("Rang des Habitants", -300, -236, -300, 236)
rue("Chemin du Mont", 300, -236, 300, 560)

-- lampadaires dorés le long des rues
local LAMPES = dossier("Lampadaires")
local function lampadaire(x, z)
	P("Poteau", Vector3.new(0.8, 14, 0.8), CFrame.new(x, 7, z), C.noir, MAT.Metal, nil, LAMPES)
	P("Bras", Vector3.new(0.5, 0.5, 3), CFrame.new(x, 13.6, z), C.noir, MAT.Metal, nil, LAMPES)
	local lan = deco(P("Lanterne", Vector3.new(2, 2.4, 2), CFrame.new(x, 12.4, z), C.vitre, MAT.Neon, nil, LAMPES))
	lumiere(lan, C.vitre, 26, 1.4)
	deco(P("NeigeLampe", Vector3.new(2.4, 0.5, 2.4), CFrame.new(x, 13.85, z), C.neige, MAT.Snow, nil, LAMPES))
end
for x = -520, 520, 52 do if math.abs(x) > 50 then lampadaire(x, -21.5); lampadaire(x, 21.5) end end
for z = -520, 520, 52 do if math.abs(z) > 50 and math.abs(z + 250) > 24 then lampadaire(-21.5, z); lampadaire(21.5, z) end end
for x = -520, 520, 65 do if math.abs(x) > 30 then lampadaire(x, -271.5); lampadaire(x, -228.5) end end

------------------------------------------------------------------ 3. KIT DE BÂTIMENTS (style blocs)
-- B : { nom, enseigne, x, z, rot (0 = façade vers +Z), l (largeur), p (profondeur), h (hauteur), coul, toit ("pignon"/"plat"),
--       toitCoul, metier = { titre, salaire, emoji }, dossier }
local function sapinBloc(cf, haut, parent)
	local h = haut or 14
	P("Tronc", Vector3.new(1.6, h * 0.2, 1.6), cf * CFrame.new(0, h * 0.1, 0), C.bois, MAT.Wood, nil, parent)
	local etages = 4
	for i = 0, etages - 1 do
		local s = h * (0.62 - i * 0.13)
		local y = h * 0.2 + i * h * 0.19 + s * 0.22
		P("Branches", Vector3.new(s, s * 0.45, s), cf * CFrame.new(0, y, 0) * CFrame.Angles(0, rad(i * 22), 0), i % 2 == 0 and C.sapin or C.sapinFonce, MAT.SmoothPlastic, nil, parent)
		deco(P("NeigeBranches", Vector3.new(s * 0.7, s * 0.12, s * 0.7), cf * CFrame.new(0, y + s * 0.26, 0) * CFrame.Angles(0, rad(i * 22), 0), C.neige, MAT.Snow, nil, parent))
	end
end

local function batiment(B)
	local M = Instance.new("Model"); M.Name = B.nom; M.Parent = B.dossier or V
	local base = CFrame.new(B.x, 0, B.z) * CFrame.Angles(0, rad(B.rot or 0), 0)
	local function L(x, y, z) return base * CFrame.new(x, y, z) end
	local l, p, h = B.l, B.p, B.h
	local avant = p / 2
	-- corps + socle de pierre + coins blancs
	local corps = P("Corps", Vector3.new(l, h, p), L(0, h / 2, 0), B.coul, MAT.SmoothPlastic, nil, M)
	P("Socle", Vector3.new(l + 1, 2, p + 1), L(0, 1, 0), C.pierre, MAT.Slate, nil, M)
	for _, sx in ipairs({ -1, 1 }) do for _, sz in ipairs({ -1, 1 }) do
		deco(P("Coin", Vector3.new(1.4, h, 1.4), L(sx * l / 2, h / 2, sz * p / 2), C.blanc, MAT.SmoothPlastic, nil, M))
	end end
	-- fenêtres dorées sur la façade et les côtés (rangées de 11 studs)
	local nEt = math.max(1, math.floor((h - 2) / 11))
	for e = 0, nEt - 1 do
		local y = 7 + e * 11
		for x = -l / 2 + 6, l / 2 - 6, 8 do
			if not (e == 0 and math.abs(x) < 6) then
				deco(P("Cadre", Vector3.new(4.4, 5.4, 0.4), L(x, y, avant + 0.2), C.blanc, MAT.SmoothPlastic, nil, M))
				local v = deco(P("Fenetre", Vector3.new(3.4, 4.4, 0.3), L(x, y, avant + 0.4), C.vitre, MAT.Neon, nil, M))
				v.Transparency = 0.05
				deco(P("Croisillon", Vector3.new(0.35, 4.4, 0.2), L(x, y, avant + 0.55), C.blanc, MAT.SmoothPlastic, nil, M))
				deco(P("NeigeRebord", Vector3.new(4.6, 0.5, 1), L(x, y - 2.9, avant + 0.5), C.neige, MAT.Snow, nil, M))
			end
		end
		for z = -p / 2 + 6, p / 2 - 6, 8 do
			for _, sx in ipairs({ -1, 1 }) do
				deco(P("Fenetre", Vector3.new(0.3, 4.4, 3.4), L(sx * (l / 2 + 0.2), y, z), C.vitre, MAT.Neon, nil, M))
			end
		end
	end
	-- porte + auvent de la couleur du commerce
	P("CadrePorte", Vector3.new(6.4, 9.4, 0.4), L(0, 4.7, avant + 0.2), C.blanc, MAT.SmoothPlastic, nil, M)
	local porte = P("Porte", Vector3.new(5, 8.4, 0.4), L(0, 4.2, avant + 0.4), C.bois, MAT.Wood, nil, M)
	deco(P("Poignee", Vector3.new(0.5, 0.5, 0.5), L(1.6, 4.2, avant + 0.7), C.jaune, MAT.Metal, BALL, M))
	local aw = deco(P("Auvent", Vector3.new(10, 1.6, 3.4), L(0, 10.4, avant + 1.7) * CFrame.Angles(0, rad(180), 0), B.toitCoul or C.rouge, MAT.Fabric, "coin", M))
	deco(P("NeigeAuvent", Vector3.new(10.2, 0.4, 3.6), L(0, 11.3, avant + 1.7) * CFrame.Angles(rad(-25), 0, 0), C.neige, MAT.Snow, nil, M))
	-- enseigne en bois au-dessus de la porte
	local ens = P("Enseigne", Vector3.new(math.min(l - 4, 30), 4, 0.8), L(0, math.min(h - 3, 15), avant + 0.6), C.bois, MAT.Wood, nil, M)
	texte(ens, Enum.NormalId.Front, B.enseigne or B.nom)
	-- toit
	local tc = B.toitCoul or C.rouge
	if B.toit == "plat" then
		P("ToitPlat", Vector3.new(l + 2, 1.4, p + 2), L(0, h + 0.7, 0), tc, MAT.SmoothPlastic, nil, M)
		deco(P("NeigeToit", Vector3.new(l, 1, p), L(0, h + 1.9, 0), C.neige, MAT.Snow, nil, M))
		deco(P("Parapet", Vector3.new(l + 2, 2, 1), L(0, h + 2, p / 2 + 0.5), tc, MAT.SmoothPlastic, nil, M))
	else
		local rh = math.min(p * 0.42, 14)
		for _, s in ipairs({ -1, 1 }) do
			local cf = L(0, h + rh / 2, s * (p / 4 + 0.5)) * CFrame.Angles(0, s == 1 and rad(180) or 0, 0)
			P("Toit", Vector3.new(l + 2, rh, p / 2 + 1), cf, tc, MAT.SmoothPlastic, "coin", M)
			deco(P("NeigeToit", Vector3.new(l + 2.4, rh, p / 2 + 1), cf * CFrame.new(0, 1, -0.4), C.neige, MAT.Snow, "coin", M))
		end
		-- lumières de Noël le long du bord avant
		local i = 0
		for x = -l / 2 - 0.5, l / 2 + 0.5, 3 do
			i += 1
			local b = deco(P("Lumiere", Vector3.new(0.8, 0.8, 0.8), L(x, h - 0.3, p / 2 + 1.6), LUMIERES[i % 4 + 1], MAT.Neon, BALL, M))
			if i % 4 == 0 then lumiere(b, b.Color, 8, 0.6) end
		end
		-- glaçons
		for x = -l / 2 + 1, l / 2 - 1, 2.5 do
			if rnd() > 0.35 then
				local gl = deco(P("Glacon", Vector3.new(0.5, 1 + rnd() * 1.8, 0.5), L(x, h - 1.6, p / 2 + 1.2), C.glace, MAT.Ice, nil, M))
				gl.Transparency = 0.2
			end
		end
	end
	-- cheminée qui fume
	if B.cheminee ~= false then
		local ch = P("Cheminee", Vector3.new(3, 8, 3), L(l / 2 - 5, h + 4, -p / 4), rgb(150, 70, 60), MAT.Brick, nil, M)
		deco(P("NeigeCheminee", Vector3.new(3.4, 0.6, 3.4), L(l / 2 - 5, h + 8.3, -p / 4), C.neige, MAT.Snow, nil, M))
		local f = Instance.new("Smoke"); f.Color = rgb(225, 220, 240); f.Opacity = 0.18; f.RiseVelocity = 4; f.Size = 3; f.Parent = ch
	end
	-- tas de neige aux coins de la façade
	for _, sx in ipairs({ -1, 1 }) do
		deco(P("TasNeige", Vector3.new(4, 2.4, 3), L(sx * (l / 2 - 1), 0.6, avant + 1.4), C.neige, MAT.Snow, BALL, M))
	end
	-- métier : comptoir devant la porte avec « Travailler »
	if B.metier then
		local cpt = P("Comptoir", Vector3.new(6, 3.2, 2.4), L(math.max(-l / 2 + 5, -9), 1.6, avant + 5), C.boisClair, MAT.Wood, nil, M)
		local hd = deco(P("Pancarte", Vector3.new(6, 2.2, 0.3), cpt.CFrame * CFrame.new(0, 2.8, 0), B.toitCoul or C.rouge, MAT.SmoothPlastic, nil, M))
		texte(hd, Enum.NormalId.Front, (B.metier.emoji or "💼") .. " Emploi : " .. B.metier.titre)
		texte(hd, Enum.NormalId.Back, (B.metier.emoji or "💼") .. " Emploi : " .. B.metier.titre)
		local pr = Instance.new("ProximityPrompt"); pr.Name = "Travailler"
		pr.ActionText = "Travailler"; pr.ObjectText = B.metier.titre .. " · +" .. B.metier.salaire .. " 🪙"
		pr.HoldDuration = 2.5; pr.MaxActivationDistance = 12; pr.RequiresLineOfSight = false; pr.Parent = cpt
		pr:SetAttribute("Metier", B.id or B.nom); pr:SetAttribute("Titre", B.metier.titre); pr:SetAttribute("Salaire", B.metier.salaire)
		pr:SetAttribute("Entreprise", B.enseigne or B.nom)
	end
	M:SetAttribute("Section", B.section or "")
	M.PrimaryPart = corps
	return M, L
end

------------------------------------------------------------------ 4. CENTRE-VILLE
local CV = dossier("CentreVille")
-- place du Sapin géant (rond-point pavé)
P("Place", Vector3.new(1, 96, 96), CFrame.new(0, 0.35, 0) * CFrame.Angles(0, 0, rad(90)), rgb(150, 136, 160), MAT.Cobblestone, CYL, CV)
P("Gazon", Vector3.new(1.4, 40, 40), CFrame.new(0, 0.6, 0) * CFrame.Angles(0, 0, rad(90)), C.neige, MAT.Snow, CYL, CV)
for i = 0, 23 do -- bordure de pierre
	local a = i / 24 * math.pi * 2
	P("Bordure", Vector3.new(5.4, 1.4, 1.6), CFrame.new(math.cos(a) * 20.5, 1, math.sin(a) * 20.5) * CFrame.Angles(0, -a + math.pi / 2, 0), C.pierre, MAT.Slate, nil, CV)
end
do -- SAPIN GÉANT en blocs, boules, étoile
	local S = Instance.new("Model"); S.Name = "SapinGeant"; S.Parent = CV
	P("Tronc", Vector3.new(5, 8, 5), CFrame.new(0, 4.5, 0), C.bois, MAT.Wood, nil, S)
	for i = 0, 6 do
		local s = 30 - i * 4
		local y = 9 + i * 7
		P("Etage", Vector3.new(s, 6, s), CFrame.new(0, y, 0) * CFrame.Angles(0, rad(i * 18), 0), i % 2 == 0 and C.sapin or C.sapinFonce, MAT.SmoothPlastic, nil, S)
		deco(P("Neige", Vector3.new(s * 0.75, 1, s * 0.75), CFrame.new(0, y + 3.2, 0) * CFrame.Angles(0, rad(i * 18), 0), C.neige, MAT.Snow, nil, S))
		for k = 0, 5 do
			local a = k / 6 * math.pi * 2 + i
			local b = deco(P("Boule", Vector3.new(1.6, 1.6, 1.6), CFrame.new(math.cos(a) * s * 0.52, y - 1.6, math.sin(a) * s * 0.52), LUMIERES[(i + k) % 4 + 1], MAT.Neon, BALL, S))
			if k == 0 then lumiere(b, b.Color, 14, 1) end
		end
	end
	local et = deco(P("Etoile", Vector3.new(4, 4, 1), CFrame.new(0, 60, 0) * CFrame.Angles(0, 0, rad(45)), C.jaune, MAT.Neon, nil, S))
	deco(P("Etoile2", Vector3.new(4, 4, 1), CFrame.new(0, 60, 0), C.jaune, MAT.Neon, nil, S))
	lumiere(et, C.jaune, 40, 2)
	for k = 0, 7 do -- cadeaux au pied
		local a = k / 8 * math.pi * 2
		local cad = P("Cadeau", Vector3.new(3, 3, 3), CFrame.new(math.cos(a) * 15, 2.2, math.sin(a) * 15) * CFrame.Angles(0, a, 0), LUMIERES[k % 4 + 1], MAT.SmoothPlastic, nil, S)
		deco(P("Ruban", Vector3.new(3.1, 3.1, 0.6), cad.CFrame, C.blanc, MAT.SmoothPlastic, nil, S))
		deco(P("Ruban", Vector3.new(0.6, 3.1, 3.1), cad.CFrame, C.blanc, MAT.SmoothPlastic, nil, S))
	end
end
-- point d'apparition au sud du sapin
local sp = Instance.new("SpawnLocation"); sp.Name = "Apparition"; sp.Size = Vector3.new(12, 1, 12); sp.CFrame = CFrame.new(0, 0.6, 32)
sp.Anchored = true; sp.Color = C.rouge; sp.Material = MAT.SmoothPlastic; sp.Neutral = true; sp.Duration = 0; sp.Parent = CV
texte(sp, Enum.NormalId.Top, "BIENVENUE À SAINT-TABARNOUCHE")

local section = "Centre-ville"
local function cv(B) B.dossier = CV; B.section = section; return batiment(B) end
-- Hôtel de ville (nord-est) avec tour de l'horloge et drapeau
do
	local M, L = cv({ nom = "HotelDeVille", enseigne = "🏛️ HÔTEL DE VILLE", x = 110, z = -80, l = 70, p = 46, h = 26, coul = rgb(232, 222, 200), toit = "pignon", toitCoul = rgb(40, 90, 150), cheminee = false,
		metier = { titre = "Adjoint du maire", salaire = 45, emoji = "🎩" }, id = "mairie" })
	P("Tour", Vector3.new(14, 22, 14), L(0, 37, 0), rgb(232, 222, 200), MAT.SmoothPlastic, nil, M)
	local hor = P("Horloge", Vector3.new(0.6, 9, 9), L(0, 40, 7.3) * CFrame.Angles(0, rad(90), 0), C.blanc, MAT.SmoothPlastic, CYL, M)
	texte(hor, Enum.NormalId.Right, "🕗", C.noir)
	P("Flèche", Vector3.new(16, 10, 16), L(0, 53, 0) * CFrame.Angles(0, rad(45), 0), rgb(40, 90, 150), MAT.SmoothPlastic, nil, M)
	deco(P("NeigeFlèche", Vector3.new(12, 1, 12), L(0, 58.5, 0) * CFrame.Angles(0, rad(45), 0), C.neige, MAT.Snow, nil, M))
	P("Mat", Vector3.new(0.5, 14, 0.5), L(0, 65, 0), C.blanc, MAT.Metal, nil, M)
	local dr = P("Drapeau", Vector3.new(8, 5, 0.2), L(4.2, 69, 0), rgb(0, 60, 165), MAT.Fabric, nil, M)
	deco(P("CroixH", Vector3.new(8, 0.9, 0.25), dr.CFrame, C.blanc, MAT.Fabric, nil, M)); deco(P("CroixV", Vector3.new(0.9, 5, 0.25), dr.CFrame, C.blanc, MAT.Fabric, nil, M))
	for _, sx in ipairs({ -1, 1 }) do for k = 1, 3 do -- colonnes de l'entrée
		P("Colonne", Vector3.new(1.8, 13, 1.8), L(sx * (5 + k * 6), 6.5, 26), C.blanc, MAT.Marble, nil, M)
	end end
	P("Marches", Vector3.new(40, 1, 6), L(0, 0.5, 26), C.pierre, MAT.Slate, nil, M)
	P("Fronton", Vector3.new(44, 2, 8), L(0, 13.5, 26), C.blanc, MAT.Marble, nil, M)
end
cv({ nom = "Eglise", enseigne = "⛪ PAROISSE SAINT-TABARNOUCHE", x = -70, z = -80, l = 34, p = 46, h = 22, coul = rgb(210, 200, 186), toit = "pignon", toitCoul = rgb(120, 130, 150), cheminee = false })
do -- clocher
	local E = CV:FindFirstChild("Eglise")
	local base = CFrame.new(-70, 0, -80)
	P("Clocher", Vector3.new(10, 18, 10), base * CFrame.new(0, 31, 18), rgb(210, 200, 186), MAT.SmoothPlastic, nil, E)
	P("Fleche", Vector3.new(7, 16, 7), base * CFrame.new(0, 48, 18) * CFrame.Angles(0, rad(45), 0), rgb(200, 210, 225), MAT.Metal, nil, E)
	P("Croix", Vector3.new(0.6, 5, 0.6), base * CFrame.new(0, 58, 18), C.jaune, MAT.Metal, nil, E)
	P("CroixB", Vector3.new(3, 0.6, 0.6), base * CFrame.new(0, 59, 18), C.jaune, MAT.Metal, nil, E)
end
cv({ nom = "Banque", enseigne = "💰 BANQUE DE SAINT-T", x = -150, z = -75, l = 34, p = 34, h = 20, coul = rgb(120, 160, 130), toit = "plat", toitCoul = rgb(70, 100, 80),
	metier = { titre = "Caissier", salaire = 35, emoji = "💵" }, id = "banque" })
do -- patinoire
	local PT = Instance.new("Model"); PT.Name = "Patinoire"; PT.Parent = CV
	local g = P("Glace", Vector3.new(60, 0.6, 30), CFrame.new(-110, 0.4, -150), C.glace, MAT.Ice, nil, PT); g.Reflectance = 0.2
	for _, s in ipairs({ -1, 1 }) do
		P("Bande", Vector3.new(62, 3, 1), CFrame.new(-110, 1.5, -150 + s * 15.5), C.blanc, MAT.SmoothPlastic, nil, PT)
		P("Bande", Vector3.new(1, 3, 30), CFrame.new(-110 + s * 30.5, 1.5, -150), C.blanc, MAT.SmoothPlastic, nil, PT)
		P("Filet", Vector3.new(1.2, 4, 6), CFrame.new(-110 + s * 26, 2.4, -150), C.rouge, MAT.Fabric, nil, PT)
	end
	deco(P("LigneCentre", Vector3.new(0.8, 0.05, 30), CFrame.new(-110, 0.72, -150), C.rouge, MAT.SmoothPlastic, nil, PT))
	local en = P("Enseigne", Vector3.new(20, 4, 0.8), CFrame.new(-110, 6, -134.5), C.bois, MAT.Wood, nil, PT)
	texte(en, Enum.NormalId.Front, "🏒 PATINOIRE")
	P("PoteauE", Vector3.new(0.8, 6, 0.8), CFrame.new(-119, 3, -134.5), C.bois, MAT.Wood, nil, PT); P("PoteauE", Vector3.new(0.8, 6, 0.8), CFrame.new(-101, 3, -134.5), C.bois, MAT.Wood, nil, PT)
end
do -- Mur des OG
	local MO = Instance.new("Model"); MO.Name = "MurDesOG"; MO.Parent = CV
	P("Mur", Vector3.new(40, 12, 2), CFrame.new(150, 6, -140), C.pierre, MAT.Brick, nil, MO)
	deco(P("NeigeMur", Vector3.new(41, 1, 2.6), CFrame.new(150, 12.5, -140), C.neige, MAT.Snow, nil, MO))
	local t = P("Titre", Vector3.new(30, 3, 0.4), CFrame.new(150, 10, -138.8), C.bois, MAT.Wood, nil, MO); texte(t, Enum.NormalId.Front, "⭐ MUR DES OG ⭐")
	local og = { "leolaurin_08 #1", "Jo_lachance22 #2", "DY28", "MLTT_48", "LEGACY", "XAV", "CORA", "P-Y" }
	for i, n in ipairs(og) do
		local col, lig = (i - 1) % 4, math.floor((i - 1) / 4)
		local pl = P("Plaque", Vector3.new(8, 2.6, 0.3), CFrame.new(150 - 13.5 + col * 9, 6.4 - lig * 3.4, -138.9), C.jaune, MAT.Metal, nil, MO)
		texte(pl, Enum.NormalId.Front, n, C.blanc)
	end
end
section = "Centre-ville"
cv({ nom = "Quincaillerie", enseigne = "🔨 QUINCAILLERIE SAINT-T", x = 70, z = 62, rot = 180, l = 40, p = 38, h = 20, coul = rgb(230, 120, 50), toit = "plat", toitCoul = rgb(150, 60, 30),
	metier = { titre = "Commis quincaillerie", salaire = 30, emoji = "🔨" }, id = "quincaillerie", boutique = true })
cv({ nom = "MeublesTiGus", enseigne = "🛋️ MEUBLES TI-GUS", x = 142, z = 62, rot = 180, l = 44, p = 38, h = 20, coul = rgb(110, 90, 190), toit = "pignon", toitCoul = rgb(70, 50, 140),
	metier = { titre = "Vendeur de meubles", salaire = 30, emoji = "🛋️" }, id = "meubles", boutique = true })
cv({ nom = "ChezJo", enseigne = "🍻 CHEZ JO", x = -60, z = 60, rot = 180, l = 36, p = 34, h = 18, coul = rgb(170, 60, 60), toit = "pignon", toitCoul = rgb(60, 40, 40),
	metier = { titre = "Serveur chez Jo", salaire = 28, emoji = "🍻" }, id = "chezjo" })
cv({ nom = "CasseCroute", enseigne = "🍟 LA POUTINE", x = -120, z = 60, rot = 180, l = 32, p = 30, h = 16, coul = rgb(250, 210, 80), toit = "plat", toitCoul = rgb(210, 50, 50),
	metier = { titre = "Cuisinier à poutine", salaire = 26, emoji = "🍟" }, id = "poutine" })
cv({ nom = "Cafe", enseigne = "☕ CAFÉ DU COIN", x = -175, z = 60, rot = 180, l = 28, p = 28, h = 16, coul = rgb(140, 95, 70), toit = "pignon", toitCoul = rgb(220, 200, 170),
	metier = { titre = "Barista", salaire = 24, emoji = "☕" }, id = "cafe" })
cv({ nom = "Depanneur", enseigne = "🏪 DÉPANNEUR", x = -40, z = 132, rot = 90, l = 30, p = 24, h = 14, coul = rgb(80, 170, 200), toit = "plat", toitCoul = rgb(40, 90, 130),
	metier = { titre = "Commis dépanneur", salaire = 22, emoji = "🏪" }, id = "depanneur" })
do -- Fontaine de macaroni à DY28
	local F = Instance.new("Model"); F.Name = "FontaineMacaroniDY28"; F.Parent = CV
	P("Bassin", Vector3.new(3, 26, 26), CFrame.new(100, 1.5, 132) * CFrame.Angles(0, 0, rad(90)), C.pierre, MAT.Slate, CYL, F)
	local eau = P("Fromage", Vector3.new(0.4, 23, 23), CFrame.new(100, 3, 132) * CFrame.Angles(0, 0, rad(90)), C.macaroni, MAT.SmoothPlastic, CYL, F)
	P("Colonne", Vector3.new(3, 12, 3), CFrame.new(100, 9, 132), C.pierre, MAT.Slate, nil, F)
	P("Bol", Vector3.new(3, 10, 10), CFrame.new(100, 15, 132) * CFrame.Angles(0, 0, rad(90)), C.blanc, MAT.SmoothPlastic, CYL, F)
	for i = 1, 26 do -- coudes de macaroni
		local a, r = rnd() * math.pi * 2, rnd() * 10
		deco(P("Macaroni", Vector3.new(2.2, 0.9, 0.9), CFrame.new(100 + math.cos(a) * r, 3.4 + rnd() * 0.4, 132 + math.sin(a) * r) * CFrame.Angles(0, a, rad(30)), C.macaroni, MAT.SmoothPlastic, CYL, F))
	end
	for i = 1, 10 do deco(P("MacaroniBol", Vector3.new(1.8, 0.8, 0.8), CFrame.new(100 + (rnd() - 0.5) * 6, 16.6, 132 + (rnd() - 0.5) * 6) * CFrame.Angles(0, rnd() * 6, rad(30)), C.macaroni, MAT.SmoothPlastic, CYL, F)) end
	local pe = Instance.new("ParticleEmitter"); pe.Color = ColorSequence.new(C.macaroni); pe.Size = NumberSequence.new(0.6); pe.Rate = 18; pe.Speed = NumberRange.new(10, 14)
	pe.SpreadAngle = Vector2.new(25, 25); pe.Acceleration = Vector3.new(0, -30, 0); pe.Lifetime = NumberRange.new(0.9, 1.2); pe.Parent = P("Jet", Vector3.new(1, 1, 1), CFrame.new(100, 17, 132), C.macaroni, MAT.SmoothPlastic, nil, F)
	F.Jet.Transparency = 1; F.Jet.CanCollide = false
	local pl = P("Plaque", Vector3.new(14, 3, 0.6), CFrame.new(100, 2.5, 145.5), C.jaune, MAT.Metal, nil, F)
	texte(pl, Enum.NormalId.Front, "🧀 FONTAINE MACARONI TABARNOUCHE · offerte par DY28")
	eau.Transparency = 0
end
do -- Trottoir des gifts : un nom gravé par donateur
	local TG = dossier("TrottoirDesGifts", CV)
	local noms = { "MLTT_48", "XAV", "FREDDY MERCURY", "ABY", "SAMUEL ST-ONGE", "AYOUB", "LEGACY", "PAQUIN", "CHARLO", "RAFA",
		"JT33", "OCÉ", "CHARLOU_GUERIN", "MATH", "VINCE", "MATYS LAJOIE", "CASEOH", "JUJJJ", "NATHAN", "MARC",
		"RAPH", "EVE", "DJYK", "LOUIS-CHARLES", "ALEXIS TURCOTTE", "JOSEPH PORTELANCE", "NICO", "CATH DE LA LINE", "JAY", "SLIMCLIM",
		"JORDAN", "SEB", "ETIENNE", "SIMON", "TSUKIBEANS", "JEREMIE", "DY2812HE", "VAX13R.7", "NICOLUX", "PETITPONEY" }
	local i = 0
	for x = -196, 196, 8 do
		if math.abs(x) > 52 then
			i += 1; local n = noms[i]; if not n then break end
			local t = P("Dalle", Vector3.new(7.4, 0.2, 5), CFrame.new(x, 0.7, -17), rgb(235, 200, 120), MAT.Marble, nil, TG)
			texte(t, Enum.NormalId.Top, "🎁 " .. n, C.blanc)
		end
	end
end
-- sapins et bancs du centre-ville
for _, pos in ipairs({ { 40, -40 }, { -40, -40 }, { 40, 40 }, { -40, 40 }, { 190, -40 }, { -190, -40 }, { 190, 100 }, { -190, 110 } }) do
	sapinBloc(CFrame.new(pos[1], 0, pos[2]), 16, CV)
end

------------------------------------------------------------------ 5. QUARTIER DES ENTREPRISES (nord, Boulevard des Métiers)
local EN = dossier("QuartierEntreprises")
section = "Entreprises"
local ENTREPRISES = {
	{ id = "usine", nom = "UsinePereNoel", enseigne = "🎅 USINE DU PÈRE NOËL", x = -400, z = -300, l = 70, p = 48, h = 28, coul = rgb(200, 50, 55), toit = "pignon", toitCoul = rgb(40, 110, 70), metier = { titre = "Lutin emballeur", salaire = 40, emoji = "🎁" } },
	{ id = "tabarco", nom = "Tabarco", enseigne = "📦 TABARCO ENTREPÔT", x = -260, z = -300, l = 70, p = 48, h = 22, coul = rgb(90, 110, 160), toit = "plat", toitCoul = rgb(200, 40, 50), metier = { titre = "Commis d'entrepôt", salaire = 34, emoji = "📦" } },
	{ id = "hopital", nom = "Hopital", enseigne = "🏥 HÔPITAL DE SAINT-T", x = -130, z = -302, l = 56, p = 44, h = 34, coul = rgb(245, 245, 250), toit = "plat", toitCoul = rgb(200, 210, 225), metier = { titre = "Infirmier", salaire = 55, emoji = "🩺" } },
	{ id = "tour", nom = "TourMacaroni", enseigne = "🧀 TOUR MACARONI TABARNOUCHE", x = 130, z = -300, l = 36, p = 36, h = 110, coul = rgb(255, 190, 60), toit = "plat", toitCoul = rgb(220, 120, 30), metier = { titre = "Employé de DY28", salaire = 60, emoji = "🧀" } },
	{ id = "caserne", nom = "Caserne", enseigne = "🚒 CASERNE DE POMPIERS", x = 260, z = -300, l = 50, p = 40, h = 20, coul = rgb(210, 45, 45), toit = "plat", toitCoul = rgb(120, 30, 30), metier = { titre = "Pompier", salaire = 48, emoji = "🚒" } },
	{ id = "police", nom = "Police", enseigne = "🚓 POSTE DE POLICE", x = 400, z = -300, l = 44, p = 36, h = 20, coul = rgb(50, 70, 130), toit = "plat", toitCoul = rgb(30, 40, 80), metier = { titre = "Policier", salaire = 48, emoji = "🚓" } },
	{ id = "garage", nom = "GarageGab", enseigne = "🔧 GARAGE CHEZ GAB", x = -400, z = -202, rot = 180, l = 50, p = 34, h = 18, coul = rgb(240, 140, 40), toit = "plat", toitCoul = rgb(60, 60, 70), metier = { titre = "Mécanicien", salaire = 38, emoji = "🔧" } },
	{ id = "boulangerie", nom = "Boulangerie", enseigne = "🥖 BOULANGERIE", x = -260, z = -202, rot = 180, l = 36, p = 32, h = 18, coul = rgb(250, 230, 190), toit = "pignon", toitCoul = rgb(180, 90, 60), metier = { titre = "Boulanger", salaire = 28, emoji = "🥖" } },
	{ id = "ecole", nom = "Ecole", enseigne = "🏫 ÉCOLE DES FLOCONS", x = -130, z = -202, rot = 180, l = 56, p = 34, h = 22, coul = rgb(190, 90, 70), toit = "pignon", toitCoul = rgb(70, 70, 90), metier = { titre = "Prof", salaire = 42, emoji = "📚" } },
	{ id = "fruitsdemer", nom = "RestoDylan", enseigne = "🦞 FRUITS DE MER CHEZ DYLAN", x = 130, z = -202, rot = 180, l = 40, p = 32, h = 18, coul = rgb(60, 170, 170), toit = "pignon", toitCoul = rgb(240, 110, 80), metier = { titre = "Chef homard", salaire = 36, emoji = "🦞" } },
	{ id = "roteux", nom = "RoteuxCaseOh", enseigne = "🌭 ROTEUX À CASEOH", x = 260, z = -202, rot = 180, l = 34, p = 30, h = 16, coul = rgb(245, 245, 245), toit = "plat", toitCoul = rgb(220, 50, 50), metier = { titre = "Vendeur de roteux", salaire = 26, emoji = "🌭" } },
	{ id = "raph", nom = "MagasinRaph", enseigne = "🏍️ RAPH : VR · MOTO · MOTONEIGE", x = 400, z = -202, rot = 180, l = 48, p = 34, h = 20, coul = rgb(130, 70, 200), toit = "plat", toitCoul = rgb(40, 30, 60), metier = { titre = "Vendeur de motoneiges", salaire = 40, emoji = "🛷" } },
}
for _, B in ipairs(ENTREPRISES) do B.dossier = EN; B.section = section; batiment(B) end
do -- détails des entreprises vedettes
	-- Tour Macaroni : bandes, bureaux de DY28 en haut, coude de macaroni géant
	local T = EN:FindFirstChild("TourMacaroni"); local b = CFrame.new(130, 0, -300)
	for y = 12, 104, 11 do deco(P("Bande", Vector3.new(37, 1, 37), b * CFrame.new(0, y, 0), rgb(220, 120, 30), MAT.SmoothPlastic, nil, T)) end
	local bur = P("BureauxDY28", Vector3.new(26, 10, 26), b * CFrame.new(0, 118, 0), rgb(60, 50, 80), MAT.Glass, nil, T); bur.Transparency = 0.3
	local eb = P("EnseigneHaut", Vector3.new(26, 4, 0.6), b * CFrame.new(0, 126, 13.4), C.bois, MAT.Wood, nil, T); texte(eb, Enum.NormalId.Front, "BUREAUX DE DY28")
	for k = 0, 8 do local a = k / 8 * math.pi
		deco(P("CoudeGeant", Vector3.new(5, 5, 5), b * CFrame.new(math.cos(a) * 9, 136 + math.sin(a) * 9, 0), C.macaroni, MAT.SmoothPlastic, BALL, T)) end
	-- Usine : engrenages + tapis de cadeaux
	local U = EN:FindFirstChild("UsinePereNoel"); local u = CFrame.new(-400, 0, -300)
	for _, gx in ipairs({ -22, 22 }) do
		P("Engrenage", Vector3.new(2, 14, 14), u * CFrame.new(gx, 20, 24.6) * CFrame.Angles(0, rad(90), 0), rgb(200, 170, 60), MAT.Metal, CYL, U)
		for k = 0, 7 do local a = k / 8 * math.pi * 2
			P("Dent", Vector3.new(2.4, 2.4, 2), u * CFrame.new(gx + math.cos(a) * 7.6, 20 + math.sin(a) * 7.6, 24.6) * CFrame.Angles(0, 0, a), rgb(200, 170, 60), MAT.Metal, nil, U) end
	end
	for _, cx in ipairs({ -28, -18 }) do
		local ch = P("GrosseCheminee", Vector3.new(5, 16, 5), u * CFrame.new(cx, 36, -14), rgb(90, 80, 90), MAT.Brick, nil, U)
		local f = Instance.new("Smoke"); f.Color = rgb(230, 230, 245); f.Opacity = 0.25; f.RiseVelocity = 6; f.Size = 6; f.Parent = ch
	end
	-- Caserne : portes de garage
	local CA = EN:FindFirstChild("Caserne"); local c = CFrame.new(260, 0, -300)
	for _, gx in ipairs({ -14, 14 }) do P("PorteGarage", Vector3.new(12, 12, 0.6), c * CFrame.new(gx, 6, 20.3), C.blanc, MAT.DiamondPlate, nil, CA) end
	-- Hôpital : croix rouge
	local H = EN:FindFirstChild("Hopital"); local h = CFrame.new(-130, 0, -302)
	P("CroixRougeH", Vector3.new(12, 4, 0.6), h * CFrame.new(0, 28, 22.4), C.rouge, MAT.Neon, nil, H)
	P("CroixRougeV", Vector3.new(4, 12, 0.6), h * CFrame.new(0, 28, 22.4), C.rouge, MAT.Neon, nil, H)
	-- Garage : pneus et voiture sur le lift
	local G = EN:FindFirstChild("GarageGab"); local g = CFrame.new(-400, 0, -202) * CFrame.Angles(0, rad(180), 0)
	for k = 0, 3 do P("Pneu", Vector3.new(1.6, 3.4, 3.4), g * CFrame.new(18, 1.7 + k * 1.6, 22) * CFrame.Angles(0, 0, rad(90)), C.noir, MAT.Rubber, CYL, G) end
	P("PorteGarage", Vector3.new(14, 12, 0.6), g * CFrame.new(-14, 6, 17.3), rgb(200, 200, 210), MAT.DiamondPlate, nil, G)
end

------------------------------------------------------------------ 6. TERRAINS À BÂTIR (sud)
local TE = dossier("Terrains")
local num = 0
for _, rangee in ipairs({ { z = 220, rot = 0 }, { z = 320, rot = 180 }, { z = 420, rot = 0 }, { z = 520, rot = 180 } }) do
	for _, x in ipairs({ -214, -134, -54, 54, 134, 214 }) do
		num += 1
		local t = P("Terrain", Vector3.new(64, 1, 64), CFrame.new(x, 0.5, rangee.z) * CFrame.Angles(0, rad(rangee.rot), 0), rgb(226, 236, 230), MAT.Snow, nil, TE)
		t.Name = string.format("Terrain_%02d", num); t:SetAttribute("Numero", num); t:SetAttribute("Proprio", 0)
		-- bordure de clôture basse aux 4 coins + pancarte « À VENDRE »
		for _, sx in ipairs({ -1, 1 }) do for _, sz in ipairs({ -1, 1 }) do
			deco(P("Piquet", Vector3.new(1, 3, 1), t.CFrame * CFrame.new(sx * 31.5, 2, sz * 31.5), C.blanc, MAT.Wood, nil, TE))
		end end
		local pan = P("Pancarte", Vector3.new(10, 5, 0.6), t.CFrame * CFrame.new(-22, 5.5, 33.5), C.bois, MAT.Wood, nil, TE)
		pan.Name = string.format("Pancarte_%02d", num)
		P("PiedPancarte", Vector3.new(0.6, 4, 0.6), t.CFrame * CFrame.new(-22, 2.5, 33.5), C.bois, MAT.Wood, nil, TE)
		texte(pan, Enum.NormalId.Front, "🏡 TERRAIN " .. num .. " · À VENDRE")
		texte(pan, Enum.NormalId.Back, "🏡 TERRAIN " .. num .. " · À VENDRE")
		local boite = P("BoiteAuxLettres", Vector3.new(1.4, 1.2, 2), t.CFrame * CFrame.new(22, 4, 33.5), C.rouge, MAT.Metal, nil, TE)
		P("PiedBoite", Vector3.new(0.4, 3.4, 0.4), t.CFrame * CFrame.new(22, 2, 33.5), C.noir, MAT.Metal, nil, TE)
		boite.Name = "Boite_" .. num
	end
end

------------------------------------------------------------------ 7. QUARTIER DES HABITANTS (ouest)
local HA = dossier("QuartierHabitants")
section = "Habitants"
local function maison(nom, proprio, x, z, rot, coul, toitCoul)
	local M, L = batiment({ nom = nom, enseigne = "🏠 " .. proprio, x = x, z = z, rot = rot, l = 28, p = 24, h = 13, coul = coul, toit = "pignon", toitCoul = toitCoul, dossier = HA, section = section })
	-- galerie québécoise + clôture
	P("Galerie", Vector3.new(28, 1, 6), L(0, 1.5, 15), C.boisClair, MAT.WoodPlanks, nil, M)
	for gx = -13, 13, 6.5 do P("Poteau", Vector3.new(0.6, 9, 0.6), L(gx, 6, 17.6), C.blanc, MAT.Wood, nil, M) end
	return M, L
end
local MAISONS = {
	{ "MaisonCORA", "CORA", -255, -170, rgb(150, 200, 235), rgb(60, 80, 130) },
	{ "MaisonSEB", "SEB · ASTRONAUTE", -255, -100, rgb(220, 220, 235), rgb(40, 50, 90) },
	{ "MaisonSLIMCLIM", "SLIMCLIM", -255, 100, rgb(160, 230, 210), rgb(40, 120, 110) },
	{ "MaisonDYLAN", "DYLAN", -255, 170, rgb(240, 200, 120), rgb(150, 70, 50) },
	{ "MaisonPAQUIN", "PAQUIN", -345, -170, rgb(230, 160, 170), rgb(120, 40, 60) },
	{ "MaisonJAY", "JAY", -345, 170, rgb(180, 160, 230), rgb(70, 50, 140) },
}
for _, m in ipairs(MAISONS) do
	local rot = m[3] > -300 and -90 or 90
	maison(m[1], m[2], m[3], m[4], rot, m[5], m[6])
end
do -- maison champignon de ROYAL
	local M = Instance.new("Model"); M.Name = "MaisonChampignonROYAL"; M.Parent = HA
	local b = CFrame.new(-345, 0, -60)
	P("Pied", Vector3.new(16, 16, 16), b * CFrame.new(0, 8, 0), rgb(245, 235, 210), MAT.SmoothPlastic, nil, M)
	P("Chapeau", Vector3.new(30, 14, 30), b * CFrame.new(0, 21, 0), C.rouge, MAT.SmoothPlastic, BALL, M)
	for k = 1, 9 do local a = k * 0.7
		deco(P("Pois", Vector3.new(4, 4, 4), b * CFrame.new(math.cos(a) * 11, 24 + (k % 3), math.sin(a) * 11), C.blanc, MAT.SmoothPlastic, BALL, M)) end
	P("Porte", Vector3.new(0.4, 8, 5), b * CFrame.new(8.2, 4, 0), C.bois, MAT.Wood, nil, M)
	local v = deco(P("Fenetre", Vector3.new(0.3, 4, 4), b * CFrame.new(8.2, 11, 4), C.vitre, MAT.Neon, BALL, M))
	local e = P("Enseigne", Vector3.new(0.6, 3, 14), b * CFrame.new(9, 17, 0), C.bois, MAT.Wood, nil, M); texte(e, Enum.NormalId.Right, "🍄 ROYAL")
end
do -- ferme de P-Y : grange + silo + clôture
	local M = Instance.new("Model"); M.Name = "FermePY"; M.Parent = HA
	local b = CFrame.new(-360, 0, 60) * CFrame.Angles(0, rad(90), 0)
	P("Grange", Vector3.new(36, 20, 28), b * CFrame.new(0, 10, 0), rgb(180, 40, 40), MAT.WoodPlanks, nil, M)
	for _, s in ipairs({ -1, 1 }) do
		local cf = b * CFrame.new(0, 26, s * 7.5) * CFrame.Angles(0, s == 1 and rad(180) or 0, 0)
		P("Toit", Vector3.new(38, 12, 15), cf, rgb(70, 70, 80), MAT.DiamondPlate, "coin", M)
		deco(P("NeigeToit", Vector3.new(38.4, 12, 15), cf * CFrame.new(0, 1, -0.4), C.neige, MAT.Snow, "coin", M))
	end
	P("GrandePorte", Vector3.new(12, 14, 0.5), b * CFrame.new(0, 7, 14.2), C.blanc, MAT.Wood, nil, M)
	deco(P("CroixX1", Vector3.new(1, 18, 0.3), b * CFrame.new(0, 7, 14.5) * CFrame.Angles(0, 0, rad(40)), rgb(180, 40, 40), MAT.Wood, nil, M))
	deco(P("CroixX2", Vector3.new(1, 18, 0.3), b * CFrame.new(0, 7, 14.5) * CFrame.Angles(0, 0, rad(-40)), rgb(180, 40, 40), MAT.Wood, nil, M))
	P("Silo", Vector3.new(30, 10, 10), b * CFrame.new(-26, 15, 0) * CFrame.Angles(0, 0, rad(90)), rgb(200, 205, 215), MAT.Metal, CYL, M)
	P("DomeSilo", Vector3.new(10, 10, 10), b * CFrame.new(-26, 30, 0), rgb(200, 205, 215), MAT.Metal, BALL, M)
	local e = P("Enseigne", Vector3.new(16, 4, 0.6), b * CFrame.new(0, 17, 14.4), C.bois, MAT.Wood, nil, M); texte(e, Enum.NormalId.Front, "🐄 FERME À P-Y")
end
for z = -200, 200, 40 do sapinBloc(CFrame.new(-420, 0, z + (rnd() - 0.5) * 10), 18 + rnd() * 8, HA) end

------------------------------------------------------------------ 8. PARC DU MONT (est)
local PA = dossier("ParcDuMont")
local lac = P("LacGele", Vector3.new(1, 110, 110), CFrame.new(410, 0.25, 0) * CFrame.Angles(0, 0, rad(90)), C.glace, MAT.Ice, CYL, PA); lac.Reflectance = 0.25
do -- Château de glace
	local M = Instance.new("Model"); M.Name = "ChateauDeGlace"; M.Parent = PA
	local b = CFrame.new(430, 0, 170)
	local function glace(nom, t, cf) local p = P(nom, t, cf, C.glace, MAT.Glass, nil, M); p.Transparency = 0.25; return p end
	glace("Donjon", Vector3.new(30, 26, 30), b * CFrame.new(0, 13, 0))
	for _, sx in ipairs({ -1, 1 }) do for _, sz in ipairs({ -1, 1 }) do
		glace("Tour", Vector3.new(10, 38, 10), b * CFrame.new(sx * 17, 19, sz * 17))
		P("PointeTour", Vector3.new(12, 3, 12), b * CFrame.new(sx * 17, 39.5, sz * 17), C.neige, MAT.Snow, nil, M)
		for k = -1, 1 do glace("Creneau", Vector3.new(3, 4, 3), b * CFrame.new(sx * 17 + k * 3.5, 43, sz * 17)) end
	end end
	local l = deco(P("Coeur", Vector3.new(6, 6, 6), b * CFrame.new(0, 14, 0), rgb(120, 200, 255), MAT.Neon, BALL, M)); lumiere(l, rgb(140, 210, 255), 40, 2)
	local e = P("Enseigne", Vector3.new(22, 4, 0.6), b * CFrame.new(0, 30, -15.5) * CFrame.Angles(0, rad(180), 0), C.bois, MAT.Wood, nil, M); texte(e, Enum.NormalId.Front, "❄️ CHÂTEAU DE GLACE")
end
do -- Mont-Tabarnouche en gros blocs + cabane à sucre
	local M = Instance.new("Model"); M.Name = "MontTabarnouche"; M.Parent = PA
	for i = 0, 6 do
		local s = 150 - i * 20
		P("Palier", Vector3.new(s, 14, s), CFrame.new(470, 7 + i * 14, -190) * CFrame.Angles(0, rad(i * 9), 0), i < 5 and C.neige or rgb(255, 255, 255), MAT.Snow, nil, M)
		if i < 5 then
			for k = 1, 4 do local a = k * 1.6 + i
				sapinBloc(CFrame.new(470 + math.cos(a) * s * 0.42, 14 + i * 14, -190 + math.sin(a) * s * 0.42), 12, M) end
		end
	end
	local cab = batiment({ nom = "CabaneASucre", enseigne = "🍁 CABANE À SUCRE", x = 360, z = -140, rot = -90, l = 30, p = 24, h = 12, coul = rgb(150, 95, 55), toit = "pignon", toitCoul = rgb(160, 40, 40),
		metier = { titre = "Tireur de tire d'érable", salaire = 32, emoji = "🍁" }, id = "cabane", dossier = PA, section = "Parc" })
	local tire = P("TableTire", Vector3.new(14, 2.4, 5), CFrame.new(340, 1.2, -140), C.neige, MAT.Snow, nil, cab)
	for k = -2, 2 do deco(P("Tire", Vector3.new(1.6, 0.3, 3), tire.CFrame * CFrame.new(k * 2.6, 1.3, 0), rgb(190, 120, 40), MAT.SmoothPlastic, nil, cab)) end
end
do -- Fusée de l'Agence NASTA (SEB)
	local M = Instance.new("Model"); M.Name = "FuseeNASTA"; M.Parent = PA
	local b = CFrame.new(470, 0, 330)
	P("Pas", Vector3.new(30, 2, 30), b * CFrame.new(0, 1, 0), C.pierre, MAT.Concrete, nil, M)
	P("Corps", Vector3.new(36, 10, 10), b * CFrame.new(0, 20, 0) * CFrame.Angles(0, 0, rad(90)), C.blanc, MAT.SmoothPlastic, CYL, M)
	P("Nez", Vector3.new(10, 10, 10), b * CFrame.new(0, 38, 0), C.rouge, MAT.SmoothPlastic, BALL, M)
	for k = 0, 2 do local a = k / 3 * math.pi * 2
		P("Aileron", Vector3.new(1, 10, 6), b * CFrame.new(math.cos(a) * 6, 6, math.sin(a) * 6) * CFrame.Angles(0, -a, 0), C.rouge, MAT.SmoothPlastic, nil, M) end
	local hub = deco(P("Hublot", Vector3.new(0.5, 4, 4), b * CFrame.new(0, 26, 5.1) * CFrame.Angles(0, rad(90), 0), C.glace, MAT.Neon, CYL, M))
	local e = P("Enseigne", Vector3.new(20, 4, 0.6), b * CFrame.new(0, 4, 16), C.bois, MAT.Wood, nil, M); texte(e, Enum.NormalId.Front, "🚀 AGENCE NASTA · SEB")
end
for i = 1, 40 do -- forêt du parc
	local x, z = 340 + rnd() * 280, -60 + rnd() * 600
	if not (z > 120 and z < 220 and x > 400 and x < 460) and not (z > 300 and z < 360 and x > 440 and x < 500) and not (x > 350 and x < 470 and z > -60 and z < 60) then
		sapinBloc(CFrame.new(x, 0, z), 14 + rnd() * 10, PA)
	end
end

------------------------------------------------------------------ 9. PANNEAUX DE SECTIONS (arches d'entrée)
local AR = dossier("Arches")
local function arche(texteArche, x, z, rot, coul)
	local b = CFrame.new(x, 0, z) * CFrame.Angles(0, rad(rot), 0)
	for _, s in ipairs({ -1, 1 }) do
		P("Pilier", Vector3.new(3, 22, 3), b * CFrame.new(s * 16, 11, 0), coul, MAT.SmoothPlastic, nil, AR)
		deco(P("Rayure", Vector3.new(3.2, 2, 3.2), b * CFrame.new(s * 16, 8, 0), C.blanc, MAT.SmoothPlastic, nil, AR))
		deco(P("Rayure", Vector3.new(3.2, 2, 3.2), b * CFrame.new(s * 16, 15, 0), C.blanc, MAT.SmoothPlastic, nil, AR))
	end
	local h = P("Bandeau", Vector3.new(36, 5, 1.4), b * CFrame.new(0, 23, 0), C.bois, MAT.Wood, nil, AR)
	texte(h, Enum.NormalId.Front, texteArche); texte(h, Enum.NormalId.Back, texteArche)
	deco(P("NeigeArche", Vector3.new(37, 1, 2), b * CFrame.new(0, 26, 0), C.neige, MAT.Snow, nil, AR))
end
arche("🏢 QUARTIER DES ENTREPRISES", 0, -225, 0, C.rouge)
arche("🏡 TERRAINS À BÂTIR", 0, 180, 0, C.vert)
arche("🏘️ QUARTIER DES HABITANTS", -280, 0, 90, rgb(70, 110, 200))
arche("🏔️ PARC DU MONT", 280, 0, 90, rgb(240, 160, 40))

------------------------------------------------------------------ 10. NEIGE QUI TOMBE (côté joueur)
local SPS = game:GetService("StarterPlayer"):FindFirstChild("StarterPlayerScripts")
if SPS then
	local v = SPS:FindFirstChild("STv5_Neige"); if v then v:Destroy() end
	local n = Instance.new("LocalScript"); n.Name = "STv5_Neige"
	n.Source = [[
local cam = workspace.CurrentCamera
local p = Instance.new("Part"); p.Name = "NeigeCiel"; p.Anchored = true; p.CanCollide = false; p.CanQuery = false; p.Transparency = 1
p.Size = Vector3.new(160, 1, 160); p.Parent = cam
local e = Instance.new("ParticleEmitter"); e.Rate = 260; e.Lifetime = NumberRange.new(6, 8); e.Speed = NumberRange.new(6, 9)
e.EmissionDirection = Enum.NormalId.Bottom; e.Size = NumberSequence.new(0.35); e.LightEmission = 0.6; e.SpreadAngle = Vector2.new(20, 20)
e.Color = ColorSequence.new(Color3.new(1, 1, 1)); e.Parent = p
game:GetService("RunService").RenderStepped:Connect(function() p.CFrame = CFrame.new(cam.CFrame.Position + Vector3.new(0, 40, 0)) end)
]]
	n.Parent = SPS
end

CHS:SetWaypoint("Ville v5 construite")
print(("✅ PARTIE 1 TERMINÉE : ville v5 en sections (%d pièces). Colle maintenant la Partie 2 (construction de maison)."):format(nParts))
