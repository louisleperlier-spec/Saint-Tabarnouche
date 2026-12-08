--[[ ================================================================
  SAINT-TABARNOUCHE v3 — PARTIE 1 : LA VILLE COMPLÈTE (nouvelle map)
  1) Dans Roblox Studio : Fichier > Nouveau > Baseplate (une place VIDE).
  2) Colle tout ce fichier dans la barre « Execute a command » en bas.
  3) Clique dans le code, ⌘+Entrée. Attends « ✅ PARTIE 1 TERMINÉE ».
  Re-coller = refait la ville proprement. Ctrl+Z annule.
  Contenu : place centrale + Géant Tabarnouche, grande roue néon, hôtel de
  ville à dôme, marché de Noël, scène, 10 commerces avec intérieur et borne
  d'emploi, caserne, usine du Père Noël, aréna, Wallmarteau, piste de ski,
  gare + train de Noël qui roule, maisons québécoises, gratte-ciel,
  déneigeuses, lampadaires, neige, feux d'artifice, nuit d'hiver.
=================================================================== ]]
local RunService = game:GetService("RunService")
if RunService:IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
print("🏙️ Saint-Tabarnouche v3 : construction de la ville...")

local CHS = game:GetService("ChangeHistoryService")
local Lighting = game:GetService("Lighting")
local RS = game:GetService("ReplicatedStorage")
local SP = game:GetService("StarterPlayer")
CHS:SetWaypoint("Avant ville v3")

-- nettoyage
for _, n in ipairs({ "SaintTabarnouche", "Baseplate" }) do
	local o = workspace:FindFirstChild(n); if o then o:Destroy() end
end
for _, o in ipairs(workspace:GetChildren()) do if o:IsA("SpawnLocation") then o:Destroy() end end
local vieuxDest = RS:FindFirstChild("STDestinations"); if vieuxDest then vieuxDest:Destroy() end

local VILLE = Instance.new("Model"); VILLE.Name = "SaintTabarnouche"
local function dossier(n) local f = Instance.new("Folder"); f.Name = n; f.Parent = VILLE; return f end
local D_SOL, D_RUES, D_DECO, D_BAT, D_MAISONS, D_PLACE, D_TRAIN, D_BORNES =
	dossier("Sol"), dossier("Rues"), dossier("Deco"), dossier("Batiments"), dossier("Maisons"), dossier("PlaceCentrale"), dossier("Train"), dossier("Bornes")

-- ============ OUTILS ============
local function rgb(r, g, b) return Color3.fromRGB(r, g, b) end
local NEIGE, BLANC, NOIR = rgb(242, 246, 252), rgb(250, 250, 252), rgb(25, 25, 30)
local BLEU_QC, OR = rgb(0, 62, 165), rgb(255, 196, 64)
local ROSE, CYAN, MAUVE = rgb(255, 80, 200), rgb(60, 220, 255), rgb(160, 90, 255)
local VITRE = rgb(255, 212, 140)
local CYL, BALL = Enum.PartType.Cylinder, Enum.PartType.Ball
local MAT = Enum.Material

local function P(parent, nom, taille, cf, couleur, mat, forme)
	local p = Instance.new("Part")
	p.Name = nom; p.Size = taille; p.CFrame = cf; p.Color = couleur
	p.Material = mat or MAT.SmoothPlastic
	p.Anchored = true; p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
	if forme then p.Shape = forme end
	p.Parent = parent
	return p
end
local function W(parent, nom, taille, cf, couleur, mat)
	local p = Instance.new("WedgePart")
	p.Name = nom; p.Size = taille; p.CFrame = cf; p.Color = couleur; p.Material = mat or MAT.SmoothPlastic
	p.Anchored = true; p.Parent = parent
	return p
end
local function deco(p) p.CanCollide = false; p.CastShadow = false; return p end
local function lumiere(p, coul, portee, force)
	local l = Instance.new("PointLight"); l.Color = coul; l.Range = portee or 16; l.Brightness = force or 1.2; l.Shadows = false; l.Parent = p
	return l
end
local function ecrire(part, texte, fond, couleur, face, police)
	local g = Instance.new("SurfaceGui")
	g.Face = face or Enum.NormalId.Front
	g.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud; g.PixelsPerStud = 30
	g.LightInfluence = 0
	local l = Instance.new("TextLabel")
	l.Size = UDim2.fromScale(1, 1); l.BackgroundColor3 = fond or NOIR; l.BackgroundTransparency = fond and 0 or 1
	l.Text = texte; l.TextColor3 = couleur or BLANC; l.Font = police or Enum.Font.FredokaOne; l.TextScaled = true
	local pad = Instance.new("UIPadding"); pad.PaddingLeft = UDim.new(0.05, 0); pad.PaddingRight = UDim.new(0.05, 0); pad.PaddingTop = UDim.new(0.08, 0); pad.PaddingBottom = UDim.new(0.08, 0); pad.Parent = l
	l.Parent = g; g.Parent = part
	return l
end
local seed = 12345
local function rnd() seed = seed * 16807 % 2147483647; return seed / 2147483647 end

-- drapeau du Québec (dessiné en SurfaceGui sur les 2 faces)
local function drapeau(parent, cf, taille)
	local d = deco(P(parent, "DrapeauQC", Vector3.new(0.2, taille, taille * 1.5), cf, BLEU_QC))
	for _, face in ipairs({ Enum.NormalId.Right, Enum.NormalId.Left }) do
		local g = Instance.new("SurfaceGui"); g.Face = face; g.LightInfluence = 0; g.Parent = d
		local f = Instance.new("Frame"); f.Size = UDim2.fromScale(1, 1); f.BackgroundColor3 = BLEU_QC; f.BorderSizePixel = 0; f.Parent = g
		for _, r in ipairs({ { 0.42, 0, 0.16, 1 }, { 0, 0.4, 1, 0.2 } }) do
			local c = Instance.new("Frame"); c.Position = UDim2.fromScale(r[1], r[2]); c.Size = UDim2.fromScale(r[3], r[4]); c.BackgroundColor3 = BLANC; c.BorderSizePixel = 0; c.Parent = f
		end
		for _, q in ipairs({ { 0.21, 0.2 }, { 0.79, 0.2 }, { 0.21, 0.8 }, { 0.79, 0.8 } }) do
			local t = Instance.new("TextLabel"); t.AnchorPoint = Vector2.new(0.5, 0.5); t.Position = UDim2.fromScale(q[1], q[2]); t.Size = UDim2.fromScale(0.28, 0.34)
			t.BackgroundTransparency = 1; t.Text = "⚜"; t.TextScaled = true; t.TextColor3 = BLANC; t.Parent = f
		end
	end
	return d
end
local function mat(parent, pos, haut, taille)
	P(parent, "Mat", Vector3.new(0.5, haut, 0.5), CFrame.new(pos + Vector3.new(0, haut / 2, 0)), rgb(200, 200, 210), MAT.Metal)
	drapeau(parent, CFrame.new(pos + Vector3.new(0, haut - taille / 2, taille * 0.75 + 0.3)), taille)
end

-- sapin en blocs enneigés
local function sapin(parent, pos, h, lumieres)
	local m = Instance.new("Model"); m.Name = "Sapin"; m.Parent = parent
	P(m, "Tronc", Vector3.new(h * 0.08, h * 0.2, h * 0.08), CFrame.new(pos + Vector3.new(0, h * 0.1, 0)), rgb(90, 60, 35), MAT.Wood)
	for i = 0, 3 do
		local s = h * (0.62 - i * 0.14)
		local y = h * (0.28 + i * 0.17)
		local c = P(m, "Etage", Vector3.new(s, h * 0.2, s), CFrame.new(pos + Vector3.new(0, y, 0)) * CFrame.Angles(0, math.rad(i * 22), 0), rgb(28, 88, 52), MAT.Grass)
		deco(P(m, "Neige", Vector3.new(s * 0.9, h * 0.035, s * 0.9), c.CFrame * CFrame.new(0, h * 0.1, 0), NEIGE, MAT.Snow))
		if lumieres then
			for k = 0, 7 do
				local a = k / 8 * math.pi * 2 + i
				local b = deco(P(m, "Lumiere", Vector3.new(0.8, 0.8, 0.8), CFrame.new(pos + Vector3.new(math.cos(a) * s * 0.52, y - h * 0.06, math.sin(a) * s * 0.52)), ({ rgb(255, 70, 70), OR, CYAN, ROSE })[k % 4 + 1], MAT.Neon, BALL))
				b.Size = Vector3.new(h * 0.025, h * 0.025, h * 0.025)
			end
		end
	end
	if lumieres then
		local e = deco(P(m, "Etoile", Vector3.new(h * 0.08, h * 0.08, h * 0.08), CFrame.new(pos + Vector3.new(0, h * 0.86, 0)), OR, MAT.Neon, BALL))
		lumiere(e, OR, 40, 2)
	end
	return m
end

local function lampadaire(parent, pos)
	P(parent, "Poteau", Vector3.new(0.6, 11, 0.6), CFrame.new(pos + Vector3.new(0, 5.5, 0)), rgb(30, 34, 44), MAT.Metal)
	P(parent, "Bras", Vector3.new(0.4, 0.4, 2), CFrame.new(pos + Vector3.new(0, 11, 0.8)), rgb(30, 34, 44), MAT.Metal)
	local l = deco(P(parent, "Lanterne", Vector3.new(1.4, 1.8, 1.4), CFrame.new(pos + Vector3.new(0, 10, 1.6)), rgb(255, 226, 160), MAT.Neon))
	lumiere(l, rgb(255, 205, 130), 26, 1.6)
	deco(P(parent, "Couronne", Vector3.new(0.5, 2.4, 2.4), CFrame.new(pos + Vector3.new(0, 7.5, 0)), rgb(30, 100, 55), MAT.Grass, CYL))
end

