--[[ SAINT-TABARNOUCHE — PACK E : RUE DE LA COMMUNAUTÉ
  À coller APRÈS le Pack A. Barre « Execute a command », bouton Run.
  Ajoute à l'ouest (passe sous l'arche « Rue de la Communauté », derrière la voie du train)
  les places que ta communauté a demandées, toutes avec toit en pente, glaçons, couronne et enseigne en bois :
  Paroisse (Sœur Marie, Sœur Rosa), Quincaillerie de Mike, Comptoir à Jus, La Folie Glacée, La Calisthèque,
  Banque, Épicerie de Gally, Spa, Galerie de la Capitale, Gym Nark, Poste de police (Émile), École secondaire,
  Maison de retraite, Ferme de Théa, Ferme de P-Y, Garage de Gab, Roteux à CaseOh, SlimClim,
  Fruits de mer Chez Dylan, Raph Motos & VR, Magasin de sapins, Les Poupées qui parlent, Garderie, Café Tim-Tab,
  + Grande Tour Jaypvvv12 (statue de Dylan), Monument Paquin, Maison champignon de Royal,
  patinoire extérieure glissante, statue géante en pull, Mur des OG. 13 nouvelles jobs.
  Re-coller = refait le pack proprement. Ctrl+Z annule. ]]
if game:GetService("RunService"):IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
local V = workspace:FindFirstChild("SaintTabarnouche")
if not V then error("❌ Colle d'abord la Partie 1 (la ville v3) dans une place vide.") end
local CHS = game:GetService("ChangeHistoryService"); CHS:SetWaypoint("Avant Pack E")
local vieux = V:FindFirstChild("PackE_Communaute"); if vieux then vieux:Destroy() end
local Z = Instance.new("Model"); Z.Name = "PackE_Communaute"; Z.Parent = V
for _, o in ipairs(V:GetDescendants()) do if o:GetAttribute("Pack") == "E" then o:Destroy() end end
-- ===== OUTILS (communs aux packs) =====
local MAT = Enum.Material
local CYL, BALL = Enum.PartType.Cylinder, Enum.PartType.Ball
local function rgb(r, g, b) return Color3.fromRGB(r, g, b) end
local BLANC, NEIGE, BLEU, BOIS, OR = rgb(240, 242, 246), rgb(242, 246, 252), rgb(25, 70, 170), rgb(90, 52, 24), rgb(255, 200, 70)
local CHAUD = rgb(255, 214, 150)
local function P(parent, nom, taille, cf, coul, mat, forme)
	local p = Instance.new("Part"); p.Name = nom; p.Size = taille; p.CFrame = cf; p.Color = coul
	p.Material = mat or MAT.SmoothPlastic; p.Anchored = true
	p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
	if forme then p.Shape = forme end; p.Parent = parent; return p
end
local function deco(p) p.CanCollide = false; p.CastShadow = false; return p end
local function cylDebout(parent, nom, diam, h, pos, coul, mat)
	return P(parent, nom, Vector3.new(h, diam, diam), CFrame.new(pos) * CFrame.Angles(0, 0, math.pi / 2), coul, mat, CYL)
end
local function lumiere(p, coul, portee, force)
	local l = Instance.new("PointLight"); l.Color = coul or CHAUD; l.Range = portee or 16; l.Brightness = force or 1.5; l.Parent = p; return l
end
local function texte(part, t, coul, face, police)
	local g = Instance.new("SurfaceGui"); g.Face = face or Enum.NormalId.Front; g.LightInfluence = 0
	g.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud; g.PixelsPerStud = 40
	local l = Instance.new("TextLabel"); l.Size = UDim2.fromScale(1, 1); l.BackgroundTransparency = 1
	l.Text = t; l.TextScaled = true; l.Font = police or Enum.Font.FredokaOne; l.TextColor3 = coul or rgb(255, 230, 160)
	local pad = Instance.new("UIPadding"); pad.PaddingTop = UDim.new(0.12, 0); pad.PaddingBottom = UDim.new(0.12, 0); pad.PaddingLeft = UDim.new(0.05, 0); pad.PaddingRight = UDim.new(0.05, 0); pad.Parent = l
	l.Parent = g; g.Parent = part; return l
