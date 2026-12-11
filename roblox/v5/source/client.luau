-- STMaisonClient : bouton « Construire », catalogue façon Sims, fantôme vert/rouge, caméra de construction.
local Players = game:GetService("Players")
local RS = game:GetService("ReplicatedStorage")
local UIS = game:GetService("UserInputService")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")

local joueur = Players.LocalPlayer
local CAT = require(RS:WaitForChild("STMaisonCatalogue"))
local REM = RS:WaitForChild("STMaisonRemotes")
local Action, Notif, Ouvrir = REM:WaitForChild("Action"), REM:WaitForChild("Notif"), REM:WaitForChild("Ouvrir")
local VILLE = workspace:WaitForChild("SaintTabarnoucheV5")
local TERRAINS = VILLE:WaitForChild("Terrains")
local MAISONS = VILLE:WaitForChild("Maisons", 10)
local cam = workspace.CurrentCamera

local function rgb(r, g, b) return Color3.fromRGB(r, g, b) end
local FOND, FOND2, BLANC, NOIR = rgb(42, 32, 74), rgb(64, 50, 110), rgb(255, 255, 255), rgb(26, 20, 40)
local VERT, ROUGE, OR = rgb(70, 190, 100), rgb(220, 70, 70), rgb(255, 196, 60)

---------------------------------------------------------------- petits outils d'interface (style des vidéos)
local function coin(o, r) local c = Instance.new("UICorner"); c.CornerRadius = UDim.new(0, r or 12); c.Parent = o end
local function contour(o, ep, coul) local s = Instance.new("UIStroke"); s.Thickness = ep or 3; s.Color = coul or NOIR; s.ApplyStrokeMode = Enum.ApplyStrokeMode.Border; s.Parent = o; return s end
local function txt(parent, props)
	local t = Instance.new("TextLabel"); t.BackgroundTransparency = 1; t.Font = Enum.Font.FredokaOne; t.TextColor3 = BLANC; t.TextScaled = true
	for k, v in pairs(props) do t[k] = v end
	local s = Instance.new("UIStroke"); s.Thickness = 2; s.Color = NOIR; s.Parent = t
	t.Parent = parent; return t
end
local function bouton(parent, texte, coul, props)
	local b = Instance.new("TextButton"); b.AutoButtonColor = true; b.BackgroundColor3 = coul or FOND2; b.Text = ""; b.Parent = parent
	for k, v in pairs(props or {}) do b[k] = v end
	coin(b, 12); contour(b, 3)
	local t = txt(b, { Size = UDim2.new(1, -8, 1, -6), Position = UDim2.fromOffset(4, 3), Text = texte, ZIndex = (b.ZIndex or 1) + 1 })
	return b, t
end

local gui = Instance.new("ScreenGui"); gui.Name = "STMaisonUI"; gui.ResetOnSpawn = false; gui.ZIndexBehavior = Enum.ZIndexBehavior.Sibling
gui.Parent = joueur:WaitForChild("PlayerGui")

-- toast (notifications)
local toast = Instance.new("Frame"); toast.AnchorPoint = Vector2.new(0.5, 0); toast.Position = UDim2.new(0.5, 0, 0, 110); toast.Size = UDim2.fromOffset(460, 46)
toast.BackgroundColor3 = FOND; toast.Visible = false; toast.Parent = gui; coin(toast, 14); contour(toast, 3)
local toastTxt = txt(toast, { Size = UDim2.new(1, -16, 1, -8), Position = UDim2.fromOffset(8, 4), Text = "" })
local toastId = 0
local function montrer(t)
	toastId += 1; local id = toastId
	toastTxt.Text = t; toast.Visible = true
	task.delay(3.2, function() if toastId == id then toast.Visible = false end end)
end
Notif.OnClientEvent:Connect(montrer)