local function bonhomme(parent, pos)
	for i, r in ipairs({ 4, 3, 2.2 }) do
		P(parent, "Boule", Vector3.new(r, r, r), CFrame.new(pos + Vector3.new(0, ({ 2, 5.2, 7.6 })[i], 0)), NEIGE, MAT.Snow, BALL)
	end
	P(parent, "Chapeau", Vector3.new(1.6, 1.6, 1.6), CFrame.new(pos + Vector3.new(0, 9.2, 0)), NOIR)
	deco(P(parent, "Carotte", Vector3.new(0.4, 0.4, 1.2), CFrame.new(pos + Vector3.new(0, 7.6, -1.4)), rgb(255, 130, 30)))
	deco(P(parent, "Foulard", Vector3.new(3.2, 0.6, 3.2), CFrame.new(pos + Vector3.new(0, 6.5, 0)), rgb(210, 40, 50), MAT.Fabric))
end

local function guirlande(parent, a, b, n, chute)
	for k = 0, n do
		local t = k / n
		local p = a:Lerp(b, t) - Vector3.new(0, math.sin(t * math.pi) * (chute or 2), 0)
		deco(P(parent, "Ampoule", Vector3.new(0.6, 0.6, 0.6), CFrame.new(p), ({ rgb(255, 70, 70), rgb(70, 220, 110), OR, CYAN })[k % 4 + 1], MAT.Neon, BALL))
	end
end

-- toit à deux pentes : cf = centre de la base du toit, faîte parallèle à la façade (axe X local)
local function toitPente(parent, cf, w, d, hauteur, couleur, mur, murMat)
	local deb = 1.2
	local demi = d / 2 + deb
	local long = math.sqrt(demi * demi + hauteur * hauteur)
	local ang = math.atan2(hauteur, demi)
	for s = -1, 1, 2 do
		local c = cf * CFrame.new(0, hauteur / 2, s * demi / 2) * CFrame.Angles(s * ang, 0, 0)
		P(parent, "Toit", Vector3.new(w + deb * 2, 0.6, long), c, couleur, MAT.Metal)
		deco(P(parent, "NeigeToit", Vector3.new(w + deb * 2, 0.4, long * 0.75), c * CFrame.new(0, 0.5, s * long * 0.12), NEIGE, MAT.Snow))
	end
	for sx = -1, 1, 2 do
		for s = -1, 1, 2 do
			W(parent, "Pignon", Vector3.new(0.8, hauteur, d / 2), cf * CFrame.new(sx * w / 2, hauteur / 2, s * d / 4) * CFrame.Angles(0, s == 1 and math.pi or 0, 0), mur, murMat)
		end
	end
	-- glaçons
	for x = -w / 2, w / 2, 1.8 do
		local l = 0.6 + rnd() * 1.4
		local g = deco(P(parent, "Glacon", Vector3.new(0.25, l, 0.25), cf * CFrame.new(x, -l / 2, -d / 2 - deb + 0.2), rgb(200, 230, 255), MAT.Ice))
		g.Transparency = 0.2
	end
end

-- ============ BÂTIMENT GÉNÉRIQUE (avec intérieur) ============
-- o = { nom, enseigne, pos = Vector3 (centre au sol), face = Vector3 (point vers lequel regarde la façade),
--       w, d, h, mur, murMat, toit = "pente"/"plat", toitCouleur, enseigneFond, enseigneTexte,
--       emploi, salaire, vitrines = "pulls"/"auto"/nil }
local function batiment(o)
	local m = Instance.new("Model"); m.Name = o.nom
	local base = CFrame.lookAt(o.pos, Vector3.new(o.face.X, o.pos.Y, o.face.Z))
	local function L(x, y, z) return base * CFrame.new(x, y, z) end
	local w, d, h = o.w, o.d, o.h
	local mur, mm = o.mur, o.murMat or MAT.Brick
	local porte, hv = 7, 9 -- largeur porte, hauteur rez-de-chaussée vitrée
	P(m, "Plancher", Vector3.new(w, 0.6, d), L(0, 0.3, 0), rgb(150, 110, 75), MAT.WoodPlanks)
	P(m, "MurArriere", Vector3.new(w, h, 1), L(0, h / 2, d / 2 - 0.5), mur, mm)
	for sx = -1, 1, 2 do P(m, "MurCote", Vector3.new(1, h, d), L(sx * (w / 2 - 0.5), h / 2, 0), mur, mm) end
	-- façade : piliers, vitrines, porte, étage
	local fz = -d / 2 + 0.5
	local largVit = (w - porte) / 2 - 2
	for sx = -1, 1, 2 do
		P(m, "Pilier", Vector3.new(1.5, hv, 1.2), L(sx * (w / 2 - 0.75), hv / 2, fz), mur, mm)
		P(m, "Pilier", Vector3.new(1, hv, 1.2), L(sx * (porte / 2 + 0.5), hv / 2, fz), mur, mm)
		local cx = sx * (porte / 2 + 1 + largVit / 2)
		P(m, "Allege", Vector3.new(largVit, 1.6, 1.2), L(cx, 0.8, fz), mur, mm)
		local v = P(m, "Vitrine", Vector3.new(largVit, hv - 1.6, 0.3), L(cx, 1.6 + (hv - 1.6) / 2, fz), VITRE, MAT.Glass)
		v.Transparency = 0.55
		deco(P(m, "Cadre", Vector3.new(largVit, 0.4, 1.4), L(cx, hv - 0.2, fz - 0.1), rgb(240, 235, 220)))
	end
	P(m, "Linteau", Vector3.new(w, h - hv, 1), L(0, hv + (h - hv) / 2, fz), mur, mm)
	-- fenêtres de l'étage
	if h - hv > 6 then
		local nb = math.max(2, math.floor(w / 9))
		for i = 1, nb do
			local x = -w / 2 + i * w / (nb + 1)
			local f = deco(P(m, "Fenetre", Vector3.new(3.2, 4, 0.3), L(x, hv + (h - hv) / 2, fz - 0.55), VITRE, MAT.Neon))
			f.Transparency = 0.1
			deco(P(m, "Appui", Vector3.new(4, 0.4, 0.9), L(x, hv + (h - hv) / 2 - 2.2, fz - 0.7), NEIGE, MAT.Snow))
			for sx = -1, 1, 2 do deco(P(m, "Volet", Vector3.new(1.2, 4, 0.2), L(x + sx * 2.3, hv + (h - hv) / 2, fz - 0.65), mur:Lerp(NOIR, 0.45))) end
		end
	end
	-- auvent rayé
	if o.auvent ~= false then
		for k = 0, math.floor(w / 2) - 1 do
			deco(P(m, "Auvent", Vector3.new(2, 0.2, 3), L(-w / 2 + 1 + k * 2, hv + 0.6, fz - 1.6) * CFrame.Angles(math.rad(18), 0, 0), k % 2 == 0 and (o.auventCouleur or rgb(200, 40, 50)) or BLANC))
		end
	end
	-- enseigne
	local ens = deco(P(m, "Enseigne", Vector3.new(math.min(w - 4, 30), 3.4, 0.4), L(0, hv + 3, fz - 0.8), o.enseigneFond or rgb(160, 30, 40)))
	ecrire(ens, o.enseigne, o.enseigneFond or rgb(160, 30, 40), o.enseigneTexte or rgb(255, 235, 190))
	lumiere(ens, rgb(255, 220, 170), 14, 1)
	-- guirlande sur la façade
	guirlande(m, L(-w / 2, h - 0.5, fz - 0.8).Position, L(w / 2, h - 0.5, fz - 0.8).Position, math.floor(w / 1.5), 1.2)
	-- toit
	if o.toit == "pente" then
		P(m, "Plafond", Vector3.new(w, 0.6, d), L(0, h + 0.3, 0), mur, mm)
		toitPente(m, L(0, h + 0.6, 0), w, d, math.clamp(d * 0.3, 5, 11), o.toitCouleur or rgb(178, 36, 36), mur, mm)
		local che = P(m, "Cheminee", Vector3.new(2.4, 9, 2.4), L(w / 2 - 3, h + 5, d / 5), rgb(150, 145, 138), MAT.Cobblestone)
		local f = Instance.new("Smoke"); f.Size = 2; f.RiseVelocity = 3; f.Opacity = 0.12; f.Parent = che
	else
		P(m, "Toit", Vector3.new(w + 1, 1, d + 1), L(0, h + 0.5, 0), mur:Lerp(NOIR, 0.3), MAT.Concrete)
		P(m, "Corniche", Vector3.new(w + 2, 1.4, 1.6), L(0, h + 0.4, fz - 0.6), rgb(235, 230, 220))
		deco(P(m, "NeigeToit", Vector3.new(w, 0.5, d), L(0, h + 1.2, 0), NEIGE, MAT.Snow))
	end
	-- intérieur : comptoir, étagères, lumière
	P(m, "Comptoir", Vector3.new(w * 0.5, 3.4, 2.4), L(0, 2.3, d / 2 - 6), rgb(120, 78, 45), MAT.Wood)
	deco(P(m, "DessusComptoir", Vector3.new(w * 0.5 + 0.4, 0.3, 2.8), L(0, 4.1, d / 2 - 6), rgb(235, 230, 220), MAT.Marble))
	for sx = -1, 1, 2 do
		local et = P(m, "Etagere", Vector3.new(1.6, 7, d * 0.55), L(sx * (w / 2 - 2), 3.8, 0), rgb(110, 75, 45), MAT.Wood)
		for k = 0, 2 do
			for j = 0, 3 do
				deco(P(m, "Article", Vector3.new(1, 1.2, 1.2), et.CFrame * CFrame.new(-sx * 0.9, -2 + k * 2.2, -d * 0.2 + j * d * 0.13), ({ rgb(220, 60, 60), OR, rgb(80, 170, 255), rgb(90, 200, 110), ROSE })[(k + j) % 5 + 1]))
			end
		end
	end
	local plaf = deco(P(m, "Plafonnier", Vector3.new(2, 0.4, 2), L(0, h - 0.4, 0), rgb(255, 235, 200), MAT.Neon))
	lumiere(plaf, rgb(255, 220, 170), math.max(w, d), 1.3)
	-- vitrines spéciales
	if o.vitrines == "pulls" then
		local PULLS = { rgb(90, 200, 245), ROSE, rgb(200, 40, 50), rgb(40, 140, 80), rgb(30, 60, 160), rgb(255, 150, 210) }
		for sx = -1, 1, 2 do
			for k = 0, 2 do
				local x = sx * (porte / 2 + 2 + k * (largVit - 2) / 3 + 1)
				local c = PULLS[(k + (sx > 0 and 3 or 0)) % 6 + 1]
				deco(P(m, "Pull", Vector3.new(2.4, 2.6, 0.6), L(x, 4.6, fz + 1.2), c, MAT.Fabric))
				for ax = -1, 1, 2 do deco(P(m, "Manche", Vector3.new(0.8, 2.2, 0.6), L(x + ax * 1.6, 4.4, fz + 1.2), c, MAT.Fabric)) end
				deco(P(m, "Motif", Vector3.new(2.42, 0.35, 0.62), L(x, 4.8, fz + 1.2), BLANC, MAT.Fabric))
			end
		end
	end
	-- borne d'emploi devant
	if o.emploi then
		local b = P(D_BORNES, "Borne_" .. o.emploi, Vector3.new(2, 4.4, 1.2), L(w / 2 - 3, 2.2, -d / 2 - 3.5), rgb(40, 140, 80), MAT.SmoothPlastic)
		b:SetAttribute("Emploi", o.emploi); b:SetAttribute("Salaire", o.salaire or 40); b:SetAttribute("Lieu", o.nom)
		local ecran = deco(P(D_BORNES, "Ecran", Vector3.new(1.6, 1.6, 0.2), b.CFrame * CFrame.new(0, 1.2, -0.7), rgb(20, 30, 50), MAT.Neon))
		ecrire(ecran, "💼\n" .. o.emploi .. "\n" .. (o.salaire or 40) .. " $/min", rgb(20, 30, 50), rgb(120, 255, 160))
		local pp = Instance.new("ProximityPrompt"); pp.Name = "Postuler"
		pp.ActionText = "Postuler (" .. (o.salaire or 40) .. " $/min)"; pp.ObjectText = o.emploi
		pp.KeyboardKeyCode = Enum.KeyCode.E; pp.HoldDuration = 0.3; pp.MaxActivationDistance = 10; pp.Parent = b
	end
	m.Parent = o.parent or D_BAT
	return m
