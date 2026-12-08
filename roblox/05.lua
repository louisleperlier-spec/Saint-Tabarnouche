--[[ SAINT-TABARNOUCHE — PACK B : QUARTIER « ESPACE D'NASTA »
  À coller APRÈS le Pack A. Barre « Execute a command », ⌘+Entrée.
  Construit le quartier de l'espace au nord-est (autour de x 200, z -205) :
  bâtiment NASTA bleu et blanc (enseigne en bois, dôme d'observatoire, télescope,
  serre en verre, tuyaux, paraboles, glaçons), fusée ⚜ avec tour de lancement
  et un bouton qui fait DÉCOLLER la fusée, capsule, rover, antennes reliées par des
  guirlandes, marché (3 kiosques), feu de camp, déneigeuse, 4x4 orange, forêt.
  Jobs : Astronaute (70 🪙/min), Ingénieur NASTA (55). Ajouté au menu Téléport.
  Re-coller = refait le pack proprement. Ctrl+Z annule. ]]
if game:GetService("RunService"):IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
local V = workspace:FindFirstChild("SaintTabarnouche")
if not V then error("❌ Colle d'abord la Partie 1 (la ville v3).") end
local CHS = game:GetService("ChangeHistoryService"); CHS:SetWaypoint("Avant Pack B")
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
local vieux = V:FindFirstChild("PackB_NASTA"); if vieux then vieux:Destroy() end
for _, n in ipairs({ "Borne_Astronaute", "Borne_IngenieurNASTA" }) do local o = V:FindFirstChild(n, true); if o then o:Destroy() end end
local Z = Instance.new("Model"); Z.Name = "PackB_NASTA"; Z.Parent = V
-- ============ PLACE + ROUTE ============
sol(Z, "PlaceNASTA", Vector3.new(200, 0.25, -205), Vector3.new(180, 0.3, 150), rgb(120, 115, 110), MAT.Cobblestone)
sol(Z, "RouteNASTA", Vector3.new(235, 0.22, -70), Vector3.new(12, 0.25, 112), rgb(118, 112, 106), MAT.Cobblestone)
for k = 0, 22 do deco(P(Z, "PlaqueNeige", Vector3.new(6 + k % 4 * 3, 0.1, 3 + k % 3 * 2), CFrame.new(120 + (k * 37 % 160), 0.45, -140 - (k * 53 % 130)) * CFrame.Angles(0, k, 0), NEIGE, MAT.Snow)) end

-- ============ BÂTIMENT « ESPACE D'NASTA » ============
local BAT = Instance.new("Model"); BAT.Name = "EspaceNASTA"; BAT.Parent = Z
local B0 = CFrame.lookAt(Vector3.new(255, 0, -205), Vector3.new(0, 0, -205)) -- façade vers l'ouest (la place)
local function L(x, y, z) return B0 * CFrame.new(x, y, z) end
local W, D, H = 70, 40, 22
P(BAT, "Corps", Vector3.new(W, H, D), L(0, H / 2, 0), BLANC, MAT.Concrete)
P(BAT, "BandeBas", Vector3.new(W + 0.4, 5, D + 0.4), L(0, 2.5, 0), BLEU)
P(BAT, "BandeHaut", Vector3.new(W + 0.4, 2, D + 0.4), L(0, H - 2, 0), BLEU)
deco(P(BAT, "NeigeToit", Vector3.new(W + 1.6, 1.2, D + 1.6), L(0, H + 0.6, 0), NEIGE, MAT.Snow))
glacons(BAT, L(0, H, -D / 2 - 0.8), W)
for x = -W / 2 + 4, W / 2 - 4, 12 do if math.abs(x + 8) > 10 then P(BAT, "Pilastre", Vector3.new(2.4, H, 0.8), L(x, H / 2, -D / 2 - 0.3), BLEU) end end
-- fenêtres éclairées
for x = -W / 2 + 10, W / 2 - 4, 12 do
	if math.abs(x + 8) > 10 then
		for _, y in ipairs({ 9, 15.5 }) do deco(P(BAT, "Fenetre", Vector3.new(6, 3.6, 0.3), L(x, y, -D / 2 - 0.2), rgb(255, 215, 140), MAT.Neon)).Transparency = 0.15 end
	end