end
local AMP = { rgb(255, 70, 70), rgb(70, 220, 110), OR, CHAUD }
-- enseigne en bois avec ampoules (cf : l'avant (-Z) regarde dehors)
local function enseigne(parent, cf, w, h, t, fond, coul)
	local s = P(parent, "Enseigne", Vector3.new(w, h, 0.6), cf, fond or BOIS, MAT.Wood)
	texte(s, t, coul)
	deco(P(parent, "Cadre", Vector3.new(w + 0.6, h + 0.6, 0.4), cf * CFrame.new(0, 0, 0.2), rgb(200, 150, 60), MAT.Wood))
	local n = math.floor(w / 1.4)
	for k = 0, n do
		for _, y in ipairs({ h / 2 - 0.35, -h / 2 + 0.35 }) do
			deco(P(parent, "Ampoule", Vector3.new(0.35, 0.35, 0.35), cf * CFrame.new(-w / 2 + 0.3 + k * (w - 0.6) / n, y, -0.4), rgb(255, 235, 170), MAT.Neon, BALL))
		end
	end
	return s
end
local function guirlande(parent, a, b, chute)
	local n = math.max(4, math.floor((a - b).Magnitude / 2))
	for k = 0, n do
		local t = k / n
		local p = a:Lerp(b, t) - Vector3.new(0, math.sin(t * math.pi) * (chute or 3), 0)
		deco(P(parent, "Ampoule", Vector3.new(0.55, 0.55, 0.55), CFrame.new(p), AMP[k % 4 + 1], MAT.Neon, BALL))
	end
end
local function glacons(parent, cf, w)
	for k = 0, math.floor(w / 1.3) do
		local L = 0.8 + (k * 7 % 5) * 0.35
		deco(P(parent, "Glacon", Vector3.new(0.3, L, 0.3), cf * CFrame.new(-w / 2 + 0.6 + k * 1.3, -L / 2, 0), rgb(200, 235, 255), MAT.Glass)).Transparency = 0.25
	end
end
local function sapin(parent, pos, h)
	cylDebout(parent, "Tronc", h * 0.1, h * 0.25, pos + Vector3.new(0, h * 0.12, 0), rgb(90, 60, 35), MAT.Wood)
	for i = 0, 3 do
		local d, y = h * (0.62 - i * 0.13), h * (0.25 + i * 0.18)
		cylDebout(parent, "Branches", d, h * 0.2, pos + Vector3.new(0, y, 0), rgb(28, 88, 52), MAT.Grass)
		deco(cylDebout(parent, "NeigeSapin", d * 0.85, h * 0.04, pos + Vector3.new(0, y + h * 0.11, 0), NEIGE, MAT.Snow))
	end
end
local function lampadaire(parent, pos)
	cylDebout(parent, "Poteau", 0.6, 12, pos + Vector3.new(0, 6, 0), rgb(30, 50, 40), MAT.Metal)
	local l = P(parent, "Lanterne", Vector3.new(1.5, 2, 1.5), CFrame.new(pos + Vector3.new(0, 12.6, 0)), rgb(255, 215, 140), MAT.Neon)
	lumiere(l, CHAUD, 22, 1.4)
	deco(P(parent, "Noeud", Vector3.new(1.6, 1.2, 0.5), CFrame.new(pos + Vector3.new(0, 9.5, 0.4)), rgb(200, 30, 40)))
end
-- kiosque du marché (avant -Z vers « regarde »)
local function kiosque(parent, pos, regarde, t)
	local b = CFrame.lookAt(pos, Vector3.new(regarde.X, pos.Y, regarde.Z))
	P(parent, "Comptoir", Vector3.new(9, 3.2, 3), b * CFrame.new(0, 1.6, -1.5), rgb(120, 80, 45), MAT.WoodPlanks)
	deco(P(parent, "NeigeComptoir", Vector3.new(9.2, 0.4, 3.2), b * CFrame.new(0, 3.4, -1.5), NEIGE, MAT.Snow))
	P(parent, "Fond", Vector3.new(9, 7, 0.6), b * CFrame.new(0, 3.5, 2.5), rgb(110, 72, 40), MAT.WoodPlanks)
	for _, sx in ipairs({ -4.3, 4.3 }) do P(parent, "Poteau", Vector3.new(0.6, 7, 0.6), b * CFrame.new(sx, 3.5, -2.8), rgb(110, 72, 40), MAT.Wood) end
	for k = 0, 5 do
		P(parent, "Toit", Vector3.new(1.7, 0.4, 7.2), b * CFrame.new(-4.25 + k * 1.7, 7.6, 0) * CFrame.Angles(-0.25, 0, 0), k % 2 == 0 and rgb(200, 35, 45) or rgb(40, 130, 70))
	end
	deco(P(parent, "NeigeToit", Vector3.new(10.4, 0.5, 7.4), b * CFrame.new(0, 8.1, 0.2) * CFrame.Angles(-0.25, 0, 0), NEIGE, MAT.Snow))
	enseigne(parent, b * CFrame.new(0, 9.8, -2.6), 7, 1.8, t)
	guirlande(parent, (b * CFrame.new(-4.5, 7, -3.4)).Position, (b * CFrame.new(4.5, 7, -3.4)).Position, 0.8)
	local lt = P(parent, "Lanterne", Vector3.new(0.9, 1.3, 0.9), b * CFrame.new(3.6, 5.6, -3.2), rgb(255, 215, 140), MAT.Neon); lumiere(lt, CHAUD, 14, 1)
	for k = 0, 2 do P(parent, "Pot", Vector3.new(0.8, 1, 0.8), b * CFrame.new(-2.5 + k * 1.6, 4, -1.5), ({ rgb(160, 60, 30), rgb(230, 170, 40), rgb(200, 40, 40) })[k + 1], MAT.Glass, CYL).CFrame = b * CFrame.new(-2.5 + k * 1.6, 4, -1.5) * CFrame.Angles(0, 0, math.pi / 2) end
	cylDebout(parent, "Baril", 2.2, 2.8, (b * CFrame.new(5.8, 1.4, -1)).Position, rgb(110, 70, 40), MAT.Wood)
end
local function feuDeCamp(parent, c)
	for k = 0, 9 do
		local a = k / 10 * math.pi * 2
		P(parent, "PierreFeu", Vector3.new(1.6, 1.1, 1.6), CFrame.new(c + Vector3.new(math.cos(a) * 3, 0.5, math.sin(a) * 3)) * CFrame.Angles(0, a, 0), rgb(120, 116, 110), MAT.Slate)
	end
	for k = 0, 2 do P(parent, "Buche", Vector3.new(4, 0.8, 0.8), CFrame.new(c + Vector3.new(0, 0.6, 0)) * CFrame.Angles(0, k * math.pi / 3, 0), rgb(90, 60, 35), MAT.Wood, CYL) end
	local coeur = deco(P(parent, "CoeurFeu", Vector3.new(1, 1, 1), CFrame.new(c + Vector3.new(0, 1.2, 0)), rgb(255, 140, 40), MAT.Neon)); coeur.Transparency = 0.4
	local f = Instance.new("Fire"); f.Size = 7; f.Heat = 12; f.Color = rgb(255, 150, 50); f.SecondaryColor = rgb(255, 60, 20); f.Parent = coeur
	local sm = Instance.new("Smoke"); sm.Opacity = 0.12; sm.RiseVelocity = 4; sm.Size = 3; sm.Parent = coeur
	local l = lumiere(coeur, rgb(255, 150, 70), 30, 3); l.Shadows = true
	for k = 0, 3 do
		local a = k / 4 * math.pi * 2 + 0.4
		local pos = c + Vector3.new(math.cos(a) * 7, 0.6, math.sin(a) * 7)
		P(parent, "BancBuche", Vector3.new(5, 1.4, 1.4), CFrame.lookAt(pos, c) * CFrame.Angles(0, math.pi / 2, 0), rgb(110, 72, 40), MAT.Wood, CYL)
		local s = Instance.new("Seat"); s.Name = "Siege"; s.Size = Vector3.new(2, 0.4, 2); s.Transparency = 1; s.Anchored = true
		s.CFrame = CFrame.lookAt(pos + Vector3.new(0, 0.9, 0), Vector3.new(c.X, pos.Y + 0.9, c.Z)); s.Parent = parent
	end
end
local function caisse(parent, pos, t) local c = P(parent, "Caisse", Vector3.new(t, t, t), CFrame.new(pos + Vector3.new(0, t / 2, 0)) * CFrame.Angles(0, (pos.X * 3 % 7) / 7, 0), rgb(150, 105, 60), MAT.WoodPlanks); deco(P(parent, "NeigeCaisse", Vector3.new(t + 0.1, 0.3, t + 0.1), c.CFrame * CFrame.new(0, t / 2 + 0.15, 0), NEIGE, MAT.Snow)) end
local function baril(parent, pos) cylDebout(parent, "Baril", 2.2, 2.8, pos + Vector3.new(0, 1.4, 0), rgb(110, 70, 40), MAT.Wood) end
-- pylône en treillis (antenne)
local function pylone(parent, pos, w, h)
	for _, sx in ipairs({ -1, 1 }) do for _, sz in ipairs({ -1, 1 }) do
		P(parent, "Montant", Vector3.new(0.5, h, 0.5), CFrame.new(pos + Vector3.new(sx * w / 2, h / 2, sz * w / 2)), rgb(110, 85, 65), MAT.CorrodedMetal)
	end end
	for y = 4, h, 5 do
		for _, c in ipairs({ { 0, -1, w, 0.3 }, { 0, 1, w, 0.3 }, { -1, 0, 0.3, w }, { 1, 0, 0.3, w } }) do
			deco(P(parent, "Traverse", Vector3.new(c[3], 0.3, c[4]), CFrame.new(pos + Vector3.new(c[1] * w / 2, y, c[2] * w / 2)), rgb(110, 85, 65), MAT.CorrodedMetal))
		end
		for _, f in ipairs({ { Vector3.new(-1, 0, -1), Vector3.new(1, 0, -1) }, { Vector3.new(-1, 0, 1), Vector3.new(1, 0, 1) }, { Vector3.new(-1, 0, -1), Vector3.new(-1, 0, 1) }, { Vector3.new(1, 0, -1), Vector3.new(1, 0, 1) } }) do
			local a = pos + f[1] * w / 2 + Vector3.new(0, y - 5, 0); local b = pos + f[2] * w / 2 + Vector3.new(0, y, 0)
			deco(P(parent, "Diagonale", Vector3.new(0.25, 0.25, (b - a).Magnitude), CFrame.lookAt((a + b) / 2, b), rgb(110, 85, 65), MAT.CorrodedMetal))
		end
	end
end
local function antenne(parent, pos, haut, angle)
	pylone(parent, pos, 3, haut)
	local cf = CFrame.new(pos + Vector3.new(0, haut + 2, 0)) * CFrame.Angles(0, angle or 0, 0) * CFrame.Angles(0.6, 0, 0)
	P(parent, "Parabole", Vector3.new(0.6, 7, 7), cf * CFrame.Angles(0, math.pi / 2, 0), rgb(225, 230, 240), MAT.SmoothPlastic, CYL)
	P(parent, "Recepteur", Vector3.new(0.3, 0.3, 3), cf * CFrame.new(0, 0, -1.5), rgb(80, 80, 90), MAT.Metal)
	local b = P(parent, "Balise", Vector3.new(0.8, 0.8, 0.8), CFrame.new(pos + Vector3.new(0, haut + 0.5, 0)), rgb(255, 60, 60), MAT.Neon, BALL); lumiere(b, rgb(255, 80, 80), 10, 1)
end
local function deneigeuse(parent, pos, angle)
	local b = CFrame.new(pos) * CFrame.Angles(0, angle, 0)
	local O = rgb(255, 120, 20)
	P(parent, "Chassis", Vector3.new(6, 2, 11), b * CFrame.new(0, 2.4, 0), O)
	P(parent, "Cabine", Vector3.new(5.6, 3.6, 4.5), b * CFrame.new(0, 5.2, 1.2), O)
	deco(P(parent, "Vitre", Vector3.new(5, 2, 0.2), b * CFrame.new(0, 5.8, -1.1), rgb(160, 200, 230), MAT.Glass)).Transparency = 0.3
	deco(P(parent, "NeigeToit", Vector3.new(5.8, 0.5, 4.7), b * CFrame.new(0, 7.2, 1.2), NEIGE, MAT.Snow))
	for _, sx in ipairs({ -3.1, 3.1 }) do for _, sz in ipairs({ -3.2, 3.2 }) do P(parent, "Roue", Vector3.new(1.4, 3.4, 3.4), b * CFrame.new(sx, 1.7, sz), rgb(25, 25, 30), MAT.Rubber, CYL) end end
	P(parent, "Lame", Vector3.new(9, 2.6, 0.7), b * CFrame.new(0, 1.6, -7) * CFrame.Angles(0.3, 0, 0), O, MAT.Metal)
	deco(P(parent, "NeigeLame", Vector3.new(8, 1.4, 1.6), b * CFrame.new(0, 1, -8.2), NEIGE, MAT.Snow))
	for _, sx in ipairs({ -2, 2 }) do lumiere(P(parent, "Phare", Vector3.new(1, 0.7, 0.3), b * CFrame.new(sx, 3, -5.6), rgb(255, 240, 190), MAT.Neon), CHAUD, 14, 1) end
	P(parent, "Gyrophare", Vector3.new(1, 0.6, 1), b * CFrame.new(0, 7.6, 1.2), rgb(255, 170, 30), MAT.Neon)
end
local function camion4x4(parent, pos, angle)
	local b = CFrame.new(pos) * CFrame.Angles(0, angle, 0)
	local O = rgb(240, 110, 25)
	P(parent, "Caisse4x4", Vector3.new(6.4, 2.2, 10), b * CFrame.new(0, 4.6, 0), O)
	for _, sx in ipairs({ -1, 1 }) do for _, sz in ipairs({ -1, 1 }) do
		P(parent, "GrosseRoue", Vector3.new(2.2, 5.6, 5.6), b * CFrame.new(sx * 3.9, 2.8, sz * 3.4), rgb(25, 25, 30), MAT.Rubber, CYL)
		deco(P(parent, "Jante", Vector3.new(2.3, 2.4, 2.4), b * CFrame.new(sx * 3.9, 2.8, sz * 3.4), rgb(170, 170, 180), MAT.Metal, CYL))
		deco(P(parent, "Arceau", Vector3.new(0.4, 3.4, 0.4), b * CFrame.new(sx * 2.8, 7.4, sz * 1.8), rgb(60, 60, 65), MAT.Metal))
	end end
	deco(P(parent, "ArceauHaut", Vector3.new(6, 0.4, 4), b * CFrame.new(0, 9.1, 0), rgb(60, 60, 65), MAT.Metal))
	for k = -1, 1 do deco(P(parent, "Feux", Vector3.new(1, 0.6, 0.6), b * CFrame.new(k * 1.4, 9.5, -1.8), rgb(255, 200, 40), MAT.Neon)) end
	P(parent, "Siege4x4", Vector3.new(2, 1.5, 2), b * CFrame.new(0, 6.4, 0.6), rgb(40, 40, 45))
end
local function borne(dossier, nom, emploi, salaire, lieu, cf)
	local b = P(dossier, "Borne_" .. nom, Vector3.new(2, 4.4, 1.2), cf * CFrame.new(0, 2.2, 0), rgb(40, 140, 80))
	b:SetAttribute("Emploi", emploi); b:SetAttribute("Salaire", salaire); b:SetAttribute("Lieu", lieu)
	texte(b, "💼 " .. emploi, BLANC)
	local pp = Instance.new("ProximityPrompt"); pp.Name = "Postuler"; pp.ActionText = "Postuler (" .. salaire .. " 🪙/min)"; pp.ObjectText = emploi; pp.KeyboardKeyCode = Enum.KeyCode.E; pp.HoldDuration = 0.3; pp.Parent = b
	return b
end
local function destination(nom, pos, icone, ordre)
	local RS = game:GetService("ReplicatedStorage")
	local d = RS:FindFirstChild("STDestinations"); if not d then return end
	local v = d:FindFirstChild(nom) or Instance.new("Vector3Value"); v.Name = nom; v.Value = pos; v:SetAttribute("Icone", icone); v:SetAttribute("Ordre", ordre); v.Parent = d
end
local function sol(parent, nom, pos, taille, coul, mat) return P(parent, nom, taille, CFrame.new(pos), coul, mat) end
-- ===== FIN OUTILS =====
-- ============ SOL, RUE DE LA COMMUNAUTÉ, ACCÈS ============
sol(Z, "SolOuest", Vector3.new(-575, -1, 0), Vector3.new(250, 2, 760), NEIGE, MAT.Snow)
sol(Z, "RueCommunaute", Vector3.new(-560, 0.2, 0), Vector3.new(24, 0.4, 680), rgb(118, 112, 106), MAT.Cobblestone)
sol(Z, "AccesOuest", Vector3.new(-455, 0.2, 0), Vector3.new(210, 0.4, 20), rgb(118, 112, 106), MAT.Cobblestone)
-- enlever les sapins de la forêt qui bloquent l'accès
for _, p in ipairs(V:GetDescendants()) do
	if p:IsA("BasePart") and not p:IsDescendantOf(Z) and p.Position.X < -390 and p.Position.X > -460 and math.abs(p.Position.Z) < 18 and p.Position.Y > 0.5 then p:Destroy() end
end
do
	local a = P(Z, "ArcheCommunaute", Vector3.new(2, 2, 26), CFrame.new(-470, 16, 0), BOIS, MAT.Wood)
	for _, sz in ipairs({ -12, 12 }) do P(Z, "PiedArche", Vector3.new(2, 16, 2), CFrame.new(-470, 8, sz), BOIS, MAT.Wood) end
	enseigne(Z, CFrame.lookAt(Vector3.new(-469, 19, 0), Vector3.new(-400, 19, 0)), 20, 3.4, "Rue de la Communauté")
	guirlande(Z, Vector3.new(-470, 15, -12), Vector3.new(-470, 15, 12), 2)
end
for z = -330, 330, 40 do for _, x in ipairs({ -546, -574 }) do lampadaire(Z, Vector3.new(x, 0.4, z)) end end

-- ============ CONSTRUCTEUR DE BÂTISSE (toit en pente, enseigne, glaçons, couronne) ============
local TOITS = { rgb(170, 35, 40), rgb(40, 95, 60), rgb(55, 60, 75), rgb(30, 60, 130) }
local nB = 0
local function batisse(o)
	nB += 1
	local m = Instance.new("Model"); m.Name = o.nom; m.Parent = Z
	local b = CFrame.lookAt(o.pos, Vector3.new(o.regarde.X, o.pos.Y, o.regarde.Z))
	local function L(x, y, z) return b * CFrame.new(x, y, z) end
	local w, d, h = o.w or 30, o.d or 24, o.h or 16
	P(m, "Fondation", Vector3.new(w + 2, 1, d + 2), L(0, 0.5, 0), rgb(110, 112, 120), MAT.Concrete)
	P(m, "Murs", Vector3.new(w, h, d), L(0, 1 + h / 2, 0), o.mur, o.mat or MAT.Brick)
	local top = 1 + h
	if o.toit ~= "plat" then
		local rh = math.min(12, d * 0.45)
		for _, s in ipairs({ 1, -1 }) do
			local r = s == 1 and CFrame.new() or CFrame.Angles(0, math.pi, 0)
			local wd = Instance.new("WedgePart"); wd.Name = "Toit"; wd.Anchored = true; wd.Size = Vector3.new(w + 2, rh, d / 2 + 1.2)
			wd.CFrame = L(0, top + rh / 2, 0) * r * CFrame.new(0, 0, -(d / 4 + 0.6)); wd.Color = o.toitC or TOITS[nB % 4 + 1]; wd.Material = MAT.Slate; wd.Parent = m
			local sn = wd:Clone(); sn.Name = "NeigeToit"; sn.Color = NEIGE; sn.Material = MAT.Snow; sn.Size = wd.Size + Vector3.new(0.4, 0, 0); sn.CFrame = wd.CFrame * CFrame.new(0, 0.5, 0); sn.CanCollide = false; sn.Parent = m
		end
	else
		P(m, "Corniche", Vector3.new(w + 1, 1, d + 1), L(0, top + 0.5, 0), rgb(70, 72, 80), MAT.Concrete)
		deco(P(m, "NeigeToit", Vector3.new(w + 1.2, 0.8, d + 1.2), L(0, top + 1.3, 0), NEIGE, MAT.Snow))
	end
	glacons(m, L(0, top, -d / 2 - 0.5), w)
	-- façade : porte, fenêtres, vitrine
	P(m, "Porte", Vector3.new(5, 8, 0.4), L(0, 5, -d / 2 - 0.2), rgb(85, 50, 30), MAT.Wood)
	local cou = P(m, "Couronne", Vector3.new(0.6, 2.6, 2.6), L(0, 10.2, -d / 2 - 0.5) * CFrame.Angles(0, math.pi / 2, 0), rgb(30, 110, 55), MAT.Grass, CYL)
	deco(P(m, "Noeud", Vector3.new(1.2, 0.8, 0.3), L(0, 9, -d / 2 - 0.8), rgb(200, 30, 40)))
	for _, sx in ipairs({ -1, 1 }) do
		deco(P(m, "Vitrine", Vector3.new(w / 2 - 6, 5, 0.3), L(sx * (w / 4 + 1.5), 4.5, -d / 2 - 0.2), rgb(255, 215, 140), MAT.Neon)).Transparency = 0.2
		local l = P(m, "Lanterne", Vector3.new(0.9, 1.4, 0.9), L(sx * 3.6, 7.5, -d / 2 - 0.6), rgb(255, 215, 140), MAT.Neon); lumiere(l, CHAUD, 14, 1)
		if h > 14 then
			for k = 0, 1 do deco(P(m, "Fenetre", Vector3.new(3, 3.4, 0.3), L(sx * (w / 4 - 2 + k * 5), h - 3, -d / 2 - 0.2), rgb(255, 215, 140), MAT.Neon)) end
		end
	end
	enseigne(m, L(0, math.min(top - 2.6, 13), -d / 2 - 0.7), math.min(w - 4, 26), 3.6, o.nom)
	if o.sous then local pl = P(m, "Plaque", Vector3.new(math.min(w - 6, 18), 1.6, 0.3), L(0, 1.2, -d / 2 - 3.4), BOIS, MAT.Wood); texte(pl, o.sous) end
	guirlande(m, L(-w / 2, top - 0.6, -d / 2 - 0.6).Position, L(w / 2, top - 0.6, -d / 2 - 0.6).Position, 1)
	if o.emploi then local bb = borne(V:FindFirstChild("Bornes") or V, (string.gsub(o.nom, "%W", "")), o.emploi, o.sal or 45, o.nom, L(w / 2 - 2, 0, -d / 2 - 5)); bb:SetAttribute("Pack", "E") end
	return m, L
end

-- ============ LES BÂTISSES (côté ouest x=-600 regarde l'est, côté est x=-520 regarde l'ouest) ============
local RUE = Vector3.new(-560, 0, 0)
local function ouest(z) return Vector3.new(-602, 0, z), Vector3.new(-560, 0, z) end
local function est(z) return Vector3.new(-518, 0, z), Vector3.new(-560, 0, z) end
local LISTE = {
	-- côté ouest
	{ c = ouest, z = -300, nom = "Paroisse", sous = "Sœur Marie · Sœur Rosa", mur = rgb(215, 208, 195), mat = MAT.Limestone, h = 20, w = 30, d = 28, special = "clocher" },
	{ c = ouest, z = -255, nom = "Quincaillerie de Mike", mur = rgb(195, 85, 40), emploi = "Quincaillier", sal = 42 },
	{ c = ouest, z = -210, nom = "Comptoir à Jus", sous = "100 % jus pour les jeunes", mur = rgb(130, 35, 85) },
	{ c = ouest, z = -165, nom = "La Folie Glacée", sous = "Crèmerie", mur = rgb(130, 215, 245), mat = MAT.SmoothPlastic, emploi = "Crémier", sal = 40 },
	{ c = ouest, z = -120, nom = "La Calisthèque", sous = "Bibliothèque", mur = rgb(145, 110, 80), mat = MAT.WoodPlanks, emploi = "Bibliothécaire", sal = 40 },
	{ c = ouest, z = -75, nom = "Banque Tabarnouche", sous = "Coffre de la ville", mur = rgb(190, 195, 205), mat = MAT.Marble, toit = "plat", emploi = "Banquier", sal = 55 },
	{ c = ouest, z = 75, nom = "Épicerie de Gally", sous = "Fondée par GallyxQc", mur = rgb(75, 165, 85), emploi = "Épicier", sal = 40 },
	{ c = ouest, z = 120, nom = "Spa Détente Nordique", sous = "Bain chaud + massothérapie", mur = rgb(125, 195, 185), mat = MAT.WoodPlanks, emploi = "Massothérapeute", sal = 50 },
	{ c = ouest, z = 170, nom = "Galerie de la Capitale", sous = "Centre d'achats nommé par Mathix", mur = rgb(220, 205, 175), mat = MAT.Limestone, w = 40, d = 30, h = 20, toit = "plat" },
	{ c = ouest, z = 220, nom = "Gym Nark", sous = "gamixlepoisson", mur = rgb(60, 64, 78), mat = MAT.Metal, toit = "plat", emploi = "Entraîneur", sal = 45 },
	{ c = ouest, z = 265, nom = "Poste de police", sous = "Commandant Émile", mur = rgb(45, 75, 145), mat = MAT.Concrete, toit = "plat", emploi = "Policier", sal = 50, special = "police" },
	{ c = ouest, z = 310, nom = "École secondaire", sous = "d'Oli", mur = rgb(175, 95, 65), w = 40, h = 18, emploi = "Prof", sal = 45 },
	-- côté est
	{ c = est, z = -300, nom = "Maison de retraite", sous = "Les Aînés", mur = rgb(225, 205, 175), mat = MAT.WoodPlanks },
	{ c = est, z = -255, nom = "Ferme de Théa", sous = "Théa Michaud", mur = rgb(170, 45, 45), mat = MAT.WoodPlanks, special = "silo" },
	{ c = est, z = -210, nom = "Ferme de P-Y", mur = rgb(165, 50, 40), mat = MAT.WoodPlanks, special = "silo", emploi = "Fermier", sal = 40 },
	{ c = est, z = -165, nom = "Garage de Gab", mur = rgb(85, 90, 100), mat = MAT.Metal, emploi = "Mécanicien", sal = 45 },
	{ c = est, z = -120, nom = "Roteux à CaseOh", sous = "Hot-dogs géants", mur = rgb(225, 75, 45), mat = MAT.SmoothPlastic, emploi = "Vendeur de roteux", sal = 40 },
	{ c = est, z = -75, nom = "SlimClim", sous = "Nettoyage d'air climatisé", mur = rgb(100, 205, 230), mat = MAT.Metal, toit = "plat" },
	{ c = est, z = 75, nom = "Fruits de mer Chez Dylan", mur = rgb(110, 165, 220), mat = MAT.WoodPlanks, emploi = "Cuisinier", sal = 45 },
	{ c = est, z = 120, nom = "Raph Motos & VR", sous = "Motoneiges, motos, VR", mur = rgb(40, 42, 50), mat = MAT.Metal, toit = "plat" },
	{ c = est, z = 170, nom = "Magasin de sapins", sous = "beaa.privatee · attention au Grinch!", mur = rgb(42, 110, 62), mat = MAT.WoodPlanks },
	{ c = est, z = 220, nom = "Les Poupées qui parlent", sous = "iamtalk", mur = rgb(210, 120, 185), mat = MAT.SmoothPlastic },
	{ c = est, z = 265, nom = "Garderie", sous = "user_coralie27", mur = rgb(255, 215, 95), mat = MAT.SmoothPlastic, emploi = "Éducatrice", sal = 40 },
	{ c = est, z = 310, nom = "Café Tim-Tab", sous = "Anthony au comptoir", mur = rgb(165, 42, 42), emploi = "Barista", sal = 40 },
}
for _, o in ipairs(LISTE) do
	o.pos, o.regarde = o.c(o.z)
	local m, L = batisse(o)
	local d, h, w = o.d or 24, o.h or 16, o.w or 30
	if o.special == "clocher" then
		P(m, "Clocher", Vector3.new(7, 16, 7), L(0, h + 9, 4), rgb(215, 208, 195), MAT.Limestone)
		for i, s in ipairs({ { 7.4, 3 }, { 5.4, 3 }, { 3.4, 3 }, { 1.6, 3 } }) do cylDebout(m, "Fleche", s[1], s[2], L(0, h + 17 + (i - 1) * 3 + 1.5, 4).Position, rgb(60, 80, 110), MAT.Slate) end
		P(m, "Croix", Vector3.new(0.5, 4, 0.5), L(0, h + 31, 4), OR, MAT.Metal); P(m, "Croix", Vector3.new(2.4, 0.5, 0.5), L(0, h + 31.6, 4), OR, MAT.Metal)
	elseif o.special == "silo" then
		cylDebout(m, "Silo", 8, 26, L(w / 2 + 5, 13, 4).Position, rgb(200, 200, 205), MAT.Metal)
		cylDebout(m, "NeigeSilo", 8.4, 1, L(w / 2 + 5, 26.4, 4).Position, NEIGE, MAT.Snow)
		for k = 0, 5 do P(m, "Cloture", Vector3.new(0.4, 3, 6), L(-w / 2 - 6, 1.5, -d / 2 + k * 6), rgb(120, 80, 45), MAT.Wood) end
	elseif o.special == "police" then
		for k, c in ipairs({ rgb(255, 40, 40), rgb(40, 90, 255) }) do lumiere(P(m, "Gyro", Vector3.new(1.4, 1, 1.4), L(-2 + (k - 1) * 4, h + 2.4, -d / 2 + 2), c, MAT.Neon), c, 18, 2) end
		local auto = CFrame.lookAt(L(w / 2 + 6, 0, -d / 2 + 4).Position, L(w / 2 + 6, 0, -d).Position)
		P(m, "AutoPolice", Vector3.new(5, 2.4, 10), auto * CFrame.new(0, 2, 0), BLANC); P(m, "CabineAuto", Vector3.new(4.6, 2, 5), auto * CFrame.new(0, 4.2, 0.5), rgb(30, 50, 110))
		for _, sx in ipairs({ -2.6, 2.6 }) do for _, sz in ipairs({ -3, 3 }) do P(m, "RoueAuto", Vector3.new(1, 2.2, 2.2), auto * CFrame.new(sx, 1.1, sz), rgb(25, 25, 30), MAT.Rubber, CYL) end end
		lumiere(P(m, "GyroAuto", Vector3.new(2.4, 0.6, 0.8), auto * CFrame.new(0, 5.5, 0.5), rgb(255, 40, 40), MAT.Neon), rgb(255, 40, 40), 14, 2)
	end
end

-- ============ GRANDE TOUR, MONUMENT, MAISON CHAMPIGNON (bout nord de la rue) ============
do
	local t = Vector3.new(-560, 0, -360)
	P(Z, "GrandeTour", Vector3.new(30, 100, 30), CFrame.new(t + Vector3.new(0, 50, -20)), rgb(90, 120, 165), MAT.Glass)
	for y = 8, 96, 8 do deco(P(Z, "EtageTour", Vector3.new(30.4, 0.8, 30.4), CFrame.new(t + Vector3.new(0, y, -20)), rgb(230, 235, 245), MAT.Metal)) end
	for y = 4, 92, 8 do for _, sx in ipairs({ -8, 0, 8 }) do deco(P(Z, "FenetreTour", Vector3.new(5, 4, 0.3), CFrame.new(t + Vector3.new(sx, y + 2, -4.8)), rgb(255, 215, 140), MAT.Neon)).Transparency = 0.3 end end
	cylDebout(Z, "AntenneTour", 1, 20, t + Vector3.new(0, 110, -20), rgb(200, 205, 215), MAT.Metal)
	lumiere(P(Z, "BaliseTour", Vector3.new(1.4, 1.4, 1.4), CFrame.new(t + Vector3.new(0, 120.5, -20)), rgb(255, 60, 60), MAT.Neon, BALL), rgb(255, 80, 80), 30, 2)
	local pl = P(Z, "NomTour", Vector3.new(28, 5, 0.6), CFrame.new(t + Vector3.new(0, 88, -4.6)), BOIS, MAT.Wood); texte(pl, "Tour Jaypvvv12")
	enseigne(Z, CFrame.lookAt(t + Vector3.new(0, 9, -4.4), t + Vector3.new(0, 9, 20)), 20, 3.4, "La Grande Tour")
	-- statue de Dylan à l'entrée (bonhomme bloc)
	local s = t + Vector3.new(12, 0, 2)
	P(Z, "SocleStatue", Vector3.new(6, 3, 6), CFrame.new(s + Vector3.new(0, 1.5, 0)), rgb(140, 145, 155), MAT.Marble)
	for _, p in ipairs({ { 0, 7, 0, 3, 3, 1.6 }, { -0.8, 4, 0, 1.4, 3, 1.4 }, { 0.8, 4, 0, 1.4, 3, 1.4 }, { 0, 9.5, 0, 2, 2, 2 }, { -2.2, 7, 0, 1.4, 3, 1.4 }, { 2.2, 7, 0, 1.4, 3, 1.4 } }) do
		P(Z, "Statue", Vector3.new(p[4], p[5], p[6]), CFrame.new(s + Vector3.new(p[1], p[2], p[3])), rgb(200, 170, 80), MAT.Metal)
	end
	local ps = P(Z, "PlaqueStatue", Vector3.new(5.8, 1.2, 0.2), CFrame.new(s + Vector3.new(0, 1.8, 3.1)) * CFrame.Angles(0, math.pi, 0), BOIS, MAT.Wood); texte(ps, "Dylan")
	-- monument Paquin
	local mp = Vector3.new(-530, 0, -345)
	P(Z, "SocleMonument", Vector3.new(10, 2, 10), CFrame.new(mp + Vector3.new(0, 1, 0)), rgb(150, 150, 160), MAT.Granite)
	for i, s2 in ipairs({ { 6, 10 }, { 4.6, 10 }, { 3.2, 8 } }) do P(Z, "Obelisque", Vector3.new(s2[1], s2[2], s2[1]), CFrame.new(mp + Vector3.new(0, 2 + (i - 1) * 9.5 + s2[2] / 2, 0)), rgb(200, 202, 210), MAT.Marble) end
	local pp = P(Z, "PlaqueMonument", Vector3.new(6, 2, 0.3), CFrame.lookAt(mp + Vector3.new(0, 5, 3.2), mp + Vector3.new(0, 5, 10)), BOIS, MAT.Wood); texte(pp, "Monument Paquin")
	-- maison champignon de Royal
	local mc = Vector3.new(-590, 0, -345)
	cylDebout(Z, "PiedChampignon", 10, 12, mc + Vector3.new(0, 6, 0), rgb(240, 230, 210), MAT.SmoothPlastic)
	local chap = P(Z, "Chapeau", Vector3.new(24, 24, 24), CFrame.new(mc + Vector3.new(0, 14, 0)), rgb(210, 40, 45), MAT.SmoothPlastic, BALL)
	P(Z, "DessousChapeau", Vector3.new(24.2, 12, 24.2), CFrame.new(mc + Vector3.new(0, 7.9, 0)), NEIGE, MAT.Snow).Transparency = 1
	for k = 0, 9 do local a = k / 10 * math.pi * 2; local e = 0.5 + (k % 3) * 0.25; deco(P(Z, "Pois", Vector3.new(3, 3, 3), CFrame.new(mc + Vector3.new(math.cos(a) * 11.5 * math.cos(e), 14 + 11.5 * math.sin(e), math.sin(a) * 11.5 * math.cos(e))), BLANC, MAT.SmoothPlastic, BALL)) end
	P(Z, "PorteChampignon", Vector3.new(3.4, 6, 0.4), CFrame.new(mc + Vector3.new(0, 3, 5.1)), rgb(85, 50, 30), MAT.Wood)
	local pc = P(Z, "PlaqueChampignon", Vector3.new(8, 1.6, 0.3), CFrame.lookAt(mc + Vector3.new(0, 7.5, 5.2), mc + Vector3.new(0, 7.5, 20)), BOIS, MAT.Wood); texte(pc, "Maison de Royal")
end

-- ============ PLACE DE LA COMMUNAUTÉ : patinoire, statue géante en pull, mur des OG ============
do
	-- patinoire extérieure (côté ouest, z = 0)
	local c = Vector3.new(-605, 0, 0)
	local glace = P(Z, "PatinoireExterieure", Vector3.new(36, 0.6, 50), CFrame.new(c + Vector3.new(0, 0.3, 0)), rgb(185, 228, 255), MAT.Ice)
	glace.CustomPhysicalProperties = PhysicalProperties.new(0.7, 0.01, 0.5, 1, 1)
	for _, s in ipairs({ { 0, -25.5, 37, 1 }, { 0, 25.5, 37, 1 }, { -18.5, 0, 1, 50 }, { 18.5, 0, 1, 18 } }) do P(Z, "Bande", Vector3.new(s[3], 2.4, s[4]), CFrame.new(c + Vector3.new(s[1], 1.2, s[2])), BLANC, MAT.SmoothPlastic) end
	for _, sz in ipairs({ -22, 22 }) do
		P(Z, "But", Vector3.new(3, 3, 4), CFrame.new(c + Vector3.new(0, 1.5, sz)), rgb(200, 30, 40), MAT.Metal).Transparency = 0.4
	end
	guirlande(Z, c + Vector3.new(-18, 10, -25), c + Vector3.new(-18, 10, 25), 3)
	guirlande(Z, c + Vector3.new(18, 10, -25), c + Vector3.new(18, 10, 25), 3)
	for _, p in ipairs({ { -18, -25 }, { -18, 25 }, { 18, -25 }, { 18, 25 } }) do cylDebout(Z, "Poteau", 0.6, 10, c + Vector3.new(p[1], 5, p[2]), BOIS, MAT.Wood) end
	enseigne(Z, CFrame.lookAt(c + Vector3.new(19, 6, 12), c + Vector3.new(40, 6, 12)), 14, 3, "⛸️ Patinoire")
	-- statue géante en pull (côté est)
	local s = Vector3.new(-515, 0, 0)
	P(Z, "SocleGeant", Vector3.new(16, 4, 16), CFrame.new(s + Vector3.new(0, 2, 0)), rgb(140, 150, 165), MAT.Slate)
	local function bloc(n, t, o, c2, m) return P(Z, n, t, CFrame.lookAt(s + o, s + o + Vector3.new(-1, 0, 0)), c2, m) end
	for _, sz in ipairs({ -1.8, 1.8 }) do bloc("JambeGeant", Vector3.new(3.4, 9, 3.4), Vector3.new(0, 8.5, sz), rgb(60, 70, 110), MAT.Fabric) end
	bloc("PullGeant", Vector3.new(7.4, 9, 4), Vector3.new(0, 17.5, 0), rgb(120, 185, 230), MAT.Fabric)
	for _, sz in ipairs({ -5.4, 5.4 }) do bloc("BrasGeant", Vector3.new(3.4, 9, 3.4), Vector3.new(0, 17.5, sz), rgb(120, 185, 230), MAT.Fabric) end
	bloc("TeteGeant", Vector3.new(4.6, 4.6, 4.6), Vector3.new(0, 24.3, 0), rgb(255, 210, 160), MAT.SmoothPlastic)
	bloc("TuqueGeant", Vector3.new(5, 2, 5), Vector3.new(0, 27.4, 0), BLEU, MAT.Fabric)
	P(Z, "Pompon", Vector3.new(1.6, 1.6, 1.6), CFrame.new(s + Vector3.new(0, 29, 0)), BLANC, MAT.Fabric, BALL)
	local pl = P(Z, "LogoPull", Vector3.new(0.2, 3, 3), CFrame.new(s + Vector3.new(-2.1, 18, 0)), BLANC); pl.Transparency = 1; texte(pl, "⚜", OR, Enum.NormalId.Left)
	enseigne(Z, CFrame.lookAt(s + Vector3.new(-9, 3, 0), s + Vector3.new(-30, 3, 0)), 14, 2.4, "Statue géante en pull")
	-- mur des OG (sur la rue d'accès)
	local og = P(Z, "MurDesOG", Vector3.new(30, 10, 1.4), CFrame.lookAt(Vector3.new(-490, 5, -14), Vector3.new(-490, 5, 0)), rgb(110, 80, 55), MAT.Brick)
	local g = Instance.new("SurfaceGui"); g.Face = Enum.NormalId.Front; g.LightInfluence = 0; g.Parent = og
	local l = Instance.new("TextLabel"); l.Size = UDim2.fromScale(1, 1); l.BackgroundTransparency = 1; l.TextScaled = true; l.Font = Enum.Font.FredokaOne; l.TextColor3 = rgb(255, 230, 160)
	l.Text = "⭐ MUR DES OG ⭐\n#1 leolaurin_08 · #2 Jo_lachance22 · #3 PHM_Cxrlot\nMerci aux premiers habitants!"; l.Parent = g
	guirlande(Z, Vector3.new(-505, 10.5, -14.8), Vector3.new(-475, 10.5, -14.8), 1)
end

-- sapins le long de la rue
for z = -330, 330, 22 do for _, x in ipairs({ -640, -480 }) do if math.abs(z) > 30 then sapin(Z, Vector3.new(x + (z % 3) * 3, 0, z), 14 + (z % 4) * 2) end end end
deneigeuse(Z, Vector3.new(-560, 0.4, -40), 0)
deneigeuse(Z, Vector3.new(-560, 0.4, 180), math.pi)
kiosque(Z, Vector3.new(-540, 0, 30), Vector3.new(-560, 0, 30), "Chocolat chaud")
feuDeCamp(Z, Vector3.new(-588, 0.4, 40))
destination("Rue de la Communauté", Vector3.new(-560, 3, 10), "🏘️", 22)

CHS:SetWaypoint("Pack E Communauté")
print("✅ PACK E TERMINÉ : Rue de la Communauté construite (" .. nB .. " bâtisses)!")
