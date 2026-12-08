--[[ SAINT-TABARNOUCHE — PACK F : DÉTAILS COMME TES IMAGES
  À coller APRÈS le Pack A. Barre de commande, bouton Run (jeu arrêté).
  • Cabane à sucre : érablière avec chaudières, kiosque « Tire sur la neige », bois cordé, traîneau, barils
  • Usine de cadeaux : tapis roulant avec cadeaux QUI AVANCENT, caisses; Boutique de Noël à colombages
    avec piliers sucre d'orge, couronnes, glaçons (+ job Vendeur Boutique de Noël)
  • Guirlandes au-dessus de la place et lanternes le long de la Rue des Lutins
  • Bancs de neige le long des rues, traces de pneus, caisses et barils au marché, clôture en bois
  Re-coller = refait le pack proprement. Ctrl+Z annule. ]]
if game:GetService("RunService"):IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
local V = workspace:FindFirstChild("SaintTabarnouche")
if not V then error("❌ Colle d'abord la Partie 1 (la ville v3) dans une place vide.") end
local CHS = game:GetService("ChangeHistoryService"); CHS:SetWaypoint("Avant Pack F")
local vieux = V:FindFirstChild("PackF_Details"); if vieux then vieux:Destroy() end
for _, o in ipairs(V:GetDescendants()) do if o:GetAttribute("Pack") == "F" then o:Destroy() end end
local Z = Instance.new("Model"); Z.Name = "PackF_Details"; Z.Parent = V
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
-- ============ 1. CABANE À SUCRE : érablière, chaudières, tire sur la neige, bois cordé ============
do
	for k = 0, 11 do
		local x, z = -92 - (k % 4) * 11, 100 + math.floor(k / 4) * 14 + (k % 2) * 3
		cylDebout(Z, "Erable", 1.8, 20, Vector3.new(x, 10, z), rgb(80, 60, 45), MAT.Wood)
		for b = 0, 3 do
			local a = b * 1.7 + k
			local br = P(Z, "Branche", Vector3.new(0.6, 0.6, 9), CFrame.new(x, 15 + b * 1.6, z) * CFrame.Angles(0, a, 0) * CFrame.Angles(0.7, 0, 0) * CFrame.new(0, 0, -4), rgb(80, 60, 45), MAT.Wood)
			deco(P(Z, "NeigeBranche", Vector3.new(0.7, 0.25, 8), br.CFrame * CFrame.new(0, 0.4, 0), NEIGE, MAT.Snow))
		end
		local ch = cylDebout(Z, "Chaudiere", 1.1, 1.2, Vector3.new(x, 4, z - 1.2), rgb(190, 195, 205), MAT.Metal)
		deco(P(Z, "Chalumeau", Vector3.new(0.2, 0.2, 0.8), CFrame.new(x, 5, z - 0.8), rgb(150, 150, 160), MAT.Metal))
	end
	-- tubulure bleue entre les érables
	for k = 0, 2 do guirlande(Z, Vector3.new(-92, 6, 100 + k * 14), Vector3.new(-125, 6, 100 + k * 14), 0.6) end
	kiosque(Z, Vector3.new(-82, 0, 88), Vector3.new(-82, 0, 60), "Tire sur la neige")
	P(Z, "BacNeigeTire", Vector3.new(6, 1.2, 3), CFrame.new(-82, 0.6, 83), rgb(110, 72, 40), MAT.Wood)
	for k = 0, 4 do deco(P(Z, "Tire", Vector3.new(0.6, 0.2, 2.2), CFrame.new(-84.4 + k * 1.2, 1.3, 83), rgb(200, 120, 30), MAT.Glass)) end
	for r = 0, 2 do for c = 0, 5 do P(Z, "BoisCorde", Vector3.new(4, 1, 1), CFrame.new(-22, 0.5 + r, 96 + c * 1.05), rgb(120, 80, 45), MAT.Wood, CYL) end end
	local tr = P(Z, "Traineau", Vector3.new(4, 0.6, 7), CFrame.new(-30, 1, 86), rgb(110, 72, 40), MAT.WoodPlanks)
	for _, sx in ipairs({ -1.8, 1.8 }) do P(Z, "Patin", Vector3.new(0.3, 0.6, 8), CFrame.new(-30 + sx, 0.4, 86), rgb(150, 150, 160), MAT.Metal) end
	for k = 0, 2 do baril(Z, Vector3.new(-34 - k * 2.6, 0, 92)) end
end