end

-- ============ 1. SOL, RUES, TROTTOIRS ============
-- Plan : place centrale (-60..60), rue en carré autour (|x| ou |z| = 72),
-- 4 avenues en croix jusqu'à ±360, boulevard extérieur à ±330 (train à ±375).
local SOLY = 0
P(D_SOL, "Neige", Vector3.new(900, 2, 900), CFrame.new(0, -1, 0), NEIGE, MAT.Snow)
local ASPH = rgb(48, 52, 62)
local function rue(cx, cz, lx, lz)
	P(D_RUES, "Rue", Vector3.new(lx, 0.2, lz), CFrame.new(cx, 0.1, cz), ASPH, MAT.Asphalt)
	-- lignes pointillées
	if lx > lz then
		for x = cx - lx / 2 + 4, cx + lx / 2 - 4, 10 do deco(P(D_RUES, "Ligne", Vector3.new(5, 0.05, 0.5), CFrame.new(x, 0.22, cz), rgb(240, 220, 120))) end
	else
		for z = cz - lz / 2 + 4, cz + lz / 2 - 4, 10 do deco(P(D_RUES, "Ligne", Vector3.new(0.5, 0.05, 5), CFrame.new(cx, 0.22, z), rgb(240, 220, 120))) end
	end
end
local function trottoir(cx, cz, lx, lz)
	P(D_RUES, "Trottoir", Vector3.new(lx, 0.6, lz), CFrame.new(cx, 0.3, cz), rgb(170, 172, 180), MAT.Concrete)
end
-- carré autour de la place
rue(0, -72, 168, 24); rue(0, 72, 168, 24); rue(-72, 0, 24, 120); rue(72, 0, 24, 120)
-- avenues
rue(-222, 0, 276, 24); rue(222, 0, 276, 24); rue(0, -255, 24, 210); rue(0, 222, 24, 276)
-- boulevard extérieur
rue(0, -340, 704, 20); rue(0, 340, 704, 20); rue(-340, 0, 20, 660); rue(340, 0, 20, 660)
-- trottoirs le long des avenues
for _, s in ipairs({ -1, 1 }) do
	trottoir(-222, s * 15, 276, 6); trottoir(222, s * 15, 276, 6)
	trottoir(s * 15, -255, 6, 210); trottoir(s * 15, 222, 6, 276)
	trottoir(0, s * 87, 156, 6); trottoir(s * 87, 0, 6, 156)
end
-- passages piétons
for _, c in ipairs({ { 0, -72, "x" }, { 0, 72, "x" }, { -72, 0, "z" }, { 72, 0, "z" }, { 0, -340, "x" }, { 0, 340, "x" }, { -340, 0, "z" }, { 340, 0, "z" } }) do
	for k = -10, 10, 3 do
		if c[3] == "x" then deco(P(D_RUES, "Pieton", Vector3.new(1.6, 0.06, 8), CFrame.new(c[1] + k + 20, 0.23, c[2]), BLANC))
		else deco(P(D_RUES, "Pieton", Vector3.new(8, 0.06, 1.6), CFrame.new(c[1], 0.23, c[2] + k + 20), BLANC)) end
	end
end
-- lampadaires
for t = 90, 330, 30 do
	for _, s in ipairs({ -1, 1 }) do
		lampadaire(D_DECO, Vector3.new(t, 0.6, s * 16)); lampadaire(D_DECO, Vector3.new(-t, 0.6, s * 16))
		lampadaire(D_DECO, Vector3.new(s * 16, 0.6, t)); if t > 160 then lampadaire(D_DECO, Vector3.new(s * 16, 0.6, -t)) end
	end
end

-- ============ 2. PLACE CENTRALE ============
for ix = -10, 9 do
	for iz = -10, 9 do
		P(D_PLACE, "Pave", Vector3.new(6, 0.4, 6), CFrame.new(ix * 6 + 3, 0.2, iz * 6 + 3), ({ rgb(150, 140, 128), rgb(134, 126, 116), rgb(164, 154, 140) })[(ix * 7 + iz * 3) % 3 + 1], MAT.Cobblestone)
	end
end
-- tapis de neige en bordure
for _, s in ipairs({ -1, 1 }) do
	deco(P(D_PLACE, "BancNeige", Vector3.new(120, 1, 3), CFrame.new(0, 0.5, s * 58.5), NEIGE, MAT.Snow))
end

-- 2a. Le Géant Tabarnouche (statue en pierre, pull bleu glacier)
do
	local base = CFrame.lookAt(Vector3.new(8, 0.4, 14), Vector3.new(8, 0.4, 60)) -- regarde le sud (le spawn)
	local function L(x, y, z) return base * CFrame.new(x, y, z) end
	local PIERRE, PULL = rgb(110, 125, 150), rgb(90, 200, 245)
	local g = Instance.new("Model"); g.Name = "GeantTabarnouche"; g.Parent = D_PLACE
	P(g, "Socle", Vector3.new(18, 2, 18), L(0, 1, 0), rgb(95, 98, 108), MAT.Slate)
	P(g, "Socle2", Vector3.new(14, 5, 14), L(0, 4.5, 0), rgb(125, 128, 138), MAT.Slate)
	for _, a in ipairs({ 0, 90, 180, 270 }) do
		deco(P(g, "Frise", Vector3.new(11, 2.4, 0.4), L(0, 4.5, 0) * CFrame.Angles(0, math.rad(a), 0) * CFrame.new(0, 0, -7.1), rgb(150, 152, 160), MAT.Slate))
	end
	deco(P(g, "NeigeSocle", Vector3.new(14.2, 0.5, 14.2), L(0, 7.2, 0), NEIGE, MAT.Snow))
	local plaque = deco(P(g, "Plaque", Vector3.new(8, 1.8, 0.2), L(0, 4.5, -7.4), rgb(210, 175, 80), MAT.Metal))
	ecrire(plaque, "LE GÉANT TABARNOUCHE", rgb(210, 175, 80), rgb(40, 30, 10))
	for _, sx in ipairs({ -2, 2 }) do P(g, "Jambe", Vector3.new(3.6, 9, 4.4), L(sx, 11.5, 0), PIERRE, MAT.Slate) end
	P(g, "Pull", Vector3.new(12, 12, 6.6), L(0, 22, 0), PULL, MAT.Fabric)
	deco(P(g, "Col", Vector3.new(8, 1.6, 7), L(0, 28.4, 0), PULL:Lerp(BLANC, 0.25), MAT.Fabric))
	for _, dy in ipairs({ 17.5, 25 }) do deco(P(g, "Motif", Vector3.new(12.1, 0.8, 6.7), L(0, dy, 0), BLANC, MAT.Fabric)) end
	for _, sx in ipairs({ -1, 1 }) do
		P(g, "Bras", Vector3.new(3.8, 11, 4.2), L(sx * 7.9, 21.5, 0), PULL, MAT.Fabric)
		P(g, "Main", Vector3.new(3.4, 2.6, 3.8), L(sx * 7.9, 14.7, 0), PIERRE, MAT.Slate)
	end
	P(g, "Tete", Vector3.new(8, 11, 7), L(0, 34.5, 0), PIERRE, MAT.Slate)
	P(g, "Nez", Vector3.new(2, 4.6, 1.8), L(0, 34, -4.2), PIERRE:Lerp(NOIR, 0.1), MAT.Slate)
	P(g, "Sourcils", Vector3.new(7.2, 1.3, 1.2), L(0, 36.8, -3.9), PIERRE:Lerp(NOIR, 0.15), MAT.Slate)
	P(g, "Bouche", Vector3.new(3.6, 0.6, 0.4), L(0, 30.8, -3.6), rgb(60, 70, 90), MAT.Slate)
	P(g, "Tuque", Vector3.new(8.6, 4, 7.6), L(0, 41.6, 0), rgb(25, 60, 160), MAT.Fabric)
	deco(P(g, "Rebord", Vector3.new(8.8, 1.3, 7.8), L(0, 40, 0), BLANC, MAT.Fabric))
	P(g, "Pompon", Vector3.new(3.2, 3.2, 3.2), L(0, 44.8, 0), BLANC, MAT.Fabric, BALL)
	local fl = deco(P(g, "FleurDeLys", Vector3.new(3, 3, 0.2), L(0, 41.8, -3.9), rgb(25, 60, 160)))
	ecrire(fl, "⚜", rgb(25, 60, 160), BLANC)
	for _, sx in ipairs({ -1, 1 }) do
		local spot = deco(P(g, "Projecteur", Vector3.new(1.2, 1.2, 1.2), L(sx * 8, 7.8, -8), rgb(30, 30, 40), MAT.Metal))
		local sl = Instance.new("SpotLight"); sl.Face = Enum.NormalId.Top; sl.Angle = 55; sl.Range = 45; sl.Brightness = 3; sl.Color = CYAN; sl.Parent = spot
	end
