-- STCourseUI : le style des écrans de Saint-Tabarnouche (fenêtres enneigées, gros boutons, textes contour noir).
-- Utilisé par STCourseClient et STCourseMenus.
local TweenService = game:GetService("TweenService")
local U = {}
local function rgb(r, g, b) return Color3.fromRGB(r, g, b) end
U.rgb = rgb
U.C = {
	fond = rgb(34, 22, 68), fond2 = rgb(56, 38, 108), fond3 = rgb(80, 56, 150),
	violet = rgb(130, 76, 230), bleu = rgb(56, 140, 245), cyan = rgb(70, 200, 230), vert = rgb(70, 200, 90),
	rouge = rgb(235, 64, 80), jaune = rgb(255, 196, 40), orange = rgb(250, 140, 40), rose = rgb(240, 90, 180),
	turquoise = rgb(40, 190, 170), blanc = rgb(255, 255, 255), noir = rgb(24, 18, 40), neige = rgb(244, 246, 255),
	gris = rgb(60, 56, 80),
}
U.TITRE = Enum.Font.LuckiestGuy
U.POLICE = Enum.Font.FredokaOne
U.ROBUX = utf8.char(0xE002)   -- le petit logo Robux dans les textes Roblox

function U.coin(o, r) local c = Instance.new("UICorner"); c.CornerRadius = UDim.new(0, r or 12); c.Parent = o; return c end
function U.contour(o, ep, coul)
	local s = Instance.new("UIStroke"); s.Thickness = ep or 3; s.Color = coul or U.C.noir; s.ApplyStrokeMode = Enum.ApplyStrokeMode.Border; s.Parent = o; return s
end
-- dégradé 2 couleurs (Roblox MULTIPLIE le dégradé par la couleur de fond : on met donc le fond/texte en blanc)
function U.degrade(o, c1, c2, rot)
	if o:IsA("TextLabel") then o.TextColor3 = Color3.new(1, 1, 1) else o.BackgroundColor3 = Color3.new(1, 1, 1) end
	local g = Instance.new("UIGradient"); g.Color = ColorSequence.new(c1, c2); g.Rotation = rot or 90; g.Parent = o; return g
end
-- ombrage (haut clair, bas plus foncé) qui marche avec n'importe quelle couleur, même si elle change
function U.ombrage(o)
	local g = Instance.new("UIGradient"); g.Color = ColorSequence.new(Color3.new(1, 1, 1), Color3.fromRGB(178, 178, 190)); g.Rotation = 90; g.Parent = o; return g
end
function U.plusFonce(c, f) f = f or 0.7; return Color3.new(c.R * f, c.G * f, c.B * f) end
function U.plusPale(c, f) f = f or 0.35; return c:Lerp(Color3.new(1, 1, 1), f) end

-- texte blanc, contour noir (comme les titres des vidéos Saint-T)
function U.texte(parent, props, epContour)
	local t = Instance.new("TextLabel")
	t.BackgroundTransparency = 1; t.Font = U.POLICE; t.TextScaled = true; t.TextColor3 = U.C.blanc
	t.Size = UDim2.fromScale(1, 1); t.Text = ""
	for k, v in pairs(props or {}) do (t :: any)[k] = v end
	local s = Instance.new("UIStroke"); s.Thickness = epContour or 2.5; s.Color = U.C.noir; s.Parent = t
	t.Parent = parent
	return t
end
function U.titre(parent, props, ep)
	local t = U.texte(parent, props, ep or 4)
	t.Font = U.TITRE
	return t
end
function U.emoji(parent, e, props)
	local t = Instance.new("TextLabel"); t.BackgroundTransparency = 1; t.Font = U.POLICE; t.TextScaled = true; t.Text = e
	t.Size = UDim2.fromScale(1, 1)
	for k, v in pairs(props or {}) do (t :: any)[k] = v end
	t.Parent = parent
	return t
end

-- petit « pop » quand ça apparaît
function U.pop(o, depart)
	local sc = o:FindFirstChildOfClass("UIScale")
	if not sc then sc = Instance.new("UIScale"); sc.Parent = o end
	local base = sc:GetAttribute("Base") or 1
	sc.Scale = base * (depart or 0.6)
	TweenService:Create(sc, TweenInfo.new(0.35, Enum.EasingStyle.Back, Enum.EasingDirection.Out), { Scale = base }):Play()