-- pièces + emploi (en haut au centre, sous la barre Roblox)
local pill = Instance.new("Frame"); pill.AnchorPoint = Vector2.new(0.5, 0); pill.Position = UDim2.new(0.5, 0, 0, 58); pill.Size = UDim2.fromOffset(230, 40)
pill.BackgroundColor3 = FOND; pill.Parent = gui; coin(pill, 20); contour(pill, 3)
local pillTxt = txt(pill, { Size = UDim2.new(1, -14, 1, -8), Position = UDim2.fromOffset(7, 4), Text = "🪙 0" })
local function fmt(n) local s = tostring(math.floor(n)); local r = s:reverse():gsub("(%d%d%d)", "%1 "):reverse(); return (r:gsub("^ ", "")) end
local function majPieces()
	local e = joueur:GetAttribute("Emploi")
	pillTxt.Text = "🪙 " .. fmt(joueur:GetAttribute("Pieces") or 0) .. (e and ("  ·  " .. e) or "")
	pill.Size = UDim2.fromOffset(e and 380 or 200, 40)
end
joueur:GetAttributeChangedSignal("Pieces"):Connect(majPieces)
joueur:GetAttributeChangedSignal("Emploi"):Connect(majPieces)
majPieces()

-- boutons de droite : Construire / Ma maison
local colonne = Instance.new("Frame"); colonne.BackgroundTransparency = 1; colonne.AnchorPoint = Vector2.new(1, 0.5); colonne.Position = UDim2.new(1, -12, 0.42, 0)
colonne.Size = UDim2.fromOffset(150, 120); colonne.Parent = gui
local lst = Instance.new("UIListLayout"); lst.Padding = UDim.new(0, 8); lst.Parent = colonne
local bConstruire = bouton(colonne, "🏠 Construire", rgb(230, 120, 50), { Size = UDim2.fromOffset(150, 54) })
local bMaison = bouton(colonne, "📍 Ma maison", rgb(70, 120, 210), { Size = UDim2.fromOffset(150, 48) })

---------------------------------------------------------------- panneau de construction
local panneau = Instance.new("Frame"); panneau.AnchorPoint = Vector2.new(0.5, 1); panneau.Position = UDim2.new(0.5, 0, 1, -6)
panneau.Size = UDim2.new(1, -24, 0, 214); panneau.BackgroundTransparency = 1; panneau.Visible = false; panneau.Parent = gui
local maxL = Instance.new("UISizeConstraint"); maxL.MaxSize = Vector2.new(1100, 214); maxL.Parent = panneau

-- barre d'outils (au-dessus du catalogue)
local outils = Instance.new("Frame"); outils.BackgroundTransparency = 1; outils.Size = UDim2.new(1, 0, 0, 46); outils.Parent = panneau
local ol = Instance.new("UIListLayout"); ol.FillDirection = Enum.FillDirection.Horizontal; ol.Padding = UDim.new(0, 6); ol.HorizontalAlignment = Enum.HorizontalAlignment.Center; ol.Parent = outils
local function outil(texte, coul, largeur) return bouton(outils, texte, coul, { Size = UDim2.fromOffset(largeur or 56, 44) }) end
local bTourner = outil("↻", FOND2)
local bCouleur, tCouleur = outil("🎨", FOND2)
local bEtMoins = outil("⬇", FOND2, 44)
local etTxtF = Instance.new("Frame"); etTxtF.Size = UDim2.fromOffset(84, 44); etTxtF.BackgroundColor3 = FOND; etTxtF.Parent = outils; coin(etTxtF); contour(etTxtF, 3)
local etTxt = txt(etTxtF, { Size = UDim2.new(1, -8, 1, -8), Position = UDim2.fromOffset(4, 4), Text = "Rez" })
local bEtPlus = outil("⬆", FOND2, 44)
local bVendre, tVendre = outil("🗑️", FOND2)
local bCamG = outil("⟲", FOND2, 44)
local bCamD = outil("⟳", FOND2, 44)
local bZoomM = outil("−", FOND2, 44)
local bZoomP = outil("+", FOND2, 44)
local bPoser = outil("✅ Poser", VERT, 104)
local bQuitter = outil("✖", ROUGE, 50)

