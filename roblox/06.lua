--[[ SAINT-TABARNOUCHE — PACK C : AÉROPORT LOUIS-P.-TESSIER
  À coller APRÈS le Pack A (et B si tu veux). Barre « Execute a command », ⌘+Entrée.
  Construit l'aéroport au sud-est (autour de x 200, z 185) : aérogare bleu et blanc
  avec enseigne en bois, grand hall en verre, tour de contrôle, piste avec lumières,
  un avion stationné + un avion qui DÉCOLLE toutes les 40 secondes, passerelle,
  marché (3 kiosques), feu de camp, 2 déneigeuses, 4x4 orange, antennes et guirlandes.
  La navette de la gare t'amène maintenant à l'aéroport (et une navette te ramène).
  Jobs : Pilote (65 🪙/min), Agent de bord (45), Contrôleur aérien (55).
  Re-coller = refait le pack proprement. Ctrl+Z annule. ]]
if game:GetService("RunService"):IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
local V = workspace:FindFirstChild("SaintTabarnouche")
if not V then error("❌ Colle d'abord la Partie 1 (la ville v3).") end
local CHS = game:GetService("ChangeHistoryService"); CHS:SetWaypoint("Avant Pack C")
local vieux = V:FindFirstChild("PackC_Aeroport"); if vieux then vieux:Destroy() end
for _, n in ipairs({ "Borne_Pilote", "Borne_AgentDeBord", "Borne_ControleurAerien" }) do local o = V:FindFirstChild(n, true); if o then o:Destroy() end end
local Z = Instance.new("Model"); Z.Name = "PackC_Aeroport"; Z.Parent = V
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
-- ============ SOL : PLACE, TARMAC, PISTE ============
sol(Z, "PlaceAeroport", Vector3.new(180, 0.25, 185), Vector3.new(120, 0.3, 90), rgb(120, 115, 110), MAT.Cobblestone)
sol(Z, "Tarmac", Vector3.new(210, 0.22, 248), Vector3.new(240, 0.25, 36), rgb(55, 58, 66), MAT.Asphalt)
sol(Z, "Piste", Vector3.new(210, 0.24, 280), Vector3.new(240, 0.3, 30), rgb(45, 47, 54), MAT.Asphalt)
for x = 100, 320, 16 do deco(P(Z, "LignePiste", Vector3.new(8, 0.05, 1), CFrame.new(x, 0.42, 280), BLANC)) end
for x = 92, 328, 8 do for _, z in ipairs({ 265.5, 294.5 }) do
	local f = deco(P(Z, "FeuPiste", Vector3.new(0.6, 0.6, 0.6), CFrame.new(x, 0.6, z), x % 16 == 4 and rgb(80, 160, 255) or rgb(255, 220, 140), MAT.Neon, BALL))
end end
for k = 0, 18 do deco(P(Z, "PlaqueNeige", Vector3.new(6 + k % 4 * 3, 0.1, 3 + k % 3 * 2), CFrame.new(125 + (k * 37 % 110), 0.45, 145 + (k * 53 % 80)) * CFrame.Angles(0, k, 0), NEIGE, MAT.Snow)) end