end

-- 2b. Grande roue néon (coin nord-ouest de la place)
do
	local R = 28
	local X0, Z0 = -34, -36
	local C = Vector3.new(X0, R + 7, Z0)
	local roue = Instance.new("Model"); roue.Name = "RoueNeon"; roue:SetAttribute("Rayon", R); roue.Parent = D_PLACE
	local tourne = Instance.new("Model"); tourne.Name = "Roue"; tourne.Parent = roue
	local hub = P(tourne, "Hub", Vector3.new(9, 5, 5), CFrame.new(C) * CFrame.Angles(0, math.pi / 2, 0), rgb(240, 240, 255), MAT.Neon, CYL)
	tourne.PrimaryPart = hub
	local COUL = { ROSE, CYAN, MAUVE }
	for _, dz in ipairs({ -3.2, 3.2 }) do
		local N = 40
		for i = 0, N - 1 do
			local a = i / N * math.pi * 2
			deco(P(tourne, "Jante", Vector3.new(2 * math.pi * R / N + 0.3, 0.9, 0.9), CFrame.new(C + Vector3.new(math.cos(a) * R, math.sin(a) * R, dz)) * CFrame.Angles(0, 0, a + math.pi / 2), COUL[i % 3 + 1], MAT.Neon))
		end
		for i = 0, 15 do
			local a = i / 16 * math.pi * 2
			deco(P(tourne, "Rayon", Vector3.new(R, 0.5, 0.5), CFrame.new(C + Vector3.new(math.cos(a) * R / 2, math.sin(a) * R / 2, dz)) * CFrame.Angles(0, 0, a), i % 2 == 0 and CYAN or MAUVE, MAT.Neon))
		end
	end
	lumiere(hub, ROSE, 70, 2.5)
	for _, sx in ipairs({ -1, 1 }) do
		for _, dz in ipairs({ -5, 5 }) do
			local bas = Vector3.new(X0 + sx * R * 0.55, 0.4, Z0 + dz)
			local haut = C + Vector3.new(0, 0, dz)
			P(roue, "Pied", Vector3.new(1.6, 1.6, (haut - bas).Magnitude), CFrame.lookAt((bas + haut) / 2, haut), rgb(70, 75, 95), MAT.Metal)
		end
	end
	P(roue, "Quai", Vector3.new(16, 1.2, 10), CFrame.new(X0, 0.6, Z0 + 10), rgb(90, 95, 110), MAT.Concrete)
	local cab = Instance.new("Folder"); cab.Name = "Cabines"; cab.Parent = roue
	for i = 0, 15 do
		local a = i / 16 * math.pi * 2
		local c = deco(P(cab, "Cabine", Vector3.new(4, 3.4, 3.4), CFrame.new(C + Vector3.new(math.cos(a) * R, math.sin(a) * R - 2.6, 0)), COUL[i % 3 + 1]))
		c:SetAttribute("Angle", a)
	end
	local s = Instance.new("Script"); s.Name = "TourneRoue"
	s.Source = [==[
local RunService = game:GetService("RunService")
local roue = script.Parent
local tourne = roue:WaitForChild("Roue")
local R = roue:GetAttribute("Rayon")
local depart = tourne:GetPivot()
local centre = depart.Position
local cab = roue:WaitForChild("Cabines"):GetChildren()
local theta, acc = 0, 0
RunService.Heartbeat:Connect(function(dt)
	theta += dt * 0.07
	acc += dt
	if acc < 1 / 20 then return end
	acc = 0
	tourne:PivotTo(CFrame.Angles(0, 0, theta) * (depart - centre) + centre)
	for _, c in ipairs(cab) do
		local a = c:GetAttribute("Angle") + theta
		c.CFrame = CFrame.new(centre + Vector3.new(math.cos(a) * R, math.sin(a) * R - 2.6, 0))
	end
end)
]==]
	s.Parent = roue
end

-- 2c. Grand sapin + cadeaux (coin nord-est)
sapin(D_PLACE, Vector3.new(36, 0.4, -34), 44, true)
for i = 0, 9 do
	local a = i / 10 * math.pi * 2
	local c = P(D_PLACE, "Cadeau", Vector3.new(3, 2.4 + (i % 3), 3), CFrame.new(36 + math.cos(a) * 14, 1.6 + (i % 3) / 2, -34 + math.sin(a) * 14) * CFrame.Angles(0, a, 0), ({ rgb(210, 40, 50), rgb(40, 140, 80), BLEU_QC, OR })[i % 4 + 1])
	deco(P(D_PLACE, "Ruban", Vector3.new(3.1, c.Size.Y + 0.1, 0.5), c.CFrame, BLANC))
end

-- 2d. Scène de spectacle (côté est)
do
	local base = CFrame.lookAt(Vector3.new(46, 0.4, 10), Vector3.new(0, 0.4, 10))
	local function L(x, y, z) return base * CFrame.new(x, y, z) end
	local sc = Instance.new("Model"); sc.Name = "Scene"; sc.Parent = D_PLACE
	P(sc, "Plateforme", Vector3.new(26, 3, 14), L(0, 1.5, 0), rgb(40, 40, 48), MAT.Wood)
	for _, sx in ipairs({ -12, 12 }) do for _, sz in ipairs({ -6, 6 }) do P(sc, "Truss", Vector3.new(1, 16, 1), L(sx, 8, sz), rgb(150, 150, 160), MAT.DiamondPlate) end end
	P(sc, "TrussHaut", Vector3.new(26, 1, 1), L(0, 16, -6), rgb(150, 150, 160), MAT.DiamondPlate)
	P(sc, "TrussHaut", Vector3.new(26, 1, 1), L(0, 16, 6), rgb(150, 150, 160), MAT.DiamondPlate)
	local ecran = deco(P(sc, "Ecran", Vector3.new(18, 8, 0.4), L(0, 9, 6), rgb(20, 20, 40), MAT.Neon))
	ecrire(ecran, "🎄 SAINT-TABARNOUCHE EN FÊTE 🎄", rgb(20, 20, 60), rgb(255, 220, 120))
	for k = 0, 5 do
		local sp = deco(P(sc, "Spot", Vector3.new(1, 1, 1), L(-10 + k * 4, 15.4, -6), ({ ROSE, CYAN, MAUVE })[k % 3 + 1], MAT.Neon))
		local sl = Instance.new("SpotLight"); sl.Face = Enum.NormalId.Bottom; sl.Range = 24; sl.Brightness = 3; sl.Angle = 40; sl.Color = sp.Color; sl.Parent = sp
	end
end

-- 2e. Marché de Noël : chalets en bois
local function chalet(pos, regarde, texte)
	local cf = CFrame.lookAt(pos, Vector3.new(regarde.X, pos.Y, regarde.Z))
	local function L(x, y, z) return cf * CFrame.new(x, y, z) end
	local m = Instance.new("Model"); m.Name = "Chalet"; m.Parent = D_PLACE
	P(m, "Plancher", Vector3.new(9, 0.4, 7), L(0, 0.2, 0), rgb(85, 52, 30), MAT.WoodPlanks)
	P(m, "MurArriere", Vector3.new(9, 6.5, 0.5), L(0, 3.4, 3.2), rgb(120, 78, 45), MAT.WoodPlanks)
	for sx = -1, 1, 2 do P(m, "MurCote", Vector3.new(0.5, 6.5, 7), L(sx * 4.25, 3.4, 0), rgb(120, 78, 45), MAT.WoodPlanks) end
	P(m, "Comptoir", Vector3.new(8, 2.8, 1), L(0, 1.6, -3), rgb(85, 52, 30), MAT.Wood)
	for s = -1, 1, 2 do
		local t = P(m, "Toit", Vector3.new(10, 0.4, 5.2), L(0, 7.6, s * 2) * CFrame.Angles(math.rad(-s * 28), 0, 0), rgb(178, 36, 36), MAT.Metal)
		deco(P(m, "Neige", Vector3.new(10.1, 0.35, 4.8), t.CFrame * CFrame.new(0, 0.35, 0), NEIGE, MAT.Snow))
	end
	local ens = deco(P(m, "Enseigne", Vector3.new(7, 1.5, 0.2), L(0, 6.9, -3.6), rgb(85, 52, 30)))
	ecrire(ens, texte, rgb(85, 52, 30), rgb(255, 225, 150))
	guirlande(m, L(-4.5, 6.2, -3.9).Position, L(4.5, 6.2, -3.9).Position, 10, 0.6)
	local lp = deco(P(m, "Lampe", Vector3.new(0.6, 0.6, 0.6), L(0, 5.6, -1), rgb(255, 225, 160), MAT.Neon, BALL))
	lumiere(lp, rgb(255, 200, 130), 14, 1.4)
	for k = -2, 2 do deco(P(m, "Article", Vector3.new(0.8, 0.8, 0.8), L(k * 1.4, 3.4, -3), ({ rgb(200, 140, 60), rgb(120, 70, 40), BLANC, rgb(210, 40, 50), OR })[(k + 3) % 5 + 1])) end
