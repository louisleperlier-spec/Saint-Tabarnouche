--[[ SAINT-TABARNOUCHE — PACK I : INTERFACE PRO + APERÇUS 3D + SAPINS + BOUTIQUE DE CHANDAILS
  À coller APRÈS le Pack G (remplace le Pack H, pas besoin de le recoller). Barre de commande, Run, jeu ARRÊTÉ.
  • Interface : même look que le Pack H, en plus poli (ombre, reflets, onglets)
  • Boutique et Sac : onglets Vêtements / Véhicules / Nourriture / Maison, APERÇU 3D QUI TOURNE dans chaque carte,
    ÉQUIPÉ ✓ en vert, CONDUIRE, MANGER, BOIRE
  • Emplois : cartes colorées avec icône, salaire et bouton CHOISIR (ça te donne le métier direct) + 📍 pour y aller
  • Téléport : tuiles bleues, la Lune / NASTA / Lobby brillent en or
  • TOUS les sapins refaits : étages en étoile, neige, boules, lumières, étoile dorée
  • « Boutique Chandails Bleus » en 3D : rondins, toit rouge enneigé, enseigne à ampoules, chandails suspendus,
    piles pliées, tuques, présentoirs vitrés, mannequin (E = Essayer GRATUIT), comptoir, vendeuse, sapin, job Vendeur
  Re-coller = remplace proprement. Ctrl+Z annule. ]]
if game:GetService("RunService"):IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
local V = workspace:FindFirstChild("SaintTabarnouche")
local RS = game:GetService("ReplicatedStorage")
if not V or not RS:FindFirstChild("STRemotes") then error("❌ Colle d'abord la ville v3 (Parties 1 et 2).") end
local CHS = game:GetService("ChangeHistoryService"); CHS:SetWaypoint("Avant Pack I")
local SSS = game:GetService("ServerScriptService")
local SP = game:GetService("StarterPlayer")
local spsc = SP:WaitForChild("StarterPlayerScripts")

-- 1) enlever les anciennes interfaces (Partie 2 = STHud, Pack D = STHud2, scripts Gemini « SaintT_ »)
for _, parent in ipairs({ SP, spsc, game:GetService("StarterGui") }) do
	for _, o in ipairs(parent:GetChildren()) do
		if o.Name == "STHud" or o.Name == "STHud2" or o.Name == "STHudH" or string.sub(o.Name, 1, 7) == "SaintT_" then o:Destroy() end
	end
end
for _, o in ipairs(SSS:GetChildren()) do if o.Name == "SaintT_Server" or o.Name == "STCadeauH" then o:Destroy() end end

-- 2) cadeau gratuit (serveur) : +500 pièces toutes les 15 minutes
local R = RS.STRemotes
local vieux = R:FindFirstChild("CadeauGratuit"); if vieux then vieux:Destroy() end
local rf = Instance.new("RemoteFunction"); rf.Name = "CadeauGratuit"; rf.Parent = R
local cad = Instance.new("Script"); cad.Name = "STCadeauH"
cad.Source = [==[
local R = game:GetService("ReplicatedStorage"):WaitForChild("STRemotes")
local ATTENTE, MONTANT = 60, 500
R:WaitForChild("CadeauGratuit").OnServerInvoke = function(j)
	local prochain = j:GetAttribute("ProchainCadeau") or 0
	if os.time() < prochain then return false, prochain end
	j:SetAttribute("Pieces", (j:GetAttribute("Pieces") or 0) + MONTANT)
	j:SetAttribute("ProchainCadeau", os.time() + ATTENTE)
	return true, os.time() + ATTENTE
end
]==]
cad.Parent = SSS
local v2 = R:FindFirstChild("ChoisirEmploi"); if v2 then v2:Destroy() end
local ce = Instance.new("RemoteEvent"); ce.Name = "ChoisirEmploi"; ce.Parent = R
local vs = SSS:FindFirstChild("STEmploiI"); if vs then vs:Destroy() end
local se = Instance.new("Script"); se.Name = "STEmploiI"
se.Source = [==[
local R = game:GetService("ReplicatedStorage"):WaitForChild("STRemotes")
R:WaitForChild("ChoisirEmploi").OnServerEvent:Connect(function(j, b)
	if typeof(b) ~= "Instance" or not b:IsA("BasePart") or not b:IsDescendantOf(workspace) then return end
	local e = b:GetAttribute("Emploi"); if typeof(e) ~= "string" then return end
	local s = b:GetAttribute("Salaire") or 40
	j:SetAttribute("Emploi", e); j:SetAttribute("Salaire", s)
	if j:GetAttribute("Role") ~= "Maire" then j:SetAttribute("Role", e) end
	R.Notif:FireClient(j, "💼 Tu es maintenant " .. e .. "! +" .. s .. " 🪙/min")
end)
]==]
se.Parent = SSS
-- leaderstats (Pièces, Métier, Niveau) copiés des vraies valeurs du jeu
local vl = SSS:FindFirstChild("STLeaderstatsI"); if vl then vl:Destroy() end
local ls = Instance.new("Script"); ls.Name = "STLeaderstatsI"
ls.Source = [==[
local Players = game:GetService("Players")
local function suivre(j)
	local f = j:FindFirstChild("leaderstats") or Instance.new("Folder"); f.Name = "leaderstats"; f.Parent = j
	local function val(classe, nom) local v = f:FindFirstChild(nom) or Instance.new(classe); v.Name = nom; v.Parent = f; return v end
	local pieces, metier, niveau = val("IntValue", "Pièces"), val("StringValue", "Métier"), val("IntValue", "Niveau")
	local function maj()
		local p = j:GetAttribute("Pieces") or 0
		pieces.Value = p
		local e = j:GetAttribute("Emploi") or ""
		metier.Value = e ~= "" and e or (j:GetAttribute("Role") or "Citoyen")
		niveau.Value = 1 + math.floor(math.sqrt(p / 120))
	end
	j.AttributeChanged:Connect(maj); maj()
end
Players.PlayerAdded:Connect(suivre)
for _, j in ipairs(Players:GetPlayers()) do suivre(j) end
]==]
ls.Parent = SSS
for _, g in ipairs(game:GetService("StarterGui"):GetChildren()) do if g:IsA("ScreenGui") then g:Destroy() end end

-- 3) SAPINS PLUS BEAUX + BOUTIQUE CHANDAILS BLEUS (3D)
local MAT = Enum.Material
local CYL, BALL = Enum.PartType.Cylinder, Enum.PartType.Ball
local function rgb(r, g, b) return Color3.fromRGB(r, g, b) end
local NEIGE, BLANC, CHAUD, OR = rgb(242, 246, 252), rgb(245, 247, 250), rgb(255, 214, 150), rgb(255, 205, 70)
local nP = 0
local function P(parent, nom, taille, cf, coul, mat, forme)
	local p = Instance.new("Part"); p.Name = nom; p.Size = taille; p.CFrame = cf; p.Color = coul
	p.Material = mat or MAT.SmoothPlastic; p.Anchored = true
	p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
	if forme then p.Shape = forme end; p.Parent = parent; nP += 1; return p
end
local function D(...) local p = P(...); p.CanCollide = false; p.CastShadow = false; return p end
local function lumiere(p, c, r, b) local l = Instance.new("PointLight"); l.Color = c or CHAUD; l.Range = r or 14; l.Brightness = b or 1.2; l.Shadows = false; l.Parent = p; return l end
local function ecrire(part, t, coul, face, police)
	local g = Instance.new("SurfaceGui"); g.Face = face or Enum.NormalId.Front; g.LightInfluence = 0; g.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud; g.PixelsPerStud = 40; g.Parent = part
	local l = Instance.new("TextLabel"); l.Size = UDim2.fromScale(1, 1); l.BackgroundTransparency = 1; l.Text = t; l.TextScaled = true
	l.Font = police or Enum.Font.FredokaOne; l.TextColor3 = coul or BLANC; l.TextStrokeTransparency = 0.3; l.TextStrokeColor3 = rgb(10, 30, 70); l.Parent = g
end
local VERTS = { rgb(28, 92, 56), rgb(34, 104, 62), rgb(24, 80, 50) }
local BOULES = { rgb(220, 30, 40), rgb(255, 200, 50), rgb(40, 120, 230), rgb(240, 240, 250) }

-- 3a) tous les sapins refaits : étages en étoile, neige sur chaque étage, boules + lumières + étoile près de la ville
local function beauSapin(m, base, h, decore)
	D(m, "Tronc", Vector3.new(h * 0.07, h * 0.16, h * 0.07), CFrame.new(base + Vector3.new(0, h * 0.08, 0)), rgb(95, 62, 34), MAT.Wood, nil)
	local n = 5
	for i = 0, n - 1 do
		local t = i / (n - 1)
		local s = h * (0.62 - t * 0.48)
		local y = h * (0.2 + t * 0.62)
		local hh = h * 0.2
		for r = 0, 2 do
			P(m, "Branches", Vector3.new(s, hh, s), CFrame.new(base + Vector3.new(0, y, 0)) * CFrame.Angles(0, r * math.pi / 6 + i * 0.4, 0), VERTS[(i + r) % 3 + 1], MAT.Grass)
		end
		D(m, "NeigeEtage", Vector3.new(s * 0.78, h * 0.03, s * 0.78), CFrame.new(base + Vector3.new(0, y + hh / 2, 0)) * CFrame.Angles(0, i * 0.4 + 0.26, 0), NEIGE, MAT.Snow)
		for k = 0, 2 do
			local a = k * 2.1 + i * 0.9
			D(m, "NeigeBout", Vector3.new(s * 0.22, h * 0.025, s * 0.14), CFrame.new(base + Vector3.new(math.cos(a) * s * 0.42, y - hh * 0.32, math.sin(a) * s * 0.42)) * CFrame.Angles(0, -a, 0), NEIGE, MAT.Snow)
		end
		if decore then
			local nb = 4 + (n - i) * 2
			for k = 0, nb - 1 do
				local a = k / nb * math.pi * 2 + i
				local r = s * 0.53
				local b = D(m, k % 3 == 0 and "Lumiere" or "Boule", Vector3.one * h * (k % 3 == 0 and 0.022 or 0.035), CFrame.new(base + Vector3.new(math.cos(a) * r, y - hh * 0.25, math.sin(a) * r)), k % 3 == 0 and CHAUD or BOULES[k % 4 + 1], k % 3 == 0 and MAT.Neon or MAT.Glass, BALL)
				b.Reflectance = k % 3 == 0 and 0 or 0.25
			end
		end
	end
	if decore then
		local e = D(m, "Etoile", Vector3.new(h * 0.09, h * 0.09, h * 0.03), CFrame.new(base + Vector3.new(0, h * 0.95, 0)) * CFrame.Angles(0, 0, math.pi / 4), OR, MAT.Neon)
		D(m, "Etoile", Vector3.new(h * 0.09, h * 0.09, h * 0.03), e.CFrame * CFrame.Angles(0, 0, math.pi / 4), OR, MAT.Neon)
		lumiere(e, OR, h * 0.6, 1.5)
	else
		D(m, "Cime", Vector3.new(h * 0.1, h * 0.12, h * 0.1), CFrame.new(base + Vector3.new(0, h * 0.92, 0)) * CFrame.Angles(0, 0.4, 0), VERTS[1], MAT.Grass)
		D(m, "NeigeCime", Vector3.new(h * 0.08, h * 0.03, h * 0.08), CFrame.new(base + Vector3.new(0, h * 0.99, 0)), NEIGE, MAT.Snow)
	end