-- catalogue : onglets + cartes
local cadre = Instance.new("Frame"); cadre.Position = UDim2.fromOffset(0, 52); cadre.Size = UDim2.new(1, 0, 1, -52); cadre.BackgroundColor3 = FOND; cadre.Parent = panneau
coin(cadre, 16); contour(cadre, 3)
local onglets = Instance.new("ScrollingFrame"); onglets.BackgroundTransparency = 1; onglets.Position = UDim2.fromOffset(8, 6); onglets.Size = UDim2.new(1, -16, 0, 34)
onglets.ScrollBarThickness = 0; onglets.ScrollingDirection = Enum.ScrollingDirection.X; onglets.AutomaticCanvasSize = Enum.AutomaticSize.X; onglets.CanvasSize = UDim2.new(); onglets.Parent = cadre
local tl = Instance.new("UIListLayout"); tl.FillDirection = Enum.FillDirection.Horizontal; tl.Padding = UDim.new(0, 6); tl.Parent = onglets
local cartes = Instance.new("ScrollingFrame"); cartes.BackgroundTransparency = 1; cartes.Position = UDim2.fromOffset(8, 44); cartes.Size = UDim2.new(1, -16, 1, -50)
cartes.ScrollBarThickness = 6; cartes.ScrollingDirection = Enum.ScrollingDirection.X; cartes.AutomaticCanvasSize = Enum.AutomaticSize.X; cartes.CanvasSize = UDim2.new(); cartes.Parent = cadre
local cl = Instance.new("UIListLayout"); cl.FillDirection = Enum.FillDirection.Horizontal; cl.Padding = UDim.new(0, 8); cl.Parent = cartes
local infoTxt = txt(cadre, { AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -12, 0, 8), Size = UDim2.fromOffset(300, 26), TextXAlignment = Enum.TextXAlignment.Right, Text = "" })

---------------------------------------------------------------- état de la construction
local actif = false
local choix = nil        -- objet du catalogue
local rot, etage, couleur = 0, 0, nil
local vendre = false
local fantome, surbrillance = nil, nil
local cible = nil        -- { x, z } local au terrain
local visee = nil        -- modèle visé en mode vendre
local pointeur = nil     -- Vector2 écran (souris ou dernier toucher)
local pointeurViewport = true
local camYaw, camDist = 0, 78
local camCentre = nil

local function monTerrain()
	local n = joueur:GetAttribute("Terrain"); if not n then return nil end
	return TERRAINS:FindFirstChild(string.format("Terrain_%02d", n))
end

local function majEtage()
	etTxt.Text = etage == 0 and "Rez" or ("Étage " .. etage)
end
local function majCouleur()
	local c = CAT.COULEURS[couleur or (choix and choix.c) or 1]
	bCouleur.BackgroundColor3 = c and c.c or FOND2
end

local function enleverFantome()
	if fantome then fantome:Destroy(); fantome = nil end
end
local function faireFantome()
	enleverFantome()
	if not choix then return end
	fantome = CAT.construire(choix, couleur or choix.c)
	for _, p in ipairs(fantome:GetDescendants()) do
		if p:IsA("BasePart") then p.CanCollide = false; p.CanQuery = false; p.CanTouch = false; p.Transparency = math.max(p.Transparency, 0.35); p.CastShadow = false
		elseif p:IsA("Fire") or p:IsA("PointLight") then p:Destroy() end
	end
	surbrillance = Instance.new("Highlight"); surbrillance.FillTransparency = 0.6; surbrillance.OutlineTransparency = 0; surbrillance.Parent = fantome
	fantome.Parent = workspace
end

local function choisir(o)
	choix = o; vendre = false; tVendre.Text = "🗑️"; couleur = nil
	faireFantome(); majCouleur()
	infoTxt.Text = o.emoji .. " " .. o.nom .. " · " .. fmt(o.prix) .. " 🪙"
end