end
-- échelle de base (téléphone) qui reste compatible avec U.pop
function U.echelle(o, s)
	local sc = o:FindFirstChildOfClass("UIScale")
	if not sc then sc = Instance.new("UIScale"); sc.Parent = o end
	sc:SetAttribute("Base", s); sc.Scale = s
end
function U.tween(o, t, props, style)
	local tw = TweenService:Create(o, TweenInfo.new(t, style or Enum.EasingStyle.Quad, Enum.EasingDirection.Out), props); tw:Play(); return tw
end

-- gros bouton « bonbon » avec une ombre dessous (effet 3D) ; retourne le bouton et son texte
function U.bouton(parent, txt, coul, props, police)
	local b = Instance.new("TextButton"); b.AutoButtonColor = false; b.Text = ""; b.BackgroundColor3 = coul
	b.Size = UDim2.fromOffset(160, 48)
	for k, v in pairs(props or {}) do (b :: any)[k] = v end
	U.coin(b, 14); U.contour(b, 3)
	U.ombrage(b)
	local bas = Instance.new("Frame"); bas.Name = "Bas"; bas.BackgroundColor3 = U.plusFonce(coul, 0.6); bas.BackgroundTransparency = 0.2
	bas.Size = UDim2.new(1, -10, 0, 5); bas.AnchorPoint = Vector2.new(0.5, 1); bas.Position = UDim2.new(0.5, 0, 1, -2); bas.BorderSizePixel = 0; bas.Parent = b
	U.coin(bas, 3)
	local reflet = Instance.new("Frame"); reflet.Name = "Reflet"; reflet.BackgroundColor3 = U.C.blanc; reflet.BackgroundTransparency = 0.75
	reflet.Size = UDim2.new(1, -16, 0.28, 0); reflet.Position = UDim2.new(0, 8, 0, 4); reflet.BorderSizePixel = 0; reflet.Parent = b
	U.coin(reflet, 8)
	local t = U.texte(b, { Text = txt, Size = UDim2.new(1, -14, 1, -10), Position = UDim2.fromOffset(7, 5), ZIndex = b.ZIndex + 1 }, 2.5)
	if police then t.Font = police end
	local sc = Instance.new("UIScale"); sc.Parent = b
	b.Parent = parent
	b.MouseButton1Down:Connect(function() U.tween(sc, 0.08, { Scale = 0.93 }) end)
	b.MouseButton1Up:Connect(function() U.tween(sc, 0.15, { Scale = 1 }, Enum.EasingStyle.Back) end)
	b.MouseLeave:Connect(function() U.tween(sc, 0.15, { Scale = 1 }) end)
	return b, t
end

-- pastille rouge « ! » ou nombre sur un bouton
function U.pastille(parent, txt)
	local p = parent:FindFirstChild("Pastille")
	if not p then
		p = Instance.new("Frame"); p.Name = "Pastille"; p.BackgroundColor3 = U.C.rouge; p.Size = UDim2.fromOffset(24, 24)
		p.AnchorPoint = Vector2.new(0.5, 0.5); p.Position = UDim2.new(1, -4, 0, 4); p.ZIndex = 20; p.Parent = parent
		U.coin(p, 12); U.contour(p, 2, U.C.blanc)
		U.texte(p, { Name = "T", Size = UDim2.new(1, -6, 1, -6), Position = UDim2.fromOffset(3, 3), ZIndex = 21 }, 1.5)
	end
	p.Visible = txt ~= nil and txt ~= "" and txt ~= "0"
	if p.Visible then (p :: any).T.Text = tostring(txt) end
	return p
end