end
local KIOSQUES = { "🍁 Tire d'érable", "☕ Chocolat chaud", "🧶 Tuques", "🍩 Beignes", "🍟 Poutine", "🍪 Biscuits", "🕯️ Bougies", "🎁 Cadeaux" }
for i = 0, 3 do chalet(Vector3.new(-48, 0.4, 2 + i * 13), Vector3.new(0, 0, 2 + i * 13), KIOSQUES[i + 1]) end
for i = 0, 3 do chalet(Vector3.new(-16 + i * 13, 0.4, 50), Vector3.new(-16 + i * 13, 0, 0), KIOSQUES[i + 5]) end
-- bonshommes et bancs
bonhomme(D_PLACE, Vector3.new(-14, 0.4, 30)); bonhomme(D_PLACE, Vector3.new(30, 0.4, 36))
for _, x in ipairs({ -22, 22 }) do
	P(D_PLACE, "Banc", Vector3.new(6, 0.6, 2), CFrame.new(x, 2, 24), rgb(120, 78, 45), MAT.Wood)
	P(D_PLACE, "Dossier", Vector3.new(6, 2, 0.4), CFrame.new(x, 3, 25), rgb(120, 78, 45), MAT.Wood)
end
for _, p in ipairs({ { -56, -56 }, { 56, -56 }, { -56, 56 }, { 56, 56 }, { 0, 56 }, { -56, 0 } }) do lampadaire(D_PLACE, Vector3.new(p[1], 0.4, p[2])) end

-- ============ 3. HÔTEL DE VILLE À DÔME (nord de la place) ============
do
	local base = CFrame.lookAt(Vector3.new(0, 0, -122), Vector3.new(0, 0, 0))
	local function L(x, y, z) return base * CFrame.new(x, y, z) end
	local m = Instance.new("Model"); m.Name = "HotelDeVille"; m.Parent = D_BAT
	local BRIQUE, PIERRE = rgb(150, 70, 55), rgb(200, 196, 186)
	local w, d, h = 100, 50, 28
	P(m, "Corps", Vector3.new(w, h, d), L(0, h / 2, 0), BRIQUE, MAT.Brick)
	P(m, "Socle", Vector3.new(w + 2, 3, d + 2), L(0, 1.5, 0), PIERRE, MAT.Concrete)
	P(m, "Corniche", Vector3.new(w + 3, 2, d + 3), L(0, h + 1, 0), PIERRE, MAT.Concrete)
	deco(P(m, "NeigeToit", Vector3.new(w, 0.6, d), L(0, h + 2.3, 0), NEIGE, MAT.Snow))
	-- portique à colonnes + fronton
	P(m, "Portique", Vector3.new(36, 2, 12), L(0, h - 4, -d / 2 - 6), PIERRE, MAT.Concrete)
	for k = 0, 5 do P(m, "Colonne", Vector3.new(h - 8, 2.6, 2.6), L(-15 + k * 6, (h - 8) / 2 + 3, -d / 2 - 10) * CFrame.Angles(0, 0, math.rad(90)), PIERRE, MAT.Marble, CYL) end
	for sx = -1, 1, 2 do
		W(m, "Fronton", Vector3.new(4, 8, 19), L(sx * 9.5, h + 1, -d / 2 - 9) * CFrame.Angles(0, sx < 0 and math.pi / 2 or -math.pi / 2, 0), PIERRE, MAT.Concrete)
	end
	local cour = deco(P(m, "Couronne", Vector3.new(0.6, 5, 5), L(0, h + 0.5, -d / 2 - 12.2) * CFrame.Angles(0, math.rad(90), 0), rgb(30, 110, 55), MAT.Grass, CYL))
	deco(P(m, "Noeud", Vector3.new(2, 1.2, 0.5), cour.CFrame * CFrame.new(0, -2.4, 0) * CFrame.Angles(0, math.rad(-90), 0), rgb(210, 40, 50)))
	-- marches
	for k = 0, 4 do P(m, "Marche", Vector3.new(30, 0.6, 2), L(0, 0.3 + k * 0.6, -d / 2 - 22 + k * 2), PIERRE, MAT.Concrete) end
	P(m, "Palier", Vector3.new(36, 3, 12), L(0, 1.5, -d / 2 - 6 - 4), PIERRE, MAT.Concrete)
	-- porte et fenêtres
	local porte = deco(P(m, "Porte", Vector3.new(7, 10, 0.4), L(0, 8, -d / 2 - 0.2), rgb(70, 45, 30), MAT.Wood))
	lumiere(porte, rgb(255, 210, 150), 16, 1.2)
	for _, sx in ipairs({ -1, 1 }) do
		for k = 0, 3 do
			for r = 0, 1 do
				local f = deco(P(m, "Fenetre", Vector3.new(4, 6, 0.3), L(sx * (24 + k * 7), 8 + r * 11, -d / 2 - 0.2), VITRE, MAT.Neon))
				f.Transparency = 0.1
				deco(P(m, "Cadre", Vector3.new(5, 0.6, 0.8), L(sx * (24 + k * 7), 4.6 + r * 11, -d / 2 - 0.4), PIERRE))
			end
		end
	end
	-- guirlandes vertes avec noeuds rouges
	for k = -48, 46, 6 do
		local g = deco(P(m, "Feston", Vector3.new(6, 1, 1), L(k + 3, h - 2, -d / 2 - 0.6), rgb(30, 110, 55), MAT.Grass))
		deco(P(m, "Noeud", Vector3.new(1.2, 1.2, 0.6), L(k, h - 1.6, -d / 2 - 1.1), rgb(210, 40, 50)))
	end
	guirlande(m, L(-w / 2, h + 2, -d / 2 - 1.6).Position, L(w / 2, h + 2, -d / 2 - 1.6).Position, 70, 0.2)
	-- tambour + dôme + lanterne
	P(m, "Tambour", Vector3.new(14, 26, 26), L(0, h + 8, 0) * CFrame.Angles(0, 0, math.rad(90)), PIERRE, MAT.Concrete, CYL)
	for k = 0, 11 do
		local a = k / 12 * math.pi * 2
		local f = deco(P(m, "FenetreDome", Vector3.new(0.3, 5, 2.6), L(math.cos(a) * 13.1, h + 9, math.sin(a) * 13.1) * CFrame.Angles(0, -a, 0), VITRE, MAT.Neon))
	end
	P(m, "Dome", Vector3.new(26, 26, 26), L(0, h + 15, 0), rgb(160, 168, 182), MAT.Metal, BALL)
	deco(P(m, "NeigeDome", Vector3.new(22, 22, 22), L(0, h + 18.5, 0), NEIGE, MAT.Snow, BALL))
	P(m, "Lanterne", Vector3.new(6, 5, 5), L(0, h + 30, 0) * CFrame.Angles(0, 0, math.rad(90)), PIERRE, MAT.Concrete, CYL)
	P(m, "Pointe", Vector3.new(0.6, 6, 0.6), L(0, h + 35, 0), OR, MAT.Metal)
	local horloge = deco(P(m, "Horloge", Vector3.new(0.4, 6, 6), L(0, h - 9, -d / 2 - 12.4) * CFrame.Angles(0, math.rad(90), 0), BLANC, MAT.SmoothPlastic, CYL))
	-- drapeaux du Québec
	mat(m, L(-20, h + 2, -d / 2 + 2).Position, 14, 5)
	mat(m, L(20, h + 2, -d / 2 + 2).Position, 14, 5)
	mat(m, L(-14, h + 18, 0).Position, 10, 4)
	local ens = deco(P(m, "Enseigne", Vector3.new(30, 3, 0.4), L(0, h - 4, -d / 2 - 12.3), PIERRE))
	ecrire(ens, "HÔTEL DE VILLE", PIERRE, rgb(60, 40, 30))
	P(m, "Plancher", Vector3.new(w - 2, 0.4, d - 2), L(0, 3.2, 0), rgb(180, 150, 110), MAT.WoodPlanks)
	local bureau = P(m, "BureauDuMaire", Vector3.new(10, 3.4, 4), L(0, 5, 14), rgb(100, 60, 35), MAT.Wood)
	bureau:SetAttribute("Emploi", "Secrétaire du Maire")
end