end
-- entrée : portique bleu, porte, lumières, escalier grillagé
P(BAT, "Portique", Vector3.new(16, 15, 4), L(-8, 7.5, -D / 2 - 2), BLEU)
P(BAT, "Porte", Vector3.new(9, 10, 0.4), L(-8, 5.2, -D / 2 - 4.1), rgb(30, 50, 80), MAT.Glass).Transparency = 0.2
for k = 0, 16 do
	local t = k / 16
	local p = t < 0.3 and Vector3.new(-12.6, 0.4 + t / 0.3 * 10.6, 0) or (t < 0.7 and Vector3.new(-12.6 + (t - 0.3) / 0.4 * 9.2, 11, 0) or Vector3.new(-3.4, 11 - (t - 0.7) / 0.3 * 10.6, 0))
	deco(P(BAT, "AmpoulePorte", Vector3.new(0.45, 0.45, 0.45), L(p.X, p.Y, -D / 2 - 4.3), rgb(255, 220, 120), MAT.Neon, BALL))
end
for k = 0, 2 do P(BAT, "Marche", Vector3.new(14, 0.6, 2), L(-8, 0.3 + k * 0.6, -D / 2 - 9 + k * 2), rgb(150, 155, 165), MAT.DiamondPlate) end
for _, sx in ipairs({ -15, -1 }) do P(BAT, "Rampe", Vector3.new(0.3, 3, 7), L(sx, 2, -D / 2 - 7), rgb(170, 175, 185), MAT.Metal) end
enseigne(BAT, L(-8, 21.5, -D / 2 - 4.4), 24, 5.5, "ESPACE D'NASTA")
local pn = P(BAT, "PanneauNASTA", Vector3.new(14, 3.6, 0.6), L(-8, 16.6, -D / 2 - 4.4), BLEU); texte(pn, "NASTA", BLANC)
-- étage + dôme d'observatoire + télescope
P(BAT, "Etage", Vector3.new(36, 8, 26), L(10, H + 4, 6), BLANC, MAT.Concrete)
P(BAT, "BandeEtage", Vector3.new(36.4, 2, 26.4), L(10, H + 7, 6), BLEU)
deco(P(BAT, "NeigeEtage", Vector3.new(37, 0.8, 27), L(10, H + 8.4, 6), NEIGE, MAT.Snow))
glacons(BAT, L(10, H + 8, 6 - 13.6), 36)
cylDebout(BAT, "BaseDome", 22, 2, L(10, H + 9, 6).Position, rgb(220, 225, 235), MAT.Metal)
local dome = P(BAT, "Dome", Vector3.new(20, 20, 20), L(10, H + 10, 6), rgb(170, 215, 240), MAT.Glass, BALL); dome.Transparency = 0.35
cylDebout(BAT, "NeigeDome", 8, 0.8, L(10, H + 19.8, 6).Position, NEIGE, MAT.Snow)
P(BAT, "Telescope", Vector3.new(14, 2.6, 2.6), L(6, H + 19, 2) * CFrame.Angles(0, 0.6, 0.7), rgb(235, 238, 245), MAT.Metal, CYL)
lumiere(P(BAT, "LumiereDome", Vector3.new(1, 1, 1), L(10, H + 11, 6), rgb(255, 220, 160), MAT.Neon, BALL), rgb(255, 220, 160), 30, 1.5)
-- tuyaux, réservoirs, cheminées, paraboles sur le toit
for i, z in ipairs({ -8, -2 }) do
	P(BAT, "Tuyau", Vector3.new(30, 2.4, 2.4), L(-20, H + 2.5, z), i == 1 and rgb(220, 225, 235) or rgb(70, 120, 200), MAT.Metal, CYL)
end
for _, x in ipairs({ -30, -10 }) do P(BAT, "Reservoir", Vector3.new(8, 5, 5), L(x, H + 3, 12), rgb(200, 205, 215), MAT.Metal, CYL).CFrame = L(x, H + 3.5, 12) end
for _, x in ipairs({ -26, 30 }) do
	local ch = P(BAT, "Cheminee", Vector3.new(3, 10, 3), L(x, H + 5, 14), rgb(200, 205, 215), MAT.Metal)
	local s = Instance.new("Smoke"); s.Opacity = 0.25; s.RiseVelocity = 6; s.Size = 4; s.Color = rgb(230, 230, 235); s.Parent = ch