-- ============ 2. USINE DE CADEAUX : tapis roulant + cadeaux, boutique de Noël à côté ============
do
	P(Z, "TapisRoulant", Vector3.new(20, 1.2, 4), CFrame.new(-222, 1.6, -20), rgb(70, 72, 80), MAT.DiamondPlate)
	for x = -230, -214, 4 do P(Z, "PiedTapis", Vector3.new(0.6, 1.6, 3.6), CFrame.new(x, 0.8, -20), rgb(90, 90, 100), MAT.Metal) end
	local C = { rgb(200, 35, 45), rgb(40, 130, 70), rgb(25, 70, 170), OR }
	for k = 0, 5 do
		local c = P(Z, "CadeauTapis", Vector3.new(2, 2, 2), CFrame.new(-230 + k * 3.2, 3.2, -20) * CFrame.Angles(0, k * 0.3, 0), C[k % 4 + 1])
		deco(P(c, "Ruban", Vector3.new(2.05, 2.05, 0.4), c.CFrame, k % 4 == 3 and rgb(200, 35, 45) or OR))
	end
	for k = 0, 6 do caisse(Z, Vector3.new(-176 + (k % 3) * 3.4, 0, -18 - math.floor(k / 3) * 3.4), 3) end
	local sc = Instance.new("Script"); sc.Name = "TapisQuiAvance"; sc.Parent = Z
	sc.Source = [==[
local f = script.Parent
while true do
	for _, c in ipairs(f:GetChildren()) do
		if c.Name == "CadeauTapis" then
			local p = c.Position.X + 0.4
			if p > -212 then p = -231 end
			local nv = CFrame.new(p, c.Position.Y, c.Position.Z) * (c.CFrame - c.Position)
			local r = c:FindFirstChild("Ruban"); if r then r.CFrame = nv * c.CFrame:ToObjectSpace(r.CFrame) end
			c.CFrame = nv
		end
	end
	task.wait(0.1)
end
]==]
	-- boutique de Noël à colombages + piliers sucre d'orge
	local b = CFrame.lookAt(Vector3.new(-148, 0, -55), Vector3.new(-148, 0, 0))
	local function L(x, y, z) return b * CFrame.new(x, y, z) end
	P(Z, "BoutiqueNoelMurs", Vector3.new(26, 18, 22), L(0, 9, 0), rgb(232, 214, 176), MAT.Plaster)
	for _, x in ipairs({ -12.6, -6, 6, 12.6 }) do P(Z, "Colombage", Vector3.new(1, 18, 0.4), L(x, 9, -11.1), rgb(90, 52, 24), MAT.Wood) end
	for _, y in ipairs({ 9.5, 17.6 }) do P(Z, "Poutre", Vector3.new(26, 1, 0.4), L(0, y, -11.1), rgb(90, 52, 24), MAT.Wood) end
	for _, s in ipairs({ 1, -1 }) do
		local wd = Instance.new("WedgePart"); wd.Anchored = true; wd.Size = Vector3.new(28, 9, 12.4); wd.Color = NEIGE; wd.Material = MAT.Snow; wd.Name = "ToitNeige"
		wd.CFrame = L(0, 22.5, 0) * (s == 1 and CFrame.new() or CFrame.Angles(0, math.pi, 0)) * CFrame.new(0, 0, -6.2); wd.Parent = Z
	end
	glacons(Z, L(0, 18, -11.8), 26)
	deco(P(Z, "VitrineNoel", Vector3.new(8, 6, 0.3), L(-8.5, 4.5, -11.2), rgb(255, 215, 140), MAT.Neon))
	deco(P(Z, "VitrineNoel", Vector3.new(8, 6, 0.3), L(8.5, 4.5, -11.2), rgb(255, 215, 140), MAT.Neon))
	P(Z, "PorteNoel", Vector3.new(4.4, 7.5, 0.4), L(0, 3.75, -11.2), rgb(85, 50, 30), MAT.Wood)
	P(Z, "PorcheNoel", Vector3.new(10, 0.8, 6), L(0, 9.6, -14), NEIGE, MAT.Snow)
	for _, sx in ipairs({ -4.4, 4.4 }) do
		cylDebout(Z, "PilierSucreOrge", 1, 9, L(sx, 4.6, -16.4).Position, BLANC)
		for k = 0, 5 do deco(cylDebout(Z, "BandeRouge", 1.05, 0.6, L(sx, 1 + k * 1.5, -16.4).Position, rgb(210, 30, 45))) end
	end
	enseigne(Z, L(0, 13.4, -11.6), 18, 3, "Boutique de Noël")
	for k = 0, 2 do deco(P(Z, "CouronneFenetre", Vector3.new(0.5, 2.6, 2.6), L(-8 + k * 8, 15, -11.5) * CFrame.Angles(0, math.pi / 2, 0), rgb(30, 110, 55), MAT.Grass, CYL)) end
	for k = 0, 3 do caisse(Z, L(-14 - (k % 2) * 3, 0, -16 - math.floor(k / 2) * 3).Position, 2.6) end
	sapin(Z, L(16, 0, -16).Position, 12)
	local bb = borne(V:FindFirstChild("Bornes") or V, "BoutiqueNoel", "Vendeur Boutique de Noël", 40, "Boutique de Noël", L(10, 0, -19)); bb:SetAttribute("Pack", "F")