-- cartes avec aperçu 3D (ViewportFrame) comme le catalogue des Sims
local function carte(o)
	local b = Instance.new("TextButton"); b.Size = UDim2.fromOffset(104, 112); b.BackgroundColor3 = FOND2; b.Text = ""; b.AutoButtonColor = true; b.Parent = cartes
	coin(b, 12); contour(b, 3)
	local vf = Instance.new("ViewportFrame"); vf.BackgroundColor3 = rgb(210, 205, 240); vf.Position = UDim2.fromOffset(6, 6); vf.Size = UDim2.fromOffset(92, 62); vf.Parent = b; coin(vf, 8)
	vf.Ambient = rgb(200, 200, 210); vf.LightColor = rgb(255, 245, 230); vf.LightDirection = Vector3.new(-1, -2, -1)
	local m = CAT.construire(o, o.c); m.Parent = vf
	local vc = Instance.new("Camera"); vc.FieldOfView = 40; vc.Parent = vf; vf.CurrentCamera = vc
	local t = o.taille; local d = math.max(t.X, t.Y, t.Z)
	vc.CFrame = CFrame.lookAt(Vector3.new(d * 1.15, t.Y * 0.5 + d * 0.9, d * 1.5), Vector3.new(0, t.Y * 0.45, 0))
	txt(b, { Position = UDim2.fromOffset(4, 70), Size = UDim2.new(1, -8, 0, 20), Text = o.nom })
	txt(b, { Position = UDim2.fromOffset(4, 90), Size = UDim2.new(1, -8, 0, 18), Text = fmt(o.prix) .. " 🪙", TextColor3 = OR })
	b.MouseButton1Click:Connect(function() choisir(o) end)
end

local ongletBoutons = {}
local function montrerCategorie(cid)
	for _, c in ipairs(cartes:GetChildren()) do if c:IsA("GuiObject") then c:Destroy() end end
	for _, o in ipairs(CAT.OBJETS) do if o.cat == cid then carte(o) end end
	cartes.CanvasPosition = Vector2.new()
	for id, b in pairs(ongletBoutons) do b.BackgroundTransparency = id == cid and 0 or 0.55 end
end
for _, c in ipairs(CAT.CATEGORIES) do
	local b = bouton(onglets, c.emoji .. " " .. c.nom, c.coul, { Size = UDim2.fromOffset(150, 32) })
	ongletBoutons[c.id] = b
	b.MouseButton1Click:Connect(function() montrerCategorie(c.id) end)
end

---------------------------------------------------------------- caméra de construction
local ancienneCam
local function majCamera(dt)
	local t = monTerrain(); if not t then return end
	local centre = t.Position + Vector3.new(0, t.Size.Y / 2 + etage * CAT.HAUTEUR_ETAGE, 0)
	camCentre = camCentre and camCentre:Lerp(centre, math.min(1, dt * 6)) or centre
	local dir = (t.CFrame * CFrame.Angles(0, math.rad(camYaw), 0)).LookVector
	local pos = camCentre - dir * camDist * 0.72 + Vector3.new(0, camDist * 0.7, 0)
	cam.CFrame = cam.CFrame:Lerp(CFrame.lookAt(pos, camCentre), math.min(1, dt * 8))
end

local function quitter()
	if not actif then return end
	actif = false; panneau.Visible = false; colonne.Visible = true
	enleverFantome(); choix = nil; vendre = false
	if visee then local h = visee:FindFirstChild("STVisee"); if h then h:Destroy() end; visee = nil end
	cam.CameraType = Enum.CameraType.Custom
	local hum = joueur.Character and joueur.Character:FindFirstChildOfClass("Humanoid")
	if hum then cam.CameraSubject = hum end
end

local function entrer()
	if actif then return end
	if not monTerrain() then
		montrer("🏡 Choisis d'abord un terrain : je t'amène aux Terrains à bâtir!")
		Action:InvokeServer("MaMaison"); return
	end
	actif = true; panneau.Visible = true; colonne.Visible = false
	camYaw = 180; camDist = 78; camCentre = nil
	cam.CameraType = Enum.CameraType.Scriptable
	montrerCategorie(CAT.CATEGORIES[1].id); majEtage(); majCouleur()
	infoTxt.Text = "Choisis un objet ⬇"
	montrer("🏠 Mode construction : choisis un objet, vise, puis clique (ou ✅ Poser). R = tourner.")