end
for _, p in ipairs({ { -22, 0 }, { 30, -10 } }) do
	local base = L(p[1], H + 1, p[2]).Position
	cylDebout(BAT, "PiedParabole", 1, 5, base + Vector3.new(0, 2.5, 0), rgb(150, 150, 160), MAT.Metal)
	P(BAT, "Parabole", Vector3.new(0.6, 8, 8), CFrame.new(base + Vector3.new(0, 6, 0)) * CFrame.Angles(0, math.rad(200), 0) * CFrame.Angles(0.7, 0, 0) * CFrame.Angles(0, math.pi / 2, 0), rgb(230, 234, 242), MAT.SmoothPlastic, CYL)
end
-- serre en verre (demi-cylindre) sur le côté
do
	local R, N = 12, 10
	for i = 0, N do
		local a = i / N * math.pi
		local v = P(BAT, "PanneauSerre", Vector3.new(2 * math.pi * R / (2 * N) + 0.2, 0.4, 30), L(W / 2 + R, 0, 0) * CFrame.new(math.cos(a) * R, math.sin(a) * R, 0) * CFrame.Angles(0, 0, a + math.pi / 2), rgb(180, 220, 240), MAT.Glass)
		v.Transparency = 0.45
	end
	for z = -15, 15, 5 do
		for i = 0, N - 1 do
			local a = (i + 0.5) / N * math.pi
			deco(P(BAT, "ArcSerre", Vector3.new(2 * math.pi * R / (2 * N) + 0.3, 0.5, 0.5), L(W / 2 + R, 0, z) * CFrame.new(math.cos(a) * (R + 0.2), math.sin(a) * (R + 0.2), 0) * CFrame.Angles(0, 0, a + math.pi / 2), rgb(90, 100, 115), MAT.Metal))
		end
	end
	deco(P(BAT, "NeigeSerre", Vector3.new(10, 0.8, 30), L(W / 2 + R, R + 0.3, 0), NEIGE, MAT.Snow))
	for k = 0, 5 do sapin(BAT, L(W / 2 + R - 6 + (k % 3) * 6, 0, -8 + math.floor(k / 3) * 14).Position, 7) end
end
-- caisses, barils, réservoir devant
for k = 0, 5 do caisse(Z, L(8 + (k % 3) * 3.6, 0, -D / 2 - 6 - math.floor(k / 3) * 3.6).Position, 3) end
caisse(Z, L(10, 3, -D / 2 - 6).Position, 2.6)
for k = 0, 4 do baril(Z, L(20 + (k % 3) * 2.6, 0, -D / 2 - 5 - math.floor(k / 3) * 2.6).Position) end
P(Z, "ReservoirSol", Vector3.new(10, 5, 5), L(28, 2.5, -D / 2 - 5), rgb(205, 210, 220), MAT.Metal, CYL)

-- ============ FUSÉE + TOUR DE LANCEMENT ============
local FUS = Instance.new("Model"); FUS.Name = "FuseeNASTA"; FUS.Parent = Z
local F0 = Vector3.new(165, 3, -165)
P(Z, "PasDeTir", Vector3.new(30, 3, 30), CFrame.new(F0.X, 1.5, F0.Z), rgb(140, 145, 155), MAT.Concrete)
P(Z, "GrillePasDeTir", Vector3.new(30.2, 0.3, 30.2), CFrame.new(F0.X, 3.05, F0.Z), rgb(90, 95, 105), MAT.DiamondPlate)
for k = 0, 2 do P(Z, "MarchePas", Vector3.new(8, 3 - k, 2), CFrame.new(F0.X, (3 - k) / 2, F0.Z - 16 - k * 2), rgb(150, 155, 165), MAT.DiamondPlate) end
local corps = cylDebout(FUS, "Corps", 9, 52, F0 + Vector3.new(0, 26, 0), BLANC)
FUS.PrimaryPart = corps
for _, y in ipairs({ 6, 20, 36, 47 }) do cylDebout(FUS, "BandeBleue", 9.3, 3, F0 + Vector3.new(0, y, 0), BLEU) end
local nez = { { 8, 3 }, { 6.6, 3 }, { 5, 3 }, { 3.4, 2.6 }, { 2, 2.4 } }
local y = 52
for i, n in ipairs(nez) do cylDebout(FUS, "Nez", n[1], n[2], F0 + Vector3.new(0, y + n[2] / 2, 0), i == 2 and BLEU or BLANC); y += n[2] end
cylDebout(FUS, "Aiguille", 0.5, 9, F0 + Vector3.new(0, y + 4.5, 0), rgb(200, 205, 215), MAT.Metal)
for k = 0, 2 do
	local a = k / 3 * math.pi * 2 + math.pi / 2
	local c = F0 + Vector3.new(math.cos(a) * 6.3, 0, math.sin(a) * 6.3)
	cylDebout(FUS, "Propulseur", 4, 24, c + Vector3.new(0, 12, 0), BLANC)
	cylDebout(FUS, "BoutPropulseur", 3, 2, c + Vector3.new(0, 25, 0), BLEU); cylDebout(FUS, "BoutPropulseur", 1.6, 1.6, c + Vector3.new(0, 26.8, 0), BLANC)
	cylDebout(FUS, "Tuyere", 3, 1.6, c + Vector3.new(0, -0.6, 0), rgb(70, 70, 80), MAT.Metal)
