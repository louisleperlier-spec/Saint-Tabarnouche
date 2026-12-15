--[[ SAINT-TABARNOUCHE v6 — PARTIE 1 : « LA GROSSE AVALANCHE » (la carte de la course)
  À coller APRÈS la ville v5 (elle s'ajoute au nord de la ville, ne remplace rien).
  Jeu ARRÊTÉ. Colle tout dans la barre de commande → Entrée. Attends « ✅ PARTIE 1 TERMINÉE ».
  Construit workspace.STCourse :
   • CHEMIN DE LA COURSE : nouvelle rue entre l'Hôpital et la Tour Macaroni (Boulevard des Métiers → nord)
   • PLACE DE LA COURSE (le lobby) : écran géant du compte à rebours, 2 tableaux des meilleurs,
     kiosques Roue du jour / Calendrier de l'Avent / Boutique, sapins, lumières
   • ARÈNE DE PRATIQUE (à l'est de la place) : une petite piste pour pratiquer dash, glisse et saut
   • LA PISTE (2 km vers le nord), 7 sections :
      1 Rue Principale · 2 Forêt du Mont · 3 Érablière · 4 Lac gelé · 5 Château de glace ·
      6 Usine du Père Noël · 7 Sprint final et ARRIVÉE
  Re-coller = refait la piste proprement. Ctrl+Z annule. ]]
if game:GetService("RunService"):IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
local CHS = game:GetService("ChangeHistoryService"); CHS:SetWaypoint("Avant course v6")
local MAT = Enum.Material
local CYL, BALL = Enum.PartType.Cylinder, Enum.PartType.Ball
local function rgb(r, g, b) return Color3.fromRGB(r, g, b) end
local rad = math.rad
local R = Random.new(1912)   -- 19 décembre : toujours la même piste

local vieux = workspace:FindFirstChild("STCourse"); if vieux then vieux:Destroy() end
local V = Instance.new("Folder"); V.Name = "STCourse"; V.Parent = workspace
local function dossier(nom, parent) local f = Instance.new("Folder"); f.Name = nom; f.Parent = parent or V; return f end
local LOBBY, PISTE, DECOR = dossier("Lobby"), dossier("Piste"), dossier("Decor")
local OBST, OBJ, BOOST = dossier("Obstacles"), dossier("CadeauxMystere"), dossier("Boosts")
local PRAT = dossier("ArenePratique")

local C = {
	neige = rgb(240, 242, 255), neigeOmbre = rgb(214, 212, 240), route = rgb(78, 74, 96), trottoir = rgb(170, 166, 190),
	bois = rgb(126, 78, 44), boisClair = rgb(196, 140, 86), blanc = rgb(248, 246, 240), noir = rgb(34, 30, 40),
	vitre = rgb(255, 208, 120), sapin = rgb(46, 120, 70), sapinFonce = rgb(30, 92, 56), pierre = rgb(130, 126, 140),
	rouge = rgb(214, 52, 56), vert = rgb(60, 160, 90), jaune = rgb(255, 200, 60), bleu = rgb(60, 120, 220),
	glace = rgb(170, 220, 255), violet = rgb(120, 70, 200), orange = rgb(240, 140, 40),
}
local LUMIERES = { rgb(255, 70, 70), rgb(80, 230, 110), rgb(255, 210, 70), rgb(90, 160, 255) }

local nParts = 0
local function P(nom, taille, cf, coul, mat, forme, parent)
	local p
	if forme == "coin" then p = Instance.new("WedgePart") else p = Instance.new("Part"); if forme then p.Shape = forme end end
	p.Name = nom; p.Size = taille; p.CFrame = cf; p.Color = coul; p.Material = mat or MAT.SmoothPlastic
	p.Anchored = true; p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
	p.Parent = parent or DECOR; nParts += 1; return p
end
local function deco(p) p.CanCollide = false; p.CanTouch = false; p.CanQuery = false; p.CastShadow = false; return p end
local function lumiere(p, coul, portee, force)
	local l = Instance.new("PointLight"); l.Color = coul or C.vitre; l.Range = portee or 16; l.Brightness = force or 1.2; l.Parent = p; return l
end
local function texte(part, face, txt, coulTexte, nomLabel)
	local g = Instance.new("SurfaceGui"); g.Face = face or Enum.NormalId.Front; g.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
	g.PixelsPerStud = 24; g.LightInfluence = 0; g.Parent = part
	local t = Instance.new("TextLabel"); t.Name = nomLabel or "Texte"; t.BackgroundTransparency = 1; t.Size = UDim2.fromScale(1, 1); t.Text = txt
	t.Font = Enum.Font.FredokaOne; t.TextScaled = true; t.TextColor3 = coulTexte or C.blanc; t.Parent = g
	local s = Instance.new("UIStroke"); s.Thickness = 3; s.Color = C.noir; s.Parent = t
	local pad = Instance.new("UIPadding"); pad.PaddingLeft = UDim.new(0.04, 0); pad.PaddingRight = UDim.new(0.04, 0); pad.Parent = t
	return g, t
end
-- pancarte en bois, texte des 2 côtés
local function pancarte(txt, cf, largeur, hauteur, coul, parent)
	local b = P("Pancarte", Vector3.new(largeur, hauteur, 0.8), cf, coul or C.bois, MAT.WoodPlanks, nil, parent)
	texte(b, Enum.NormalId.Front, txt); texte(b, Enum.NormalId.Back, txt)
	deco(P("NeigeDessus", Vector3.new(largeur + 0.6, 0.6, 1.4), cf * CFrame.new(0, hauteur / 2 + 0.3, 0), C.neige, MAT.Snow, nil, parent))
	return b
end
-- sapin en blocs (même look que la ville v5)
local function sapin(cf, h, parent)
	parent = parent or DECOR
	P("Tronc", Vector3.new(2, h * 0.25, 2), cf * CFrame.new(0, h * 0.125, 0), C.bois, MAT.Wood, nil, parent)
	local etages = 3
	for i = 1, etages do
		local l = h * (0.62 - i * 0.14)
		local y = h * (0.12 + i * 0.22)
		P("Branches", Vector3.new(l, h * 0.22, l), cf * CFrame.new(0, y, 0) * CFrame.Angles(0, rad(i * 17), 0), (i % 2 == 0) and C.sapin or C.sapinFonce, MAT.Grass, nil, parent)
		deco(P("Neige", Vector3.new(l * 0.8, 0.7, l * 0.8), cf * CFrame.new(0, y + h * 0.11 + 0.3, 0) * CFrame.Angles(0, rad(i * 17), 0), C.neige, MAT.Snow, nil, parent))
	end
end
local function lampadaire(x, z, parent)
	P("Poteau", Vector3.new(0.8, 14, 0.8), CFrame.new(x, 7, z), C.noir, MAT.Metal, nil, parent)
	local l = deco(P("Lanterne", Vector3.new(2, 2, 2), CFrame.new(x, 14.5, z), C.vitre, MAT.Neon, nil, parent))
	lumiere(l, C.vitre, 26, 1.4)
end
-- guirlande de lumières entre 2 points
local function guirlande(a, b, parent)
	local n = math.max(4, math.floor((b - a).Magnitude / 4))
	for i = 0, n do
		local t = i / n
		local p = a:Lerp(b, t) - Vector3.new(0, math.sin(t * math.pi) * 2.2, 0)
		deco(P("Lumiere", Vector3.new(0.7, 0.7, 0.7), CFrame.new(p), LUMIERES[i % 4 + 1], MAT.Neon, BALL, parent))
	end
end
-- maison québécoise en blocs (toit en pignon enneigé)
local function maison(cf, l, p, h, coul, parent)
	parent = parent or DECOR
	P("Murs", Vector3.new(l, h, p), cf * CFrame.new(0, h / 2, 0), coul, MAT.SmoothPlastic, nil, parent)
	local toitH = math.min(p * 0.42, 12)
	for _, sg in ipairs({ -1, 1 }) do
		local cf2 = cf * CFrame.new(0, h + toitH / 2, sg * (p / 4 + 0.5)) * CFrame.Angles(0, sg == 1 and rad(180) or 0, 0)
		P("Toit", Vector3.new(l + 2, toitH, p / 2 + 1), cf2, C.rouge, MAT.SmoothPlastic, "coin", parent)
		deco(P("NeigeToit", Vector3.new(l + 2.4, toitH, p / 2 + 1), cf2 * CFrame.new(0, 1, -0.4), C.neige, MAT.Snow, "coin", parent))
	end
	for _, fx in ipairs({ -l / 4, l / 4 }) do
		for _, face in ipairs({ -1, 1 }) do
			local f = deco(P("Fenetre", Vector3.new(l * 0.18, h * 0.3, 0.3), cf * CFrame.new(fx, h * 0.55, face * (p / 2 + 0.1)), C.vitre, MAT.Neon, nil, parent))
			if face == 1 then lumiere(f, C.vitre, 10, 0.8) end
		end
	end
	P("Porte", Vector3.new(l * 0.16, h * 0.5, 0.4), cf * CFrame.new(0, h * 0.25, p / 2 + 0.15), C.bois, MAT.Wood, nil, parent)
	P("Cheminee", Vector3.new(2, toitH + 3, 2), cf * CFrame.new(l / 4, h + toitH / 2 + 1, -p / 4), C.pierre, MAT.Brick, nil, parent)
end

---------------------------------------------------------------- OBSTACLES (lus par le jeu)
-- type « saut »  : bas, il faut SAUTER par-dessus (ou glisser à côté)
-- type « glisse »: barre haute, il faut GLISSER dessous
-- type « mur »   : solide, il faut l'éviter (contourner)
local function obstacle(typ, nom, taille, cf, coul, mat, forme, parent)
	local o = P(nom, taille, cf, coul, mat, forme, parent or OBST)
	o:SetAttribute("Obstacle", typ)
	if typ ~= "mur" then o.CanCollide = false end
	return o
end
local function barreGlisse(z, largeur, coul, txt, parent, x0)
	x0 = x0 or 0
	local b = obstacle("glisse", "BarreGlisse", Vector3.new(largeur, 2.2, 1.4), CFrame.new(x0, 4.1, z), coul, MAT.SmoothPlastic, nil, parent)
	for _, s in ipairs({ -1, 1 }) do
		P("Poteau", Vector3.new(1.2, 6, 1.2), CFrame.new(x0 + s * (largeur / 2 + 0.6), 3, z), C.noir, MAT.Metal, nil, parent or OBST)
	end
	if txt then texte(b, Enum.NormalId.Back, txt); texte(b, Enum.NormalId.Front, txt) end
	-- flèche « GLISSE » au sol, 14 studs avant
	local f = deco(P("IndiceGlisse", Vector3.new(math.min(largeur, 20), 0.1, 5), CFrame.new(x0, 0.35, z + 14), rgb(80, 200, 255), MAT.Neon, nil, parent or OBST))
	f.Transparency = 0.35
	return b
end
local function bancSaut(x, z, largeur, coul, parent)
	local b = obstacle("saut", "BancDeNeige", Vector3.new(largeur, 2.4, 3), CFrame.new(x, 1.5, z), coul or C.neigeOmbre, MAT.Snow, nil, parent)
	return b
end
local function cadeauMystere(x, z, parent)
	local c = P("CadeauMystere", Vector3.new(3.4, 3.4, 3.4), CFrame.new(x, 3, z) * CFrame.Angles(0, rad(45), 0), C.violet, MAT.SmoothPlastic, nil, parent or OBJ)
	c.CanCollide = false
	deco(P("Ruban1", Vector3.new(3.6, 3.6, 0.7), c.CFrame, C.jaune, MAT.SmoothPlastic, nil, c))
	deco(P("Ruban2", Vector3.new(0.7, 3.6, 3.6), c.CFrame, C.jaune, MAT.SmoothPlastic, nil, c))
	local bb = Instance.new("BillboardGui"); bb.Size = UDim2.fromOffset(60, 60); bb.StudsOffset = Vector3.new(0, 3.4, 0); bb.AlwaysOnTop = false; bb.MaxDistance = 140; bb.Parent = c
	local t = Instance.new("TextLabel"); t.BackgroundTransparency = 1; t.Size = UDim2.fromScale(1, 1); t.Text = "?"; t.Font = Enum.Font.LuckiestGuy
	t.TextScaled = true; t.TextColor3 = C.jaune; t.Parent = bb
	local s = Instance.new("UIStroke"); s.Thickness = 3; s.Color = C.noir; s.Parent = t
	lumiere(c, rgb(200, 140, 255), 12, 1)
	return c
end
local function plaqueBoost(x, z, parent)
	local b = deco(P("PlaqueBoost", Vector3.new(10, 0.25, 12), CFrame.new(x, 0.4, z), C.jaune, MAT.Neon, nil, parent or BOOST))
	b.CanQuery = true; b:SetAttribute("Boost", 14)
	for i = 0, 1 do
		deco(P("Fleche", Vector3.new(6, 0.3, 2), CFrame.new(x, 0.5, z + 2 - i * 4) * CFrame.Angles(0, 0, 0), C.orange, MAT.Neon, nil, b))
	end
	texte(b, Enum.NormalId.Top, "☕ BOOST")
	return b
end

---------------------------------------------------------------- 1. CHEMIN DE LA COURSE (relie la ville)
P("CheminDeLaCourse", Vector3.new(28, 0.3, 140), CFrame.new(0, 0.15, -330), C.route, MAT.Asphalt, nil, LOBBY)
for _, s in ipairs({ -1, 1 }) do
	P("Trottoir", Vector3.new(6, 0.6, 140), CFrame.new(s * 17, 0.3, -330), C.trottoir, MAT.Concrete, nil, LOBBY)
	lampadaire(s * 22, -300, LOBBY); lampadaire(s * 22, -360, LOBBY)
end
-- arche d'entrée
for _, s in ipairs({ -1, 1 }) do
	P("PilierArche", Vector3.new(4, 26, 4), CFrame.new(s * 22, 13, -345), C.bleu, MAT.SmoothPlastic, nil, LOBBY)
	deco(P("NeigePilier", Vector3.new(4.6, 1, 4.6), CFrame.new(s * 22, 26.5, -345), C.neige, MAT.Snow, nil, LOBBY))
end
local arche = P("ArcheCourse", Vector3.new(48, 7, 3), CFrame.new(0, 23, -345), C.bleu, MAT.SmoothPlastic, nil, LOBBY)
texte(arche, Enum.NormalId.Back, "🏔️ LA GROSSE AVALANCHE"); texte(arche, Enum.NormalId.Front, "🏙️ RETOUR EN VILLE")
deco(P("NeigeArche", Vector3.new(49, 1.2, 3.6), CFrame.new(0, 27, -345), C.neige, MAT.Snow, nil, LOBBY))
guirlande(Vector3.new(-22, 20, -343), Vector3.new(22, 20, -343), LOBBY)

---------------------------------------------------------------- 2. PLACE DE LA COURSE (lobby)
local place = P("PlaceDeLaCourse", Vector3.new(270, 0.4, 270), CFrame.new(0, 0.2, -525), rgb(196, 196, 214), MAT.Cobblestone, nil, LOBBY)
place:SetAttribute("Lobby", true)
-- bordure + muret
for _, cote in ipairs({ { -135, -525, 2, 270 }, { 135, -555, 2, 210 } }) do
	P("Muret", Vector3.new(cote[3], 3, cote[4]), CFrame.new(cote[1], 1.5, cote[2]), C.pierre, MAT.Brick, nil, LOBBY)
end
-- mur invisible entre la place et la piste (on regarde la course, mais on n'y entre pas à pied)
local murVue = P("MurSpectateurs", Vector3.new(270, 60, 2), CFrame.new(0, 30, -662), C.glace, MAT.Glass, nil, LOBBY)
murVue.Transparency = 1
P("BarriereSpectateurs", Vector3.new(270, 3, 1), CFrame.new(0, 1.5, -661), C.rouge, MAT.SmoothPlastic, nil, LOBBY)
-- sapin géant au centre
sapin(CFrame.new(0, 0.4, -470), 44, LOBBY)
local etoile = deco(P("Etoile", Vector3.new(4, 4, 1), CFrame.new(0, 45, -470), C.jaune, MAT.Neon, nil, LOBBY)); lumiere(etoile, C.jaune, 40, 2)
for i = 1, 16 do
	local a = i / 16 * math.pi * 2
	deco(P("Boule", Vector3.new(1.4, 1.4, 1.4), CFrame.new(math.cos(a) * 9, 14 + (i % 3) * 7, -470 + math.sin(a) * 9), LUMIERES[i % 4 + 1], MAT.Neon, BALL, LOBBY))
end
for _, x in ipairs({ -110, -60, 60, 110 }) do sapin(CFrame.new(x, 0.4, -410), 18 + R:NextNumber() * 6, LOBBY) end
for x = -120, 120, 60 do lampadaire(x, -650, LOBBY) end

-- ÉCRAN GÉANT (compte à rebours) — le texte est mis à jour par le jeu
local function ecran(nom, cf, l, h)
	local cadre = P(nom, Vector3.new(l, h, 1.5), cf, C.noir, MAT.SmoothPlastic, nil, LOBBY)
	local g = Instance.new("SurfaceGui"); g.Name = "EcranGui"; g.Face = Enum.NormalId.Front; g.LightInfluence = 0
	g.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud; g.PixelsPerStud = 20; g.Parent = cadre
	local fond = Instance.new("Frame"); fond.Size = UDim2.fromScale(1, 1); fond.BackgroundColor3 = rgb(40, 26, 80); fond.Parent = g
	local grad = Instance.new("UIGradient"); grad.Color = ColorSequence.new(rgb(70, 40, 150), rgb(20, 14, 50)); grad.Rotation = 90; grad.Parent = fond
	local haut = Instance.new("TextLabel"); haut.Name = "Haut"; haut.BackgroundTransparency = 1; haut.Size = UDim2.fromScale(1, 0.32); haut.Position = UDim2.fromScale(0, 0.06)
	haut.Font = Enum.Font.LuckiestGuy; haut.TextScaled = true; haut.TextColor3 = C.blanc; haut.Text = "PROCHAINE COURSE DANS"; haut.Parent = fond
	local s1 = Instance.new("UIStroke"); s1.Thickness = 4; s1.Color = C.noir; s1.Parent = haut
	local gros = Instance.new("TextLabel"); gros.Name = "Gros"; gros.BackgroundTransparency = 1; gros.Size = UDim2.fromScale(1, 0.58); gros.Position = UDim2.fromScale(0, 0.38)
	gros.Font = Enum.Font.LuckiestGuy; gros.TextScaled = true; gros.TextColor3 = C.jaune; gros.Text = "60"; gros.Parent = fond
	local s2 = Instance.new("UIStroke"); s2.Thickness = 6; s2.Color = C.noir; s2.Parent = gros
	deco(P("NeigeEcran", Vector3.new(l + 1, 1, 2.4), cf * CFrame.new(0, h / 2 + 0.5, 0), C.neige, MAT.Snow, nil, LOBBY))
	cadre:SetAttribute("EcranCourse", true)
	return cadre
end
ecran("EcranCourse", CFrame.new(0, 26, -640) * CFrame.Angles(0, rad(180), 0), 44, 18)   -- face vers la place (+Z)
for _, s in ipairs({ -1, 1 }) do P("PiedEcran", Vector3.new(2, 17, 2), CFrame.new(s * 18, 8.5, -640), C.noir, MAT.Metal, nil, LOBBY) end

-- TABLEAUX DES MEILLEURS (remplis par le serveur)
local function tableau(nom, titre, cf, coul)
	local b = P(nom, Vector3.new(30, 34, 1.5), cf, coul, MAT.SmoothPlastic, nil, LOBBY)
	b:SetAttribute("Tableau", titre)
	local g = Instance.new("SurfaceGui"); g.Name = "TableauGui"; g.Face = Enum.NormalId.Front; g.LightInfluence = 0
	g.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud; g.PixelsPerStud = 20; g.Parent = b
	local t = Instance.new("TextLabel"); t.Name = "Titre"; t.BackgroundTransparency = 1; t.Size = UDim2.new(1, 0, 0.13, 0); t.Font = Enum.Font.LuckiestGuy
	t.TextScaled = true; t.TextColor3 = C.blanc; t.Text = titre; t.Parent = g
	local st = Instance.new("UIStroke"); st.Thickness = 4; st.Color = C.noir; st.Parent = t
	local liste = Instance.new("Frame"); liste.Name = "Liste"; liste.BackgroundColor3 = rgb(250, 248, 255); liste.Position = UDim2.new(0.04, 0, 0.15, 0)
	liste.Size = UDim2.new(0.92, 0, 0.82, 0); liste.Parent = g
	local c = Instance.new("UICorner"); c.CornerRadius = UDim.new(0, 24); c.Parent = liste
	local l = Instance.new("UIListLayout"); l.Padding = UDim.new(0, 6); l.Parent = liste
	local pad = Instance.new("UIPadding"); pad.PaddingTop = UDim.new(0, 10); pad.PaddingLeft = UDim.new(0, 10); pad.PaddingRight = UDim.new(0, 10); pad.Parent = liste
	deco(P("NeigeTableau", Vector3.new(31, 1.2, 2.6), cf * CFrame.new(0, 17.6, 0), C.neige, MAT.Snow, nil, LOBBY))
	for _, s in ipairs({ -1, 1 }) do P("Pied", Vector3.new(1.6, 4, 1.6), cf * CFrame.new(s * 12, -19, 0), C.noir, MAT.Metal, nil, LOBBY) end
	return b
end
tableau("TableauVictoires", "🏆 PLUS DE VICTOIRES", CFrame.new(-62, 21, -630) * CFrame.Angles(0, rad(195), 0), C.violet)
tableau("TableauNiveaux", "⭐ PLUS HAUT NIVEAU", CFrame.new(62, 21, -630) * CFrame.Angles(0, rad(165), 0), C.bleu)

-- KIOSQUES (le jeu ouvre le bon menu quand on appuie sur E)
local function kiosque(menu, titre, x, z, coul, rot)
	local cf = CFrame.new(x, 0, z) * CFrame.Angles(0, rad(rot or 0), 0)
	local base = P("Kiosque_" .. menu, Vector3.new(14, 6, 8), cf * CFrame.new(0, 3, 0), coul, MAT.SmoothPlastic, nil, LOBBY)
	P("Comptoir", Vector3.new(15, 1, 9), cf * CFrame.new(0, 6.5, 0), C.boisClair, MAT.WoodPlanks, nil, LOBBY)
	for _, s in ipairs({ -1, 1 }) do P("Poteau", Vector3.new(1, 8, 1), cf * CFrame.new(s * 6.5, 11, 3.5), C.blanc, MAT.SmoothPlastic, nil, LOBBY) end
	-- auvent rayé
	for i = 0, 6 do
		P("Auvent", Vector3.new(2.2, 0.6, 10), cf * CFrame.new(-6.6 + i * 2.2, 15.2, 0.5) * CFrame.Angles(rad(-12), 0, 0), (i % 2 == 0) and coul or C.blanc, MAT.SmoothPlastic, nil, LOBBY)
	end
	deco(P("NeigeAuvent", Vector3.new(15.6, 0.7, 10), cf * CFrame.new(0, 15.8, 0.5) * CFrame.Angles(rad(-12), 0, 0), C.neige, MAT.Snow, nil, LOBBY))
	pancarte(titre, cf * CFrame.new(0, 19, 0), 16, 3.4, coul, LOBBY)
	local pr = Instance.new("ProximityPrompt"); pr.Name = "STMenu"; pr.ActionText = "Ouvrir"; pr.ObjectText = titre; pr.KeyboardKeyCode = Enum.KeyCode.E
	pr.HoldDuration = 0; pr.MaxActivationDistance = 14; pr.RequiresLineOfSight = false; pr.Parent = base
	base:SetAttribute("Menu", menu)
	return base, cf
end
local _, cfRoue = kiosque("roue", "🎡 ROUE DU JOUR", -90, -520, C.rouge, 90)
-- grosse roue décorative au-dessus du kiosque
local roue = deco(P("RoueDeco", Vector3.new(1.4, 16, 16), cfRoue * CFrame.new(0, 28, 0) * CFrame.Angles(0, rad(90), 0), C.blanc, MAT.SmoothPlastic, CYL, LOBBY))
for i = 0, 7 do
	local a = i / 8 * math.pi * 2
	deco(P("Pointe", Vector3.new(0.6, 6.6, 3.4), roue.CFrame * CFrame.Angles(a, 0, 0) * CFrame.new(-0.6, 3.6, 0), ({ rgb(240, 90, 170), C.rouge, C.orange, C.jaune, C.vert, rgb(80, 190, 240), C.bleu, C.violet })[i + 1], MAT.Neon, nil, LOBBY))
end
roue:SetAttribute("Tourne", true)
local _, cfCal = kiosque("calendrier", "🎄 CALENDRIER DE L'AVENT", 90, -520, C.vert, -90)
local cal = P("CalendrierDeco", Vector3.new(14, 14, 1), cfCal * CFrame.new(0, 28, 0), C.rouge, MAT.SmoothPlastic, nil, LOBBY)
for i = 0, 24 do
	local cx, cy = i % 5, math.floor(i / 5)
	local cc = deco(P("Case", Vector3.new(2.2, 2.2, 0.4), cal.CFrame * CFrame.new(4.8 - cx * 2.4, 4.8 - cy * 2.4, 0.6), LUMIERES[i % 4 + 1], MAT.SmoothPlastic, nil, LOBBY))
	texte(cc, Enum.NormalId.Back, tostring(i + 1))
end
kiosque("boutique", "🛒 BOUTIQUE", -40, -590, C.bleu, 0)
kiosque("pratique", "🎯 ARÈNE DE PRATIQUE", 120, -600, rgb(40, 170, 160), -90)

-- zone d'inscription (lumineuse) devant l'écran
local zone = deco(P("ZoneDepart", Vector3.new(80, 0.12, 40), CFrame.new(0, 0.45, -615), rgb(120, 220, 255), MAT.Neon, nil, LOBBY))
zone.Transparency = 0.55
pancarte("🏁 RESTE SUR LA PLACE POUR ÊTRE DANS LA COURSE", CFrame.new(0, 8, -590), 40, 4, C.bleu, LOBBY)

---------------------------------------------------------------- 3. LA PISTE
local DEPART_Z, ARRIVEE_Z = -760, -2760
local L = 60     -- largeur de la piste
local function solSection(nom, z1, z2, coulPiste, matPiste, coulCote, matCote)
	local long = z1 - z2
	local cz = (z1 + z2) / 2
	local s = P("Sol_" .. nom, Vector3.new(L, 1, long), CFrame.new(0, -0.3, cz), coulPiste, matPiste, nil, PISTE)
	s:SetAttribute("Section", nom)
	for _, cote in ipairs({ -1, 1 }) do
		P("Cote", Vector3.new(300, 1, long), CFrame.new(cote * (L / 2 + 150), -0.5, cz), coulCote or C.neige, matCote or MAT.Snow, nil, DECOR)
		-- muret visible + mur invisible
		P("Muret", Vector3.new(2, 4, long), CFrame.new(cote * (L / 2 + 1), 1.8, cz), C.boisClair, MAT.WoodPlanks, nil, PISTE)
		deco(P("NeigeMuret", Vector3.new(2.6, 0.8, long), CFrame.new(cote * (L / 2 + 1), 4.1, cz), C.neige, MAT.Snow, nil, PISTE))
		local inv = P("MurInvisible", Vector3.new(2, 80, long), CFrame.new(cote * (L / 2 + 1), 40, cz), C.blanc, MAT.SmoothPlastic, nil, PISTE)
		inv.Transparency = 1
	end
	return s
end
local function panneauSection(txt, z, coul)
	for _, s in ipairs({ -1, 1 }) do P("Pilier", Vector3.new(3, 24, 3), CFrame.new(s * (L / 2 + 3), 12, z), coul, MAT.SmoothPlastic, nil, DECOR) end
	local a = P("ArcheSection", Vector3.new(L + 9, 6, 2), CFrame.new(0, 24, z), coul, MAT.SmoothPlastic, nil, DECOR)
	texte(a, Enum.NormalId.Back, txt); texte(a, Enum.NormalId.Front, txt)
	deco(P("Neige", Vector3.new(L + 10, 1, 2.6), CFrame.new(0, 27.4, z), C.neige, MAT.Snow, nil, DECOR))
	guirlande(Vector3.new(-L / 2 - 3, 21, z + 1.2), Vector3.new(L / 2 + 3, 21, z + 1.2), DECOR)
end
local function rangeeCadeaux(z) for _, x in ipairs({ -18, 0, 18 }) do cadeauMystere(x, z) end end

-- ENCLOS DE DÉPART (z -700 à -760)
solSection("Depart", -664, DEPART_Z, rgb(90, 86, 110), MAT.Asphalt)
local ligne = deco(P("LigneDepart", Vector3.new(L, 0.15, 3), CFrame.new(0, 0.3, DEPART_Z), C.blanc, MAT.SmoothPlastic, nil, PISTE))
for i = 0, 14 do deco(P("Damier", Vector3.new(2, 0.2, 1.5), CFrame.new(-L / 2 + 2 + i * 4, 0.33, DEPART_Z + 0.75), C.noir, MAT.SmoothPlastic, nil, PISTE)) end
local porte = P("PorteDepart", Vector3.new(L, 14, 1.4), CFrame.new(0, 7, DEPART_Z - 2), rgb(255, 80, 80), MAT.ForceField, nil, PISTE)
porte.Transparency = 0.45; porte:SetAttribute("PorteDepart", true)
for _, s in ipairs({ -1, 1 }) do P("PilierDepart", Vector3.new(4, 30, 4), CFrame.new(s * (L / 2 + 3), 15, DEPART_Z), C.rouge, MAT.SmoothPlastic, nil, PISTE) end
local archeDep = P("ArcheDepart", Vector3.new(L + 10, 7, 3), CFrame.new(0, 30, DEPART_Z), C.rouge, MAT.SmoothPlastic, nil, PISTE)
texte(archeDep, Enum.NormalId.Back, "🏁 DÉPART — COURS PLUS VITE QUE LA NEIGE!")
texte(archeDep, Enum.NormalId.Front, "🏔️ SAUVE-TOI!")
deco(P("NeigeArche", Vector3.new(L + 11, 1.2, 3.6), CFrame.new(0, 34, DEPART_Z), C.neige, MAT.Snow, nil, PISTE))
-- les 12 places de départ
local DEPARTS = dossier("PlacesDepart", PISTE)
for i = 0, 11 do
	local x = -22 + (i % 6) * 8.8
	local z = DEPART_Z + 8 + math.floor(i / 6) * 8
	local pl = deco(P("Place" .. (i + 1), Vector3.new(5, 0.1, 5), CFrame.new(x, 0.3, z), rgb(120, 200, 255), MAT.Neon, nil, DEPARTS))
	pl.Transparency = 0.5
end
-- gradins pour regarder (côté lobby)
for i = 0, 3 do P("Gradin", Vector3.new(50, 1.5 + i * 1.5, 4), CFrame.new(-100, (1.5 + i * 1.5) / 2, -644 - i * 4), C.boisClair, MAT.WoodPlanks, nil, LOBBY) end

-- SECTION 1 : RUE PRINCIPALE (-760 → -1050)
solSection("RuePrincipale", DEPART_Z, -1050, C.route, MAT.Asphalt)
panneauSection("1 · LA RUE PRINCIPALE", -790, C.rouge)
for z = -800, -1040, -36 do
	for _, s in ipairs({ -1, 1 }) do
		maison(CFrame.new(s * (L / 2 + 22), 0, z) * CFrame.Angles(0, rad(s * -90), 0), 22, 18, 14 + R:NextInteger(0, 8), ({ rgb(90, 140, 210), rgb(230, 200, 90), rgb(200, 80, 80), rgb(140, 100, 200), rgb(90, 180, 140) })[R:NextInteger(1, 5)])
		lampadaire(s * (L / 2 + 6), z - 18)
	end
	guirlande(Vector3.new(-L / 2, 16, z - 18), Vector3.new(L / 2, 16, z - 18))
end
bancSaut(-14, -840, 24); bancSaut(14, -900, 24)
barreGlisse(-950, L, C.rouge, "🎄 JOYEUX NOËL SAINT-T 🎄")
obstacle("mur", "CharStationne", Vector3.new(10, 6, 18), CFrame.new(-16, 3, -990), C.bleu, MAT.SmoothPlastic)
obstacle("mur", "Deneigeuse", Vector3.new(12, 9, 20), CFrame.new(16, 4.5, -1025), C.jaune, MAT.Metal)
rangeeCadeaux(-870)
plaqueBoost(0, -1010)

-- SECTION 2 : FORÊT DU MONT (-1050 → -1340)
solSection("ForetDuMont", -1050, -1340, C.neige, MAT.Snow)
panneauSection("2 · LA FORÊT DU MONT", -1060, C.sapinFonce)
for z = -1060, -1340, -14 do
	for _, s in ipairs({ -1, 1 }) do sapin(CFrame.new(s * (L / 2 + 8 + R:NextNumber() * 60), 0, z + R:NextNumber() * 10), 22 + R:NextNumber() * 16) end
end
for _, d in ipairs({ { -10, -1110 }, { 14, -1150 }, { -18, -1205 }, { 6, -1240 }, { 20, -1300 } }) do
	local t = obstacle("mur", "SapinPiste", Vector3.new(4, 14, 4), CFrame.new(d[1], 7, d[2]), C.bois, MAT.Wood)
	sapin(CFrame.new(d[1], 0, d[2]), 24)
	t.Transparency = 1
end
for _, z in ipairs({ -1130, -1180, -1270, -1320 }) do
	obstacle("saut", "Buche", Vector3.new(2.6, L - 4, 2.6), CFrame.new(0, 1.3, z) * CFrame.Angles(0, 0, rad(90)), C.bois, MAT.Wood, CYL)
end
rangeeCadeaux(-1220)

-- SECTION 3 : L'ÉRABLIÈRE (-1340 → -1620)
solSection("Erabliere", -1340, -1620, rgb(230, 226, 240), MAT.Snow)
panneauSection("3 · L'ÉRABLIÈRE", -1350, C.orange)
for z = -1360, -1610, -20 do
	for _, s in ipairs({ -1, 1 }) do
		local x = s * (L / 2 + 10 + R:NextNumber() * 50)
		P("Erable", Vector3.new(3, 16, 3), CFrame.new(x, 8, z), C.bois, MAT.Wood)
		P("Feuilles", Vector3.new(14, 9, 14), CFrame.new(x, 19, z), ({ C.orange, C.rouge, rgb(250, 180, 50) })[R:NextInteger(1, 3)], MAT.Grass)
		deco(P("Neige", Vector3.new(12, 0.8, 12), CFrame.new(x, 23.8, z), C.neige, MAT.Snow))
		deco(P("Chaudiere", Vector3.new(1.4, 1.6, 1.4), CFrame.new(x - s * 1.9, 4, z), C.pierre, MAT.Metal, CYL))
	end
end
-- cabane à sucre au bord de la piste
maison(CFrame.new(-L / 2 - 30, 0, -1480) * CFrame.Angles(0, rad(90), 0), 34, 24, 16, C.bois)
pancarte("🍁 CABANE À SUCRE", CFrame.new(-L / 2 - 8, 9, -1480) * CFrame.Angles(0, rad(90), 0), 18, 4, C.rouge)
for _, z in ipairs({ -1400, -1460, -1530, -1590 }) do
	barreGlisse(z, L, rgb(60, 150, 230), "🍁 TUBULURE")
end
obstacle("mur", "Baril", Vector3.new(6, 7, 6), CFrame.new(-12, 3.5, -1500), C.bois, MAT.Wood, CYL).CFrame = CFrame.new(-12, 3.5, -1500) * CFrame.Angles(0, 0, rad(90))
obstacle("mur", "Baril", Vector3.new(6, 7, 6), CFrame.new(15, 3.5, -1565), C.bois, MAT.Wood, CYL).CFrame = CFrame.new(15, 3.5, -1565) * CFrame.Angles(0, 0, rad(90))
-- tire sur la neige : zone collante (ralentit)
local tire = deco(P("TireSurLaNeige", Vector3.new(20, 0.2, 16), CFrame.new(10, 0.3, -1430), rgb(200, 120, 40), MAT.Glass, nil, BOOST))
tire.CanQuery = true; tire:SetAttribute("Boost", -8)
rangeeCadeaux(-1500)
plaqueBoost(-14, -1610)

-- SECTION 4 : LE LAC GELÉ (-1620 → -1900)
local lac = solSection("LacGele", -1620, -1900, rgb(170, 215, 245), MAT.Glacier, rgb(190, 225, 250), MAT.Glacier)
lac.CustomPhysicalProperties = PhysicalProperties.new(0.9, 0.04, 0, 100, 1)   -- ça glisse!
panneauSection("4 · LE LAC GELÉ", -1630, rgb(80, 170, 230))
local couleursCabanes = { C.rouge, C.jaune, C.bleu, C.vert, C.violet, C.orange }
for i, d in ipairs({ { -14, -1680 }, { 12, -1720 }, { -4, -1770 }, { 18, -1810 }, { -18, -1840 }, { 4, -1880 } }) do
	local cab = obstacle("mur", "CabaneAPeche", Vector3.new(9, 8, 9), CFrame.new(d[1], 4, d[2]), couleursCabanes[i], MAT.WoodPlanks)
	P("ToitCabane", Vector3.new(10, 3, 10), CFrame.new(d[1], 9.5, d[2]), C.noir, MAT.SmoothPlastic, "coin", OBST)
	deco(P("NeigeCabane", Vector3.new(10.4, 0.6, 10.4), CFrame.new(d[1], 11.2, d[2]), C.neige, MAT.Snow))
	local f = deco(P("Fenetre", Vector3.new(3, 2, 0.2), cab.CFrame * CFrame.new(0, 1, 4.6), C.vitre, MAT.Neon)); lumiere(f, C.vitre, 8, 0.7)
end
for _, z in ipairs({ -1700, -1790, -1860 }) do bancSaut(R:NextInteger(-12, 12), z, 18, C.neige) end
rangeeCadeaux(-1750)

-- SECTION 5 : LE CHÂTEAU DE GLACE (-1900 → -2180) — tunnel
solSection("ChateauDeGlace", -1900, -2180, rgb(200, 230, 250), MAT.Ice)
panneauSection("5 · LE CHÂTEAU DE GLACE", -1910, rgb(120, 200, 255))
for z = -1930, -2170, -24 do
	for _, s in ipairs({ -1, 1 }) do
		local pil = P("PilierGlace", Vector3.new(6, 30, 6), CFrame.new(s * (L / 2 + 2), 15, z), C.glace, MAT.Glass)
		pil.Transparency = 0.25
		deco(P("Lueur", Vector3.new(2, 2, 2), CFrame.new(s * (L / 2 - 2), 18, z), rgb(150, 220, 255), MAT.Neon, BALL));
	end
	local voute = P("Voute", Vector3.new(L + 10, 4, 8), CFrame.new(0, 31, z), C.glace, MAT.Glass)
	voute.Transparency = 0.3
	for k = -3, 3 do deco(P("Glacon", Vector3.new(1, 4 + (k % 2) * 2, 1), CFrame.new(k * 8, 27, z), C.blanc, MAT.Ice)) end
end
for _, z in ipairs({ -1960, -2030, -2100, -2160 }) do
	barreGlisse(z, L, rgb(150, 220, 255), "❄️ GLAÇONS")
end
for _, d in ipairs({ { -15, -1995 }, { 15, -2065 }, { 0, -2135 } }) do
	local st = obstacle("mur", "StatueGlace", Vector3.new(8, 12, 8), CFrame.new(d[1], 6, d[2]), C.glace, MAT.Glass)
	st.Transparency = 0.2
end
rangeeCadeaux(-2045)

-- SECTION 6 : L'USINE DU PÈRE NOËL (-2180 → -2460)
solSection("Usine", -2180, -2460, rgb(150, 60, 60), MAT.DiamondPlate)
panneauSection("6 · L'USINE DU PÈRE NOËL", -2190, C.rouge)
for _, s in ipairs({ -1, 1 }) do
	P("MurUsine", Vector3.new(6, 30, 280), CFrame.new(s * (L / 2 + 30), 15, -2320), rgb(190, 50, 50), MAT.Brick)
	for z = -2200, -2440, -30 do
		local f = deco(P("Fenetre", Vector3.new(0.4, 8, 10), CFrame.new(s * (L / 2 + 26.8), 16, z), C.vitre, MAT.Neon)); lumiere(f, C.vitre, 18, 1)
	end
end
for z = -2210, -2450, -30 do
	-- cannes de Noël rayées des deux côtés
	for _, s in ipairs({ -1, 1 }) do
		for k = 0, 4 do P("Canne", Vector3.new(1.6, 3, 1.6), CFrame.new(s * (L / 2 - 2), 1.5 + k * 3, z), (k % 2 == 0) and C.rouge or C.blanc, MAT.SmoothPlastic, CYL).CFrame = CFrame.new(s * (L / 2 - 2), 1.5 + k * 3, z) * CFrame.Angles(0, 0, rad(90)) end
	end
end
for _, z in ipairs({ -2230, -2330, -2420 }) do barreGlisse(z, L, C.blanc, "🍬 CANNES DE NOËL") end
for _, d in ipairs({ { -12, -2270 }, { 12, -2300 }, { -6, -2370 }, { 18, -2395 }, { -20, -2440 } }) do
	local c = obstacle("mur", "PileDeCadeaux", Vector3.new(8, 8, 8), CFrame.new(d[1], 4, d[2]), couleursCabanes[R:NextInteger(1, 6)], MAT.SmoothPlastic)
	deco(P("Ruban", Vector3.new(8.3, 8.3, 1.4), c.CFrame, C.jaune, MAT.SmoothPlastic))
	local c2 = obstacle("mur", "PileDeCadeaux", Vector3.new(5, 5, 5), CFrame.new(d[1] + 1, 10.5, d[2]) * CFrame.Angles(0, rad(30), 0), couleursCabanes[R:NextInteger(1, 6)], MAT.SmoothPlastic)
	c2.CanCollide = true
end
for _, z in ipairs({ -2250, -2350 }) do bancSaut(0, z, L - 4, rgb(255, 230, 200)) end
rangeeCadeaux(-2320)

-- SECTION 7 : SPRINT FINAL + ARRIVÉE (-2460 → -2900)
solSection("SprintFinal", -2460, -2900, C.route, MAT.Asphalt)
panneauSection("7 · LE SPRINT FINAL", -2470, C.jaune)
for _, z in ipairs({ -2520, -2600, -2680 }) do plaqueBoost(-14, z); plaqueBoost(14, z - 40) end
bancSaut(0, -2560, L - 4); barreGlisse(-2640, L, C.violet, "🏁 PRESQUE!")
for z = -2480, -2880, -40 do for _, s in ipairs({ -1, 1 }) do lampadaire(s * (L / 2 + 6), z) end end
-- ARCHE D'ARRIVÉE
for _, s in ipairs({ -1, 1 }) do P("PilierArrivee", Vector3.new(5, 34, 5), CFrame.new(s * (L / 2 + 3), 17, ARRIVEE_Z), C.vert, MAT.SmoothPlastic, nil, PISTE) end
local archeArr = P("ArcheArrivee", Vector3.new(L + 12, 8, 3), CFrame.new(0, 34, ARRIVEE_Z), C.vert, MAT.SmoothPlastic, nil, PISTE)
texte(archeArr, Enum.NormalId.Back, "🏆 ARRIVÉE — T'AS SURVÉCU!"); texte(archeArr, Enum.NormalId.Front, "🏆 ARRIVÉE")
deco(P("NeigeArrivee", Vector3.new(L + 13, 1.2, 3.6), CFrame.new(0, 38.5, ARRIVEE_Z), C.neige, MAT.Snow, nil, PISTE))
local ligneArr = deco(P("LigneArrivee", Vector3.new(L, 0.15, 4), CFrame.new(0, 0.3, ARRIVEE_Z), C.blanc, MAT.Neon, nil, PISTE)); ligneArr:SetAttribute("Arrivee", true)
guirlande(Vector3.new(-L / 2 - 3, 30, ARRIVEE_Z + 1.6), Vector3.new(L / 2 + 3, 30, ARRIVEE_Z + 1.6), PISTE)
-- podium
local podium = { { 0, 6, C.jaune, "1" }, { -9, 4, rgb(200, 200, 210), "2" }, { 9, 2.6, rgb(205, 127, 50), "3" } }
for _, p in ipairs(podium) do
	local b = P("Podium" .. p[4], Vector3.new(8, p[2], 8), CFrame.new(p[1], p[2] / 2, -2850), p[3], MAT.SmoothPlastic, nil, PISTE)
	texte(b, Enum.NormalId.Back, p[4])
end
sapin(CFrame.new(-24, 0, -2880), 30); sapin(CFrame.new(24, 0, -2880), 30)
local fin = P("MurFin", Vector3.new(L + 4, 40, 4), CFrame.new(0, 20, -2902), C.neigeOmbre, MAT.Snow, nil, PISTE)
texte(fin, Enum.NormalId.Back, "🎉 BRAVO! RETOUR À LA PLACE BIENTÔT")

---------------------------------------------------------------- 4. ARÈNE DE PRATIQUE (x 170 → 300)
local AX = 235
P("SolPratique", Vector3.new(50, 0.6, 260), CFrame.new(AX, 0.3, -530), rgb(70, 160, 150), MAT.Concrete, nil, PRAT)
for _, s in ipairs({ -1, 1 }) do
	P("MuretPratique", Vector3.new(2, 4, 260), CFrame.new(AX + s * 26, 2, -530), C.blanc, MAT.SmoothPlastic, nil, PRAT)
	local inv = P("MurInvisible", Vector3.new(2, 40, 260), CFrame.new(AX + s * 26, 20, -530), C.blanc, MAT.SmoothPlastic, nil, PRAT); inv.Transparency = 1
end
pancarte("🎯 ARÈNE DE PRATIQUE", CFrame.new(AX, 10, -402), 30, 5, rgb(40, 170, 160), PRAT)
local etapes = {
	{ -430, "1. COURS! Ta vitesse monte toute seule" },
	{ -455, "2. DASH : Shift ou bouton DASH" },
	{ -500, "3. SAUTE par-dessus le banc : Espace" },
	{ -550, "4. GLISSE sous la barre : C ou bouton GLISSE" },
	{ -600, "5. Prends un cadeau ? puis appuie sur F (OBJET)" },
}
for _, e in ipairs(etapes) do
	pancarte(e[2], CFrame.new(AX - 18, 6, e[1]) * CFrame.Angles(0, rad(90), 0), 26, 3, rgb(40, 120, 120), PRAT)
end
bancSaut(AX, -515, 46, C.neige, PRAT)
barreGlisse(-565, 46, rgb(80, 200, 255), "GLISSE!", PRAT, AX)
plaqueBoost(AX, -475, PRAT)
cadeauMystere(AX - 10, -615, PRAT); cadeauMystere(AX + 10, -615, PRAT)
for _, o in ipairs(PRAT:GetDescendants()) do
	if o:GetAttribute("Obstacle") then o.Parent = OBST end
	if o.Name == "CadeauMystere" then o.Parent = OBJ end
	if o.Name == "PlaqueBoost" then o.Parent = BOOST end
end
local retour = P("RetourPratique", Vector3.new(46, 8, 3), CFrame.new(AX, 4, -650), rgb(80, 200, 255), MAT.ForceField, nil, PRAT)
retour.CanCollide = false; retour.Transparency = 0.4; retour:SetAttribute("RetourPratique", true)
texte(retour, Enum.NormalId.Back, "↩️ RECOMMENCER")
-- passage entre la place et l'arène
P("PassageArene", Vector3.new(76, 0.4, 40), CFrame.new(172, 0.2, -420), rgb(196, 196, 214), MAT.Cobblestone, nil, PRAT)

print(("✅ PARTIE 1 TERMINÉE : piste « La Grosse Avalanche » (%d morceaux). Colle maintenant la Partie 2."):format(nParts))
CHS:SetWaypoint("Course v6 Partie 1")