end

---------------------------------------------------------------- viser sur le terrain
local function rayon()
	if not pointeur then
		local v = cam.ViewportSize; return cam:ViewportPointToRay(v.X / 2, v.Y * 0.45)
	end
	if pointeurViewport then return cam:ViewportPointToRay(pointeur.X, pointeur.Y) end
	return cam:ScreenPointToRay(pointeur.X, pointeur.Y)
end

local function majVisee()
	local t = monTerrain(); if not t then return end
	local r = rayon()
	if vendre then
		local params = RaycastParams.new(); params.FilterType = Enum.RaycastFilterType.Include
		local f = MAISONS and MAISONS:FindFirstChild(t.Name)
		params.FilterDescendantsInstances = f and { f } or {}
		local res = workspace:Raycast(r.Origin, r.Direction * 600, params)
		local m = res and res.Instance and res.Instance:FindFirstAncestorOfClass("Model")
		while m and not m:GetAttribute("Uid") do m = m.Parent and m.Parent:FindFirstAncestorOfClass("Model") end
		if m ~= visee then
			if visee then local h = visee:FindFirstChild("STVisee"); if h then h:Destroy() end end
			visee = m
			if m then
				local h = Instance.new("Highlight"); h.Name = "STVisee"; h.FillColor = ROUGE; h.OutlineColor = ROUGE; h.FillTransparency = 0.5; h.Parent = m
				local o = CAT.PAR_ID[m:GetAttribute("Objet")]
				infoTxt.Text = "Vendre " .. (o and o.nom or "?") .. " : +" .. fmt(o and o.prix * CAT.REMBOURSEMENT or 0) .. " 🪙"
			else infoTxt.Text = "🗑️ Vise un objet de ta maison" end
		end
		return
	end
	if not (choix and fantome) then return end
	local y0 = t.Position.Y + t.Size.Y / 2 + etage * CAT.HAUTEUR_ETAGE
	if math.abs(r.Direction.Y) < 1e-4 then return end
	local k = (y0 - r.Origin.Y) / r.Direction.Y
	if k < 0 then return end
	local monde = r.Origin + r.Direction * k
	local loc = t.CFrame:PointToObjectSpace(monde)
	local g = choix.grille or 1
	local hx, hz = CAT.demiTaille(choix, rot)
	local demi = t.Size.X / 2
	local x = math.floor(loc.X / g + 0.5) * g
	local z = math.floor(loc.Z / g + 0.5) * g
	x = math.clamp(x, -demi + hx, demi - hx); z = math.clamp(z, -demi + hz, demi - hz)
	cible = { x = x, z = z }
	fantome:PivotTo(t.CFrame * CFrame.new(x, t.Size.Y / 2 + etage * CAT.HAUTEUR_ETAGE, z) * CFrame.Angles(0, rot * math.pi / 2, 0))
	local assez = (joueur:GetAttribute("Pieces") or 0) >= choix.prix
	surbrillance.FillColor = assez and VERT or ROUGE; surbrillance.OutlineColor = assez and VERT or ROUGE
end

local enCours = false
local function poser()
	if enCours or not actif then return end
	if vendre then
		if not visee then return end
		enCours = true
		local ok, err = Action:InvokeServer("Retirer", visee:GetAttribute("Uid"))
		enCours = false; visee = nil
		if not ok then montrer("❌ " .. tostring(err)) end
		return
	end
	if not (choix and cible) then montrer("Choisis un objet dans le catalogue ⬇"); return end
	enCours = true
	local ok, err = Action:InvokeServer("Poser", { i = choix.id, x = cible.x, z = cible.z, e = etage, r = rot, c = couleur })
	enCours = false
	if not ok then montrer("❌ " .. tostring(err)) end