-- ============ AÉROGARE ============
local BAT = Instance.new("Model"); BAT.Name = "AerogareLPT"; BAT.Parent = Z
local B0 = CFrame.lookAt(Vector3.new(250, 0, 185), Vector3.new(0, 0, 185))
local function L(x, y, z) return B0 * CFrame.new(x, y, z) end
local W, D, H = 80, 40, 20
P(BAT, "Corps", Vector3.new(W, H, D), L(0, H / 2, 0), BLANC, MAT.Concrete)
P(BAT, "BandeBas", Vector3.new(W + 0.4, 5, D + 0.4), L(0, 2.5, 0), BLEU)
P(BAT, "BandeHaut", Vector3.new(W + 0.4, 2, D + 0.4), L(0, H - 2, 0), BLEU)
deco(P(BAT, "NeigeToit", Vector3.new(W + 1.6, 1.2, D + 1.6), L(0, H + 0.6, 0), NEIGE, MAT.Snow))
glacons(BAT, L(0, H, -D / 2 - 0.8), W)
for x = -W / 2 + 4, W / 2 - 4, 12 do if math.abs(x - 8) > 10 then P(BAT, "Pilastre", Vector3.new(2.4, H, 0.8), L(x, H / 2, -D / 2 - 0.3), BLEU) end end
for x = -W / 2 + 10, W / 2 - 4, 12 do if math.abs(x - 8) > 10 then for _, y in ipairs({ 8.5, 14.5 }) do deco(P(BAT, "Fenetre", Vector3.new(6, 3.6, 0.3), L(x, y, -D / 2 - 0.2), rgb(255, 215, 140), MAT.Neon)).Transparency = 0.15 end end end
P(BAT, "Portique", Vector3.new(16, 14, 4), L(8, 7, -D / 2 - 2), BLEU)
P(BAT, "Porte", Vector3.new(9, 10, 0.4), L(8, 5.2, -D / 2 - 4.1), rgb(30, 50, 80), MAT.Glass).Transparency = 0.2
for k = 0, 2 do P(BAT, "Marche", Vector3.new(14, 0.6, 2), L(8, 0.3 + k * 0.6, -D / 2 - 9 + k * 2), rgb(150, 155, 165), MAT.DiamondPlate) end
enseigne(BAT, L(8, 19, -D / 2 - 4.4), 30, 6, "AÉROPORT LOUIS-P.-TESSIER")
-- couronne de Noël sur la porte
do local c = P(BAT, "Couronne", Vector3.new(0.8, 4, 4), L(8, 12.4, -D / 2 - 4.4) * CFrame.Angles(0, math.pi / 2, 0), rgb(30, 110, 55), MAT.Grass, CYL); deco(P(BAT, "Noeud", Vector3.new(1.6, 1, 0.4), L(8, 10.6, -D / 2 - 4.9), rgb(200, 30, 40))) end
-- grand hall en verre arrondi (côté sud)
do
	local R, N = 14, 10
	for i = 0, N do
		local a = i / N * math.pi
		P(BAT, "PanneauHall", Vector3.new(2 * math.pi * R / (2 * N) + 0.2, 0.4, 36), L(-W / 2 - 4, 0, 0) * CFrame.Angles(0, math.pi / 2, 0) * CFrame.new(math.cos(a) * R, math.sin(a) * R, 0) * CFrame.Angles(0, 0, a + math.pi / 2), rgb(180, 220, 240), MAT.Glass).Transparency = 0.45
	end
	for z = -16, 16, 4 do for i = 0, N - 1 do
		local a = (i + 0.5) / N * math.pi
		deco(P(BAT, "ArcHall", Vector3.new(2 * math.pi * R / (2 * N) + 0.3, 0.5, 0.5), L(-W / 2 - 4 + z, 0, 0) * CFrame.Angles(0, math.pi / 2, 0) * CFrame.new(math.cos(a) * (R + 0.2), math.sin(a) * (R + 0.2), 0) * CFrame.Angles(0, 0, a + math.pi / 2), rgb(90, 100, 115), MAT.Metal))
	end end
	deco(P(BAT, "NeigeHall", Vector3.new(36, 0.8, 10), L(-W / 2 - 4, R + 0.3, 0), NEIGE, MAT.Snow))
	for k = 0, 3 do sapin(BAT, L(-W / 2 - 10 + (k % 2) * 12, 0, -8 + math.floor(k / 2) * 16).Position, 8) end
end
-- toit : tuyaux, réservoirs, cheminées qui fument, paraboles
for i, z in ipairs({ -6, 0, 6 }) do P(BAT, "Tuyau", Vector3.new(40, 2.4, 2.4), L(-10, H + 2.4, z), i % 2 == 1 and rgb(220, 225, 235) or rgb(70, 120, 200), MAT.Metal, CYL) end
for _, x in ipairs({ -30, 20 }) do local ch = P(BAT, "Cheminee", Vector3.new(3, 10, 3), L(x, H + 5, 14), rgb(200, 205, 215), MAT.Metal); local s = Instance.new("Smoke"); s.Opacity = 0.25; s.RiseVelocity = 6; s.Size = 4; s.Parent = ch end
P(BAT, "Reservoir", Vector3.new(14, 6, 6), L(20, H + 3.5, 4), rgb(200, 205, 215), MAT.Metal, CYL)
for _, p in ipairs({ { 30, -12 }, { -34, 12 } }) do
	local base = L(p[1], H + 1, p[2]).Position
	cylDebout(BAT, "PiedParabole", 1, 5, base + Vector3.new(0, 2.5, 0), rgb(150, 150, 160), MAT.Metal)
	P(BAT, "Parabole", Vector3.new(0.6, 8, 8), CFrame.new(base + Vector3.new(0, 6, 0)) * CFrame.Angles(0, math.rad(220), 0) * CFrame.Angles(0.7, 0, 0) * CFrame.Angles(0, math.pi / 2, 0), rgb(230, 234, 242), MAT.SmoothPlastic, CYL)
