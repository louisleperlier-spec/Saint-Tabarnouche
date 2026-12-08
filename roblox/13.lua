--[[ SAINT-TABARNOUCHE — PACK J : INTÉRIEURS RÉALISTES + PNJ
  À coller APRÈS le Pack I. Barre de commande, bouton Run (jeu ARRÊTÉ).
  • Wallmarteau + Tabarco : carrelage, rayons doubles avec centaines de produits (boîtes, bouteilles, conserves,
    étiquettes), affiches d'allées, mur de frigos vitrés éclairés, fruits & légumes, caisses complètes
    (tapis roulant, lecteur, écran TOTAL, terminal de carte, bonbons, sacs), paniers d'épicerie, néons au plafond
  • Dépanneur : comptoir-caisse, frigos, machine à slush, présentoir journaux, rayons
  • McTabar, Poutine d'Or, Bistro de Cath : comptoir avec caisses, menus lumineux, cuisine (friteuses, grill,
    hotte, frigo), tables, chaises et banquettes, machine à boissons
  • Boutique Crisstement : portants ronds de pulls, tables, cabines d'essayage, miroir, caisse
  • PNJ (vrais avatars Roblox) : caissiers, cuisiniers, clients qui MARCHENT dans les rayons, et E = Parler
  Aucune vraie marque : toutes les étiquettes sont inventées. Re-coller = refait proprement. Ctrl+Z annule. ]]
if game:GetService("RunService"):IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
local V = workspace:FindFirstChild("SaintTabarnouche")
if not V then error("❌ Colle d'abord la ville v3.") end
local CHS = game:GetService("ChangeHistoryService"); CHS:SetWaypoint("Avant Pack J")
local Players = game:GetService("Players")
for _, o in ipairs(V:GetDescendants()) do if o.Name == "InterieurJ" or o.Name == "PNJ_J" then o:Destroy() end end
local vs = V:FindFirstChild("PNJVivantsJ"); if vs then vs:Destroy() end

local MAT = Enum.Material
local CYL, BALL = Enum.PartType.Cylinder, Enum.PartType.Ball
local function rgb(r, g, b) return Color3.fromRGB(r, g, b) end
local BLANC, NOIR, CHAUD, ACIER = rgb(245, 246, 248), rgb(28, 28, 32), rgb(255, 220, 170), rgb(175, 180, 188)
local nP = 0
local function P(parent, nom, taille, cf, coul, mat, forme)
	local p = Instance.new("Part"); p.Name = nom; p.Size = taille; p.CFrame = cf; p.Color = coul
	p.Material = mat or MAT.SmoothPlastic; p.Anchored = true
	p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
	if forme then p.Shape = forme end; p.Parent = parent; nP += 1; return p
end
local function D(...) local p = P(...); p.CanCollide = false; p.CastShadow = false; return p end
local function texte(part, t, coul, face, fond)
	local g = Instance.new("SurfaceGui"); g.Face = face or Enum.NormalId.Front; g.LightInfluence = 0
	g.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud; g.PixelsPerStud = 30; g.Parent = part
	local l = Instance.new("TextLabel"); l.Size = UDim2.fromScale(1, 1); l.BackgroundTransparency = fond and 0 or 1; l.BackgroundColor3 = fond or NOIR
	l.Text = t; l.TextScaled = true; l.Font = Enum.Font.FredokaOne; l.TextColor3 = coul or BLANC; l.Parent = g
	return l
end
local function lumiere(p, c, r, b) local l = Instance.new("PointLight"); l.Color = c or CHAUD; l.Range = r or 16; l.Brightness = b or 1; l.Shadows = false; l.Parent = p end