end

---------------------------------------------------------------- boutons
bConstruire.MouseButton1Click:Connect(entrer)
bMaison.MouseButton1Click:Connect(function()
	local ok, err = Action:InvokeServer("MaMaison")
	if ok and err == "libre" then montrer("🏡 Voici un terrain libre : appuie sur E à la pancarte pour le réclamer!")
	elseif not ok then montrer("❌ " .. tostring(err)) end
end)
bQuitter.MouseButton1Click:Connect(quitter)
bPoser.MouseButton1Click:Connect(poser)
bTourner.MouseButton1Click:Connect(function() rot = (rot + 1) % 4 end)
bCouleur.MouseButton1Click:Connect(function()
	couleur = ((couleur or (choix and choix.c) or 1) % #CAT.COULEURS) + 1
	majCouleur(); if choix then faireFantome() end
	montrer("🎨 Couleur : " .. CAT.COULEURS[couleur].nom)
end)
bEtPlus.MouseButton1Click:Connect(function() etage = math.min(CAT.ETAGES - 1, etage + 1); majEtage() end)
bEtMoins.MouseButton1Click:Connect(function() etage = math.max(0, etage - 1); majEtage() end)
local function basculerVendre()
	vendre = not vendre; tVendre.Text = vendre and "🔨" or "🗑️"
	if vendre then enleverFantome(); choix = nil; infoTxt.Text = "🗑️ Vise un objet de ta maison"
	else if visee then local h = visee:FindFirstChild("STVisee"); if h then h:Destroy() end; visee = nil end; infoTxt.Text = "Choisis un objet ⬇" end
end
bVendre.MouseButton1Click:Connect(basculerVendre)
bCamG.MouseButton1Click:Connect(function() camYaw -= 45 end)
bCamD.MouseButton1Click:Connect(function() camYaw += 45 end)
bZoomM.MouseButton1Click:Connect(function() camDist = math.clamp(camDist + 14, 30, 150) end)
bZoomP.MouseButton1Click:Connect(function() camDist = math.clamp(camDist - 14, 30, 150) end)
Ouvrir.OnClientEvent:Connect(entrer)

UIS.InputBegan:Connect(function(input, gp)
	if not actif then return end
	if input.UserInputType == Enum.UserInputType.MouseButton1 and not gp then poser()
	elseif input.UserInputType == Enum.UserInputType.Touch and not gp then pointeur = Vector2.new(input.Position.X, input.Position.Y); pointeurViewport = false
	elseif input.KeyCode == Enum.KeyCode.R then rot = (rot + 1) % 4
	elseif input.KeyCode == Enum.KeyCode.Q then camYaw -= 45
	elseif input.KeyCode == Enum.KeyCode.E then camYaw += 45
	elseif input.KeyCode == Enum.KeyCode.X then basculerVendre()
	elseif input.KeyCode == Enum.KeyCode.PageUp then etage = math.min(CAT.ETAGES - 1, etage + 1); majEtage()
	elseif input.KeyCode == Enum.KeyCode.PageDown then etage = math.max(0, etage - 1); majEtage()
	elseif input.KeyCode == Enum.KeyCode.Escape or input.KeyCode == Enum.KeyCode.B then quitter() end
end)
UIS.InputChanged:Connect(function(input, gp)
	if not actif then return end
	if input.UserInputType == Enum.UserInputType.MouseMovement then
		local m = UIS:GetMouseLocation(); pointeur = Vector2.new(m.X, m.Y); pointeurViewport = true
	elseif input.UserInputType == Enum.UserInputType.MouseWheel and not gp then
		camDist = math.clamp(camDist - input.Position.Z * 8, 30, 150)
	end
end)

RunService.RenderStepped:Connect(function(dt)
	if not actif then return end
	if not monTerrain() then quitter(); return end
	majCamera(dt); majVisee()
end)
joueur.CharacterAdded:Connect(function() if actif then quitter() end end)