end
-- tour de contrôle
do
	local t = Vector3.new(282, 0, 150)
	cylDebout(BAT, "FutTour", 9, 46, t + Vector3.new(0, 23, 0), BLANC, MAT.Concrete)
	for _, y in ipairs({ 10, 24, 38 }) do cylDebout(BAT, "BandeTour", 9.4, 2.4, t + Vector3.new(0, y, 0), BLEU) end
	cylDebout(BAT, "BaseCabine", 16, 2, t + Vector3.new(0, 47, 0), rgb(60, 70, 90), MAT.Metal)
	local v = cylDebout(BAT, "CabineVitree", 15, 7, t + Vector3.new(0, 51.5, 0), rgb(150, 200, 230), MAT.Glass); v.Transparency = 0.3
	lumiere(v, rgb(255, 220, 160), 20, 1.5)
	cylDebout(BAT, "ToitCabine", 17, 1.4, t + Vector3.new(0, 55.7, 0), BLEU)
	cylDebout(BAT, "NeigeCabine", 16, 0.8, t + Vector3.new(0, 56.8, 0), NEIGE, MAT.Snow)
	for k = 0, 23 do local a = k / 24 * math.pi * 2; deco(P(BAT, "Ampoule", Vector3.new(0.5, 0.5, 0.5), CFrame.new(t + Vector3.new(math.cos(a) * 8.6, 47.6, math.sin(a) * 8.6)), AMP[k % 4 + 1], MAT.Neon, BALL)) end
	glacons(BAT, CFrame.lookAt(t + Vector3.new(-8.6, 56.4, 0), t + Vector3.new(-20, 56.4, 0)), 8)
	cylDebout(BAT, "Radar", 1, 5, t + Vector3.new(0, 59.5, 0), rgb(150, 150, 160), MAT.Metal)
	P(BAT, "AntenneRadar", Vector3.new(8, 1.2, 1.6), CFrame.new(t + Vector3.new(0, 62.2, 0)), rgb(230, 234, 242), MAT.Metal)
	lumiere(P(BAT, "Balise", Vector3.new(1, 1, 1), CFrame.new(t + Vector3.new(0, 63.4, 0)), rgb(255, 60, 60), MAT.Neon, BALL), rgb(255, 80, 80), 20, 2)
	-- couronne + guirlande verticale
	for k = 0, 22 do deco(P(BAT, "Ampoule", Vector3.new(0.45, 0.45, 0.45), CFrame.new(t + Vector3.new(-4.7, 2 + k * 2, 0)), AMP[k % 4 + 1], MAT.Neon, BALL)) end
end