end
local nSapins = 0
for _, m in ipairs(V:GetDescendants()) do
	if m:IsA("Model") and m.Name == "Sapin" and not m:GetAttribute("BeauSapin") then
		local ok, cf, s = pcall(function() return m:GetBoundingBox() end)
		if ok and s.Y > 3 then
			local base = cf.Position - Vector3.new(0, s.Y / 2, 0)
			m:ClearAllChildren()
			local proche = Vector2.new(base.X, base.Z).Magnitude < 330 or s.Y > 25
			beauSapin(m, base, s.Y, proche)
			m:SetAttribute("BeauSapin", true)
			nSapins += 1
		end
	end
end

-- 3b) BOUTIQUE CHANDAILS BLEUS
local vb = V:FindFirstChild("PackI_Boutique"); if vb then vb:Destroy() end
for _, o in ipairs(V:GetDescendants()) do if o:GetAttribute("Pack") == "I" then o:Destroy() end end
-- place libre près du centre (même méthode que le Pack G)
local boites = {}
for _, p in ipairs(workspace:GetDescendants()) do
	if p:IsA("BasePart") then
		local cf, s = p.CFrame, p.Size / 2
		local r, u, l = cf.RightVector, cf.UpVector, cf.LookVector
		local ex = math.abs(r.X) * s.X + math.abs(u.X) * s.Y + math.abs(l.X) * s.Z
		local ey = math.abs(r.Y) * s.X + math.abs(u.Y) * s.Y + math.abs(l.Y) * s.Z
		local ez = math.abs(r.Z) * s.X + math.abs(u.Z) * s.Y + math.abs(l.Z) * s.Z
		local pos = cf.Position
		local route = p.Name == "Rue" or p.Name == "Trottoir" or p.Name == "Pieton"
		if pos.Y - ey < 40 and (ex > 1 or ez > 1) and ex < 250 and ez < 250 and (route or pos.Y + ey > 1.8) then table.insert(boites, { pos.X - ex, pos.X + ex, pos.Z - ez, pos.Z + ez }) end
	end
end
local function libre(cx, cz, r) for _, b in ipairs(boites) do if b[2] > cx - r and b[1] < cx + r and b[4] > cz - r and b[3] < cz + r then return false end end return true end
local LOBBY = workspace:FindFirstChild("LobbyChalet")
local place
if LOBBY then
	-- on remplace l'ancien coin « BOUTIQUE & PULLS » du lobby (mur droit)
	local ANC = { BoutiquePulls = true, VitrineBoutique = true, Socle = true, Jambes = true, Pull = true, Tete = true, Spot = true, CaisseBoutique = true }
	for _, o in ipairs(LOBBY:GetChildren()) do if o:IsA("BasePart") and ANC[o.Name] and o.Position.X > 14 then o:Destroy() end end
	local vieuxB = LOBBY:FindFirstChild("PackI_Boutique"); if vieuxB then vieuxB:Destroy() end
	place = Vector3.new(30, 599.6, 0)
else
	local cases = {}
	for x = -300, 300, 8 do for z = -300, 300, 8 do table.insert(cases, { x, z, x * x + z * z }) end end
	table.sort(cases, function(a, b) return a[3] < b[3] end)
	for i = 1, #cases do if cases[i][3] > 110 * 110 and libre(cases[i][1], cases[i][2], 30) then place = Vector3.new(cases[i][1], 0.6, cases[i][2]); break end end