-- ============ 4. COMMERCES AUTOUR DE LA PLACE ============
-- côté est (regardent la place, x = 106)
batiment({ nom = "BoutiqueCrisstement", enseigne = "Boutique Crisstement", pos = Vector3.new(106, 0.6, -46), face = Vector3.new(0, 0, -46), w = 40, d = 30, h = 20, mur = rgb(150, 40, 45), toit = "plat", enseigneFond = rgb(170, 30, 40), vitrines = "pulls", auventCouleur = rgb(40, 140, 80) })
batiment({ nom = "McTabar", enseigne = "🍔 McTabar", pos = Vector3.new(106, 0.6, 34), face = Vector3.new(0, 0, 34), w = 36, d = 30, h = 16, mur = rgb(150, 145, 138), murMat = MAT.Cobblestone, toit = "pente", toitCouleur = rgb(28, 52, 110), enseigneFond = rgb(120, 70, 35), emploi = "Chef McTabar", salaire = 45 })
batiment({ nom = "PoutineDOr", enseigne = "🍟 Poutine d'Or", pos = Vector3.new(86, 0.6, -112), face = Vector3.new(86, 0, 0), w = 34, d = 28, h = 16, mur = rgb(232, 214, 176), murMat = MAT.WoodPlanks, toit = "pente", toitCouleur = rgb(178, 36, 36), enseigneFond = rgb(200, 150, 30), enseigneTexte = rgb(60, 30, 10), emploi = "Maître Poutine d'Or", salaire = 55 })
-- côté ouest
batiment({ nom = "Tabarco", enseigne = "🛒 TABARCO", pos = Vector3.new(-110, 0.6, -44), face = Vector3.new(0, 0, -44), w = 46, d = 34, h = 16, mur = rgb(40, 80, 150), toit = "plat", enseigneFond = rgb(200, 40, 50), auventCouleur = BLEU_QC, emploi = "Caissier Tabarco", salaire = 40 })
batiment({ nom = "BistroDeCath", enseigne = "🌭 Bistro de Cath", pos = Vector3.new(-106, 0.6, 32), face = Vector3.new(0, 0, 32), w = 30, d = 26, h = 15, mur = rgb(125, 82, 48), murMat = MAT.WoodPlanks, toit = "pente", toitCouleur = rgb(36, 92, 60), enseigneFond = rgb(40, 100, 60) })
batiment({ nom = "Depanneur", enseigne = "🏪 Dépanneur", pos = Vector3.new(-86, 0.6, -112), face = Vector3.new(-86, 0, 0), w = 30, d = 24, h = 14, mur = rgb(238, 236, 228), murMat = MAT.WoodPlanks, toit = "pente", toitCouleur = rgb(55, 58, 64), enseigneFond = rgb(30, 60, 140) })
-- côté sud (de part et d'autre de l'avenue)
batiment({ nom = "CabaneASucre", enseigne = "🍁 Cabane à Sucre", pos = Vector3.new(-48, 0.6, 108), face = Vector3.new(-48, 0, 0), w = 40, d = 30, h = 14, mur = rgb(125, 82, 48), murMat = MAT.Wood, toit = "pente", toitCouleur = rgb(178, 36, 36), enseigneFond = rgb(120, 60, 20), emploi = "Sucrier", salaire = 45 })
batiment({ nom = "ChezMikeMotoneige", enseigne = "🛷 Motoneiges Ti-Coune", pos = Vector3.new(48, 0.6, 110), face = Vector3.new(48, 0, 0), w = 44, d = 34, h = 16, mur = rgb(60, 64, 76), murMat = MAT.Metal, toit = "plat", enseigneFond = rgb(255, 120, 20), enseigneTexte = NOIR, emploi = "Vendeur de motoneiges", salaire = 50 })

-- ============ 5. GROS BÂTIMENTS LE LONG DES AVENUES ============
-- 5a. Caserne (avenue est, côté nord)
do
	local m = batiment({ nom = "Caserne", enseigne = "🚒 CASERNE DE POMPIERS", pos = Vector3.new(190, 0.6, -46), face = Vector3.new(190, 0, 0), w = 56, d = 40, h = 20, mur = rgb(170, 40, 40), toit = "plat", enseigneFond = rgb(240, 240, 240), enseigneTexte = rgb(170, 30, 30), auvent = false, emploi = "Pompier", salaire = 60 })
	-- camion de pompier devant
	local base = CFrame.new(190, 0.6, -24) * CFrame.Angles(0, math.rad(90), 0)
	P(m, "Camion", Vector3.new(7, 5, 18), base * CFrame.new(0, 3.4, 0), rgb(210, 30, 30), MAT.Metal)
	P(m, "Echelle", Vector3.new(1.6, 0.6, 16), base * CFrame.new(0, 6.2, 0.5), rgb(200, 200, 210), MAT.DiamondPlate)
	for _, sx in ipairs({ -3.6, 3.6 }) do for _, sz in ipairs({ -6, 6 }) do P(m, "Roue", Vector3.new(1.4, 3, 3), base * CFrame.new(sx, 1.5, sz), NOIR, MAT.Rubber, CYL) end end
	local gyro = deco(P(m, "Gyrophare", Vector3.new(4, 0.6, 1), base * CFrame.new(0, 6.2, -7.6), rgb(255, 40, 40), MAT.Neon))
	lumiere(gyro, rgb(255, 40, 40), 20, 2)
end
-- 5b. Usine du Père Noël (avenue ouest, côté nord)
do
	local m = batiment({ nom = "UsinePereNoel", enseigne = "🎅 USINE DU PÈRE NOËL", pos = Vector3.new(-200, 0.6, -52), face = Vector3.new(-200, 0, 0), w = 70, d = 50, h = 22, mur = rgb(200, 40, 50), toit = "pente", toitCouleur = rgb(40, 140, 80), enseigneFond = rgb(40, 140, 80), auventCouleur = rgb(40, 140, 80), emploi = "Lutin de l'Usine", salaire = 50 })
	-- bandes de sucre d'orge
	for k = 0, 6 do deco(P(m, "SucreOrge", Vector3.new(1.4, 22, 1.4), CFrame.new(-235 + k * 11.6, 11.6, -27.2), k % 2 == 0 and BLANC or rgb(220, 40, 50))) end
	-- convoyeur de cadeaux à l'intérieur
	P(m, "Convoyeur", Vector3.new(50, 2, 5), CFrame.new(-200, 2, -60), rgb(60, 60, 70), MAT.DiamondPlate)
	for k = 0, 8 do P(m, "CadeauUsine", Vector3.new(2.4, 2.4, 2.4), CFrame.new(-222 + k * 5.5, 4.2, -60), ({ rgb(210, 40, 50), rgb(40, 140, 80), OR, BLEU_QC })[k % 4 + 1]) end
end
-- 5c. Aréna de hockey (quartier nord-ouest)
do
	local m = Instance.new("Model"); m.Name = "Arena"; m.Parent = D_BAT
	local cx, cz = -200, -200
	P(m, "Murs", Vector3.new(110, 16, 70), CFrame.new(cx, 8, cz), rgb(170, 175, 190), MAT.Concrete)
	P(m, "Voute", Vector3.new(110, 70, 70), CFrame.new(cx, 14, cz), rgb(200, 205, 215), MAT.Metal, CYL)
	local ens = deco(P(m, "Enseigne", Vector3.new(40, 6, 0.6), CFrame.new(cx, 22, cz + 35.5), rgb(30, 50, 120)))
	ecrire(ens, "🏒 ARÉNA DE HOCKEY", rgb(30, 50, 120), BLANC, Enum.NormalId.Back)
	for k = -40, 40, 10 do
		local f = deco(P(m, "Fenetre", Vector3.new(6, 3, 0.3), CFrame.new(cx + k, 10, cz + 35.2), VITRE, MAT.Neon))
	end
	lumiere(ens, BLANC, 30, 1.5)
end
-- 5d. Wallmarteau (quartier sud-est)
do
	local m = batiment({ nom = "Wallmarteau", enseigne = "🔨 WALLMARTEAU", pos = Vector3.new(200, 0.6, 90), face = Vector3.new(200, 0, 0), w = 90, d = 60, h = 22, mur = rgb(220, 222, 228), murMat = MAT.Concrete, toit = "plat", enseigneFond = rgb(0, 80, 180), enseigneTexte = rgb(255, 200, 40), auventCouleur = rgb(0, 80, 180), emploi = "Commis Wallmarteau", salaire = 42 })
	deco(P(m, "BandeBleue", Vector3.new(90, 3, 0.4), CFrame.new(200, 18, 59.6), rgb(0, 80, 180)))
	local slog = deco(P(m, "Slogan", Vector3.new(36, 2.4, 0.3), CFrame.new(200, 18, 59.3), rgb(0, 80, 180)))
	slog.CFrame = CFrame.lookAt(slog.Position, Vector3.new(200, 18, 0))
	ecrire(slog, "Des prix qui cognent! 🔨", rgb(0, 80, 180), BLANC)
	-- stationnement
	for k = -4, 4 do deco(P(m, "LigneStationnement", Vector3.new(0.4, 0.05, 10), CFrame.new(200 + k * 9, 0.25, 40), BLANC)) end
	P(D_RUES, "Stationnement", Vector3.new(90, 0.2, 24), CFrame.new(200, 0.1, 40), ASPH, MAT.Asphalt)
end
-- 5e. Gare du Centre-Ville (avenue sud, près du boulevard)
do
	local m = batiment({ nom = "Gare", enseigne = "🚂 GARE DU CENTRE-VILLE", pos = Vector3.new(-40, 0.6, 300), face = Vector3.new(0, 0, 300), w = 50, d = 30, h = 18, mur = rgb(120, 60, 45), toit = "pente", toitCouleur = rgb(40, 60, 90), enseigneFond = rgb(40, 60, 90), emploi = "Conducteur Train Macaroni", salaire = 50 })
	local quai = P(m, "Quai", Vector3.new(60, 1.4, 8), CFrame.new(-40, 0.7, 362), rgb(150, 150, 158), MAT.Concrete)
	local navette = P(D_BORNES, "Navette_Aeroport", Vector3.new(2, 4.4, 1.2), CFrame.new(-10, 2.8, 282), rgb(30, 90, 200))
	navette:SetAttribute("Destination", "Aéroport")
	local pp = Instance.new("ProximityPrompt"); pp.Name = "Navette"; pp.ActionText = "Aller à l'aéroport"; pp.ObjectText = "Navette de l'aéroport"; pp.KeyboardKeyCode = Enum.KeyCode.E; pp.Parent = navette
end
-- 5f. Piste de ski (coin sud-ouest)
do
	local m = Instance.new("Model"); m.Name = "PisteDeSki"; m.Parent = D_BAT
	W(m, "Pente", Vector3.new(80, 60, 150), CFrame.new(-230, 30, 220) * CFrame.Angles(0, 0, 0), NEIGE, MAT.Snow)
	P(m, "Sommet", Vector3.new(80, 60, 30), CFrame.new(-230, 30, 310), NEIGE, MAT.Snow)
	for k = 0, 5 do
		P(m, "PoteauTelesiege", Vector3.new(1.2, 64 * k / 5 + 14, 1.2), CFrame.new(-185, (64 * k / 5 + 14) / 2, 150 + k * 32), rgb(80, 80, 90), MAT.Metal)
	end
	for k = 0, 10 do sapin(m, Vector3.new(-275 + (k % 2) * 6, 0, 150 + k * 15), 14, false) end
	batiment({ nom = "ChaletDuSki", enseigne = "⛷️ Piste de ski Tabarnouche", pos = Vector3.new(-230, 0.6, 128), face = Vector3.new(-230, 0, 60), w = 34, d = 22, h = 14, mur = rgb(125, 82, 48), murMat = MAT.Wood, toit = "pente", toitCouleur = rgb(178, 36, 36), enseigneFond = rgb(30, 60, 140), emploi = "Moniteur de ski", salaire = 45 })