-- capuchon de neige qui « coule » sur le haut d'une fenêtre
function U.neige(parent, zi)
	local cap = Instance.new("Frame"); cap.Name = "Neige"; cap.BackgroundColor3 = U.C.neige; cap.Size = UDim2.new(1, 16, 0, 22)
	cap.Position = UDim2.fromOffset(-8, -10); cap.ZIndex = zi or 8; cap.BorderSizePixel = 0; cap.Parent = parent
	U.coin(cap, 11)
	local st = Instance.new("UIStroke"); st.Thickness = 2; st.Color = U.rgb(190, 196, 235); st.Parent = cap
	local r = Random.new(7)
	for i = 1, 9 do
		local d = Instance.new("Frame"); d.BackgroundColor3 = U.C.neige; d.BorderSizePixel = 0; d.ZIndex = cap.ZIndex
		local w = r:NextInteger(10, 22)
		d.Size = UDim2.fromOffset(w, r:NextInteger(14, 26)); d.Position = UDim2.new(i / 10, -w / 2, 0, 10); d.Parent = cap
		U.coin(d, w // 2)
	end
	return cap
end

-- FENÊTRE : titre + emoji, entête de couleur rayée, X rouge, neige sur le dessus
-- retourne { cadre, contenu, entete, titre, fermer }
U.fenetres = {}
function U.fenetre(gui, nom, titre, emoji, coul, largeur, hauteur)
	local f = Instance.new("Frame"); f.Name = "Fenetre_" .. nom; f.AnchorPoint = Vector2.new(0.5, 0.5); f.Position = UDim2.fromScale(0.5, 0.53)
	f.Size = UDim2.fromOffset(largeur, hauteur); f.BackgroundColor3 = U.plusFonce(coul, 0.42); f.Visible = false; f.ZIndex = 5; f.Parent = gui
	U.coin(f, 22); U.contour(f, 4)
	U.degrade(f, U.plusFonce(coul, 0.5), U.plusFonce(coul, 0.28), 90)
	local lim = Instance.new("UISizeConstraint"); lim.MaxSize = Vector2.new(largeur, hauteur); lim.Parent = f
	local ent = Instance.new("Frame"); ent.Name = "Entete"; ent.BackgroundColor3 = coul; ent.Size = UDim2.new(1, 0, 0, 74); ent.ZIndex = 6; ent.Parent = f
	U.coin(ent, 22)
	local g = U.degrade(ent, U.plusPale(coul, 0.2), coul, 0)
	g.Transparency = NumberSequence.new(0)
	-- rayures diagonales
	for i = 0, 5 do
		local r = Instance.new("Frame"); r.BackgroundColor3 = U.C.blanc; r.BackgroundTransparency = 0.86; r.BorderSizePixel = 0; r.ZIndex = 6
		r.Size = UDim2.new(0, 26, 1.4, 0); r.Position = UDim2.new(0.42 + i * 0.1, 0, -0.2, 0); r.Rotation = 24; r.Parent = ent
	end
	ent.ClipsDescendants = true
	local bas = Instance.new("Frame"); bas.BackgroundColor3 = coul; bas.BorderSizePixel = 0; bas.Size = UDim2.new(1, 0, 0, 20); bas.Position = UDim2.new(0, 0, 0, 56); bas.ZIndex = 6; bas.Parent = f
	U.neige(f, 9)
	local ico = U.emoji(f, emoji, { Size = UDim2.fromOffset(78, 78), Position = UDim2.fromOffset(10, -18), ZIndex = 12, Rotation = -8 })
	local t = U.titre(f, { Text = titre, Size = UDim2.new(0.6, 0, 0, 54), Position = UDim2.fromOffset(92, 12), TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 12 }, 4)
	local x = U.bouton(f, "X", U.C.rouge, { Size = UDim2.fromOffset(54, 54), AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -12, 0, 8), ZIndex = 13 }, U.TITRE)
	local contenu = Instance.new("Frame"); contenu.Name = "Contenu"; contenu.BackgroundTransparency = 1; contenu.Position = UDim2.fromOffset(16, 86)
	contenu.Size = UDim2.new(1, -32, 1, -100); contenu.ZIndex = 6; contenu.Parent = f
	local W = { cadre = f, contenu = contenu, entete = ent, titre = t, icone = ico, fermer = x, nom = nom }
	function W.ouvrir()
		for _, autre in pairs(U.fenetres) do if autre ~= W and autre.cadre.Visible then autre.cadre.Visible = false end end
		f.Visible = true; U.pop(f, 0.7)
		if W.surOuvrir then W.surOuvrir() end
	end
	function W.fermerFenetre() f.Visible = false; if W.surFermer then W.surFermer() end end
	x.MouseButton1Click:Connect(W.fermerFenetre)
	U.fenetres[nom] = W
	return W
end