-- ===== PRODUITS (marques inventées) =====
local RAYONS = {
	{ "Épicerie", { rgb(220, 60, 50), rgb(250, 200, 60), rgb(60, 140, 220), rgb(240, 240, 235) }, "boite" },
	{ "Céréales", { rgb(250, 180, 40), rgb(220, 50, 60), rgb(70, 170, 90), rgb(120, 80, 200) }, "boite" },
	{ "Boissons", { rgb(40, 120, 220), rgb(230, 40, 50), rgb(60, 190, 90), rgb(250, 160, 30) }, "bouteille" },
	{ "Conserves", { rgb(200, 40, 40), rgb(230, 200, 80), rgb(60, 130, 60), rgb(180, 180, 190) }, "canne" },
	{ "Collations", { rgb(250, 120, 30), rgb(250, 220, 40), rgb(220, 40, 120), rgb(40, 160, 220) }, "sac" },
	{ "Ménager", { rgb(60, 180, 230), rgb(250, 250, 250), rgb(120, 220, 120), rgb(200, 90, 200) }, "bouteille" },
	{ "Jouets", { rgb(230, 50, 60), rgb(40, 120, 230), rgb(250, 200, 40), rgb(60, 190, 90) }, "boite" },
	{ "Électronique", { rgb(40, 42, 50), rgb(230, 232, 236), rgb(30, 90, 200), rgb(80, 82, 90) }, "boite" },
	{ "Érable & Sucre", { rgb(170, 90, 30), rgb(210, 140, 50), rgb(240, 200, 120), rgb(140, 60, 20) }, "bouteille" },
	{ "Hiver", { rgb(30, 70, 170), rgb(250, 250, 255), rgb(200, 40, 50), rgb(90, 200, 245) }, "sac" },
}
local MARQUES = { "Tabar", "Mmmh!", "Érablo", "P'tit Gus", "Nordik", "Bon Prix", "Frisette", "Croquo", "Glou", "Neigeux", "Maple Kid", "Super Ti" }
local nLabels = 0
local function produit(parent, cf, genre, coul, k)
	if genre == "boite" then
		local h = 1.4 + (k % 3) * 0.3
		local b = D(parent, "Boite", Vector3.new(1, h, 0.7), cf * CFrame.new(0, h / 2, 0), coul)
		D(parent, "Etiquette", Vector3.new(0.8, 0.35, 0.05), cf * CFrame.new(0, h * 0.6, -0.36), BLANC)
		if k % 4 == 0 and nLabels < 900 then nLabels += 1; local e = D(parent, "Marque", Vector3.new(0.9, 0.45, 0.05), cf * CFrame.new(0, h * 0.3, -0.37), coul); texte(e, MARQUES[k % #MARQUES + 1], BLANC) end
	elseif genre == "bouteille" then
		D(parent, "Bouteille", Vector3.new(1.3, 0.55, 0.55), cf * CFrame.new(0, 0.65, 0) * CFrame.Angles(0, 0, math.pi / 2), coul, MAT.Glass, CYL).Transparency = 0.15
		D(parent, "Goulot", Vector3.new(0.4, 0.25, 0.25), cf * CFrame.new(0, 1.5, 0) * CFrame.Angles(0, 0, math.pi / 2), coul:Lerp(NOIR, 0.3), MAT.SmoothPlastic, CYL)
		D(parent, "Bouchon", Vector3.new(0.15, 0.3, 0.3), cf * CFrame.new(0, 1.75, 0) * CFrame.Angles(0, 0, math.pi / 2), BLANC, MAT.SmoothPlastic, CYL)
		D(parent, "EtiquetteB", Vector3.new(0.4, 0.58, 0.58), cf * CFrame.new(0, 0.6, 0) * CFrame.Angles(0, 0, math.pi / 2), BLANC, MAT.SmoothPlastic, CYL)
	elseif genre == "canne" then
		for e = 0, 1 do
			D(parent, "Conserve", Vector3.new(0.7, 0.6, 0.6), cf * CFrame.new(0, 0.35 + e * 0.72, 0) * CFrame.Angles(0, 0, math.pi / 2), ACIER, MAT.Metal, CYL)
			D(parent, "EtiquetteC", Vector3.new(0.45, 0.62, 0.62), cf * CFrame.new(0, 0.35 + e * 0.72, 0) * CFrame.Angles(0, 0, math.pi / 2), coul, MAT.SmoothPlastic, CYL)
		end
	else
		D(parent, "Sac", Vector3.new(0.95, 1.3, 0.5), cf * CFrame.new(0, 0.65, 0) * CFrame.Angles(math.rad(-6), 0, 0), coul, MAT.Foil)
		D(parent, "Pli", Vector3.new(0.95, 0.15, 0.3), cf * CFrame.new(0, 1.35, 0), coul:Lerp(BLANC, 0.3), MAT.Foil)
	end
end
-- rayon double face, le long de Z local (cf = centre au sol)
local function gondole(parent, cf, long, cat, numero)
	local r = RAYONS[cat]
	P(parent, "Gondole", Vector3.new(0.6, 7, long), cf * CFrame.new(0, 3.5, 0), rgb(230, 232, 236), MAT.Metal)
	P(parent, "Socle", Vector3.new(3.6, 0.8, long), cf * CFrame.new(0, 0.4, 0), rgb(200, 202, 208), MAT.Metal)
	for s = -1, 1, 2 do
		for t = 0, 3 do
			local y = 0.8 + t * 1.8
			P(parent, "Tablette", Vector3.new(1.5, 0.15, long), cf * CFrame.new(s * 1.05, y, 0), rgb(220, 222, 228), MAT.Metal)
			D(parent, "BordPrix", Vector3.new(0.05, 0.3, long), cf * CFrame.new(s * 1.8, y + 0.05, 0), t % 2 == 0 and rgb(250, 220, 60) or BLANC)
			local n = math.floor(long / 1.25)
			for k = 0, n - 1 do
				local z = -long / 2 + 0.65 + k * 1.25
				produit(parent, cf * CFrame.new(s * 1.05, y + 0.08, z) * CFrame.Angles(0, s > 0 and -math.pi / 2 or math.pi / 2, 0), r[3], r[2][(k + t + numero) % 4 + 1], k + t * 7)
			end
		end
	end
	-- affiche d'allée suspendue
	local a = D(parent, "AfficheAllee", Vector3.new(0.3, 2.2, 7), cf * CFrame.new(0, 11, 0), rgb(0, 80, 180))
	texte(a, "Allée " .. numero .. " · " .. r[1], BLANC, Enum.NormalId.Left); texte(a, "Allée " .. numero .. " · " .. r[1], BLANC, Enum.NormalId.Right)
	D(parent, "Fil", Vector3.new(0.1, 6, 0.1), cf * CFrame.new(0, 15, 0), NOIR)
end
local function caisse(parent, cf, numero)
	P(parent, "MeubleCaisse", Vector3.new(2.6, 3, 8), cf * CFrame.new(0, 1.5, 0), rgb(40, 44, 52), MAT.SmoothPlastic)
	D(parent, "TapisRoulant", Vector3.new(1.8, 0.1, 5), cf * CFrame.new(0, 3.05, 1.2), NOIR, MAT.Rubber)
	D(parent, "Lecteur", Vector3.new(1.6, 0.15, 1), cf * CFrame.new(0, 3.06, -1.9), rgb(30, 30, 34), MAT.Glass)
	D(parent, "Laser", Vector3.new(1.2, 0.05, 0.2), cf * CFrame.new(0, 3.15, -1.9), rgb(255, 40, 40), MAT.Neon)
	local ecran = D(parent, "EcranTotal", Vector3.new(1.4, 1, 0.1), cf * CFrame.new(1.2, 4.2, -2.2) * CFrame.Angles(0, math.pi / 2, 0), rgb(20, 30, 40), MAT.SmoothPlastic)
	texte(ecran, "TOTAL\n" .. (10 + numero * 7) .. "," .. (numero * 13 % 100) .. " $", rgb(120, 255, 160), Enum.NormalId.Front, rgb(15, 25, 35))
	D(parent, "PiedEcran", Vector3.new(0.2, 1, 0.2), cf * CFrame.new(1.2, 3.4, -2.2), NOIR)
	D(parent, "Terminal", Vector3.new(0.6, 0.9, 0.4), cf * CFrame.new(-1.1, 3.5, -1), rgb(50, 52, 60), MAT.SmoothPlastic)
	D(parent, "EcranTerminal", Vector3.new(0.45, 0.35, 0.05), cf * CFrame.new(-1.1, 3.75, -1.21), rgb(100, 200, 255), MAT.Neon)
	D(parent, "TiroirCaisse", Vector3.new(1.6, 0.6, 1.4), cf * CFrame.new(1.2, 2.6, -3), rgb(60, 62, 70), MAT.Metal)
	-- carrousel à sacs
	for k = 0, 2 do D(parent, "SacPlastique", Vector3.new(0.8, 1.2, 0.5), cf * CFrame.new(0.4 - k * 0.4, 3.7, -3.6) * CFrame.Angles(0, k, 0), BLANC, MAT.Plastic).Transparency = 0.2 end
	-- bonbons et magazines près de la file
	P(parent, "Presentoir", Vector3.new(1, 4, 3), cf * CFrame.new(-3.5, 2, 1.5), rgb(220, 222, 228), MAT.Metal)
	for t = 0, 2 do for k = 0, 3 do D(parent, "Bonbon", Vector3.new(0.6, 0.8, 0.5), cf * CFrame.new(-3.9, 1 + t * 1.1, 0.4 + k * 0.7), ({ rgb(230, 50, 60), rgb(250, 200, 40), rgb(60, 140, 230), rgb(120, 60, 30) })[(k + t) % 4 + 1]) end end
	-- poteau lumineux avec numéro
	D(parent, "PoteauCaisse", Vector3.new(0.3, 5, 0.3), cf * CFrame.new(-1.1, 5.5, 3.7), ACIER, MAT.Metal)
	local n = D(parent, "NumeroCaisse", Vector3.new(1.4, 1.4, 0.3), cf * CFrame.new(-1.1, 8.5, 3.7), rgb(0, 80, 180), MAT.Neon)
	texte(n, tostring(numero), BLANC, Enum.NormalId.Front); texte(n, tostring(numero), BLANC, Enum.NormalId.Back)
end
local function panier(parent, cf)
	local c = rgb(200, 30, 40)
	D(parent, "FondPanier", Vector3.new(2, 0.1, 3), cf * CFrame.new(0, 1.6, 0), c)
	for s = -1, 1, 2 do
		D(parent, "CotePanier", Vector3.new(0.08, 1.4, 3), cf * CFrame.new(s * 1, 2.3, 0), c, MAT.Metal).Transparency = 0.35
		D(parent, "BoutPanier", Vector3.new(2, 1.4, 0.08), cf * CFrame.new(0, 2.3, s * 1.5), c, MAT.Metal).Transparency = 0.35
	end
	D(parent, "Poignee", Vector3.new(2, 0.25, 0.25), cf * CFrame.new(0, 3.3, 1.8), rgb(40, 40, 44))
	for sx = -1, 1, 2 do for sz = -1, 1, 2 do D(parent, "Roulette", Vector3.new(0.4, 0.45, 0.45), cf * CFrame.new(sx * 0.8, 0.25, sz * 1.2), NOIR, MAT.Rubber, CYL) end end
	D(parent, "Chassis", Vector3.new(0.15, 1.3, 2.6), cf * CFrame.new(0, 0.9, 0), ACIER, MAT.Metal)
end
local function frigoMur(parent, cf, long, titre)
	P(parent, "Frigo", Vector3.new(long, 8, 3), cf * CFrame.new(0, 4, 0), rgb(210, 214, 220), MAT.Metal)
	local nb = math.floor(long / 3.2)
	for k = 0, nb - 1 do
		local x = -long / 2 + 1.6 + k * 3.2
		local v = D(parent, "PorteVitree", Vector3.new(3, 6.6, 0.2), cf * CFrame.new(x, 4, -1.55), rgb(200, 230, 255), MAT.Glass); v.Transparency = 0.55
		D(parent, "CadrePorte", Vector3.new(0.2, 6.8, 0.3), cf * CFrame.new(x - 1.55, 4, -1.55), ACIER, MAT.Metal)
		D(parent, "PoigneeFrigo", Vector3.new(0.15, 2, 0.2), cf * CFrame.new(x + 1.2, 4, -1.75), ACIER, MAT.Metal)
		for t = 0, 2 do for j = 0, 3 do
			D(parent, "Pinte", Vector3.new(0.55, 1.1, 0.55), cf * CFrame.new(x - 1 + j * 0.65, 1.6 + t * 2, -0.9), ({ BLANC, rgb(250, 200, 60), rgb(240, 120, 150), rgb(120, 200, 255) })[(j + t + k) % 4 + 1])
		end end
	end
	local neon = D(parent, "LumiereFrigo", Vector3.new(long, 0.2, 0.4), cf * CFrame.new(0, 7.6, -1.2), BLANC, MAT.Neon); lumiere(neon, rgb(220, 240, 255), 14, 1)
	local t = D(parent, "TitreFrigo", Vector3.new(math.min(long, 20), 1.6, 0.2), cf * CFrame.new(0, 9.2, -1.4), rgb(0, 80, 180))
	texte(t, titre, BLANC)
end
local function fruits(parent, cf)
	local SORTES = { { rgb(200, 30, 40), BALL, 0.6 }, { rgb(250, 150, 30), BALL, 0.6 }, { rgb(250, 220, 60), nil, 0.5 }, { rgb(90, 180, 70), BALL, 0.8 }, { rgb(120, 40, 120), BALL, 0.4 } }
	for i, s in ipairs(SORTES) do
		local c = cf * CFrame.new(0, 0, -6 + i * 2.4)
		P(parent, "Bac", Vector3.new(3, 2.4, 2.2), c * CFrame.new(0, 1.2, 0), rgb(140, 95, 55), MAT.WoodPlanks)
		for k = 0, 8 do
			local f = D(parent, "Fruit", Vector3.new(s[3], s[3], s[3]) * (s[2] and 1 or 1), c * CFrame.new(-1 + (k % 3) * 1, 2.6 + math.floor(k / 3) * 0.15, -0.6 + math.floor(k / 3) * 0.6) * CFrame.Angles(0, k, 0), s[1], MAT.SmoothPlastic, s[2])
			if not s[2] then f.Size = Vector3.new(1.2, 0.3, 0.3) end
		end
		local pr = D(parent, "Prix", Vector3.new(1.4, 0.7, 0.1), c * CFrame.new(0, 2.9, -1.2), BLANC)
		texte(pr, (i * 0.89 + 0.5) .. " $", rgb(200, 30, 40))
	end
end

-- ===== PNJ (vrais avatars Roblox, sinon bonhomme en blocs) =====
local PEAUX = { rgb(255, 220, 180), rgb(230, 180, 140), rgb(180, 120, 80), rgb(120, 80, 50), rgb(250, 205, 170) }
local nPNJ = 0
local function pnj(parent, cf, nom, haut, bas, repliques, chemin)
	nPNJ += 1
	local peau = PEAUX[nPNJ % #PEAUX + 1]
	local m
	local ok = pcall(function()
		local d = Instance.new("HumanoidDescription")
		d.HeadColor = peau; d.LeftArmColor = haut; d.RightArmColor = haut; d.TorsoColor = haut; d.LeftLegColor = bas; d.RightLegColor = bas
		m = Players:CreateHumanoidModelFromDescription(d, Enum.HumanoidRigType.R15)
	end)
	if not ok or not m then
		m = Instance.new("Model")
		local root = P(m, "HumanoidRootPart", Vector3.new(2, 2, 1), cf * CFrame.new(0, 3, 0), haut); root.Transparency = 1
		P(m, "Torso", Vector3.new(2, 2, 1), cf * CFrame.new(0, 3, 0), haut, MAT.Fabric)
		P(m, "Jambes", Vector3.new(2, 2, 1), cf * CFrame.new(0, 1, 0), bas, MAT.Fabric)
		P(m, "Head", Vector3.new(1.2, 1.2, 1.2), cf * CFrame.new(0, 4.6, 0), peau)
		local h = Instance.new("Humanoid"); h.Parent = m
		m.PrimaryPart = root
		for _, q in ipairs(m:GetChildren()) do
			if q:IsA("BasePart") and q ~= root then local w = Instance.new("WeldConstraint"); w.Part0 = root; w.Part1 = q; w.Parent = q; q.Anchored = false end
		end
	end
	m.Name = "PNJ_J"
	local hum = m:FindFirstChildOfClass("Humanoid")
	if hum then hum.DisplayName = nom; hum.DisplayDistanceType = Enum.HumanoidDisplayDistanceType.Viewer; hum.NameDisplayDistance = 30; hum.HealthDisplayType = Enum.HumanoidHealthDisplayType.AlwaysOff end
	m:SetAttribute("Nom", nom)
	m:SetAttribute("Repliques", table.concat(repliques or { "Salut!" }, "|"))
	if chemin then
		local f = Instance.new("Folder"); f.Name = "Chemin"; f.Parent = m
		for i, p in ipairs(chemin) do local v = Instance.new("Vector3Value"); v.Name = tostring(i); v.Value = p; v.Parent = f end
	end
	m.Parent = parent
	local hrp = m:FindFirstChild("HumanoidRootPart")
	m:PivotTo(cf * CFrame.new(0, 3, 0))
	if hrp then
		hrp.Anchored = chemin == nil
		local pp = Instance.new("ProximityPrompt"); pp.Name = "Parler"; pp.ActionText = "Parler"; pp.ObjectText = nom; pp.KeyboardKeyCode = Enum.KeyCode.E; pp.MaxActivationDistance = 10; pp.RequiresLineOfSight = false; pp.Parent = hrp
	end
	return m
end

-- ===== AMÉNAGEMENT PAR TYPE DE BÂTIMENT =====
local TYPE = { Wallmarteau = "grand", Tabarco = "grand", Depanneur = "petit", McTabar = "resto", PoutineDOr = "resto", BistroDeCath = "resto", BoutiqueCrisstement = "linge" }
local VIEUX = { Comptoir = true, DessusComptoir = true, Etagere = true, Article = true }
local nMag = 0
for _, m in ipairs(V:GetDescendants()) do
	local genre = m:IsA("Model") and TYPE[m.Name]
	local plancher = genre and m:FindFirstChild("Plancher")
	local arr = genre and m:FindFirstChild("MurArriere")
	if plancher and arr then
		for _, o in ipairs(m:GetChildren()) do if VIEUX[o.Name] then o:Destroy() end end
		local I = Instance.new("Model"); I.Name = "InterieurJ"; I.Parent = m
		local w, d, h = plancher.Size.X, plancher.Size.Z, arr.Size.Y
		local b = plancher.CFrame * CFrame.new(0, 0.3, 0) -- y = 0 : dessus du plancher
		local function L(x, y, z) return b * CFrame.new(x, y, z) end
		local x0, x1, z0, z1 = -w / 2 + 2, w / 2 - 2, -d / 2 + 2, d / 2 - 2
		D(I, "Carrelage", Vector3.new(w - 2, 0.05, d - 2), L(0, 0.03, 0), genre == "resto" and rgb(170, 60, 50) or rgb(236, 236, 232), MAT.Marble)
		-- néons au plafond
		for x = x0 + 6, x1 - 6, 12 do
			local n = D(I, "Neon", Vector3.new(1, 0.3, d - 8), L(x, h - 1, 2), BLANC, MAT.Neon)
			lumiere(n, rgb(250, 248, 240), 24, 0.8)
		end
		if genre == "grand" then
			-- caisses à l'avant (on laisse la porte libre au centre)
			local nCaisse = 0
			for x = x0 + 4, x1 - 4, 8 do
				if math.abs(x) > 7 then
					nCaisse += 1
					caisse(I, L(x, 0, z0 + 7), nCaisse)
					pnj(I, L(x + 2, 0, z0 + 6) * CFrame.Angles(0, math.pi / 2, 0), "Caissier·ère " .. nCaisse, rgb(0, 80, 180), rgb(40, 44, 60), { "Bienvenue chez nous!", "Avez-vous votre carte de points Tabar?", "Ça fait " .. (10 + nCaisse * 7) .. " piasses, merci!", "Bonne journée, pis attention à la glace dehors!" })
				end
			end
			-- rayons
			local num = 0
			local zr0, zr1 = z0 + 15, z1 - 9
			for x = x0 + 9, x1 - 9, 9 do
				num += 1
				gondole(I, L(x, 0, (zr0 + zr1) / 2), zr1 - zr0, (num - 1) % #RAYONS + 1, num)
			end
			-- frigos au fond, fruits & légumes sur le côté
			frigoMur(I, L(0, 0, z1 - 1.5), math.min(w - 16, 60), "❄ PRODUITS LAITIERS & BREUVAGES")
			fruits(I, L(x0 + 2.5, 0, (zr0 + zr1) / 2) * CFrame.Angles(0, math.pi / 2, 0))
			-- paniers à l'entrée
			for k = 0, 4 do panier(I, L(x1 - 3, 0, z0 + 2 + k * 0.8)) end
			-- clients qui marchent dans les allées
			local allees = {}
			for x = x0 + 4.5, x1 - 4.5, 9 do table.insert(allees, x) end
			local HAUTS = { rgb(200, 40, 50), rgb(90, 200, 245), rgb(255, 160, 200), rgb(60, 140, 70), rgb(250, 200, 60), rgb(120, 80, 200) }
			local NOMS = { "Ginette", "Réjean", "Mélodie", "Ti-Guy", "Sandrine", "Bob", "Lucie", "Kevin" }
			for i = 1, math.min(#allees, 6) do
				local x = allees[i]
				local chemin = { L(x, 0, zr0 - 2).Position, L(x, 0, zr1 + 1).Position, L(allees[i % #allees + 1], 0, zr1 + 1).Position, L(allees[i % #allees + 1], 0, zr0 - 2).Position }
				pnj(I, L(x, 0, zr0), NOMS[i % #NOMS + 1], HAUTS[i % #HAUTS + 1], rgb(40, 50, 80), { "Y'a un spécial sur le sirop d'érable!", "J'cherche les céréales Croquo...", "As-tu vu le prix des tuques? Wow!", "Mon panier est plein, j'ai pas de place pour la poutine!" }, chemin)
			end
			pnj(I, L(x1 - 6, 0, z0 + 3) * CFrame.Angles(0, -math.pi / 2, 0), "Accueil", rgb(0, 80, 180), rgb(40, 44, 60), { "Bonjour! Les paniers sont juste ici!", "Les toilettes? Au fond à droite!" })
		elseif genre == "petit" then
			P(I, "ComptoirDep", Vector3.new(10, 3.6, 3), L(x1 - 6, 1.8, z0 + 5), rgb(120, 80, 45), MAT.Wood)
			D(I, "DessusDep", Vector3.new(10.4, 0.3, 3.4), L(x1 - 6, 3.75, z0 + 5), rgb(230, 225, 215), MAT.Marble)
			local cais = D(I, "CaisseDep", Vector3.new(1.6, 1.2, 1.4), L(x1 - 4, 4.5, z0 + 5), rgb(40, 42, 48), MAT.Metal)
			D(I, "TiroirDep", Vector3.new(1.4, 0.5, 1.2), L(x1 - 4, 3.6, z0 + 3.4), rgb(60, 62, 70), MAT.Metal)
			-- machine à slush
			P(I, "Slush", Vector3.new(3, 4, 2), L(x1 - 10, 5.6, z0 + 5), ACIER, MAT.Metal)
			for k = 0, 1 do D(I, "Cuve", Vector3.new(1.2, 1.8, 1.2), L(x1 - 10.7 + k * 1.4, 6, z0 + 4.2), k == 0 and rgb(40, 140, 255) or rgb(230, 40, 60), MAT.Glass).Transparency = 0.2 end
			-- journaux
			P(I, "Journaux", Vector3.new(3, 3, 1.5), L(x0 + 3, 1.5, z0 + 3), rgb(220, 222, 228), MAT.Metal)
			for k = 0, 2 do local j = D(I, "Journal", Vector3.new(2.4, 0.1, 1.2), L(x0 + 3, 3.05 + k * 0.1, z0 + 3) * CFrame.Angles(0, k * 0.1, 0), BLANC); if k == 2 then texte(j, "LE TABARNOUCHE\nIl neige encore!", NOIR, Enum.NormalId.Top) end end
			gondole(I, L(-3, 0, 1), d - 14, 5, 1)
			gondole(I, L(-11 > x0 and -11 or x0 + 3, 0, 1), d - 14, 1, 2)
			frigoMur(I, L(0, 0, z1 - 1.5), w - 6, "❄ FROID")
			pnj(I, L(x1 - 6, 0, z0 + 7.5) * CFrame.Angles(0, math.pi, 0), "Le dépanneur", rgb(60, 140, 70), rgb(40, 44, 60), { "Salut mon chum! Une slush bleue?", "Les chips sont en spécial, 2 pour 4 piasses!", "Fais attention, y'a une tempête qui s'en vient!" })
		elseif genre == "resto" then
			-- comptoir avec 3 caisses + menus lumineux
			P(I, "ComptoirResto", Vector3.new(w - 10, 3.6, 3), L(0, 1.8, z1 - 12), rgb(140, 40, 40), MAT.SmoothPlastic)
			D(I, "DessusResto", Vector3.new(w - 9.6, 0.3, 3.4), L(0, 3.75, z1 - 12), rgb(240, 240, 240), MAT.Marble)
			for k = -1, 1 do
				D(I, "CaisseResto", Vector3.new(1.4, 1, 1.2), L(k * 7, 4.4, z1 - 12.5), rgb(40, 42, 48), MAT.Metal)
				local menu = D(I, "MenuLumineux", Vector3.new(6, 3.4, 0.3), L(k * 7, h - 4, z1 - 1.2), rgb(25, 25, 30), MAT.SmoothPlastic)
				texte(menu, ({ "🍔 TABARBURGER 7,99\n🍟 FRITES 3,49\n🥤 SLUSH 2,49", "🍟 POUTINE CLASSIQUE 8,99\n🍁 POUTINE ÉRABLE 10,49\n🧀 + FROMAGE 1,99", "☕ CHOCOLAT CHAUD 2,49\n🍩 BEIGNE 1,79\n🥧 TARTE SUCRE 4,29" })[k + 2], rgb(255, 220, 120), Enum.NormalId.Front, rgb(25, 25, 30))
				lumiere(menu, rgb(255, 230, 160), 12, 0.8)
			end
			-- cuisine derrière
			for k = 0, 2 do
				local x = -w / 2 + 6 + k * 4
				P(I, "Friteuse", Vector3.new(3, 3.6, 3), L(x, 1.8, z1 - 3), ACIER, MAT.DiamondPlate)
				D(I, "Huile", Vector3.new(2.4, 0.1, 2.4), L(x, 3.65, z1 - 3), rgb(220, 170, 50), MAT.Glass)
				D(I, "Panier", Vector3.new(1.8, 0.8, 1.2), L(x, 4.1, z1 - 3.4), ACIER, MAT.Metal).Transparency = 0.4
			end
			P(I, "Grill", Vector3.new(6, 3.6, 3), L(4, 1.8, z1 - 3), rgb(60, 60, 66), MAT.Metal)
			for k = 0, 3 do D(I, "Boulette", Vector3.new(1, 0.3, 1), L(2 + k * 1.4, 3.75, z1 - 3), rgb(110, 60, 30)) end
			P(I, "Hotte", Vector3.new(16, 2, 4), L(-2, h - 3, z1 - 3), ACIER, MAT.Metal)
			P(I, "FrigoResto", Vector3.new(4, 7, 3), L(w / 2 - 4, 3.5, z1 - 3), ACIER, MAT.Metal)
			P(I, "MachineBoissons", Vector3.new(4, 5, 2.4), L(x1 - 3, 2.5, z1 - 16), rgb(30, 30, 34), MAT.SmoothPlastic)
			for k = 0, 3 do D(I, "Bec", Vector3.new(0.5, 0.8, 0.5), L(x1 - 4.5 + k, 3, z1 - 17.3), ({ rgb(230, 40, 50), rgb(40, 120, 220), rgb(250, 160, 30), rgb(60, 190, 90) })[k + 1], MAT.Neon) end
			-- tables et chaises + banquettes
			local nT = 0
			for x = x0 + 4, x1 - 4, 9 do
				for z = z0 + 4, z1 - 18, 8 do
					if math.abs(x) > 5 then
						nT += 1
						P(I, "Table", Vector3.new(3.4, 0.3, 3.4), L(x, 3, z), rgb(240, 235, 225), MAT.Marble)
						D(I, "PiedTable", Vector3.new(0.4, 3, 0.4), L(x, 1.5, z), ACIER, MAT.Metal)
						for s = -1, 1, 2 do
							P(I, "Banquette", Vector3.new(3.4, 1.8, 1.6), L(x, 0.9, z + s * 2.6), rgb(170, 40, 40), MAT.Fabric)
							P(I, "Dossier", Vector3.new(3.4, 2.4, 0.5), L(x, 2.6, z + s * 3.3), rgb(170, 40, 40), MAT.Fabric)
						end
						D(I, "Plateau", Vector3.new(1.4, 0.1, 1), L(x - 0.6, 3.2, z - 0.5), rgb(200, 40, 40))
						D(I, "Repas", Vector3.new(0.8, 0.5, 0.8), L(x - 0.6, 3.5, z - 0.5), rgb(250, 200, 70))
					end
				end
			end
			pnj(I, L(0, 0, z1 - 10) * CFrame.Angles(0, math.pi, 0), "Caissier·ère", rgb(140, 40, 40), rgb(40, 40, 44), { "Bienvenue! Qu'est-ce que je te sers?", "La poutine érable est notre best-seller!", "Ton numéro c'est le 69... euh, le 70!" })
			pnj(I, L(-w / 2 + 8, 0, z1 - 5.5) * CFrame.Angles(0, math.pi, 0), "Cuistot", BLANC, rgb(40, 40, 44), { "Attention, l'huile est chaude!", "J'fais les meilleures frites de Saint-Tabarnouche!" })
			pnj(I, L(x0 + 2.5, 0, z0 + 6) * CFrame.Angles(0, -math.pi / 2, 0), "Client affamé", rgb(90, 200, 245), rgb(40, 50, 80), { "Mmmh, ça sent bon icitte!", "J'attends ma poutine depuis 2 minutes..." })
		elseif genre == "linge" then
			-- portants ronds de pulls, tables, cabines, miroir
			local PULLS = { rgb(90, 200, 245), rgb(255, 160, 200), rgb(200, 40, 50), rgb(40, 140, 80), rgb(30, 60, 160), rgb(250, 200, 60) }
			for i, x in ipairs({ -10, 0, 10 }) do
				local c = L(x, 0, 2)
				D(I, "PiedPortant", Vector3.new(0.3, 5, 0.3), c * CFrame.new(0, 2.5, 0), ACIER, MAT.Metal)
				D(I, "Anneau", Vector3.new(0.2, 5, 5), c * CFrame.new(0, 5, 0) * CFrame.Angles(0, 0, math.pi / 2), ACIER, MAT.Metal, CYL).Transparency = 0.5
				for k = 0, 7 do
					local a = k / 8 * math.pi * 2
					local pc = c * CFrame.new(math.cos(a) * 2.3, 3.6, math.sin(a) * 2.3) * CFrame.Angles(0, -a + math.pi / 2, 0)
					D(I, "PullPortant", Vector3.new(1.6, 2.4, 0.3), pc, PULLS[(k + i) % #PULLS + 1], MAT.Fabric)
				end
			end
			for s = -1, 1, 2 do
				P(I, "TableLinge", Vector3.new(6, 3, 3), L(s * 9, 1.5, z0 + 8), rgb(230, 225, 215), MAT.Wood)
				for k = 0, 2 do for t = 0, 2 do D(I, "PullPlie", Vector3.new(1.8, 0.35, 1.6), L(s * 9 - 2 + k * 2, 3.2 + t * 0.36, z0 + 8), PULLS[(k + t) % #PULLS + 1], MAT.Fabric) end end
			end
			for k = 0, 1 do
				local cx = x1 - 4 - k * 6
				for s = -1, 1, 2 do P(I, "CloisonCabine", Vector3.new(0.3, 8, 5), L(cx + s * 2.5, 4, z1 - 3), BLANC, MAT.SmoothPlastic) end
				D(I, "Rideau", Vector3.new(5, 7, 0.2), L(cx, 4, z1 - 5.5), rgb(30, 60, 160), MAT.Fabric)
			end
			D(I, "Miroir", Vector3.new(4, 7, 0.2), L(x0 + 0.4, 4.5, z1 - 6) * CFrame.Angles(0, math.pi / 2, 0), rgb(220, 235, 245), MAT.Glass).Reflectance = 0.6
			P(I, "ComptoirLinge", Vector3.new(8, 3.6, 3), L(x1 - 6, 1.8, z0 + 4), rgb(40, 44, 52), MAT.SmoothPlastic)
			pnj(I, L(x1 - 6, 0, z0 + 6.5) * CFrame.Angles(0, math.pi, 0), "Lavende", rgb(255, 160, 200), rgb(40, 40, 60), { "Bienvenue chez Crisstement!", "Le pull bleu glacier, c'est l'uniforme officiel de la ville!", "Les cabines sont au fond, prends ton temps!" })
		end
		nMag += 1
	end
end

-- ===== PNJ dans la rue (place centrale) =====
local Dpl = V:FindFirstChild("PlaceCentrale")
if Dpl then
	local P2 = Instance.new("Model"); P2.Name = "InterieurJ"; P2.Parent = Dpl
	local tour = {}
	for k = 0, 7 do local a = k / 8 * math.pi * 2; table.insert(tour, Vector3.new(math.cos(a) * 50, 0.6, math.sin(a) * 50)) end
	pnj(P2, CFrame.new(tour[1]), "Ti-Gus", rgb(30, 60, 160), rgb(40, 40, 60), { "Salut! Moi c'est Ti-Gus, le gars en quad!", "As-tu essayé la poutine d'Or?", "Le maire nous a construit une boutique de chandails!" }, tour)
	local tour2 = {}
	for k = 7, 0, -1 do local a = k / 8 * math.pi * 2 + 0.3; table.insert(tour2, Vector3.new(math.cos(a) * 54, 0.6, math.sin(a) * 54)) end
	pnj(P2, CFrame.new(tour2[1]), "Sœur Marie", rgb(40, 40, 50), rgb(40, 40, 50), { "Bonne journée mon enfant!", "La messe de minuit, c'est le 24 à l'église!" }, tour2)
	pnj(P2, CFrame.new(-30, 0.6, 30) * CFrame.Angles(0, 2.3, 0), "Bobette", rgb(255, 130, 200), rgb(60, 60, 80), { "Allo toi! T'as vu mon pull rose?", "On se rejoint chez Tabarco tantôt?" })
end

-- ===== SCRIPT SERVEUR : les PNJ marchent, respirent et parlent =====
local s = Instance.new("Script"); s.Name = "PNJVivantsJ"
s.Source = [==[
local V = workspace:WaitForChild("SaintTabarnouche")
local MARCHE, REPOS = "rbxassetid://507777826", "rbxassetid://507766388"
local function anim(hum, id)
	local a = hum:FindFirstChildOfClass("Animator") or Instance.new("Animator", hum)
	local x = Instance.new("Animation"); x.AnimationId = id
	local ok, t = pcall(function() return a:LoadAnimation(x) end)
	if ok and t then t.Looped = true; return t end
end
local function bulle(m, t)
	local tete = m:FindFirstChild("Head"); if not tete then return end
	local vieux = tete:FindFirstChild("Bulle"); if vieux then vieux:Destroy() end
	local g = Instance.new("BillboardGui"); g.Name = "Bulle"; g.Size = UDim2.fromOffset(240, 70); g.StudsOffset = Vector3.new(0, 3, 0); g.AlwaysOnTop = true; g.Parent = tete
	local l = Instance.new("TextLabel"); l.Size = UDim2.fromScale(1, 1); l.BackgroundColor3 = Color3.new(1, 1, 1); l.TextColor3 = Color3.fromRGB(30, 30, 40)
	l.Font = Enum.Font.FredokaOne; l.TextScaled = true; l.TextWrapped = true; l.Text = t; l.Parent = g
	Instance.new("UICorner", l).CornerRadius = UDim.new(0, 14)
	local pad = Instance.new("UIPadding", l); pad.PaddingLeft = UDim.new(0, 8); pad.PaddingRight = UDim.new(0, 8); pad.PaddingTop = UDim.new(0, 6); pad.PaddingBottom = UDim.new(0, 6)
	task.delay(4, function() if g.Parent then g:Destroy() end end)
end
local function vivre(m)
	local hum = m:FindFirstChildOfClass("Humanoid"); local hrp = m:FindFirstChild("HumanoidRootPart")
	if not hum or not hrp then return end
	hum.WalkSpeed = 7
	local repos, marche = anim(hum, REPOS), anim(hum, MARCHE)
	if repos then repos:Play() end
	local lignes = string.split(m:GetAttribute("Repliques") or "Salut!", "|")
	local pp = hrp:FindFirstChild("Parler")
	if pp then pp.Triggered:Connect(function() bulle(m, lignes[math.random(1, #lignes)]) end) end
	local chemin = m:FindFirstChild("Chemin")
	if not chemin then return end
	local pts = chemin:GetChildren(); table.sort(pts, function(a, b) return tonumber(a.Name) < tonumber(b.Name) end)
	task.spawn(function()
		local i = 1
		while m.Parent do
			local cible = pts[i].Value + Vector3.new(math.random(-1, 1), 0, math.random(-1, 1))
			if marche then marche:Play() end; if repos then repos:Stop() end
			hum:MoveTo(cible)
			local fini = hum.MoveToFinished:Wait()
			if marche then marche:Stop() end; if repos then repos:Play() end
			task.wait(math.random(15, 45) / 10)
			i = i % #pts + 1
		end
	end)
end
for _, m in ipairs(V:GetDescendants()) do if m:IsA("Model") and m.Name == "PNJ_J" then task.spawn(vivre, m) end end
]==]
s.Parent = V

CHS:SetWaypoint("Après Pack J")
print(string.format("✅ PACK J TERMINÉ : %d magasins/restos aménagés, %d PNJ, %d pièces. Fais Play!", nMag, nPNJ, nP))