end

-- ============ 6. MAISONS QUÉBÉCOISES (le long des avenues) ============
local MURS = { { rgb(125, 82, 48), MAT.WoodPlanks }, { rgb(160, 152, 140), MAT.Cobblestone }, { rgb(40, 80, 150), MAT.WoodPlanks }, { rgb(238, 236, 228), MAT.WoodPlanks }, { rgb(232, 214, 176), MAT.WoodPlanks }, { rgb(150, 38, 36), MAT.WoodPlanks } }
local TOITS = { rgb(178, 36, 36), rgb(36, 92, 60), rgb(55, 58, 64), rgb(28, 52, 110) }
local nMaison = 0
local function maison(pos, face)
	nMaison += 1
	local st = MURS[nMaison % #MURS + 1]
	local w, d, h = 18 + (nMaison % 3) * 3, 16, 12 + (nMaison % 2) * 4
	local base = CFrame.lookAt(pos, Vector3.new(face.X, pos.Y, face.Z))
	local function L(x, y, z) return base * CFrame.new(x, y, z) end
	local m = Instance.new("Model"); m.Name = "Maison" .. nMaison; m.Parent = D_MAISONS
	P(m, "Corps", Vector3.new(w, h, d), L(0, h / 2, 0), st[1], st[2])
	P(m, "Soubassement", Vector3.new(w + 0.4, 1.6, d + 0.4), L(0, 0.8, 0), rgb(150, 145, 138), MAT.Cobblestone)
	toitPente(m, L(0, h, 0), w, d, 6, TOITS[nMaison % #TOITS + 1], st[1], st[2])
	deco(P(m, "Porte", Vector3.new(3.4, 6.5, 0.3), L(0, 3.8, -d / 2 - 0.1), rgb(70, 40, 25), MAT.Wood))
	deco(P(m, "Couronne", Vector3.new(0.4, 2, 2), L(0, 5.5, -d / 2 - 0.4) * CFrame.Angles(0, math.rad(90), 0), rgb(30, 110, 55), MAT.Grass, CYL))
	for _, sx in ipairs({ -1, 1 }) do
		for r = 0, (h > 13 and 1 or 0) do
			local f = deco(P(m, "Fenetre", Vector3.new(3, 3.6, 0.3), L(sx * w / 3.2, 4.5 + r * 6, -d / 2 - 0.1), VITRE, MAT.Neon))
			f.Transparency = 0.1
			deco(P(m, "Appui", Vector3.new(3.8, 0.4, 0.8), L(sx * w / 3.2, 2.5 + r * 6, -d / 2 - 0.4), NEIGE, MAT.Snow))
		end
	end
	P(m, "Perron", Vector3.new(6, 1.2, 3), L(0, 0.6, -d / 2 - 1.5), rgb(120, 80, 50), MAT.WoodPlanks)
	guirlande(m, L(-w / 2, h - 0.4, -d / 2 - 0.4).Position, L(w / 2, h - 0.4, -d / 2 - 0.4).Position, math.floor(w / 1.5), 0.8)
	local che = P(m, "Cheminee", Vector3.new(2.2, 9, 2.2), L(w / 2 - 2.5, h + 4, d / 4), rgb(150, 145, 138), MAT.Cobblestone)
	local f = Instance.new("Smoke"); f.Size = 2; f.RiseVelocity = 3; f.Opacity = 0.12; f.Parent = che
	sapin(D_DECO, L(w / 2 + 4, 0, -d / 2 + 2).Position, 9, false)
end
-- avenue sud (x = 0) : de z 140 à 260
for z = 150, 260, 28 do maison(Vector3.new(-34, 0.6, z), Vector3.new(0, 0, z)); maison(Vector3.new(34, 0.6, z), Vector3.new(0, 0, z)) end
-- avenue nord : z -150 à -260 côté est (l'ouest a l'aréna)
for z = -172, -290, -28 do maison(Vector3.new(34, 0.6, z), Vector3.new(0, 0, z)) end
-- avenue est : x 260 à 320
for x = 262, 318, 28 do maison(Vector3.new(x, 0.6, -32), Vector3.new(x, 0, 0)); maison(Vector3.new(x, 0.6, 32), Vector3.new(x, 0, 0)) end
-- avenue ouest : x -150 à -320, côté sud
for x = -150, -320, -28 do maison(Vector3.new(x, 0.6, 32), Vector3.new(x, 0, 0)) end

-- ============ 7. GRATTE-CIEL AU FOND (nord, derrière le boulevard) ============
do
	local VIT = { rgb(255, 215, 140), rgb(140, 200, 255), rgb(255, 235, 200) }
	for x = -400, 400, 40 do
		local w = 24 + rnd() * 10
		local h = 70 + rnd() * 110
		local z = -385 - rnd() * 30
		local t = P(D_DECO, "GratteCiel", Vector3.new(w, h, w), CFrame.new(x, h / 2, z), rgb(28, 34, 58), MAT.Glass)
		t.CastShadow = false
		local c = VIT[math.floor(rnd() * 3) + 1]
		for yy = 8, h - 4, 7 do
			if rnd() > 0.25 then deco(P(D_DECO, "Fenetres", Vector3.new(w - 3, 1.6, 0.3), CFrame.new(x, yy, z + w / 2 + 0.1), c, MAT.Neon)).Transparency = 0.25 end
		end
		if rnd() > 0.5 then
			deco(P(D_DECO, "Antenne", Vector3.new(0.5, 14, 0.5), CFrame.new(x, h + 7, z), rgb(60, 60, 70), MAT.Metal))
			deco(P(D_DECO, "Balise", Vector3.new(1, 1, 1), CFrame.new(x, h + 14.5, z), rgb(255, 40, 40), MAT.Neon, BALL))
		end
	end
end

-- ============ 8. FORÊT ENNEIGÉE (bords de la map) ============
for k = 1, 120 do
	local cote = k % 4
	local t = rnd() * 760 - 380
	local pos
	if cote == 0 then pos = Vector3.new(t, 0, 400 + rnd() * 40)
	elseif cote == 1 then pos = Vector3.new(-400 - rnd() * 40, 0, t)
	elseif cote == 2 then pos = Vector3.new(400 + rnd() * 40, 0, t)
	else pos = Vector3.new(t, 0, -440 - rnd() * 20) end
	sapin(D_DECO, pos, 14 + rnd() * 16, false)
end

-- ============ 9. DÉNEIGEUSES ORANGE ============
local function deneigeuse(x, z, angle)
	local base = CFrame.new(x, 0.2, z) * CFrame.Angles(0, math.rad(angle), 0)
	local function L(dx, dy, dz) return base * CFrame.new(dx, dy, dz) end
	local O = rgb(255, 120, 20)
	local d = Instance.new("Model"); d.Name = "Deneigeuse"; d.Parent = D_DECO
	P(d, "Chassis", Vector3.new(6, 2, 12), L(0, 2.5, 0), O, MAT.Metal)
	P(d, "Cabine", Vector3.new(5.6, 4.5, 4.5), L(0, 5.7, 1.5), O, MAT.Metal)
	deco(P(d, "Vitre", Vector3.new(5, 2.2, 0.2), L(0, 6.6, -0.8), rgb(140, 190, 230), MAT.Glass))
	P(d, "Moteur", Vector3.new(5, 2.6, 4), L(0, 4.6, -3.8), O, MAT.Metal)
	for _, sx in ipairs({ -3.2, 3.2 }) do for _, sz in ipairs({ -3.5, 3.5 }) do P(d, "Roue", Vector3.new(1.6, 3.6, 3.6), L(sx, 1.8, sz), NOIR, MAT.Rubber, CYL) end end
	P(d, "Lame", Vector3.new(9, 3, 0.8), L(0, 1.8, -7.6) * CFrame.Angles(math.rad(-15), 0, 0), rgb(240, 240, 245), MAT.Metal)
	deco(P(d, "NeigePoussee", Vector3.new(8, 1.6, 2.4), L(0, 0.8, -9.4), NEIGE, MAT.Snow))
	local g = deco(P(d, "Gyrophare", Vector3.new(1, 0.8, 1), L(0, 8.4, 1.5), rgb(255, 160, 30), MAT.Neon))
	lumiere(g, rgb(255, 150, 40), 16, 2)
end
deneigeuse(-30, -72, 90); deneigeuse(72, 30, 0); deneigeuse(150, -6, -90); deneigeuse(-6, 180, 180)

-- ============ 10. TRAIN DE NOËL (boucle autour de la ville) ============
do
	local A = 375
	for _, s in ipairs({ -1, 1 }) do
		for _, dz in ipairs({ -2.5, 2.5 }) do
			P(D_TRAIN, "Rail", Vector3.new(2 * A + 6, 0.4, 0.4), CFrame.new(0, 0.6, s * A + dz), rgb(120, 120, 130), MAT.Metal)
			P(D_TRAIN, "Rail", Vector3.new(0.4, 0.4, 2 * A + 6), CFrame.new(s * A + dz, 0.6, 0), rgb(120, 120, 130), MAT.Metal)
		end
	end
	for t = -A, A, 4 do
		for _, s in ipairs({ -1, 1 }) do
			deco(P(D_TRAIN, "Traverse", Vector3.new(1, 0.3, 7), CFrame.new(t, 0.35, s * A), rgb(80, 55, 35), MAT.Wood))
			deco(P(D_TRAIN, "Traverse", Vector3.new(7, 0.3, 1), CFrame.new(s * A, 0.35, t), rgb(80, 55, 35), MAT.Wood))
		end
	end
	local train = Instance.new("Model"); train.Name = "TrainDeNoel"; train.Parent = D_TRAIN
	train:SetAttribute("A", A)
	local COUL = { rgb(180, 30, 35), rgb(30, 110, 55), rgb(180, 30, 35), rgb(30, 110, 55) }
	for i = 0, 4 do
		local w = Instance.new("Model"); w.Name = "Wagon" .. i; w:SetAttribute("Index", i); w.Parent = train
		local corps = P(w, "Corps", Vector3.new(6, 5, 12), CFrame.new(0, 3.6, 0), i == 0 and rgb(30, 30, 35) or COUL[i], MAT.Metal)
		w.PrimaryPart = corps
		if i == 0 then
			P(w, "Chaudiere", Vector3.new(10, 4.4, 4.4), CFrame.new(0, 4.4, -3) * CFrame.Angles(0, math.rad(90), 0), rgb(30, 30, 35), MAT.Metal, CYL)
			local che = P(w, "Cheminee", Vector3.new(1.6, 3, 1.6), CFrame.new(0, 7.6, -6), rgb(30, 30, 35), MAT.Metal)
			local f = Instance.new("Smoke"); f.Size = 3; f.Opacity = 0.2; f.RiseVelocity = 5; f.Parent = che
			local ph = deco(P(w, "Phare", Vector3.new(1.4, 1.4, 0.4), CFrame.new(0, 4.4, -8.3), rgb(255, 240, 200), MAT.Neon))
			local sl = Instance.new("SpotLight"); sl.Face = Enum.NormalId.Front; sl.Range = 40; sl.Brightness = 3; sl.Parent = ph
		else
			for k = -1, 1 do deco(P(w, "Fenetre", Vector3.new(6.1, 1.8, 2.2), CFrame.new(0, 4.6, k * 3.4), VITRE, MAT.Neon)) end
			deco(P(w, "Toit", Vector3.new(6.6, 0.6, 12.6), CFrame.new(0, 6.4, 0), NEIGE, MAT.Snow))
			guirlande(w, Vector3.new(3.2, 6, -6), Vector3.new(3.2, 6, 6), 8, 0.4)
		end
		for _, sz in ipairs({ -4, 4 }) do for _, sx in ipairs({ -2.6, 2.6 }) do deco(P(w, "Roue", Vector3.new(0.8, 2, 2), CFrame.new(sx, 1.4, sz), NOIR, MAT.Metal, CYL)) end end
		for _, p in ipairs(w:GetDescendants()) do if p:IsA("BasePart") then p.CanCollide = false end end
	end
	local s = Instance.new("Script"); s.Name = "RouleTrain"
	s.Source = [==[
local RunService = game:GetService("RunService")
local train = script.Parent
local A = train:GetAttribute("A")
local wagons = {}
for _, w in ipairs(train:GetChildren()) do
	if w:IsA("Model") then
		wagons[w:GetAttribute("Index") + 1] = { m = w, decal = w.PrimaryPart.CFrame:Inverse() * w:GetPivot() }
	end
end
-- point sur le carré à la distance s (périmètre = 8A)
local function point(s)
	s = s % (8 * A)
	if s < 2 * A then return Vector3.new(-A + s, 0, -A) end
	s -= 2 * A
	if s < 2 * A then return Vector3.new(A, 0, -A + s) end
	s -= 2 * A
	if s < 2 * A then return Vector3.new(A - s, 0, A) end
	s -= 2 * A
	return Vector3.new(-A, 0, A - s)
end
local dist, acc = 0, 0
RunService.Heartbeat:Connect(function(dt)
	dist += dt * 28
	acc += dt
	if acc < 1 / 20 then return end
	acc = 0
	for i, w in ipairs(wagons) do
		local s = dist - (i - 1) * 13
		local a, b = point(s - 1), point(s + 1)
		local pos = (a + b) / 2
		local cf = CFrame.lookAt(pos, b) + Vector3.new(0, 0, 0)
		w.m:PivotTo(cf * w.decal)
	end
end)
]==]
	s.Parent = train
end

-- ============ 11. LUMIÈRE, CIEL, NEIGE, FEUX D'ARTIFICE ============
Lighting.ClockTime = 21
Lighting.Brightness = 1.3
Lighting.Ambient = rgb(70, 80, 115)
Lighting.OutdoorAmbient = rgb(105, 115, 165)
Lighting.EnvironmentDiffuseScale = 0.6
Lighting.EnvironmentSpecularScale = 0.7
Lighting.GlobalShadows = true
for _, o in ipairs(Lighting:GetChildren()) do
	if o:IsA("Atmosphere") or o:IsA("Sky") or o:IsA("BloomEffect") or o:IsA("ColorCorrectionEffect") then o:Destroy() end
end
local at = Instance.new("Atmosphere"); at.Density = 0.28; at.Offset = 0.15; at.Color = rgb(160, 175, 220); at.Decay = rgb(70, 80, 140); at.Glare = 0.2; at.Haze = 1.2; at.Parent = Lighting
local sky = Instance.new("Sky"); sky.StarCount = 5000; sky.MoonAngularSize = 14; sky.Parent = Lighting
local bl = Instance.new("BloomEffect"); bl.Intensity = 0.7; bl.Size = 30; bl.Threshold = 1.4; bl.Parent = Lighting
local cc = Instance.new("ColorCorrectionEffect"); cc.Saturation = 0.18; cc.Contrast = 0.1; cc.Parent = Lighting

local spsc = SP:WaitForChild("StarterPlayerScripts")
local vn = spsc:FindFirstChild("ST_Neige"); if vn then vn:Destroy() end
local neige = Instance.new("LocalScript"); neige.Name = "ST_Neige"
neige.Source = [==[
local RunService = game:GetService("RunService")
local cam = workspace.CurrentCamera
local boite = Instance.new("Part")
boite.Size = Vector3.new(100, 1, 100); boite.Transparency = 1; boite.Anchored = true
boite.CanCollide = false; boite.CanQuery = false; boite.CanTouch = false
local e = Instance.new("ParticleEmitter")
e.Texture = "rbxasset://textures/particles/sparkles_main.dds"
e.Rate = 160; e.Lifetime = NumberRange.new(6, 9); e.Speed = NumberRange.new(6, 9)
e.SpreadAngle = Vector2.new(20, 20); e.EmissionDirection = Enum.NormalId.Bottom
e.Size = NumberSequence.new(0.35); e.LightEmission = 0.3; e.Parent = boite
boite.Parent = workspace
RunService.RenderStepped:Connect(function() boite.CFrame = CFrame.new(cam.CFrame.Position + Vector3.new(0, 35, 0)) end)
]==]
neige.Parent = spsc

local feux = Instance.new("Script"); feux.Name = "FeuxArtifice"
feux.Source = [==[
local Debris = game:GetService("Debris")
local COUL = { Color3.fromRGB(255, 80, 200), Color3.fromRGB(60, 220, 255), Color3.fromRGB(255, 210, 60), Color3.fromRGB(160, 90, 255), Color3.fromRGB(255, 255, 255) }
while true do
	task.wait(2 + math.random() * 2)
	local p = Instance.new("Part")
	p.Anchored = true; p.CanCollide = false; p.CanQuery = false; p.CanTouch = false; p.Transparency = 1
	p.Position = Vector3.new(math.random(-200, 200), math.random(110, 160), math.random(-300, -150))
	local c = COUL[math.random(#COUL)]
	local e = Instance.new("ParticleEmitter")
	e.Texture = "rbxasset://textures/particles/sparkles_main.dds"
	e.Color = ColorSequence.new(c); e.LightEmission = 1
	e.Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 2.2), NumberSequenceKeypoint.new(1, 0) })
	e.Lifetime = NumberRange.new(1.2, 2); e.Speed = NumberRange.new(28, 40)
	e.SpreadAngle = Vector2.new(180, 180); e.Drag = 2.5; e.Acceleration = Vector3.new(0, -12, 0); e.Rate = 0
	e.Parent = p
	local l = Instance.new("PointLight"); l.Color = c; l.Range = 60; l.Brightness = 3; l.Parent = p
	p.Parent = workspace
	e:Emit(90)
	task.delay(0.4, function() l.Enabled = false end)
	Debris:AddItem(p, 3)
end
]==]
feux.Parent = VILLE

-- ============ 12. SPAWN + DESTINATIONS (pour le menu Téléport de la Partie 2) ============
local spawn = Instance.new("SpawnLocation")
spawn.Name = "ApparitionVille"; spawn.Size = Vector3.new(10, 1, 10); spawn.CFrame = CFrame.new(0, 0.9, 38)
spawn.Color = BLEU_QC; spawn.Material = MAT.SmoothPlastic; spawn.Transparency = 0.5; spawn.CanCollide = true
spawn.Duration = 0; spawn.Anchored = true; spawn.Parent = VILLE
local dest = Instance.new("Folder"); dest.Name = "STDestinations"
local DEST = {
	{ "Place centrale", Vector3.new(0, 3, 38), "🎄" }, { "Hôtel de ville", Vector3.new(0, 3, -76), "🏛️" },
	{ "McTabar", Vector3.new(84, 3, 34), "🍔" }, { "Tabarco", Vector3.new(-84, 3, -44), "🛒" },
	{ "Caserne", Vector3.new(190, 3, -18), "🚒" }, { "Usine du Père Noël", Vector3.new(-200, 3, -20), "🎅" },
	{ "Aréna", Vector3.new(-200, 3, -150), "🏒" }, { "Wallmarteau", Vector3.new(200, 3, 50), "🔨" },
	{ "Piste de ski", Vector3.new(-230, 3, 100), "⛷️" }, { "Gare", Vector3.new(-10, 3, 290), "🚂" },
}
for i, d in ipairs(DEST) do
	local v = Instance.new("Vector3Value"); v.Name = d[1]; v.Value = d[2]; v:SetAttribute("Ordre", i); v:SetAttribute("Icone", d[3]); v.Parent = dest
end
dest.Parent = RS

VILLE.Parent = workspace
CHS:SetWaypoint("Ville v3 construite")
local nb = 0
for _, o in ipairs(VILLE:GetDescendants()) do if o:IsA("BasePart") then nb += 1 end end
print(("✅ PARTIE 1 TERMINÉE! Ville construite (%d pièces). Fais Play pour te promener."):format(nb))