end
cylDebout(FUS, "TuyereCentre", 5.5, 2, F0 + Vector3.new(0, -0.8, 0), rgb(70, 70, 80), MAT.Metal)
local face = P(FUS, "Logos", Vector3.new(7, 30, 0.2), CFrame.lookAt(F0 + Vector3.new(-4.62, 30, 0), F0 + Vector3.new(-20, 30, 0)), BLANC); face.Transparency = 1; face.CanCollide = false
do
	local g = Instance.new("SurfaceGui"); g.Face = Enum.NormalId.Front; g.LightInfluence = 0.3; g.Parent = face
	local fl = Instance.new("TextLabel"); fl.BackgroundTransparency = 1; fl.Size = UDim2.fromScale(1, 0.35); fl.Position = UDim2.fromScale(0, 0.22); fl.Text = "⚜"; fl.TextScaled = true; fl.TextColor3 = rgb(215, 170, 50); fl.Font = Enum.Font.SourceSansBold; fl.Parent = g
	local nm = Instance.new("TextLabel"); nm.BackgroundTransparency = 1; nm.Size = UDim2.fromScale(1, 0.12); nm.Position = UDim2.fromScale(0, 0.04); nm.Text = "NASTA"; nm.TextScaled = true; nm.TextColor3 = BLEU; nm.Font = Enum.Font.FredokaOne; nm.Parent = g
	local nm2 = nm:Clone(); nm2.Position = UDim2.fromScale(0, 0.84); nm2.Parent = g
end
-- guirlande en spirale sur la fusée
for k = 0, 80 do
	local a = k * 0.35
	deco(P(FUS, "Ampoule", Vector3.new(0.4, 0.4, 0.4), CFrame.new(F0 + Vector3.new(math.cos(a) * 4.75, 4 + k * 0.6, math.sin(a) * 4.75)), AMP[k % 4 + 1], MAT.Neon, BALL))
end
-- tour de lancement + bras + guirlandes
local T0 = F0 + Vector3.new(12, 0, 0)
pylone(Z, T0, 7, 66)
deco(P(Z, "NeigeTour", Vector3.new(7.6, 0.8, 7.6), CFrame.new(T0 + Vector3.new(0, 66.4, 0)), NEIGE, MAT.Snow))
for _, yy in ipairs({ 22, 44 }) do P(Z, "BrasTour", Vector3.new(7, 1.2, 3), CFrame.new(T0 + Vector3.new(-5, yy, 0)), rgb(110, 85, 65), MAT.CorrodedMetal) end
for _, sx in ipairs({ -1, 1 }) do for _, sz in ipairs({ -1, 1 }) do
	for k = 0, 30 do deco(P(Z, "Ampoule", Vector3.new(0.4, 0.4, 0.4), CFrame.new(T0 + Vector3.new(sx * 3.8, 2 + k * 2.1, sz * 3.8)), AMP[(k + sx + sz) % 4 + 1], MAT.Neon, BALL)) end
end end
lumiere(P(Z, "BaliseTour", Vector3.new(1, 1, 1), CFrame.new(T0 + Vector3.new(0, 68, 0)), rgb(255, 60, 60), MAT.Neon, BALL), rgb(255, 80, 80), 20, 2)
-- gros tuyaux de la tour vers le bâtiment
for i, dy in ipairs({ 10, 13 }) do
	local a, b = T0 + Vector3.new(3.5, dy, -3 + i * 2), Vector3.new(235, dy, -175 + i * 2)
	P(Z, "TuyauFusee", Vector3.new(2, 2, (b - a).Magnitude), CFrame.lookAt((a + b) / 2, b), rgb(205, 210, 220), MAT.Metal)
