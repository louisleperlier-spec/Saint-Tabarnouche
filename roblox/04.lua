--[[ SAINT-TABARNOUCHE — PACK A : STYLE VILLAGE DE NOËL
  À coller APRÈS les Parties 1, 2 et 3 (v3). Barre « Execute a command », ⌘+Entrée.
  Change le look néon en village de Noël chaleureux :
  éclairage Future + lumière chaude, rues en pavés, néon enlevé (grande roue blanche),
  gratte-ciel remplacés par des collines enneigées, glaçons sur les commerces,
  enseignes en bois, arche sucre d'orge « Rue des Lutins » + pavés de couleur,
  feu de camp avec bancs, Usine de cadeaux avec engrenages et cheminées qui fument.
  Re-coller = refait le pack proprement. Ctrl+Z annule. ]]
if game:GetService("RunService"):IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
local V = workspace:FindFirstChild("SaintTabarnouche")
if not V then error("❌ Colle d'abord la Partie 1 (la ville v3).") end
local CHS = game:GetService("ChangeHistoryService"); CHS:SetWaypoint("Avant Pack A")
local Lighting = game:GetService("Lighting")
local MAT = Enum.Material
local function rgb(r, g, b) return Color3.fromRGB(r, g, b) end
local vieux = V:FindFirstChild("PackA"); if vieux then vieux:Destroy() end
local A = Instance.new("Folder"); A.Name = "PackA"; A.Parent = V
local function P(nom, taille, cf, coul, mat, forme, parent)
	local p = Instance.new("Part"); p.Name = nom; p.Size = taille; p.CFrame = cf; p.Color = coul
	p.Material = mat or MAT.SmoothPlastic; p.Anchored = true
	p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
	if forme then p.Shape = forme end; p.Parent = parent or A; return p
end
local function deco(p) p.CanCollide = false; p.CastShadow = false; return p end
local CYL, BALL = Enum.PartType.Cylinder, Enum.PartType.Ball
local CHAUD = rgb(255, 214, 150)

-- 1. ÉCLAIRAGE chaud (nuit bleue + lumières dorées)
pcall(function() Lighting.Technology = Enum.Technology.Future end)
Lighting.ClockTime = 20.5; Lighting.Brightness = 1.6
Lighting.Ambient = rgb(70, 72, 95); Lighting.OutdoorAmbient = rgb(120, 125, 165)
for _, o in ipairs(Lighting:GetChildren()) do
	if o:IsA("Atmosphere") then o.Density = 0.22; o.Color = rgb(170, 180, 215); o.Decay = rgb(60, 70, 120); o.Haze = 0.8 end
	if o:IsA("BloomEffect") then o.Intensity = 0.5; o.Size = 24; o.Threshold = 1.6 end
	if o:IsA("ColorCorrectionEffect") then o.Saturation = 0.12; o.Contrast = 0.08; o.TintColor = rgb(255, 244, 230) end
end