end
local nomBoutique = "Boutique Chandails"
if place then
	local B = Instance.new("Model"); B.Name = "PackI_Boutique"; B.Parent = LOBBY or V
	local b = CFrame.lookAt(place, Vector3.new(0, place.Y, 0))
	local function L(x, y, z) return b * CFrame.new(x, y, z) end
	local w, d, h = 46, 36, 17
	if LOBBY then w, d, h = 56, 30, 17 end
	local BOIS, BOISF, PLANCHER = rgb(150, 95, 55), rgb(95, 58, 30), rgb(165, 110, 65)
	local BLEUS = { rgb(110, 175, 230), rgb(90, 155, 215), rgb(130, 190, 240), rgb(75, 135, 200) }
	P(B, "Plancher", Vector3.new(w, 1, d), L(0, 0.5, 0), PLANCHER, MAT.WoodPlanks)
	D(B, "Tapis", Vector3.new(14, 0.1, 10), L(0, 1.05, -2), rgb(150, 35, 40), MAT.Fabric)
	-- murs en rondins (rondins horizontaux dehors)
	local function mur(cf, long, haut, porte)
		for y = 0.6, haut, 1.5 do
			if porte and y < 10 then
				local cote = (long - porte) / 2
				for s = -1, 1, 2 do P(B, "Rondin", Vector3.new(cote, 1.5, 1.5), cf * CFrame.new(s * (porte / 2 + cote / 2), y + 1, 0) * CFrame.Angles(0, 0, 0), y % 3 < 1.5 and BOIS or BOIS:Lerp(BOISF, 0.25), MAT.Wood) end
			else
				P(B, "Rondin", Vector3.new(long, 1.5, 1.5), cf * CFrame.new(0, y + 1, 0), y % 3 < 1.5 and BOIS or BOIS:Lerp(BOISF, 0.25), MAT.Wood)
			end
		end
	end
	local fz = -d / 2
	if LOBBY then
		-- dans le lobby : mur du fond et côtés en planches, grande entrée ouverte avec poutre
		P(B, "MurFond", Vector3.new(w, h + 2, 0.6), L(0, 1 + (h + 2) / 2, d / 2 - 0.5), BOIS, MAT.WoodPlanks)
		for s = -1, 1, 2 do
			P(B, "MurCote", Vector3.new(0.6, h + 2, d), L(s * (w / 2 - 0.3), 1 + (h + 2) / 2, 0), BOIS, MAT.WoodPlanks)
			P(B, "PilierEntree", Vector3.new(2.2, h + 2, 2.2), L(s * (w / 2 - 1.1), 1 + (h + 2) / 2, fz), BOISF, MAT.Wood)
			for y = 3, h, 3 do D(B, "Planche", Vector3.new(0.3, 0.25, d - 1), L(s * (w / 2 - 0.65), y, 0), BOISF, MAT.Wood) end
		end
		for y = 3, h, 3 do D(B, "Planche", Vector3.new(w - 1, 0.25, 0.3), L(0, y, d / 2 - 0.85), BOISF, MAT.Wood) end
		P(B, "PoutreEntree", Vector3.new(w, 2, 2.2), L(0, h + 1, fz), BOISF, MAT.Wood)
		for k = -2, 2 do D(B, "Poutre", Vector3.new(1.4, 1.4, d), L(k * 11, h + 0.5, 0), BOISF, MAT.Wood) end
		-- guirlande de sapin avec rubans rouges sur la poutre d'entrée
		for k = 0, 27 do
			local x = -w / 2 + 1 + k * (w - 2) / 27
			local yy = h - 0.4 - math.sin(k / 27 * math.pi * 3) ^ 2 * 1.2
			D(B, "Sapinage", Vector3.new(1.4, 1, 1), L(x, yy, fz - 1.2) * CFrame.Angles(0, k, 0.4), rgb(30, 100, 55), MAT.Grass)
			if k % 3 == 0 then D(B, "Ampoule", Vector3.new(0.4, 0.4, 0.4), L(x, yy - 0.6, fz - 1.6), CHAUD, MAT.Neon, BALL) end
			if k % 9 == 4 then D(B, "Ruban", Vector3.new(1.4, 1.2, 0.3), L(x, yy + 0.2, fz - 1.75), rgb(200, 25, 35), MAT.Fabric) end
		end
	else
	mur(L(0, 0, d / 2), w, h, nil)
	for s = -1, 1, 2 do mur(L(s * w / 2, 0, 0) * CFrame.Angles(0, math.pi / 2, 0), d, h, nil) end
	-- façade : 2 grandes vitrines + porte au centre
	for s = -1, 1, 2 do
		local cx = s * (w / 4 + 2.5)
		P(B, "Allege", Vector3.new(w / 2 - 9, 3, 1.5), L(cx, 2.5, fz), BOIS, MAT.Wood)
		local v = P(B, "Vitrine", Vector3.new(w / 2 - 9, 7, 0.4), L(cx, 7.5, fz), rgb(200, 230, 255), MAT.Glass); v.Transparency = 0.6
		D(B, "Meneau", Vector3.new(0.4, 7, 0.6), L(cx, 7.5, fz), BOISF, MAT.Wood)
		P(B, "Imposte", Vector3.new(w / 2 - 9, h - 10, 1.5), L(cx, 11 + (h - 10) / 2, fz), BOIS, MAT.Wood)
		P(B, "Pilier", Vector3.new(2, h, 2), L(s * (w / 2 - 1), 1 + h / 2, fz), BOISF, MAT.Wood)
		P(B, "Pilier", Vector3.new(1.6, 10, 1.6), L(s * 4.8, 6, fz), BOISF, MAT.Wood)
		-- bas de Noël + lanterne
		local lan = D(B, "Lanterne", Vector3.new(0.9, 1.3, 0.9), L(s * 6.2, 8.5, fz - 1.1), CHAUD, MAT.Neon); lumiere(lan, CHAUD, 14, 1.2)
	end
	P(B, "Linteau", Vector3.new(8, h - 10, 1.5), L(0, 11 + (h - 10) / 2, fz), BOIS, MAT.Wood)
	-- toit à 2 versants en tôle rouge + neige + poutres apparentes dedans
	for s = -1, 1, 2 do
		local wd = Instance.new("WedgePart"); wd.Anchored = true; wd.Material = MAT.Metal; wd.Color = rgb(170, 35, 40)
		wd.Size = Vector3.new(w + 4, 8, d / 2 + 2); wd.CFrame = L(0, h + 5, s * (d / 4 + 0.5)) * (s == 1 and CFrame.Angles(0, math.pi, 0) or CFrame.new()); wd.Parent = B
		local n = Instance.new("WedgePart"); n.Anchored = true; n.Material = MAT.Snow; n.Color = NEIGE; n.CanCollide = false
		n.Size = Vector3.new(w + 3, 8, d / 2 + 1.5); n.CFrame = wd.CFrame * CFrame.new(0, 0.45, 0.3); n.Parent = B
	end
	P(B, "Plafond", Vector3.new(w, 0.6, d), L(0, h + 1.2, 0), BOISF, MAT.WoodPlanks)
	for k = -2, 2 do D(B, "Poutre", Vector3.new(1.4, 1.4, d), L(k * 9, h - 0.5, 0), BOISF, MAT.Wood) end
	for s = -1, 1, 2 do for k = 0, 9 do local g = D(B, "Glacon", Vector3.new(0.35, 1 + (k % 3) * 0.6, 0.35), L(-w / 2 + 2 + k * (w - 4) / 9, h - 0.2, s * (d / 2 + 4.5)), rgb(200, 235, 255), MAT.Glass); g.Transparency = 0.3 end end
	end
	-- ENSEIGNE LUMINEUSE AVEC AMPOULES (dehors au-dessus de la porte + dedans)
	local function marquise(cf, lw, lh)
		local e = P(B, "Enseigne", Vector3.new(lw, lh, 0.6), cf, rgb(20, 40, 80), MAT.SmoothPlastic)
		D(B, "CadreEnseigne", Vector3.new(lw + 1, lh + 1, 0.4), cf * CFrame.new(0, 0, 0.2), rgb(150, 100, 40), MAT.Wood)
		ecrire(e, "❄ BOUTIQUE ❄\nCHANDAILS BLEUS", rgb(130, 220, 255), Enum.NormalId.Front)
		local nb = math.floor((lw + lh) * 2 / 1.6)
		for k = 0, nb - 1 do
			local t = k / nb * (2 * lw + 2 * lh)
			local x, y
			if t < lw then x, y = -lw / 2 + t, lh / 2 + 0.3
			elseif t < lw + lh then x, y = lw / 2 + 0.3, lh / 2 - (t - lw)
			elseif t < 2 * lw + lh then x, y = lw / 2 - (t - lw - lh), -lh / 2 - 0.3
			else x, y = -lw / 2 - 0.3, -lh / 2 + (t - 2 * lw - lh) end
			D(B, "Ampoule", Vector3.new(0.45, 0.45, 0.45), cf * CFrame.new(x, y, -0.35), k % 2 == 0 and CHAUD or rgb(255, 245, 220), MAT.Neon, BALL)
		end
		lumiere(e, rgb(130, 220, 255), 16, 1.5)
	end
	marquise(L(0, h - 2.5, fz - 1.2), 20, 5)
	marquise(L(0, h - 4.5, d / 2 - 1.4) * CFrame.Angles(0, math.pi, 0), 18, 4.5)
	-- petit chandail 3D (réutilisé partout)
	local function chandail(cf, coul, ech)
		ech = ech or 1
		local f = coul:Lerp(Color3.new(0, 0, 0), 0.18)
		D(B, "Chandail", Vector3.new(2.4, 2.6, 0.9) * ech, cf, coul, MAT.Fabric)
		for s = -1, 1, 2 do D(B, "Manche", Vector3.new(0.8, 2.4, 0.8) * ech, cf * CFrame.new(s * 1.55 * ech, -0.1 * ech, 0) * CFrame.Angles(0, 0, s * 0.1), coul, MAT.Fabric) end
		D(B, "Capuchon", Vector3.new(1.6, 0.8, 0.6) * ech, cf * CFrame.new(0, 1.4 * ech, 0.15 * ech), coul, MAT.Fabric)
		D(B, "Poche", Vector3.new(1.5, 0.6, 0.1) * ech, cf * CFrame.new(0, -0.65 * ech, -0.47 * ech), f, MAT.Fabric)
		local logo = D(B, "Logo", Vector3.new(2, 0.5, 0.05) * ech, cf * CFrame.new(0, 0.35 * ech, -0.48 * ech), coul, MAT.Fabric); logo.Transparency = 1
		ecrire(logo, "TABARNOUCHE", BLANC, Enum.NormalId.Front)
	end
	local function pile(cf, coul, n)
		for k = 0, n - 1 do
			D(B, "Plie", Vector3.new(2.6, 0.45, 2), cf * CFrame.new(0, 0.23 + k * 0.46, 0) * CFrame.Angles(0, (k % 2) * 0.06, 0), coul:Lerp(BLANC, (k % 2) * 0.08), MAT.Fabric)
		end
		local l = D(B, "LogoPlie", Vector3.new(2, 0.3, 0.05), cf * CFrame.new(0, n * 0.46 - 0.2, -1.03), coul, MAT.Fabric); l.Transparency = 1
		ecrire(l, "TABARNOUCHE", BLANC, Enum.NormalId.Front)
	end
	local function tuque(cf)
		D(B, "Tuque", Vector3.new(1.4, 1.2, 1.4), cf * CFrame.new(0, 0.6, 0), rgb(50, 110, 190), MAT.Fabric)
		D(B, "Bord", Vector3.new(1.5, 0.4, 1.5), cf * CFrame.new(0, 0.2, 0), rgb(235, 240, 250), MAT.Fabric)
		D(B, "Pompon", Vector3.new(0.7, 0.7, 0.7), cf * CFrame.new(0, 1.4, 0), BLANC, MAT.Fabric, BALL)
	end
	-- mur gauche : tringle avec chandails suspendus + tablettes
	local gx = -w / 2 + 2.2
	D(B, "Tringle", Vector3.new(0.3, 0.3, 16), L(gx + 0.6, 9, -6), rgb(60, 60, 66), MAT.Metal)
	for k = 0, 6 do chandail(L(gx + 0.6, 7.2, -13 + k * 2.3) * CFrame.Angles(0, -math.pi / 2, 0), BLEUS[k % 4 + 1], 0.85) end
	for t = 0, 2 do
		local y = 3 + t * 3.2
		P(B, "Tablette", Vector3.new(2.6, 0.3, 13), L(gx, y, d / 2 - 7.5), BOISF, MAT.Wood)
		for k = 0, 3 do
			if t == 2 then tuque(L(gx, y + 0.15, d / 2 - 12.5 + k * 3.3)) else pile(L(gx, y + 0.15, d / 2 - 12.5 + k * 3.3) * CFrame.Angles(0, -math.pi / 2, 0), BLEUS[(k + t) % 4 + 1], 3) end
		end
	end
	-- présentoirs vitrés au centre
	for s = -1, 1, 2 do
		local c = L(s * 9, 0, -4)
		P(B, "Meuble", Vector3.new(8, 3, 4), c * CFrame.new(0, 2.5, 0), BOIS, MAT.Wood)
		local vt = P(B, "VitrePresentoir", Vector3.new(8, 1.6, 4), c * CFrame.new(0, 4.8, 0), rgb(210, 235, 255), MAT.Glass); vt.Transparency = 0.7
		for k = -1, 1 do pile(c * CFrame.new(k * 2.5, 4, 0), BLEUS[(k + 2) % 4 + 1], 2) end
	end
	-- MANNEQUIN sur socle au centre : « E = Essayer gratuit »
	local socle = P(B, "Socle", Vector3.new(5, 2.2, 5), L(0, 2.1, 8), BOIS, MAT.Wood)
	D(B, "Pied", Vector3.new(0.5, 3, 0.5), L(0, 4.6, 8), BOISF, MAT.Wood)
	chandail(L(0, 7.4, 8), rgb(120, 185, 235), 1.4)
	D(B, "Cou", Vector3.new(0.9, 0.8, 0.9), L(0, 9.8, 8), rgb(200, 160, 110), MAT.Wood, nil)
	D(B, "TeteBois", Vector3.new(1.8, 2, 1.8), L(0, 11.1, 8), rgb(205, 165, 115), MAT.Wood)
	local pp = Instance.new("ProximityPrompt"); pp.Name = "Essayer"; pp.ActionText = "Essayer / GRATUIT ✨"; pp.ObjectText = "Pull Bleu Glacier"; pp.KeyboardKeyCode = Enum.KeyCode.E; pp.MaxActivationDistance = 12; pp.Parent = socle
	local sc = Instance.new("Script"); sc.Name = "EssayerPull"
	sc.Source = [==[
local pp = script.Parent:WaitForChild("Essayer")
pp.Triggered:Connect(function(j)
	j:SetAttribute("Pull", "PullBleu")
	local son = Instance.new("Sound"); son.SoundId = "rbxasset://sounds/electronicpingshort.wav"; son.Volume = 0.6; son.Parent = script.Parent; son:Play()
	game:GetService("Debris"):AddItem(son, 3)
	local perso = j.Character
	local bc = perso and perso:FindFirstChildOfClass("BodyColors")
	local c = Color3.fromRGB(90, 200, 245)
	if bc then bc.TorsoColor3 = c; bc.LeftArmColor3 = c; bc.RightArmColor3 = c end
	local R = game:GetService("ReplicatedStorage"):FindFirstChild("STRemotes")
	if R and R:FindFirstChild("Notif") then R.Notif:FireClient(j, "🧥 Pull Bleu Glacier équipé! Il te va bien!") end
end)
]==]
	sc.Parent = socle
	-- mannequin rose à côté (décor)
	D(B, "Pied", Vector3.new(0.5, 7, 0.5), L(-6.5, 4.5, 12), BOISF, MAT.Wood)
	chandail(L(-6.5, 8, 12), rgb(250, 160, 200), 1.1)
	-- comptoir + caisse + vendeuse
	local cx = w / 2 - 6
	P(B, "Comptoir", Vector3.new(4, 3.6, 14), L(cx, 2.8, 6), BOIS, MAT.Wood)
	D(B, "DessusComptoir", Vector3.new(4.4, 0.3, 14.4), L(cx, 4.75, 6), rgb(235, 225, 205), MAT.Marble)
	local caisse = P(LOBBY or B, "CaisseBoutique", Vector3.new(1.6, 1.2, 1.6), L(cx, 5.5, 9), rgb(40, 42, 48), MAT.Metal)
	local ppc = Instance.new("ProximityPrompt"); ppc.Name = "OuvrirBoutique"; ppc.ActionText = "Ouvrir la boutique"; ppc.ObjectText = "Boutique Chandails Bleus"; ppc.KeyboardKeyCode = Enum.KeyCode.E; ppc.Parent = caisse
	-- guirlande le long du comptoir
	for k = 0, 9 do D(B, "Ampoule", Vector3.new(0.4, 0.4, 0.4), L(cx - 2.25, 4.3 - (k % 2) * 0.3, -0.5 + k * 1.4), BOULES[k % 4 + 1], MAT.Neon, BALL) end
	D(B, "EcranCaisse", Vector3.new(0.1, 0.8, 1.2), L(cx - 0.6, 6.4, 9) * CFrame.Angles(0, 0, -0.3), rgb(120, 220, 160), MAT.Neon)
	D(B, "Sac", Vector3.new(1.2, 1.5, 0.6), L(cx, 5.6, 4), rgb(110, 175, 230), MAT.Fabric)
	for k = 0, 3 do D(B, "BasDeNoel", Vector3.new(0.9, 1.6, 0.4), L(cx - 2.1, 3.4, 1 + k * 3), k % 2 == 0 and rgb(200, 30, 40) or BLANC, MAT.Fabric) end
	-- vendeuse (bonhomme en blocs, pull + tuque)
	local vx = cx + 3.5
	D(B, "Jambes", Vector3.new(2, 2.4, 1), L(vx, 2.2, 7), rgb(40, 50, 80), MAT.Fabric)
	D(B, "Corps", Vector3.new(2, 2.2, 1), L(vx, 4.5, 7), rgb(70, 130, 200), MAT.Fabric)
	for s = -1, 1, 2 do D(B, "Bras", Vector3.new(0.9, 2.2, 0.9), L(vx, 4.5, 7 + s * 1.5), rgb(70, 130, 200), MAT.Fabric) end
	local tt = D(B, "Tete", Vector3.new(1.4, 1.4, 1.4), L(vx, 6.3, 7), rgb(245, 205, 160), MAT.SmoothPlastic)
	D(B, "TuqueVendeuse", Vector3.new(1.5, 0.8, 1.5), L(vx, 7.2, 7), rgb(50, 110, 190), MAT.Fabric)
	D(B, "Pompon", Vector3.new(0.5, 0.5, 0.5), L(vx, 7.75, 7), BLANC, MAT.Fabric, BALL)
	local face = D(B, "Visage", Vector3.new(1, 1, 0.05), L(vx - 0.72, 6.3, 7) * CFrame.Angles(0, math.pi / 2, 0), BLANC); face.Transparency = 1
	ecrire(face, "^‿^", rgb(40, 30, 30), Enum.NormalId.Front)
	-- sapin dans le coin + guirlandes + lanternes suspendues + tuques géantes sur le comptoir de droite
	local sm = Instance.new("Model"); sm.Name = "SapinBoutique"; sm.Parent = B
	beauSapin(sm, L(w / 2 - 4, 1, d / 2 - 4).Position, 12, true)
	for s = -1, 1, 2 do
		for k = 0, 14 do
			local t = k / 14
			local p = L(s * (w / 2 - 1), h - 1.5 - math.sin(t * math.pi) * 1.5, -d / 2 + 1 + t * (d - 2)).Position
			D(B, "Ampoule", Vector3.new(0.45, 0.45, 0.45), CFrame.new(p), BOULES[k % 4 + 1], MAT.Neon, BALL)
		end
	end
	for k = -1, 1 do
		local p = L(k * 12, h - 3.5, 0)
		D(B, "Chaine", Vector3.new(0.15, 3, 0.15), p * CFrame.new(0, 2, 0), rgb(40, 40, 44), MAT.Metal)
		local lan = D(B, "LanternePendue", Vector3.new(1.2, 1.6, 1.2), p, CHAUD, MAT.Neon); lumiere(lan, CHAUD, 22, 1.4)
		D(B, "ToitLanterne", Vector3.new(1.6, 0.4, 1.6), p * CFrame.new(0, 1, 0), rgb(40, 40, 44), MAT.Metal)
	end
	-- borne d'emploi devant
	local dossier = V:FindFirstChild("Bornes")
	if dossier then
		local bo = P(dossier, "Borne_VendeurChandails", Vector3.new(2, 4.4, 1.2), L(w / 2 - 3, 2.8, fz - 4), rgb(40, 140, 80), MAT.SmoothPlastic)
		bo:SetAttribute("Emploi", "Vendeur de chandails"); bo:SetAttribute("Salaire", 45); bo:SetAttribute("Lieu", nomBoutique); bo:SetAttribute("Pack", "I")
		local p2 = Instance.new("ProximityPrompt"); p2.Name = "Postuler"; p2.ActionText = "Postuler"; p2.ObjectText = "Vendeur de chandails · 45 🪙/min"; p2.KeyboardKeyCode = Enum.KeyCode.E; p2.Parent = bo
	end
	-- destination pour Téléport + mini-carte
	local dest = RS:FindFirstChild("STDestinations")
	if dest then
		local v = dest:FindFirstChild(nomBoutique) or Instance.new("Vector3Value"); v.Name = nomBoutique
		v.Value = L(0, 3, fz - 8).Position; v:SetAttribute("Icone", "🧥"); v:SetAttribute("Ordre", 2); v.Parent = dest
	end
	print("🧥 Boutique Chandails Bleus placée à " .. tostring(place))