-- ============ AVIONS ============
local function avion(parent, nom, cf)
	local m = Instance.new("Model"); m.Name = nom; m.Parent = parent
	local corps = P(m, "Fuselage", Vector3.new(34, 6, 6), cf * CFrame.new(0, 6, 0) * CFrame.Angles(0, math.pi / 2, 0), BLANC, MAT.SmoothPlastic, CYL)
	m.PrimaryPart = corps
	P(m, "Nez", Vector3.new(6, 6, 6), cf * CFrame.new(0, 6, -17), BLANC, MAT.SmoothPlastic, BALL)
	deco(P(m, "Cockpit", Vector3.new(3.4, 1.2, 1), cf * CFrame.new(0, 7.6, -18.4) * CFrame.Angles(-0.4, 0, 0), rgb(40, 60, 90), MAT.Glass))
	P(m, "Queue", Vector3.new(4, 4, 6), cf * CFrame.new(0, 6.8, 17.5), BLANC)
	P(m, "Derive", Vector3.new(0.8, 9, 6), cf * CFrame.new(0, 12.5, 17) * CFrame.Angles(-0.3, 0, 0), BLEU)
	P(m, "Empennage", Vector3.new(12, 0.6, 3.6), cf * CFrame.new(0, 7.6, 17.5), BLANC)
	P(m, "Ailes", Vector3.new(36, 1, 7), cf * CFrame.new(0, 4.6, 1), rgb(220, 224, 232))
	for _, sx in ipairs({ -1, 1 }) do
		P(m, "Reacteur", Vector3.new(5, 2.6, 2.6), cf * CFrame.new(sx * 8, 3.2, -1) * CFrame.Angles(0, math.pi / 2, 0), BLEU, MAT.Metal, CYL)
		deco(P(m, "FeuAile", Vector3.new(0.6, 0.6, 0.6), cf * CFrame.new(sx * 18, 4.8, 1), sx > 0 and rgb(60, 255, 100) or rgb(255, 50, 50), MAT.Neon, BALL))
		deco(P(m, "RoueAvion", Vector3.new(1, 2, 2), cf * CFrame.new(sx * 3, 1, 2), rgb(25, 25, 30), MAT.Rubber, CYL))
	end
	deco(P(m, "RoueAvant", Vector3.new(1, 1.6, 1.6), cf * CFrame.new(0, 0.8, -14), rgb(25, 25, 30), MAT.Rubber, CYL))
	deco(P(m, "TrainAvant", Vector3.new(0.4, 3, 0.4), cf * CFrame.new(0, 2.4, -14), rgb(150, 150, 160), MAT.Metal))
	for _, sx in ipairs({ -1, 1 }) do
		deco(P(m, "Hublots", Vector3.new(0.2, 0.9, 24), cf * CFrame.new(sx * 3.02, 6.8, 0), rgb(255, 225, 150), MAT.Neon))
		deco(P(m, "BandeBleue", Vector3.new(0.2, 0.7, 30), cf * CFrame.new(sx * 3.01, 5.4, 0), BLEU))
	end
	return m
end
avion(Z, "AvionGare", CFrame.new(165, 0, 245) * CFrame.Angles(0, math.rad(-100), 0))
-- avion qui décolle (animé)
local vol = avion(Z, "AvionDecollage", CFrame.new(100, 0, 280) * CFrame.Angles(0, -math.pi / 2, 0))
local sv = Instance.new("Script"); sv.Name = "Decollage"; sv.Parent = vol
sv.Source = [==[
local m = script.Parent
local depart = m:GetPivot()
while true do
	task.wait(40)
	local t = 0
	while t < 14 do
		local dt = task.wait(); t += dt
		local x = t * t * 1.6
		local y = t > 6 and (t - 6) ^ 2 * 1.4 or 0
		m:PivotTo(depart * CFrame.new(0, y, -x) * CFrame.Angles(t > 6 and math.min(0.25, (t - 6) * 0.05) or 0, 0, 0))
	end
	task.wait(3)
	m:PivotTo(depart)
end
]==]
-- passerelle d'embarquement
do
	local a, b = L(-10, 8, -D / 2).Position, Vector3.new(172, 8, 238)
	P(Z, "Passerelle", Vector3.new(5, 5, (b - a).Magnitude), CFrame.lookAt((a + b) / 2, b), rgb(200, 205, 215), MAT.Metal)
	for _, f in ipairs({ 0.35, 0.75 }) do P(Z, "PiedPasserelle", Vector3.new(1, 6, 1), CFrame.new(a:Lerp(b, f) - Vector3.new(0, 5, 0)), rgb(110, 110, 120), MAT.Metal) end
end