-- onglets (comme CALENDRIER | CLOCHETTES | CODES)
function U.onglets(parent, liste, quand)
	local barre = Instance.new("Frame"); barre.BackgroundTransparency = 1; barre.Size = UDim2.new(1, 0, 0, 40); barre.ZIndex = 7; barre.Parent = parent
	local l = Instance.new("UIListLayout"); l.FillDirection = Enum.FillDirection.Horizontal; l.Padding = UDim.new(0, 6); l.Parent = barre
	local boutons = {}
	local function choisir(id)
		for k, b in pairs(boutons) do
			local actif = k == id
			b.BackgroundColor3 = actif and U.C.blanc or U.C.noir
			b.T.TextColor3 = actif and U.C.noir or U.C.blanc
		end
		quand(id)
	end
	for i, o in ipairs(liste) do
		local b = Instance.new("TextButton"); b.AutoButtonColor = false; b.Text = ""; b.LayoutOrder = i; b.ZIndex = 7
		b.Size = UDim2.fromOffset(o.largeur or 150, 38); b.BackgroundColor3 = U.C.noir; b.Parent = barre
		U.coin(b, 6); U.contour(b, 2, U.C.blanc)
		local t = Instance.new("TextLabel"); t.Name = "T"; t.BackgroundTransparency = 1; t.Size = UDim2.new(1, -12, 1, -10); t.Position = UDim2.fromOffset(6, 5)
		t.Font = U.POLICE; t.TextScaled = true; t.Text = o.texte; t.TextColor3 = U.C.blanc; t.ZIndex = 8; t.Parent = b
		b.MouseButton1Click:Connect(function() choisir(o.id) end)
		boutons[o.id] = b
	end
	return choisir, barre
end

function U.fmt(n)
	n = math.floor(n or 0)
	local s = tostring(math.abs(n)); local r = s:reverse():gsub("(%d%d%d)", "%1 "):reverse()
	r = r:gsub("^ ", "")
	return (n < 0 and "-" or "") .. r
end
function U.temps(s)
	s = math.max(0, math.floor(s))
	local h, m, sec = s // 3600, (s % 3600) // 60, s % 60
	if h > 0 then return string.format("%02d:%02d:%02d", h, m, sec) end
	return string.format("%d:%02d", m, sec)
end
function U.ordinal(n) return n == 1 and "1ER" or (tostring(n) .. "E") end

-- grosse carte « récompense » au milieu de l'écran
function U.recompense(gui, titre, lignes, coul)
	local f = Instance.new("Frame"); f.AnchorPoint = Vector2.new(0.5, 0.5); f.Position = UDim2.fromScale(0.5, 0.48); f.Size = UDim2.fromOffset(420, 120 + #lignes * 40)
	f.BackgroundColor3 = U.plusFonce(coul or U.C.violet, 0.45); f.ZIndex = 60; f.Parent = gui
	U.coin(f, 22); U.contour(f, 4)
	U.degrade(f, U.plusFonce(coul or U.C.violet, 0.6), U.plusFonce(coul or U.C.violet, 0.3))
	U.neige(f, 61)
	-- rayons qui tournent derrière
	local rayons = Instance.new("Frame"); rayons.AnchorPoint = Vector2.new(0.5, 0.5); rayons.Position = UDim2.fromScale(0.5, 0.5); rayons.Size = UDim2.fromOffset(700, 700)
	rayons.BackgroundTransparency = 1; rayons.ZIndex = 59; rayons.Parent = f
	for i = 0, 7 do
		local r = Instance.new("Frame"); r.AnchorPoint = Vector2.new(0.5, 0.5); r.Position = UDim2.fromScale(0.5, 0.5); r.Size = UDim2.new(0, 60, 1, 0)
		r.Rotation = i * 22.5; r.BackgroundColor3 = U.C.jaune; r.BackgroundTransparency = 0.82; r.BorderSizePixel = 0; r.ZIndex = 59; r.Parent = rayons
	end
	U.tween(rayons, 6, { Rotation = 180 }, Enum.EasingStyle.Linear)
	U.titre(f, { Text = titre, Size = UDim2.new(1, -30, 0, 56), Position = UDim2.fromOffset(15, 18), ZIndex = 62, TextColor3 = U.C.jaune }, 4)
	for i, l in ipairs(lignes) do
		U.texte(f, { Text = l, Size = UDim2.new(1, -40, 0, 34), Position = UDim2.fromOffset(20, 76 + (i - 1) * 40), ZIndex = 62 }, 2.5)
	end
	local ok = U.bouton(f, "SUPER!", U.C.vert, { AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -14), Size = UDim2.fromOffset(170, 44), ZIndex = 62 }, U.TITRE)
	U.pop(f, 0.4)
	local fini = false
	local function fermer() if fini then return end; fini = true; f:Destroy() end
	ok.MouseButton1Click:Connect(fermer)
	task.delay(6, fermer)
	return f
end

return U