end
-- console de lancement
local console = P(Z, "ConsoleLancement", Vector3.new(4, 3.5, 2.5), CFrame.lookAt(Vector3.new(140, 1.75, -150), Vector3.new(165, 1.75, -165)), rgb(60, 70, 90), MAT.Metal)
local bouton = deco(P(Z, "GrosBoutonRouge", Vector3.new(0.6, 1.6, 1.6), console.CFrame * CFrame.new(0, 1.9, 0) * CFrame.Angles(0, 0, math.pi / 2), rgb(230, 30, 30), MAT.Neon, CYL))
local ppL = Instance.new("ProximityPrompt"); ppL.Name = "Lancer"; ppL.ActionText = "🚀 Lancer la fusée!"; ppL.ObjectText = "Console NASTA"; ppL.HoldDuration = 1; ppL.KeyboardKeyCode = Enum.KeyCode.E; ppL.Parent = console
local scr = Instance.new("Script"); scr.Name = "LancementFusee"; scr.Parent = console
scr.Source = [==[
local console = script.Parent
local fusee = console.Parent:WaitForChild("FuseeNASTA")
local pp = console:WaitForChild("Lancer")
local depart = fusee:GetPivot()
local occupe = false
local function effets(on)
	for _, p in ipairs(fusee:GetChildren()) do
		if p.Name == "Tuyere" or p.Name == "TuyereCentre" then
			local f = p:FindFirstChild("FeuMoteur") or Instance.new("Fire"); f.Name = "FeuMoteur"; f.Size = 14; f.Heat = -25; f.Color = Color3.fromRGB(255, 170, 60); f.SecondaryColor = Color3.fromRGB(255, 70, 20); f.Enabled = on; f.Parent = p
			local s = p:FindFirstChild("FumeeMoteur") or Instance.new("Smoke"); s.Name = "FumeeMoteur"; s.Size = 18; s.Opacity = 0.5; s.RiseVelocity = -8; s.Enabled = on; s.Parent = p
		end
	end
end
pp.Triggered:Connect(function(j)
	if occupe then return end
	occupe = true; pp.Enabled = false
	for i = 3, 1, -1 do pp.ObjectText = "Décollage dans " .. i .. "..."; task.wait(1) end
	effets(true)
	local t, duree = 0, 9
	while t < duree do
		local dt = task.wait(); t += dt
		fusee:PivotTo(depart + Vector3.new(0, (t / duree) ^ 2 * 500, 0))
	end
	effets(false)
	task.wait(8)
	fusee:PivotTo(depart)
	pp.ObjectText = "Console NASTA"; pp.Enabled = true; occupe = false
end)
]==]