else
	warn("Pas trouvé de place libre pour la boutique de chandails")
end

-- 4) dessin de la carte (calculé ici une fois : rues + bâtiments)
local rues, blocs = {}, {}
local function ajoute(t, cf, s, coul)
	local _, ry = cf:ToOrientation()
	table.insert(t, string.format("{%.0f,%.0f,%.0f,%.0f,%.0f,%d,%d,%d}", cf.X, cf.Z, s.X, s.Z, -math.deg(ry), math.floor(coul.R * 255), math.floor(coul.G * 255), math.floor(coul.B * 255)))
end
for _, p in ipairs(V:GetDescendants()) do
	if p:IsA("BasePart") and (p.Name == "Rue") and p.Size.X * p.Size.Z > 200 then ajoute(rues, p.CFrame, p.Size, Color3.fromRGB(96, 104, 120)) end
end
local DOSSIERS = { Batiments = Color3.fromRGB(190, 120, 90), Maisons = Color3.fromRGB(150, 110, 80), PlaceCentrale = Color3.fromRGB(120, 170, 120) }
for nom, coul in pairs(DOSSIERS) do
	local d = V:FindFirstChild(nom)
	if d then for _, m in ipairs(d:GetChildren()) do if m:IsA("Model") then local ok, cf, s = pcall(function() return m:GetBoundingBox() end); if ok and s.X < 200 then ajoute(blocs, cf, s, coul) end end end end
end
for _, nom in ipairs({ "PackB_NASTA", "PackC_Aeroport", "PackE_Communaute", "PackF_Details", "PackG_Details", "PackI_Boutique" }) do
	local d = V:FindFirstChild(nom)
	if d then for _, m in ipairs(d:GetChildren()) do if m:IsA("Model") then local ok, cf, s = pcall(function() return m:GetBoundingBox() end); if ok and s.X < 220 and s.Z < 220 then ajoute(blocs, cf, s, Color3.fromRGB(170, 130, 200)) end end end end
end
local data = "local RUES = {" .. table.concat(rues, ",") .. "}\nlocal BLOCS = {" .. table.concat(blocs, ",") .. "}\n"

-- 5) la nouvelle interface (LocalScript)
local hud = Instance.new("LocalScript"); hud.Name = "STHud"
hud.Source = data .. [==[
local Players = game:GetService("Players")
local RS = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local TS = game:GetService("TweenService")
local joueur = Players.LocalPlayer
local cam = workspace.CurrentCamera
local CATALOGUE = require(RS:WaitForChild("STBoutique"))
local R = RS:WaitForChild("STRemotes")
local DEST = RS:WaitForChild("STDestinations")

local function rgb(r, g, b) return Color3.fromRGB(r, g, b) end
local NUIT, NUIT2, BLANC, OR, CYAN = rgb(16, 24, 48), rgb(28, 42, 80), rgb(255, 255, 255), rgb(255, 214, 60), rgb(40, 200, 255)
local POLICE = Enum.Font.FredokaOne
local COULEURS = { -- {clair, foncé}
	rose = { rgb(255, 60, 150), rgb(200, 20, 110) }, bleu = { rgb(40, 180, 255), rgb(20, 90, 230) },
	vert = { rgb(40, 225, 110), rgb(0, 150, 70) }, orange = { rgb(255, 175, 20), rgb(235, 95, 0) },
	mauve = { rgb(150, 95, 255), rgb(90, 45, 215) }, rouge = { rgb(255, 70, 90), rgb(200, 30, 50) }, nuit = { rgb(44, 60, 104), rgb(24, 34, 66) },
}
local ARTICLE_COUL = { PullBleu = "bleu", PullRose = "rose", Tuque = "bleu", Deneigeuse = "orange", Motoneige = "rouge", Sapin = "vert", Foyer = "orange", Poutine = "orange", Chocolat = "mauve" }

local function cree(c, props, parent) local o = Instance.new(c); for k, v in pairs(props) do o[k] = v end; if parent then o.Parent = parent end; return o end
local function coins(o, r) cree("UICorner", { CornerRadius = UDim.new(0, r or 14) }, o) end
local function bord(o, c, e) return cree("UIStroke", { Color = c or BLANC, Thickness = e or 2.5, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }, o) end
local function grad(o, a, b, rot) return cree("UIGradient", { Color = ColorSequence.new(a, b), Rotation = rot or 90 }, o) end
local function txt(parent, t, props)
	local l = cree("TextLabel", { BackgroundTransparency = 1, Text = t, Font = POLICE, TextColor3 = BLANC, TextScaled = true, TextStrokeTransparency = 0.6 }, parent)
	cree("UITextSizeConstraint", { MaxTextSize = 28, MinTextSize = 8 }, l)
	for k, v in pairs(props or {}) do l[k] = v end
	return l
end
local function format(n) local s = tostring(math.floor(n)); return (s:reverse():gsub("(%d%d%d)", "%1 "):reverse():gsub("^ ", "")) end
local reglages = { neige = true, carte = true, sons = true, musique = true, qualite = true }
local clic = Instance.new("Sound"); clic.SoundId = "rbxasset://sounds/electronicpingshort.wav"; clic.Volume = 0.25; clic.PlaybackSpeed = 1.6; clic.Parent = game:GetService("SoundService")
-- bouton qui rebondit
local function bouton(parent, t, coul, props)
	local c = COULEURS[coul] or COULEURS.vert
	local b = cree("TextButton", { Text = t, Font = POLICE, TextScaled = true, TextColor3 = BLANC, BackgroundColor3 = BLANC, AutoButtonColor = false, TextStrokeTransparency = 0.5 }, parent)
	cree("UITextSizeConstraint", { MaxTextSize = 22, MinTextSize = 8 }, b)
	coins(b, 12); grad(b, c[1], c[2], 90); bord(b, BLANC, 2)
	cree("UIPadding", { PaddingTop = UDim.new(0, 5), PaddingBottom = UDim.new(0, 5), PaddingLeft = UDim.new(0, 8), PaddingRight = UDim.new(0, 8) }, b)
	b.Activated:Connect(function() if reglages.sons then clic:Play() end end)
	local sc = cree("UIScale", { Scale = 1 }, b)
	local function va(x, d) TS:Create(sc, TweenInfo.new(d or 0.14, Enum.EasingStyle.Back, Enum.EasingDirection.Out), { Scale = x }):Play() end
	b.MouseEnter:Connect(function() va(1.06) end); b.MouseLeave:Connect(function() va(1) end)
	b.MouseButton1Down:Connect(function() va(0.92, 0.08) end); b.MouseButton1Up:Connect(function() va(1.06) end)
	for k, v in pairs(props or {}) do b[k] = v end
	return b
end

local gui = cree("ScreenGui", { Name = "STHud", ResetOnSpawn = false, ZIndexBehavior = Enum.ZIndexBehavior.Sibling, IgnoreGuiInset = false })
local echelles = {}
local function bloc(props) local f = cree("Frame", props, gui); table.insert(echelles, cree("UIScale", {}, f)); return f end

-- ===== TITRE EN HAUT =====
local titre = bloc({ AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 6), Size = UDim2.new(0, 400, 0, 46), BackgroundColor3 = BLANC })
coins(titre, 23); grad(titre, rgb(26, 40, 78), rgb(14, 20, 42), 90); bord(titre, CYAN, 3)
txt(titre, "⚜ SAINT-TABARNOUCHE • ❄ HIVER", { Size = UDim2.new(1, -24, 1, -12), Position = UDim2.new(0, 12, 0, 6) })
local lieu = txt(titre, "📍 Centre-ville", { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 1, 4), Size = UDim2.new(0, 220, 0, 22), BackgroundTransparency = 0.25, BackgroundColor3 = NUIT, TextColor3 = rgb(180, 230, 255) })
coins(lieu, 11)