-- ============ MARCHÉ, FEU DE CAMP, VÉHICULES, DÉCOR ============
kiosque(Z, Vector3.new(140, 0, 160), Vector3.new(185, 0, 185), "Voyages")
kiosque(Z, Vector3.new(135, 0, 190), Vector3.new(185, 0, 185), "Cafés et chocolats")
kiosque(Z, Vector3.new(150, 0, 215), Vector3.new(185, 0, 185), "Souvenirs ⚜")
feuDeCamp(Z, Vector3.new(200, 0.4, 195))
deneigeuse(Z, Vector3.new(130, 0, 238), math.rad(70))
deneigeuse(Z, Vector3.new(185, 0, 165), math.rad(-30))
camion4x4(Z, Vector3.new(222, 0, 222), math.rad(200))
for k = 0, 5 do caisse(Z, L(-6 - (k % 3) * 3.6, 0, -D / 2 - 6 - math.floor(k / 3) * 3.6).Position, 3) end
for k = 0, 4 do baril(Z, L(-20 - (k % 3) * 2.6, 0, -D / 2 - 5 - math.floor(k / 3) * 2.6).Position) end
P(Z, "ReservoirSol", Vector3.new(10, 5, 5), L(-30, 2.5, -D / 2 - 5), rgb(205, 210, 220), MAT.Metal, CYL)
local AN = { Vector3.new(124, 0, 145), Vector3.new(124, 0, 178), Vector3.new(124, 0, 228) }
for i, a in ipairs(AN) do antenne(Z, a, 24 + i % 2 * 6, i + 2) end
for i = 1, #AN - 1 do guirlande(Z, AN[i] + Vector3.new(0, 22, 0), AN[i + 1] + Vector3.new(0, 22, 0), 6) end
for _, p in ipairs({ { 160, 150 }, { 160, 225 }, { 210, 150 }, { 225, 230 } }) do lampadaire(Z, Vector3.new(p[1], 0.4, p[2])) end
-- clôture le long de la piste
for x = 100, 316, 4 do
	P(Z, "PoteauCloture", Vector3.new(0.4, 6, 0.4), CFrame.new(x, 3, 300), rgb(110, 110, 120), MAT.Metal)
	if x < 316 then P(Z, "Grillage", Vector3.new(4, 5.4, 0.15), CFrame.new(x + 2, 3, 300), rgb(150, 155, 165), MAT.DiamondPlate).Transparency = 0.55 end
end
for k = 0, 16 do sapin(Z, Vector3.new(110 + k * 13, 0, 312 + (k % 3) * 5), 12 + k % 4 * 4) end
for k = 0, 8 do sapin(Z, Vector3.new(108 - (k % 2) * 8, 0, 140 + k * 11), 14 + k % 3 * 4) end

-- ============ NAVETTE : retour en ville + la navette de la gare marche enfin ============
do
	local n = P(Z, "NavetteRetour", Vector3.new(2, 4.4, 1.2), CFrame.lookAt(Vector3.new(150, 2.6, 185), Vector3.new(185, 2.6, 185)), rgb(30, 90, 200))
	texte(n, "🚌 Navette", BLANC)
	local pp = Instance.new("ProximityPrompt"); pp.ActionText = "Retour en ville"; pp.ObjectText = "Navette de l'aéroport"; pp.KeyboardKeyCode = Enum.KeyCode.E; pp.Parent = n
	local s = Instance.new("Script"); s.Name = "Navette"; s.Parent = n
	s.Source = [==[
script.Parent:FindFirstChildOfClass("ProximityPrompt").Triggered:Connect(function(j)
	if j.Character then j.Character:PivotTo(CFrame.new(0, 4, 38)) end
end)
]==]
	local srv = game:GetService("ServerScriptService"):FindFirstChild("STServeur")
	local vieux = 'notif(j, "✈️ L\'aéroport arrive bientôt!")'
	if srv and string.find(srv.Source, vieux, 1, true) then
		local a, b = string.find(srv.Source, vieux, 1, true)
		srv.Source = string.sub(srv.Source, 1, a - 1) .. 'local d = game.ReplicatedStorage.STDestinations:FindFirstChild("Aéroport"); if d and j.Character then j.Character:PivotTo(CFrame.new(d.Value + Vector3.new(0, 2, 0))) end; notif(j, "✈️ Bienvenue à l\'Aéroport Louis-P.-Tessier!")' .. string.sub(srv.Source, b + 1)
	end
end

local BORNES = V:FindFirstChild("Bornes") or V
borne(BORNES, "Pilote", "Pilote", 65, "Aéroport", L(24, 0, -D / 2 - 9))
borne(BORNES, "AgentDeBord", "Agent de bord", 45, "Aéroport", L(-2, 0, -D / 2 - 9))
borne(BORNES, "ControleurAerien", "Contrôleur aérien", 55, "Aéroport", CFrame.lookAt(Vector3.new(274, 0, 150), Vector3.new(250, 0, 150)))
destination("Aéroport", Vector3.new(175, 3, 185), "✈️", 21)

CHS:SetWaypoint("Pack C Aéroport")
print("✅ PACK C TERMINÉ : Aéroport Louis-P.-Tessier construit! ✈️")