end

-- ============ 3. GUIRLANDES AU-DESSUS DE LA PLACE ET DE LA RUE DES LUTINS ============
do
	local coins = { Vector3.new(-56, 13, -56), Vector3.new(56, 13, -56), Vector3.new(56, 13, 56), Vector3.new(-56, 13, 56) }
	for i = 1, 4 do guirlande(Z, coins[i], coins[i % 4 + 1], 4) end
	for z = 100, 150, 12 do
		cylDebout(Z, "PoteauLutins", 0.5, 12, Vector3.new(-13, 6, z), rgb(30, 50, 40), MAT.Metal)
		cylDebout(Z, "PoteauLutins", 0.5, 12, Vector3.new(13, 6, z), rgb(30, 50, 40), MAT.Metal)
		guirlande(Z, Vector3.new(-13, 11.5, z), Vector3.new(13, 11.5, z), 2)
		local l = P(Z, "LanternePendue", Vector3.new(1, 1.4, 1), CFrame.new(0, 8.6, z), rgb(255, 215, 140), MAT.Neon); lumiere(l, CHAUD, 16, 1)
	end
end

-- ============ 4. BANCS DE NEIGE, TRACES, CAISSES ET BARILS PARTOUT ============
do
	local seed = 5
	local function r() seed = seed * 16807 % 2147483647; return seed / 2147483647 end
	local function banc(x, z, long, ang)
		local b = P(Z, "BancDeNeige", Vector3.new(long, 2.6, 3.4), CFrame.new(x, 0.4, z) * CFrame.Angles(0, ang, 0), NEIGE, MAT.Snow)
		deco(P(Z, "BancDessus", Vector3.new(long - 1, 1.6, 2.2), b.CFrame * CFrame.new(0, 1.4, 0), NEIGE, MAT.Snow))
	end
	-- le long des rues autour de la place (côté extérieur)
	for t = -150, 150, 18 do
		if math.abs(t) > 20 then
			banc(t + r() * 4, -86, 8 + r() * 5, 0); banc(t + r() * 4, 86, 8 + r() * 5, 0)
			if math.abs(t) < 60 then banc(-86, t + r() * 4, 8 + r() * 5, math.pi / 2); banc(86, t + r() * 4, 8 + r() * 5, math.pi / 2) end
		end
	end
	-- caisses et barils près des chalets du marché
	for k = 0, 9 do
		local x, z = -55.5, 5 + k * 5
		if k % 3 == 0 then baril(Z, Vector3.new(x, 0.3, z)) else caisse(Z, Vector3.new(x, 0.3, z), 2.4) end
	end
	-- traces de pneus dans la neige des avenues
	for x = -340, 340, 6 do
		if math.abs(x) > 90 then for _, z in ipairs({ -4, 4 }) do deco(P(Z, "Trace", Vector3.new(5, 0.06, 0.9), CFrame.new(x, 0.42, z + math.sin(x / 30)), rgb(95, 92, 90), MAT.Slate)) end end
	end
end

-- ============ 5. CLÔTURES EN BOIS + LANTERNES AUTOUR DU MARCHÉ ============
for z = -52, 52, 4 do
	if math.abs(z) > 8 then P(Z, "PoteauCloture", Vector3.new(0.6, 3.6, 0.6), CFrame.new(-58, 2, z), rgb(110, 72, 40), MAT.Wood) end
end
for _, y in ipairs({ 1.6, 3 }) do
	P(Z, "LisseCloture", Vector3.new(0.4, 0.4, 44), CFrame.new(-58, y, -30), rgb(110, 72, 40), MAT.Wood)
	P(Z, "LisseCloture", Vector3.new(0.4, 0.4, 44), CFrame.new(-58, y, 30), rgb(110, 72, 40), MAT.Wood)
end
deco(P(Z, "NeigeCloture", Vector3.new(0.8, 0.4, 44), CFrame.new(-58, 3.4, -30), NEIGE, MAT.Snow)); deco(P(Z, "NeigeCloture", Vector3.new(0.8, 0.4, 44), CFrame.new(-58, 3.4, 30), NEIGE, MAT.Snow))

CHS:SetWaypoint("Pack F détails")
print("✅ PACK F TERMINÉ : cabane à sucre, usine, boutique de Noël et décors ajoutés!")