-- ===== CARTE PROFIL =====
local carte = bloc({ Position = UDim2.new(0, 10, 0, 8), Size = UDim2.new(0, 290, 0, 96), BackgroundColor3 = BLANC })
coins(carte, 18); grad(carte, rgb(30, 46, 90), rgb(16, 22, 46), 135); bord(carte, CYAN, 3)
local photo = cree("ImageLabel", { Position = UDim2.new(0, 10, 0.5, 0), AnchorPoint = Vector2.new(0, 0.5), Size = UDim2.new(0, 74, 0, 74), BackgroundColor3 = CYAN }, carte)
coins(photo, 37); bord(photo, BLANC, 3)
task.spawn(function()
	local ok, img = pcall(function() return Players:GetUserThumbnailAsync(joueur.UserId, Enum.ThumbnailType.HeadShot, Enum.ThumbnailSize.Size150x150) end)
	if ok then photo.Image = img end
end)
txt(carte, joueur.DisplayName, { Position = UDim2.new(0, 94, 0, 8), Size = UDim2.new(1, -102, 0, 24), TextXAlignment = Enum.TextXAlignment.Left })
local role = txt(carte, "✨ Citoyen", { Position = UDim2.new(0, 94, 0, 36), Size = UDim2.new(0, 116, 0, 22), BackgroundTransparency = 0, BackgroundColor3 = BLANC })
coins(role, 8); grad(role, rgb(40, 190, 255), rgb(60, 110, 245), 0); bord(role, BLANC, 1.5)
local niv = txt(carte, "Niv.1", { Position = UDim2.new(0, 216, 0, 36), Size = UDim2.new(0, 62, 0, 22), BackgroundTransparency = 0, BackgroundColor3 = rgb(255, 55, 155) })
coins(niv, 8); bord(niv, BLANC, 1.5)
local pieces = txt(carte, "🪙 0 $", { Position = UDim2.new(0, 94, 0, 62), Size = UDim2.new(0, 120, 0, 24), TextColor3 = OR, TextXAlignment = Enum.TextXAlignment.Left })
local fondXP = cree("Frame", { Position = UDim2.new(0, 218, 0, 70), Size = UDim2.new(0, 58, 0, 8), BackgroundColor3 = rgb(50, 60, 90) }, carte); coins(fondXP, 4)
local xp = cree("Frame", { Size = UDim2.new(0, 0, 1, 0), BackgroundColor3 = rgb(60, 225, 120) }, fondXP); coins(xp, 4)
local emploiTxt = txt(gui, "", { Position = UDim2.new(0, 14, 0, 108), Size = UDim2.new(0, 290, 0, 18), TextXAlignment = Enum.TextXAlignment.Left, TextColor3 = rgb(150, 255, 190) })
local function maj()
	local p = joueur:GetAttribute("Pieces") or 0
	pieces.Text = "🪙 " .. format(p) .. " $"
	role.Text = "✨ " .. (joueur:GetAttribute("Role") or "Citoyen")
	local n = 1 + math.floor(math.sqrt(p / 120))
	local bas, haut = (n - 1) ^ 2 * 120, n * n * 120
	niv.Text = "Niv." .. n
	xp.Size = UDim2.new(math.clamp((p - bas) / (haut - bas), 0, 1), 0, 1, 0)
	local e = joueur:GetAttribute("Emploi") or ""
	emploiTxt.Text = e ~= "" and ("💼 " .. e .. " · +" .. (joueur:GetAttribute("Salaire") or 0) .. " 🪙/min") or ""
end
joueur.AttributeChanged:Connect(maj)

-- ===== NOTIFICATION =====
local notif = txt(gui, "", { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, -70), Size = UDim2.new(0, 380, 0, 46), BackgroundTransparency = 0, BackgroundColor3 = NUIT, ZIndex = 20 })
coins(notif, 16); bord(notif, OR, 2.5); cree("UIPadding", { PaddingLeft = UDim.new(0, 12), PaddingRight = UDim.new(0, 12), PaddingTop = UDim.new(0, 8), PaddingBottom = UDim.new(0, 8) }, notif)
local function montre(t)
	notif.Text = t
	TS:Create(notif, TweenInfo.new(0.3, Enum.EasingStyle.Back), { Position = UDim2.new(0.5, 0, 0, 84) }):Play()
	task.delay(2.6, function() if notif.Text == t then TS:Create(notif, TweenInfo.new(0.25), { Position = UDim2.new(0.5, 0, 0, -70) }):Play() end end)
end
R.Notif.OnClientEvent:Connect(montre)