-- 2. RUES EN PAVÉS (fini l'asphalte et les lignes jaunes)
local rues = V:FindFirstChild("Rues")
if rues then
	for _, p in ipairs(rues:GetChildren()) do
		if p.Name == "Ligne" then p:Destroy()
		elseif p.Name == "Rue" then p.Material = MAT.Cobblestone; p.Color = rgb(118, 112, 106) end
	end
end

-- 3. MOINS DE NÉON : grosses pièces néon → plastique; petites lumières gardées en blanc chaud
local GROS = { Jante = rgb(245, 245, 250), Rayon = rgb(200, 205, 215), Hub = rgb(245, 245, 250) }
local CAB = { rgb(200, 40, 50), rgb(40, 130, 75), rgb(235, 180, 60) }
local nCab = 0
for _, p in ipairs(V:GetDescendants()) do
	if p:IsA("BasePart") then
		if p.Name == "GratteCiel" or p.Name == "Fenetres" or p.Name == "Antenne" then p:Destroy()
		elseif p.Material == MAT.Neon then
			if GROS[p.Name] then p.Material = MAT.SmoothPlastic; p.Color = GROS[p.Name]
			elseif math.max(p.Size.X, p.Size.Y, p.Size.Z) > 4 then p.Material = MAT.SmoothPlastic
			elseif p.Color == rgb(60, 220, 255) or p.Color == rgb(160, 90, 255) or p.Color == rgb(255, 80, 200) then p.Color = CHAUD end
		elseif p.Name == "Cabine" then nCab += 1; p.Color = CAB[nCab % 3 + 1] end
	elseif p:IsA("PointLight") or p:IsA("SpotLight") then
		local c = p.Color
		if c.B > c.R then p.Color = CHAUD end -- lumières bleues/roses → dorées
	end
end
-- ampoules blanches tout autour de la grande roue
local roue = V:FindFirstChild("RoueNeon", true)
if roue and roue:FindFirstChild("Roue") then
	local R = roue:GetAttribute("Rayon") or 28
	local C = Vector3.new(-34, R + 7, -36)
	for _, dz in ipairs({ -3.8, 3.8 }) do
		for i = 0, 31 do
			local a = i / 32 * math.pi * 2
			deco(P("AmpouleRoue", Vector3.new(0.7, 0.7, 0.7), CFrame.new(C + Vector3.new(math.cos(a) * R, math.sin(a) * R, dz)), CHAUD, MAT.Neon, BALL, roue.Roue))
		end
	end
end

-- 4. COLLINES ENNEIGÉES à l'horizon (à la place des gratte-ciel)
local seed = 11
local function rnd() seed = seed * 16807 % 2147483647; return seed / 2147483647 end
for x = -480, 480, 80 do
	for _, s in ipairs({ -1, 1 }) do
		local t = 110 + rnd() * 60
		local c = P("Colline", Vector3.new(t, t, t), CFrame.new(x + rnd() * 30, -t * 0.32, s * (470 + rnd() * 40)), rgb(236, 240, 248), MAT.Snow, BALL)
		c.CastShadow = false
	end
end

-- 5. GLAÇONS + ENSEIGNES EN BOIS sur les commerces
local bats = V:FindFirstChild("Batiments")
if bats then
	for _, m in ipairs(bats:GetChildren()) do
		local lin = m:FindFirstChild("Linteau")
		if lin then
			local w = lin.Size.X
			for k = 0, math.floor(w / 1.3) do
				local L = 0.8 + (k * 7 % 5) * 0.35
				local g = deco(P("Glacon", Vector3.new(0.3, L, 0.3), lin.CFrame * CFrame.new(-w / 2 + 0.6 + k * 1.3, lin.Size.Y / 2 - L / 2, -0.7), rgb(200, 235, 255), MAT.Glass, nil, m))
				g.Transparency = 0.25
			end
		end
		for _, t in ipairs(m:GetDescendants()) do
			if t:IsA("TextLabel") and t.BackgroundTransparency < 0.5 then
				t.BackgroundColor3 = rgb(90, 52, 24); t.TextColor3 = rgb(255, 230, 160)
				local st = t:FindFirstChildOfClass("UIStroke") or Instance.new("UIStroke")
				st.ApplyStrokeMode = Enum.ApplyStrokeMode.Border; st.Color = rgb(232, 176, 74); st.Thickness = 6; st.Parent = t
				if string.find(t.Text, "USINE") then t.Text = "Usine de cadeaux du Père Noël" end
			end
		end
	end
end

-- 6. ARCHE SUCRE D'ORGE « RUE DES LUTINS » + pavés de couleur
do
	local Z, R = 90, 15
	local N = 28
	for i = 0, N - 1 do
		local a = i / (N - 1) * math.pi
		local pos = Vector3.new(math.cos(a) * R, math.sin(a) * R + 1, Z)
		P("Arche", Vector3.new(2 * math.pi * R / (2 * (N - 1)) + 0.6, 2.8, 2.8), CFrame.new(pos) * CFrame.Angles(0, 0, a + math.pi / 2), i % 2 == 0 and rgb(210, 30, 45) or rgb(250, 250, 250))
	end
	for _, sx in ipairs({ -1, 1 }) do P("PiedArche", Vector3.new(3.4, 2, 3.4), CFrame.new(sx * R, 1, Z), rgb(210, 30, 45)) end
	local sg = P("PanneauRueDesLutins", Vector3.new(12, 2.4, 0.4), CFrame.new(19, 5, Z + 6), rgb(90, 52, 24), MAT.Wood)
	P("PoteauPanneau", Vector3.new(0.5, 4, 0.5), CFrame.new(19, 2, Z + 6.3), rgb(40, 40, 45), MAT.Metal)
	for _, face in ipairs({ Enum.NormalId.Front, Enum.NormalId.Back }) do
		local g = Instance.new("SurfaceGui"); g.Face = face; g.LightInfluence = 0
		local l = Instance.new("TextLabel"); l.Size = UDim2.fromScale(1, 1); l.BackgroundTransparency = 1
		l.Text = "Rue des Lutins"; l.TextScaled = true; l.Font = Enum.Font.FredokaOne; l.TextColor3 = rgb(255, 230, 160); l.Parent = g; g.Parent = sg
	end
	local COUL = { rgb(200, 70, 60), rgb(60, 140, 90), rgb(230, 180, 60), rgb(70, 120, 200), rgb(232, 226, 214), rgb(180, 90, 150) }
	local s = 3
	for row = 0, 43 do
		for col = 0, 7 do
			s = s * 16807 % 2147483647
			local off = (row % 2) * 1.5
			local x = -12 + 1.5 + col * 3 + off
			if x < 12 then deco(P("PaveCouleur", Vector3.new(2.8, 0.1, 1.3), CFrame.new(x, 0.25, 85 + row * 1.5), COUL[s % 6 + 1], MAT.Brick)) end
		end
	end
end

-- 7. FEU DE CAMP sur la place (avec bancs en bûches)
do
	local c = Vector3.new(-22, 0.4, 14)
	for k = 0, 9 do
		local a = k / 10 * math.pi * 2
		P("PierreFeu", Vector3.new(1.6, 1.1, 1.6), CFrame.new(c + Vector3.new(math.cos(a) * 3, 0.5, math.sin(a) * 3)) * CFrame.Angles(0, a, 0), rgb(120, 116, 110), MAT.Slate)
	end
	for k = 0, 2 do P("Buche", Vector3.new(4, 0.8, 0.8), CFrame.new(c + Vector3.new(0, 0.6, 0)) * CFrame.Angles(0, k * math.pi / 3, 0), rgb(90, 60, 35), MAT.Wood, CYL) end
	local coeur = deco(P("CoeurFeu", Vector3.new(1, 1, 1), CFrame.new(c + Vector3.new(0, 1.2, 0)), rgb(255, 140, 40), MAT.Neon))
	coeur.Transparency = 0.4
	local f = Instance.new("Fire"); f.Size = 7; f.Heat = 12; f.Color = rgb(255, 150, 50); f.SecondaryColor = rgb(255, 60, 20); f.Parent = coeur
	local sm = Instance.new("Smoke"); sm.Opacity = 0.12; sm.RiseVelocity = 4; sm.Size = 3; sm.Parent = coeur
	local l = Instance.new("PointLight"); l.Color = rgb(255, 150, 70); l.Range = 30; l.Brightness = 3; l.Shadows = true; l.Parent = coeur
	for k = 0, 3 do
		local a = k / 4 * math.pi * 2 + 0.4
		local pos = c + Vector3.new(math.cos(a) * 7, 0.6, math.sin(a) * 7)
		local b = P("BancBuche", Vector3.new(5, 1.4, 1.4), CFrame.lookAt(pos, c) * CFrame.Angles(0, math.pi / 2, 0), rgb(110, 72, 40), MAT.Wood, CYL)
		local seat = Instance.new("Seat"); seat.Name = "Siege"; seat.Size = Vector3.new(2, 0.4, 2); seat.Transparency = 1; seat.Anchored = true
		seat.CFrame = CFrame.lookAt(pos + Vector3.new(0, 0.9, 0), Vector3.new(c.X, pos.Y + 0.9, c.Z)); seat.Parent = A
	end
end

-- 8. USINE DE CADEAUX : engrenages + cheminées qui fument
do
	local u = bats and bats:FindFirstChild("UsinePereNoel")
	if u then
		local cf, sz = u:GetBoundingBox()
		local top = cf.Position.Y + sz.Y / 2
		for i, d in ipairs({ { -14, 6 }, { 0, 8 }, { 14, 5 } }) do
			local g = P("Engrenage", Vector3.new(1.6, d[2] * 2, d[2] * 2), CFrame.new(-200 + d[1], top - 2 + d[2], -62), rgb(130, 100, 70), MAT.CorrodedMetal, CYL)
			g.CFrame = g.CFrame * CFrame.Angles(0, math.pi / 2, 0)
			for k = 0, 7 do
				local a = k / 8 * math.pi * 2
				P("Dent", Vector3.new(1.6, 1.6, 1.6), CFrame.new(-200 + d[1] + math.cos(a) * (d[2] + 0.6), top - 2 + d[2] + math.sin(a) * (d[2] + 0.6), -62) * CFrame.Angles(0, 0, a), rgb(130, 100, 70), MAT.CorrodedMetal)
			end
		end
		for _, dx in ipairs({ -26, 26 }) do
			local ch = P("Cheminee", Vector3.new(4, 16, 4), CFrame.new(-200 + dx, top + 4, -64), rgb(120, 55, 40), MAT.Brick)
			local s = Instance.new("Smoke"); s.Opacity = 0.25; s.RiseVelocity = 6; s.Size = 5; s.Color = rgb(220, 220, 225); s.Parent = ch
		end
	end
end

CHS:SetWaypoint("Pack A village de Noël")
print("✅ PACK A TERMINÉ : style village de Noël appliqué!")