-- ============ CAPSULE, ROVER, ANTENNES ============
do
	local c = Vector3.new(128, 0, -238)
	cylDebout(Z, "CapsuleBas", 12, 4, c + Vector3.new(0, 4, 0), rgb(220, 222, 228), MAT.Metal)
	for i, s in ipairs({ { 11, 3 }, { 9.4, 3 }, { 7.6, 3 }, { 5.6, 2.4 }, { 3.6, 1.6 } }) do cylDebout(Z, "Capsule", s[1], s[2], c + Vector3.new(0, 6 + (i - 1) * 2.8 + s[2] / 2, 0), BLANC) end
	deco(P(Z, "HublotCapsule", Vector3.new(3, 2.4, 0.4), CFrame.lookAt(c + Vector3.new(-5, 9, -0.5), c + Vector3.new(-20, 9, 0)), rgb(60, 80, 110), MAT.Glass))
	for k = 0, 3 do
		local a = k / 4 * math.pi * 2 + 0.78
		local h, b = c + Vector3.new(math.cos(a) * 5, 3, math.sin(a) * 5), c + Vector3.new(math.cos(a) * 9, 0.3, math.sin(a) * 9)
		P(Z, "PiedCapsule", Vector3.new(0.6, 0.6, (h - b).Magnitude), CFrame.lookAt((h + b) / 2, b), rgb(170, 175, 185), MAT.Metal)
		cylDebout(Z, "PatinCapsule", 2, 0.4, b, rgb(170, 175, 185), MAT.Metal)
	end
	deco(P(Z, "NeigeCapsule", Vector3.new(3.4, 0.6, 3.4), CFrame.new(c + Vector3.new(0, 19.6, 0)), NEIGE, MAT.Snow))
	-- rover
	local r = CFrame.new(140, 0, -270) * CFrame.Angles(0, 0.5, 0)
	P(Z, "RoverCorps", Vector3.new(6, 2.4, 8), r * CFrame.new(0, 3.4, 0), rgb(235, 235, 240))
	P(Z, "RoverJaune", Vector3.new(6.2, 0.8, 8.2), r * CFrame.new(0, 2.4, 0), rgb(240, 190, 30))
	for _, sx in ipairs({ -3.6, 3.6 }) do P(Z, "Chenille", Vector3.new(1.6, 2.4, 9), r * CFrame.new(sx, 1.2, 0), rgb(30, 30, 35), MAT.Rubber) end
	cylDebout(Z, "MatRover", 0.4, 4, (r * CFrame.new(0, 6.6, 2)).Position, rgb(150, 150, 160), MAT.Metal)
	P(Z, "ParaboleRover", Vector3.new(0.4, 3, 3), r * CFrame.new(0, 8.8, 2) * CFrame.Angles(0, math.pi / 2, 0.5), rgb(230, 230, 240), MAT.SmoothPlastic, CYL)
	-- antennes en treillis reliées par des guirlandes
	local AN = { Vector3.new(118, 0, -150), Vector3.new(125, 0, -200), Vector3.new(118, 0, -275), Vector3.new(185, 0, -282) }
	for i, a in ipairs(AN) do antenne(Z, a, 26 + i % 2 * 6, i) end
	for i = 1, #AN - 1 do guirlande(Z, AN[i] + Vector3.new(0, 24, 0), AN[i + 1] + Vector3.new(0, 24, 0), 6) end
	for i = 1, #AN - 1 do local m = AN[i]:Lerp(AN[i + 1], 0.5); local l = P(Z, "LanternePendue", Vector3.new(1.2, 1.6, 1.2), CFrame.new(m + Vector3.new(0, 17.5, 0)), rgb(255, 215, 140), MAT.Neon); lumiere(l, CHAUD, 16, 1) end
end

-- ============ MARCHÉ, FEU DE CAMP, VÉHICULES, DÉCOR ============
kiosque(Z, Vector3.new(160, 0, -240), Vector3.new(200, 0, -205), "Tire d'érable")
kiosque(Z, Vector3.new(178, 0, -262), Vector3.new(200, 0, -205), "Chocolat chaud")
kiosque(Z, Vector3.new(150, 0, -210), Vector3.new(200, 0, -205), "Boutique NASTA")
feuDeCamp(Z, Vector3.new(205, 0.4, -212))
deneigeuse(Z, Vector3.new(190, 0, -185), math.rad(-60))
camion4x4(Z, Vector3.new(222, 0, -250), math.rad(140))
for _, p in ipairs({ { 140, -180 }, { 175, -228 }, { 215, -180 }, { 215, -270 }, { 150, -290 } }) do lampadaire(Z, Vector3.new(p[1], 0.4, p[2])) end
-- clôture grillagée au sud
for x = 200, 288, 4 do
	P(Z, "PoteauCloture", Vector3.new(0.4, 6, 0.4), CFrame.new(x, 3, -282), rgb(110, 110, 120), MAT.Metal)
	if x < 288 then local g = P(Z, "Grillage", Vector3.new(4, 5.4, 0.15), CFrame.new(x + 2, 3, -282), rgb(150, 155, 165), MAT.DiamondPlate); g.Transparency = 0.55 end
end
-- forêt autour
for k = 0, 26 do
	local a = k / 27 * math.pi * 2
	local p = Vector3.new(200 + math.cos(a) * (100 + k % 3 * 8), 0, -205 + math.sin(a) * (90 + k % 4 * 6))
	if not (p.X > 222 and p.X < 248 and p.Z > -140) then sapin(Z, p, 14 + k % 4 * 4) end
end
-- bornes d'emploi + destination téléport
local BORNES = V:FindFirstChild("Bornes") or V
borne(BORNES, "Astronaute", "Astronaute", 70, "Espace d'NASTA", L(4, 0, -D / 2 - 9))
borne(BORNES, "IngenieurNASTA", "Ingénieur NASTA", 55, "Espace d'NASTA", CFrame.lookAt(Vector3.new(140, 0, -156), Vector3.new(165, 0, -165)))
destination("Espace d'NASTA", Vector3.new(185, 3, -205), "🚀", 20)

CHS:SetWaypoint("Pack B NASTA")
print("✅ PACK B TERMINÉ : quartier Espace d'NASTA construit! Va voir la fusée au nord-est 🚀")