-- ===== FENÊTRE CENTRALE =====
local fen = bloc({ AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0.5, -10), Size = UDim2.new(0, 620, 0, 430), BackgroundColor3 = BLANC, Visible = false, ZIndex = 5 })
coins(fen, 22); grad(fen, rgb(26, 38, 76), rgb(14, 20, 40), 135); local fenBord = bord(fen, BLANC, 4)
local tete = cree("Frame", { Size = UDim2.new(1, 0, 0, 58), BackgroundColor3 = BLANC }, fen); coins(tete, 20)
local teteGrad = grad(tete, COULEURS.rose[1], COULEURS.mauve[1], 0)
local reflet = cree("Frame", { Size = UDim2.new(1, 0, 0.5, 0), BackgroundColor3 = BLANC, BackgroundTransparency = 0.8, BorderSizePixel = 0 }, tete); coins(reflet, 20)
local fenTitre = txt(tete, "", { Position = UDim2.new(0, 18, 0, 10), Size = UDim2.new(1, -80, 1, -20), TextXAlignment = Enum.TextXAlignment.Left })
local fermer = bouton(tete, "✕", "rouge", { AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -12, 0.5, 0), Size = UDim2.new(0, 40, 0, 40) })
local contenu = cree("ScrollingFrame", { Position = UDim2.new(0, 14, 0, 70), Size = UDim2.new(1, -28, 1, -84), BackgroundTransparency = 1, ScrollBarThickness = 6, AutomaticCanvasSize = Enum.AutomaticSize.Y, CanvasSize = UDim2.new(), BorderSizePixel = 0 }, fen)
cree("UIPadding", { PaddingTop = UDim.new(0, 4), PaddingLeft = UDim.new(0, 4), PaddingRight = UDim.new(0, 8), PaddingBottom = UDim.new(0, 8) }, contenu)
local fenScale = echelles[#echelles]
local pageOuverte
local function fermerFen() fen.Visible = false; pageOuverte = nil end
fermer.Activated:Connect(fermerFen)
local function vider() for _, o in ipairs(contenu:GetChildren()) do if not o:IsA("UIPadding") then o:Destroy() end end end
local function grille(h) cree("UIGridLayout", { CellSize = UDim2.new(0.315, 0, 0, h or 176), CellPadding = UDim2.new(0.02, 0, 0, 12), SortOrder = Enum.SortOrder.LayoutOrder }, contenu) end
local function liste() cree("UIListLayout", { Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }, contenu) end
local function possede(id) for s in string.gmatch(joueur:GetAttribute("Inventaire") or "", "[^,]+") do if s == id then return true end end return false end

local ouvrir
-- ===== APERÇUS 3D QUI TOURNENT =====
local tournants = {}
local function piece(m, taille, cf, coul, mat, forme)
	local p = Instance.new("Part"); p.Anchored = true; p.Size = taille; p.CFrame = cf; p.Color = coul
	p.Material = mat or Enum.Material.SmoothPlastic; if forme then p.Shape = forme end
	p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth; p.Parent = m; return p
end
local CYL, BALL = Enum.PartType.Cylinder, Enum.PartType.Ball
local function debout(a) return CFrame.Angles(0, 0, math.pi / 2) end
local MODELES = {}
local function pull(m, c)
	local f = c:Lerp(Color3.new(0, 0, 0), 0.18)
	piece(m, Vector3.new(2.4, 2.4, 1.2), CFrame.new(0, 0, 0), c, Enum.Material.Fabric)
	for s = -1, 1, 2 do
		piece(m, Vector3.new(0.9, 2.3, 1), CFrame.new(s * 1.65, -0.05, 0) * CFrame.Angles(0, 0, s * 0.12), c, Enum.Material.Fabric)
		piece(m, Vector3.new(0.95, 0.3, 1.05), CFrame.new(s * 1.78, -1.1, 0), f, Enum.Material.Fabric)
		piece(m, Vector3.new(0.06, 0.8, 0.06), CFrame.new(s * 0.25, 0.75, -0.65), Color3.new(1, 1, 1))
	end
	piece(m, Vector3.new(1.7, 0.9, 0.9), CFrame.new(0, 1.35, 0.35) * CFrame.Angles(-0.35, 0, 0), c, Enum.Material.Fabric)
	piece(m, Vector3.new(1.5, 0.6, 0.1), CFrame.new(0, -0.6, -0.62), f, Enum.Material.Fabric)
	piece(m, Vector3.new(1.5, 0.22, 0.05), CFrame.new(0, 0.35, -0.62), Color3.new(1, 1, 1))
	piece(m, Vector3.new(2.45, 0.3, 1.25), CFrame.new(0, -1.15, 0), f, Enum.Material.Fabric)
end
MODELES.PullBleu = function(m) pull(m, rgb(130, 195, 240)) end
MODELES.PullRose = function(m) pull(m, rgb(255, 160, 200)) end
MODELES.Tuque = function(m)
	piece(m, Vector3.new(2.2, 2.6, 2.6), CFrame.new(0, 0, 0) * debout(), rgb(30, 70, 170), Enum.Material.Fabric, CYL)
	piece(m, Vector3.new(2.6, 2.6, 2.6), CFrame.new(0, 1.1, 0), rgb(30, 70, 170), Enum.Material.Fabric, BALL)
	piece(m, Vector3.new(0.8, 2.8, 2.8), CFrame.new(0, -1, 0) * debout(), rgb(240, 245, 255), Enum.Material.Fabric, CYL)
	piece(m, Vector3.new(1.1, 1.1, 1.1), CFrame.new(0, 2.6, 0), rgb(255, 255, 255), Enum.Material.Fabric, BALL)
	for k = 0, 3 do piece(m, Vector3.new(0.35, 0.35, 0.35), CFrame.Angles(0, k * math.pi / 2, 0) * CFrame.new(0, 0.3, -1.32), Color3.new(1, 1, 1), Enum.Material.Neon, BALL) end
end
local function vehicule(m, c, neige)
	piece(m, Vector3.new(4, 1.2, 2.2), CFrame.new(0, 0, 0), c, Enum.Material.Metal)
	piece(m, Vector3.new(1.8, 1.4, 2), CFrame.new(0.6, 1.2, 0), c, Enum.Material.Metal)
	piece(m, Vector3.new(0.1, 0.9, 1.7), CFrame.new(-0.32, 1.3, 0), rgb(150, 210, 240), Enum.Material.Glass)
	if neige then
		piece(m, Vector3.new(0.4, 1.4, 3.2), CFrame.new(-2.5, -0.2, 0) * CFrame.Angles(0, 0, 0.25), rgb(255, 200, 40), Enum.Material.Metal)
		for sx = -1, 1, 2 do for sz = -1, 1, 2 do piece(m, Vector3.new(0.6, 1.3, 1.3), CFrame.new(sx * 1.2, -0.6, sz * 1.15) * CFrame.Angles(0, math.pi / 2, 0) * debout() * CFrame.Angles(0, 0, 0), rgb(30, 30, 34), Enum.Material.SmoothPlastic, CYL).CFrame = CFrame.new(sx * 1.2, -0.6, sz * 1.15) * CFrame.Angles(0, math.pi / 2, 0) end end
		piece(m, Vector3.new(0.4, 0.3, 0.4), CFrame.new(0.6, 2.05, 0), rgb(255, 140, 0), Enum.Material.Neon)
	else
		for sz = -1, 1, 2 do piece(m, Vector3.new(4.4, 0.15, 0.4), CFrame.new(0, -0.75, sz * 0.9), rgb(40, 40, 46), Enum.Material.Metal) end
		piece(m, Vector3.new(1.4, 0.4, 1.4), CFrame.new(-0.6, 0.75, 0), rgb(30, 30, 34), Enum.Material.Fabric)
	end
end
MODELES.Deneigeuse = function(m) vehicule(m, rgb(255, 130, 20), true) end
MODELES.Motoneige = function(m) vehicule(m, rgb(220, 40, 50), false) end
MODELES.Sapin = function(m)
	piece(m, Vector3.new(0.6, 1, 0.6), CFrame.new(0, -1.8, 0), rgb(110, 70, 35), Enum.Material.Wood)
	for i = 0, 3 do
		local s = 3.2 - i * 0.7
		for r = 0, 1 do piece(m, Vector3.new(s, 0.9, s), CFrame.new(0, -1.1 + i * 0.85, 0) * CFrame.Angles(0, r * math.pi / 4, 0), rgb(30, 110, 60), Enum.Material.Grass) end
		piece(m, Vector3.new(s * 0.8, 0.15, s * 0.8), CFrame.new(0, -0.6 + i * 0.85, 0) * CFrame.Angles(0, math.pi / 8, 0), rgb(245, 250, 255), Enum.Material.Snow)
		for k = 0, 3 do piece(m, Vector3.new(0.3, 0.3, 0.3), CFrame.Angles(0, k * math.pi / 2 + i, 0) * CFrame.new(0, -1.2 + i * 0.85, -s / 2), ({ rgb(255, 60, 60), rgb(255, 210, 60), rgb(60, 160, 255) })[(k + i) % 3 + 1], Enum.Material.Neon, BALL) end
	end
	piece(m, Vector3.new(0.6, 0.6, 0.2), CFrame.new(0, 2.5, 0) * CFrame.Angles(0, 0, math.pi / 4), rgb(255, 215, 60), Enum.Material.Neon)
end
MODELES.Foyer = function(m)
	piece(m, Vector3.new(3.4, 2.6, 1.6), CFrame.new(0, 0, 0), rgb(150, 145, 138), Enum.Material.Cobblestone)
	piece(m, Vector3.new(1.8, 1.3, 0.2), CFrame.new(0, -0.4, -0.75), rgb(30, 20, 15))
	piece(m, Vector3.new(0.8, 0.8, 0.3), CFrame.new(0, -0.6, -0.8), rgb(255, 140, 30), Enum.Material.Neon, BALL)
	piece(m, Vector3.new(3.8, 0.3, 1.9), CFrame.new(0, 1.35, 0), rgb(110, 70, 35), Enum.Material.Wood)
	piece(m, Vector3.new(1.4, 2, 1.2), CFrame.new(0, 2.4, 0.1), rgb(150, 145, 138), Enum.Material.Cobblestone)
end
MODELES.Poutine = function(m)
	piece(m, Vector3.new(1.2, 3.2, 3.2), CFrame.new(0, -0.4, 0) * debout(), rgb(235, 235, 240), Enum.Material.SmoothPlastic, CYL)
	for k = 1, 22 do
		local a, r = k * 2.4, 0.3 + (k % 5) * 0.25
		piece(m, Vector3.new(0.25, 0.25, 1.1), CFrame.new(math.cos(a) * r, 0.25 + (k % 3) * 0.12, math.sin(a) * r) * CFrame.Angles(0, a, (k % 4) * 0.3), rgb(250, 200, 70))
	end
	piece(m, Vector3.new(0.3, 2.4, 2.4), CFrame.new(0, 0.45, 0) * debout(), rgb(120, 70, 35), Enum.Material.SmoothPlastic, CYL)
	for k = 1, 5 do piece(m, Vector3.new(0.4, 0.3, 0.4), CFrame.new(math.cos(k) * 0.7, 0.65, math.sin(k) * 0.7), rgb(250, 245, 225)) end
end
MODELES.Chocolat = function(m)
	piece(m, Vector3.new(2.4, 2.2, 2.2), CFrame.new(0, 0, 0) * debout(), rgb(210, 40, 45), Enum.Material.SmoothPlastic, CYL)
	piece(m, Vector3.new(1.2, 0.35, 0.35), CFrame.new(1.25, 0, 0) * CFrame.Angles(0, 0, math.pi / 2), rgb(210, 40, 45))
	piece(m, Vector3.new(0.1, 1.9, 1.9), CFrame.new(0, 1.15, 0) * debout(), rgb(110, 60, 30), Enum.Material.SmoothPlastic, CYL)
	for k = 1, 4 do piece(m, Vector3.new(0.4, 0.4, 0.4), CFrame.new(math.cos(k * 1.6) * 0.5, 1.3, math.sin(k * 1.6) * 0.5), rgb(255, 255, 255)) end
	piece(m, Vector3.new(0.2, 1.4, 0.2), CFrame.new(0.2, 2.2, 0), rgb(240, 240, 255), Enum.Material.Glass).Transparency = 0.6
end
local function apercu3D(parent, id, coul)
	local vp = cree("ViewportFrame", { Size = UDim2.new(1, 0, 1, 0), BackgroundTransparency = 1, Ambient = rgb(170, 170, 190), LightColor = rgb(255, 245, 230), LightDirection = Vector3.new(-1, -1.5, -1) }, parent)
	local wm = Instance.new("WorldModel"); wm.Parent = vp
	local m = Instance.new("Model"); m.Parent = wm
	if MODELES[id] then MODELES[id](m) else piece(m, Vector3.new(2, 2, 2), CFrame.new(), coul or BLANC) end
	local c = Instance.new("Camera"); c.FieldOfView = 40; c.Parent = vp; vp.CurrentCamera = c
	local _, s = m:GetBoundingBox()
	local d = math.max(s.X, s.Y, s.Z) * 1.7
	table.insert(tournants, { c = c, d = d, vp = vp })
	c.CFrame = CFrame.new(Vector3.new(0, d * 0.35, -d), Vector3.zero)
	return vp
end
RunService.RenderStepped:Connect(function()
	local t = os.clock()
	for i = #tournants, 1, -1 do
		local o = tournants[i]
		if not o.vp.Parent then table.remove(tournants, i)
		elseif o.vp.Visible then o.c.CFrame = CFrame.new(Vector3.new(math.sin(t * 0.8) * o.d, o.d * 0.35, -math.cos(t * 0.8) * o.d), Vector3.zero) end
	end
end)

-- ===== CARTES DES ARTICLES =====
local function brillance(f)
	local g = cree("Frame", { Size = UDim2.new(1, 0, 0.5, 0), BackgroundColor3 = BLANC, BackgroundTransparency = 0.86, BorderSizePixel = 0, ZIndex = f.ZIndex + 1 }, f)
	coins(g, 14); cree("UIGradient", { Transparency = NumberSequence.new(0.2, 1), Rotation = 90 }, g)
	return g
end
local NOURRITURE = { Poutine = "MANGER", Chocolat = "BOIRE" }
local function carteArticle(a, i, mode)
	local c = COULEURS[ARTICLE_COUL[a.id] or "bleu"]
	local porte = joueur:GetAttribute("Pull") == a.id or joueur:GetAttribute("Vehicule") == a.id or (a.id == "Tuque" and joueur:GetAttribute("TuquePortee"))
	local f = cree("Frame", { BackgroundColor3 = BLANC, LayoutOrder = i }, contenu)
	coins(f, 16); grad(f, rgb(36, 54, 100), rgb(22, 32, 64), 90)
	bord(f, (mode == "sac" and porte) and rgb(70, 235, 120) or c[1], 3)
	local halo = cree("Frame", { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 6), Size = UDim2.new(1, -16, 0, 84), BackgroundColor3 = c[1], BackgroundTransparency = 0.82 }, f)
	coins(halo, 12)
	apercu3D(halo, a.id, a.couleur)
	txt(f, a.icone .. " " .. a.nom, { Position = UDim2.new(0, 6, 0, 92), Size = UDim2.new(1, -12, 0, 20) })
	local deja = possede(a.id) and not a.soin
	local texte, coulB
	if mode == "sac" then
		if a.soin then texte, coulB = (NOURRITURE[a.id] or "UTILISER") .. " · " .. a.prix .. "🪙", "bleu"
		elseif a.cat == "Véhicules" then texte, coulB = porte and "STATIONNER" or "CONDUIRE", porte and "vert" or "bleu"
		elseif a.cat == "Maison" then texte, coulB = "CHEZ TOI ✓", "mauve"
		else texte, coulB = porte and "ÉQUIPÉ ✓" or "ÉQUIPER", porte and "vert" or "bleu" end
	else
		txt(f, a.prix == 0 and "GRATUIT ✨" or (format(a.prix) .. " 🪙"), { Position = UDim2.new(0, 6, 0, 112), Size = UDim2.new(1, -12, 0, 18), TextColor3 = a.prix == 0 and rgb(90, 255, 140) or OR })
		texte, coulB = deja and "À TOI ✓" or "ACHETER", deja and "mauve" or "vert"
	end
	local b = bouton(f, texte, coulB, { AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -8), Size = UDim2.new(1, -16, 0, 32) })
	b.Activated:Connect(function()
		if mode == "sac" and not a.soin then
			if a.cat == "Maison" then montre(a.icone .. " Il est déjà chez toi!"); return end
			R.Equiper:FireServer(a.id); montre(a.icone .. " " .. a.nom .. (porte and " rangé" or " équipé!")); task.wait(0.3); ouvrir("Sac", a.cat); return
		end
		if deja then montre("Tu l'as déjà! Va dans ton 🎒 Sac pour l'équiper."); return end
		local ok, msg = R.Acheter:InvokeServer(a.id)
		montre(msg or "")
		if ok and mode ~= "sac" then task.wait(0.2); ouvrir("Boutique", a.cat) end
	end)
end
local onglets = cree("Frame", { Position = UDim2.new(0, 14, 0, 68), Size = UDim2.new(1, -28, 0, 40), BackgroundTransparency = 1, Visible = false }, fen)
cree("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0.01, 0), SortOrder = Enum.SortOrder.LayoutOrder }, onglets)
local function barreOnglets(page, liste, actif)
	for _, o in ipairs(onglets:GetChildren()) do if not o:IsA("UIListLayout") then o:Destroy() end end
	onglets.Visible = liste ~= nil
	contenu.Position = UDim2.new(0, 14, 0, liste and 116 or 70); contenu.Size = UDim2.new(1, -28, 1, liste and -130 or -84)
	if not liste then return end
	for i, o in ipairs(liste) do
		local b = bouton(onglets, o[2] .. " " .. o[1], o[1] == actif and "bleu" or "nuit", { Size = UDim2.new(0.24, 0, 1, 0), LayoutOrder = i })
		if o[1] ~= actif then b.TextColor3 = rgb(190, 205, 235) end
		b.Activated:Connect(function() ouvrir(page, o[1]) end)
	end
end

local function dessinerCarte(parent, ech, cx, cz, cliquable)
	local function pos(x, z) return UDim2.new(0.5, (x - cx) * ech, 0.5, (z - cz) * ech) end
	for _, r in ipairs(RUES) do cree("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Position = pos(r[1], r[2]), Size = UDim2.new(0, math.max(2, r[3] * ech), 0, math.max(2, r[4] * ech)), Rotation = r[5], BackgroundColor3 = rgb(r[6], r[7], r[8]), BorderSizePixel = 0 }, parent) end
	for _, b in ipairs(BLOCS) do
		local f = cree("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Position = pos(b[1], b[2]), Size = UDim2.new(0, math.max(2, b[3] * ech), 0, math.max(2, b[4] * ech)), Rotation = b[5], BackgroundColor3 = rgb(b[6], b[7], b[8]), BorderSizePixel = 0 }, parent)
		coins(f, 2)
	end
	for _, v in ipairs(DEST:GetChildren()) do
		if v:IsA("Vector3Value") and v.Value.Y < 300 then
			local ic
			if cliquable then
				ic = cree("TextButton", { Text = v:GetAttribute("Icone") or "📍", Font = Enum.Font.SourceSans, TextScaled = true, AnchorPoint = Vector2.new(0.5, 0.5), Position = pos(v.Value.X, v.Value.Z), Size = UDim2.new(0, 30, 0, 30), BackgroundColor3 = BLANC, ZIndex = 3 }, parent)
				local nom = txt(ic, v.Name, { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 1, 2), Size = UDim2.new(0, 110, 0, 14), TextColor3 = BLANC, ZIndex = 3 })
				ic.Activated:Connect(function() R.Teleport:FireServer(v.Name); fermerFen(); montre("✨ Direction " .. v.Name .. "!") end)
			else
				ic = txt(parent, v:GetAttribute("Icone") or "📍", { Font = Enum.Font.SourceSans, AnchorPoint = Vector2.new(0.5, 0.5), Position = pos(v.Value.X, v.Value.Z), Size = UDim2.new(0, 20, 0, 20), BackgroundTransparency = 0, BackgroundColor3 = BLANC, ZIndex = 2, TextStrokeTransparency = 1 })
			end
			coins(ic, 15); bord(ic, NUIT, 1.5)
		end
	end
end

local PAGES = {}
local CATS = { { "Vêtements", "👕" }, { "Véhicules", "🚜" }, { "Nourriture", "🍟" }, { "Maison", "🏠" } }
local function dansCat(a, cat) return cat == "Nourriture" and a.cat == "Spécial" or a.cat == cat end
PAGES.Boutique = { "🛍️ BOUTIQUE SAINT-TABARNOUCHE", "rose", "mauve", function(cat)
	cat = cat or "Vêtements"
	barreOnglets("Boutique", CATS, cat)
	grille(186)
	local i = 0
	for _, a in ipairs(CATALOGUE) do if dansCat(a, cat) then i += 1; carteArticle(a, i, "boutique") end end
end }
PAGES.Sac = { "🎒 MON SAC & INVENTAIRE", "orange", "rouge", function(cat)
	cat = cat or "Vêtements"
	barreOnglets("Sac", CATS, cat)
	grille(170)
	local i = 0
	for _, a in ipairs(CATALOGUE) do if dansCat(a, cat) and (possede(a.id) or a.soin) then i += 1; carteArticle(a, i, "sac") end end
	if i == 0 then txt(contenu, "Rien ici encore. Va à la 🛍️ Boutique!", { Size = UDim2.new(1, 0, 0, 30) }) end
end }
local SPECIAL = { "Lune", "NASTA", "Espace", "Lobby" }
PAGES["Téléport"] = { "⚡ TÉLÉPORTATION RAPIDE", "bleu", "mauve", function()
	barreOnglets("Téléport", nil)
	grille(84)
	local d = DEST:GetChildren()
	table.sort(d, function(a, b) return (a:GetAttribute("Ordre") or 50) < (b:GetAttribute("Ordre") or 50) end)
	local carteB = bouton(contenu, "🗺️ Grande carte", "mauve", { LayoutOrder = 0 })
	carteB.Activated:Connect(function() ouvrir("Carte") end)
	for i, v in ipairs(d) do
		if v:IsA("Vector3Value") then
			local special = false
			for _, s in ipairs(SPECIAL) do if string.find(v.Name, s) then special = true end end
			local b = bouton(contenu, (v:GetAttribute("Icone") or "📍") .. " " .. v.Name, special and "nuit" or "bleu", { LayoutOrder = i })
			if special then
				local st = b:FindFirstChildOfClass("UIStroke"); st.Color = rgb(255, 215, 70); st.Thickness = 3
				local g = cree("UIGradient", { Color = ColorSequence.new({ ColorSequenceKeypoint.new(0, rgb(255, 230, 120)), ColorSequenceKeypoint.new(0.5, rgb(120, 200, 255)), ColorSequenceKeypoint.new(1, rgb(255, 230, 120)) }) }, st)
				task.spawn(function() while g.Parent do g.Rotation = (g.Rotation + 3) % 360; task.wait(0.03) end end)
			end
			b.Activated:Connect(function() R.Teleport:FireServer(v.Name); fermerFen(); montre("✨ Direction " .. v.Name .. "!") end)
		end
	end
end }
local ICONES_EMPLOI = { { "Pompier", "🚒" }, { "Lutin", "🧝" }, { "Poutine", "🍟" }, { "Chef", "👨‍🍳" }, { "Astronaute", "🚀" }, { "NASTA", "🛰️" }, { "Pilote", "✈️" }, { "bord", "🧳" }, { "aérien", "🗼" }, { "Sucrier", "🍁" }, { "ski", "⛷️" }, { "motoneige", "🛷" }, { "Caissier", "🛒" }, { "Commis", "📦" }, { "Train", "🚂" }, { "Vendeur", "🛍️" }, { "Police", "🚓" }, { "Boulanger", "🥖" } }
local FONDS_EMPLOI = { { rgb(150, 115, 30), rgb(90, 65, 15) }, { rgb(30, 90, 170), rgb(15, 45, 100) }, { rgb(190, 100, 20), rgb(110, 55, 10) }, { rgb(170, 35, 45), rgb(95, 18, 25) }, { rgb(95, 50, 170), rgb(50, 25, 100) }, { rgb(25, 130, 80), rgb(12, 70, 45) } }
local function iconeEmploi(nom) for _, k in ipairs(ICONES_EMPLOI) do if string.find(string.lower(nom), string.lower(k[1]), 1, true) then return k[2] end end return "💼" end
PAGES.Emplois = { "💼 CHOISIS TON MÉTIER", "vert", "bleu", function()
	barreOnglets("Emplois", nil)
	grille(170)
	local actuel = joueur:GetAttribute("Emploi") or ""
	if actuel ~= "" then
		local d = bouton(contenu, "👋 Démissionner\n(" .. actuel .. ")", "rouge", { LayoutOrder = 0 })
		d.Activated:Connect(function() R.Demissionner:FireServer(); fermerFen() end)
	end
	local bornes, vus = {}, {}
	for _, b in ipairs(workspace:WaitForChild("SaintTabarnouche"):GetDescendants()) do
		local e = b:IsA("BasePart") and b:GetAttribute("Emploi")
		if e and not vus[e] then vus[e] = true; table.insert(bornes, b) end
	end
	table.sort(bornes, function(a, b) return (a:GetAttribute("Salaire") or 0) > (b:GetAttribute("Salaire") or 0) end)
	for i, b in ipairs(bornes) do
		local nom = b:GetAttribute("Emploi")
		local fc = FONDS_EMPLOI[(i - 1) % #FONDS_EMPLOI + 1]
		local f = cree("Frame", { BackgroundColor3 = BLANC, LayoutOrder = i }, contenu)
		coins(f, 16); grad(f, fc[1], fc[2], 90); bord(f, nom == actuel and rgb(70, 235, 120) or fc[1]:Lerp(BLANC, 0.35), 3)
		brillance(f)
		txt(f, iconeEmploi(nom), { Font = Enum.Font.SourceSans, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 6), Size = UDim2.new(0, 64, 0, 58), TextStrokeTransparency = 1 })
		txt(f, nom, { Position = UDim2.new(0, 6, 0, 66), Size = UDim2.new(1, -12, 0, 22) })
		txt(f, (b:GetAttribute("Salaire") or 40) .. " 🪙 / min", { Position = UDim2.new(0, 6, 0, 88), Size = UDim2.new(1, -12, 0, 18), TextColor3 = OR })
		local go = bouton(f, nom == actuel and "TON MÉTIER ✓" or "CHOISIR", "vert", { AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -8), Size = UDim2.new(1, -16, 0, 32) })
		go.Activated:Connect(function()
			if nom == actuel then return end
			R.ChoisirEmploi:FireServer(b); fermerFen()
		end)
		local aller = cree("TextButton", { Text = "📍", Font = Enum.Font.SourceSans, TextScaled = true, AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -6, 0, 6), Size = UDim2.new(0, 26, 0, 26), BackgroundColor3 = NUIT, BackgroundTransparency = 0.3 }, f)
		coins(aller, 13)
		aller.Activated:Connect(function()
			local perso = joueur.Character
			if perso then perso:PivotTo(b.CFrame * CFrame.new(0, 2, -5)) end
			fermerFen(); montre("📍 Te voilà à " .. (b:GetAttribute("Lieu") or nom) .. "!")
		end)
	end
end }
local function appliquer()
	for _, o in ipairs(workspace:GetChildren()) do
		local e = o:IsA("BasePart") and o:FindFirstChildOfClass("ParticleEmitter")
		if e and o.Size.X == 100 then e.Enabled = reglages.neige end
	end
	for _, son in ipairs(game:GetDescendants()) do
		local ok, estMusique = pcall(function() return son:IsA("Sound") and son.Looped end)
		if ok and estMusique then
			if son:GetAttribute("VolumeOrig") == nil then son:SetAttribute("VolumeOrig", son.Volume) end
			son.Volume = reglages.musique and son:GetAttribute("VolumeOrig") or 0
		end
	end
	local Lt = game:GetService("Lighting")
	Lt.GlobalShadows = reglages.qualite
	for _, e in ipairs(Lt:GetChildren()) do if e:IsA("PostEffect") then e.Enabled = reglages.qualite end end
end
PAGES.Options = { "⚙️ OPTIONS", "mauve", "bleu", function()
	liste()
	for i, r in ipairs({ { "musique", "🎵 Musique" }, { "sons", "🔊 Sons des boutons" }, { "neige", "❄️ Neige qui tombe" }, { "qualite", "✨ Qualité graphique (OFF = plus rapide)" }, { "carte", "🗺️ Mini-carte" } }) do
		local b = bouton(contenu, r[2] .. " : " .. (reglages[r[1]] and "ON" or "OFF"), reglages[r[1]] and "vert" or "rouge", { Size = UDim2.new(1, 0, 0, 46), LayoutOrder = i })
		b.Activated:Connect(function() reglages[r[1]] = not reglages[r[1]]; appliquer(); ouvrir("Options") end)
	end
end }
PAGES.Carte = { "🗺️ CARTE DE SAINT-TABARNOUCHE", "bleu", "vert", function()
	local zone = cree("Frame", { Size = UDim2.new(1, 0, 0, 330), BackgroundColor3 = rgb(225, 235, 245), ClipsDescendants = true }, contenu)
	coins(zone, 16)
	txt(zone, "Clique un lieu pour y aller!", { Position = UDim2.new(0, 10, 0, 6), Size = UDim2.new(0, 260, 0, 20), TextColor3 = NUIT, TextStrokeTransparency = 1, ZIndex = 4, TextXAlignment = Enum.TextXAlignment.Left })
	dessinerCarte(zone, 0.3, -130, 0, true)
	local r = joueur.Character and joueur.Character:FindFirstChild("HumanoidRootPart")
	if r then
		local moi = txt(zone, "🔴", { Font = Enum.Font.SourceSans, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, (r.Position.X + 130) * 0.3, 0.5, r.Position.Z * 0.3), Size = UDim2.new(0, 16, 0, 16), ZIndex = 4, TextStrokeTransparency = 1 })
	end
end }
ouvrir = function(nom, arg)
	local p = PAGES[nom]; if not p then return end
	vider()
	barreOnglets(nom, nil)
	pageOuverte = nom
	fenTitre.Text = p[1]
	teteGrad.Color = ColorSequence.new(COULEURS[p[2]][1], COULEURS[p[3]][1])
	fenBord.Color = COULEURS[p[2]][1]
	if not fen.Visible then
		fen.Visible = true
		local s = fenScale.Scale
		fenScale.Scale = s * 0.85
		TS:Create(fenScale, TweenInfo.new(0.25, Enum.EasingStyle.Back, Enum.EasingDirection.Out), { Scale = s }):Play()
	end
	p[4](arg)
end

-- ===== DOCK EN BAS =====
local dock = bloc({ AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -10), Size = UDim2.new(0, 5 * 128 + 28, 0, 72), BackgroundColor3 = NUIT, BackgroundTransparency = 0.1 })
coins(dock, 24); bord(dock, BLANC, 3)
cree("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 6), HorizontalAlignment = Enum.HorizontalAlignment.Center, VerticalAlignment = Enum.VerticalAlignment.Center }, dock)
for i, d in ipairs({ { "🛍️ Boutique", "rose", "Boutique" }, { "⚡ Téléport", "bleu", "Téléport" }, { "💼 Emplois", "vert", "Emplois" }, { "🎒 Sac", "orange", "Sac" }, { "⚙️ Options", "mauve", "Options" } }) do
	local b = bouton(dock, d[1], d[2], { Size = UDim2.new(0, 122, 0, 52), LayoutOrder = i })
	b.Activated:Connect(function() if fen.Visible and pageOuverte == d[3] then fermerFen() else ouvrir(d[3]) end end)
end

-- ===== BOUTONS À DROITE =====
local droite = bloc({ AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -12, 0.5, 0), Size = UDim2.new(0, 210, 0, 190), BackgroundTransparency = 1 })
cree("UIListLayout", { Padding = UDim.new(0, 10), HorizontalAlignment = Enum.HorizontalAlignment.Right, SortOrder = Enum.SortOrder.LayoutOrder }, droite)
local cadeau = bouton(droite, "🎁 +500 $ GRATUIT", "orange", { Size = UDim2.new(0, 210, 0, 52), LayoutOrder = 1 })
local prochain = 0
cadeau.Activated:Connect(function()
	local ok, t = R.CadeauGratuit:InvokeServer()
	prochain = t or 0
	montre(ok and "🎁 +500 $! Reviens dans 1 minute!" or "⏳ Pas encore! Regarde le compteur.")
end)
task.spawn(function()
	while true do
		local reste = prochain - os.time()
		cadeau.Text = reste > 0 and string.format("⏳ %d:%02d", reste // 60, reste % 60) or "🎁 +500 $ GRATUIT"
		task.wait(1)
	end
end)
local pull = bouton(droite, "❄️ PULL GRATUIT", "bleu", { Size = UDim2.new(0, 210, 0, 52), LayoutOrder = 2 })
pull.Activated:Connect(function() R.Equiper:FireServer("PullBleu"); montre("❄️ Pull Bleu Glacier équipé!") end)
local rapide = cree("Frame", { Size = UDim2.new(0, 210, 0, 52), BackgroundTransparency = 1, LayoutOrder = 3 }, droite)
cree("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 6), HorizontalAlignment = Enum.HorizontalAlignment.Right }, rapide)
local function feux()
	local c = joueur.Character; local r = c and c:FindFirstChild("HumanoidRootPart"); if not r then return end
	for i = 1, 4 do
		task.delay(i * 0.35, function()
			local p = Instance.new("Part"); p.Anchored = true; p.CanCollide = false; p.Transparency = 1; p.Size = Vector3.one
			p.Position = r.Position + Vector3.new(math.random(-25, 25), 35 + math.random(0, 15), math.random(-25, 25)); p.Parent = workspace
			local e = Instance.new("ParticleEmitter"); e.Texture = "rbxasset://textures/particles/sparkles_main.dds"
			e.Color = ColorSequence.new(({ rgb(255, 70, 70), rgb(70, 220, 110), rgb(255, 200, 70), rgb(255, 255, 255) })[i])
			e.Speed = NumberRange.new(25, 35); e.SpreadAngle = Vector2.new(180, 180); e.Lifetime = NumberRange.new(1, 1.6); e.Drag = 3; e.Acceleration = Vector3.new(0, -15, 0)
			e.Size = NumberSequence.new(0.8, 0); e.LightEmission = 1; e.Rate = 0; e.Parent = p; e:Emit(120)
			game:GetService("Debris"):AddItem(p, 3)
		end)
	end
end
for i, s in ipairs({
	{ "🍟", "orange", function() local ok, msg = R.Acheter:InvokeServer("Poutine"); montre(msg or "") end },
	{ "☕", "mauve", function() local ok, msg = R.Acheter:InvokeServer("Chocolat"); montre(msg or "") end },
	{ "🔮", "bleu", function() reglages.neige = not reglages.neige; for _, o in ipairs(workspace:GetChildren()) do local e = o:IsA("BasePart") and o:FindFirstChildOfClass("ParticleEmitter"); if e and o.Size.X == 100 then e.Enabled = reglages.neige end end; montre(reglages.neige and "❄️ Il neige!" or "Neige arrêtée") end },
	{ "🎆", "rose", feux },
}) do
	local b = bouton(rapide, s[1], s[2], { Size = UDim2.new(0, 46, 0, 46), Font = Enum.Font.SourceSans, LayoutOrder = i })
	b.Activated:Connect(s[3])
end

-- ===== MINI-CARTE RONDE (bas gauche) =====
local T = 160
local mini = cree("CanvasGroup", { AnchorPoint = Vector2.new(0, 1), Position = UDim2.new(0, 14, 1, -14), Size = UDim2.new(0, T, 0, T), BackgroundColor3 = rgb(228, 236, 246) }, gui) -- CanvasGroup = coupe bien en rond
table.insert(echelles, cree("UIScale", {}, mini))
coins(mini, T); bord(mini, BLANC, 4)
local ECH = 0.55
local monde = cree("Frame", { Size = UDim2.new(0, 0, 0, 0), BackgroundTransparency = 1 }, mini)
dessinerCarte(monde, ECH, 0, 0, false)
local fleche = txt(mini, "▲", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0.5, 0), Size = UDim2.new(0, 22, 0, 22), TextColor3 = rgb(255, 50, 80), TextStrokeTransparency = 0, ZIndex = 5 })
local nord = txt(mini, "N", { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 4), Size = UDim2.new(0, 18, 0, 16), TextColor3 = NUIT, TextStrokeTransparency = 1, ZIndex = 5 })
local clic = cree("TextButton", { Size = UDim2.new(1, 0, 1, 0), BackgroundTransparency = 1, Text = "", ZIndex = 6 }, mini)
clic.Activated:Connect(function() ouvrir("Carte") end)


-- ===== BOUCLE : mini-carte + nom du lieu =====
local t0 = 0
RunService.RenderStepped:Connect(function(dt)
	mini.Visible = reglages.carte
	local perso = joueur.Character
	local r = perso and perso:FindFirstChild("HumanoidRootPart")
	if not r then return end
	-- le monde bouge sous le joueur (point (0,0) du dessin = centre de la ville)
	monde.Position = UDim2.new(0.5, -r.Position.X * ECH, 0.5, -r.Position.Z * ECH)
	local look = cam.CFrame.LookVector
	fleche.Rotation = math.deg(math.atan2(look.X, -look.Z))
	t0 += dt
	if t0 > 0.5 then
		t0 = 0
		local best, bd = nil, 90
		for _, d in ipairs(DEST:GetChildren()) do
			if d:IsA("Vector3Value") then local q = (d.Value - r.Position).Magnitude; if q < bd then bd = q; best = d end end
		end
		if r.Position.Y > 400 then lieu.Text = "🏠 Lobby"
		elseif best then lieu.Text = (best:GetAttribute("Icone") or "📍") .. " " .. best.Name
		else lieu.Text = "📍 Saint-Tabarnouche" end
	end
end)

-- ===== TAILLE AUTOMATIQUE (cellulaire) =====
local function ajuste()
	local v = cam.ViewportSize
	local s = math.clamp(math.min(v.X / 1150, v.Y / 720), 0.55, 1)
	for _, e in ipairs(echelles) do e.Scale = s end
	emploiTxt.Position = UDim2.new(0, 14, 0, 8 + 100 * s)
end
cam:GetPropertyChangedSignal("ViewportSize"):Connect(ajuste); ajuste()

local op = R:FindFirstChild("OuvrirPage"); if op then op.OnClientEvent:Connect(function(p, a) ouvrir(p, a) end) end
gui.Parent = joueur:WaitForChild("PlayerGui")
maj()
task.delay(2, function() montre("🎄 Bienvenue à Saint-Tabarnouche!") end)
]==]
hud.Parent = spsc

CHS:SetWaypoint("Après Pack I")
print(string.format("✅ PACK I TERMINÉ : interface 3D, %d sapins refaits, boutique de chandails, mini-carte (%d bâtiments). Fais Play!", nSapins, #blocs))
