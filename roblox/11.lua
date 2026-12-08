--[[ SAINT-TABARNOUCHE — PACK H : NOUVELLE INTERFACE + MINI-CARTE
  À coller APRÈS le Pack G. Barre de commande, bouton Run (jeu arrêté).
  Remplace l'interface de la Partie 2 et du Pack D par le look de ta maquette :
  • Titre en haut « ⚜ SAINT-TABARNOUCHE • ❄ HIVER » + nom du lieu où tu es
  • Carte profil : avatar rond, nom, rôle, Niv., barre d'XP, pièces
  • Dock en bas : Boutique (rose) · Téléport (bleu) · Emplois (vert) · Sac (orange) · Options (mauve)
  • Fenêtre au centre avec cartes colorées + boutons ACHETER / ÉQUIPER qui rebondissent
  • À droite : 🎁 +500 $ GRATUIT (toutes les 15 min) et ❄ PULL GRATUIT, + 🍟 ☕ 🔮 🎆
  • Mini-carte ronde avec les vraies rues et bâtiments; clique dessus = GRANDE CARTE
    où tu cliques un lieu pour t'y téléporter
  • S'ajuste tout seul sur cellulaire
  Branché sur le VRAI jeu (mêmes pièces, boutique, emplois et téléports). Re-coller = remplace. ]]
if game:GetService("RunService"):IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
local V = workspace:FindFirstChild("SaintTabarnouche")
local RS = game:GetService("ReplicatedStorage")
if not V or not RS:FindFirstChild("STRemotes") then error("❌ Colle d'abord la ville v3 (Parties 1 et 2).") end
local CHS = game:GetService("ChangeHistoryService"); CHS:SetWaypoint("Avant Pack H")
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
local ATTENTE, MONTANT = 15 * 60, 500
R:WaitForChild("CadeauGratuit").OnServerInvoke = function(j)
	local prochain = j:GetAttribute("ProchainCadeau") or 0
	if os.time() < prochain then return false, prochain end
	j:SetAttribute("Pieces", (j:GetAttribute("Pieces") or 0) + MONTANT)
	j:SetAttribute("ProchainCadeau", os.time() + ATTENTE)
	return true, os.time() + ATTENTE
end
]==]
cad.Parent = SSS

-- 3) dessin de la carte (calculé ici une fois : rues + bâtiments)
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
for _, nom in ipairs({ "PackB_NASTA", "PackC_Aeroport", "PackE_Communaute", "PackF_Details", "PackG_Details" }) do
	local d = V:FindFirstChild(nom)
	if d then for _, m in ipairs(d:GetChildren()) do if m:IsA("Model") then local ok, cf, s = pcall(function() return m:GetBoundingBox() end); if ok and s.X < 220 and s.Z < 220 then ajoute(blocs, cf, s, Color3.fromRGB(170, 130, 200)) end end end end
end
local data = "local RUES = {" .. table.concat(rues, ",") .. "}\nlocal BLOCS = {" .. table.concat(blocs, ",") .. "}\n"

-- 4) la nouvelle interface (LocalScript)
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
	mauve = { rgb(150, 95, 255), rgb(90, 45, 215) }, rouge = { rgb(255, 70, 90), rgb(200, 30, 50) },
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
-- bouton qui rebondit
local function bouton(parent, t, coul, props)
	local c = COULEURS[coul] or COULEURS.vert
	local b = cree("TextButton", { Text = t, Font = POLICE, TextScaled = true, TextColor3 = BLANC, BackgroundColor3 = BLANC, AutoButtonColor = false, TextStrokeTransparency = 0.5 }, parent)
	cree("UITextSizeConstraint", { MaxTextSize = 22, MinTextSize = 8 }, b)
	coins(b, 12); grad(b, c[1], c[2], 90); bord(b, BLANC, 2)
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
local function carteArticle(a, i, mode)
	local c = COULEURS[ARTICLE_COUL[a.id] or "bleu"]
	local f = cree("Frame", { BackgroundColor3 = rgb(30, 44, 84), LayoutOrder = i }, contenu)
	coins(f, 16); bord(f, c[1], 3)
	local halo = cree("Frame", { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 8), Size = UDim2.new(0, 74, 0, 74), BackgroundColor3 = c[1], BackgroundTransparency = 0.75 }, f); coins(halo, 37)
	txt(halo, a.icone, { Size = UDim2.new(1, -10, 1, -10), Position = UDim2.new(0, 5, 0, 5), Font = Enum.Font.SourceSans, TextStrokeTransparency = 1 })
	txt(f, a.nom, { Position = UDim2.new(0, 6, 0, 86), Size = UDim2.new(1, -12, 0, 22) })
	local deja = possede(a.id) and not a.soin
	if mode == "sac" then
		local porte = joueur:GetAttribute("Pull") == a.id or joueur:GetAttribute("Vehicule") == a.id or (a.id == "Tuque" and joueur:GetAttribute("TuquePortee"))
		txt(f, porte and "✓ PORTÉ" or a.cat, { Position = UDim2.new(0, 6, 0, 108), Size = UDim2.new(1, -12, 0, 18), TextColor3 = porte and rgb(120, 255, 160) or rgb(180, 200, 230) })
	else
		txt(f, a.prix == 0 and "GRATUIT ✨" or (format(a.prix) .. " 🪙"), { Position = UDim2.new(0, 6, 0, 108), Size = UDim2.new(1, -12, 0, 20), TextColor3 = a.prix == 0 and rgb(90, 255, 140) or OR })
	end
	local b = bouton(f, mode == "sac" and "ÉQUIPER" or (deja and "À TOI ✓" or "ACHETER"), mode == "sac" and "orange" or (deja and "mauve" or "vert"), { AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -8), Size = UDim2.new(1, -16, 0, 34) })
	b.Activated:Connect(function()
		if mode == "sac" then R.Equiper:FireServer(a.id); montre(a.icone .. " " .. a.nom .. " équipé!"); task.wait(0.3); ouvrir("Sac"); return end
		if deja then montre("Tu l'as déjà! Va dans ton 🎒 Sac pour l'équiper."); return end
		local ok, msg = R.Acheter:InvokeServer(a.id)
		montre(msg or "")
		if ok then task.wait(0.2); ouvrir("Boutique") end
	end)
end

-- ===== GRANDE CARTE (dessin partagé avec la mini-carte) =====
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
PAGES.Boutique = { "🛍️ BOUTIQUE SAINT-TABARNOUCHE", "rose", "mauve", function()
	grille()
	for i, a in ipairs(CATALOGUE) do carteArticle(a, i, "boutique") end
end }
PAGES.Sac = { "🎒 MON SAC", "orange", "rouge", function()
	grille()
	local i = 0
	for _, a in ipairs(CATALOGUE) do if possede(a.id) then i += 1; carteArticle(a, i, "sac") end end
	if i == 0 then txt(contenu, "Ton sac est vide. Va à la 🛍️ Boutique!", { Size = UDim2.new(1, 0, 0, 30) }) end
end }
PAGES["Téléport"] = { "⚡ TÉLÉPORTATION RAPIDE", "bleu", "mauve", function()
	grille(84)
	local d = DEST:GetChildren()
	table.sort(d, function(a, b) return (a:GetAttribute("Ordre") or 50) < (b:GetAttribute("Ordre") or 50) end)
	local carteB = bouton(contenu, "🗺️\nGrande carte", "mauve", { LayoutOrder = 0 })
	carteB.Activated:Connect(function() ouvrir("Carte") end)
	for i, v in ipairs(d) do
		if v:IsA("Vector3Value") then
			local b = bouton(contenu, (v:GetAttribute("Icone") or "📍") .. "\n" .. v.Name, "bleu", { LayoutOrder = i })
			b.Activated:Connect(function() R.Teleport:FireServer(v.Name); fermerFen(); montre("✨ Direction " .. v.Name .. "!") end)
		end
	end
end }
PAGES.Emplois = { "💼 CHOISIS TON MÉTIER", "vert", "bleu", function()
	liste()
	if (joueur:GetAttribute("Emploi") or "") ~= "" then
		local d = bouton(contenu, "👋 Démissionner (" .. joueur:GetAttribute("Emploi") .. ")", "rouge", { Size = UDim2.new(1, 0, 0, 40), LayoutOrder = 0 })
		d.Activated:Connect(function() R.Demissionner:FireServer(); fermerFen() end)
	end
	local bornes = {}
	for _, b in ipairs(workspace:WaitForChild("SaintTabarnouche"):GetDescendants()) do
		if b:IsA("BasePart") and b:GetAttribute("Emploi") then table.insert(bornes, b) end
	end
	table.sort(bornes, function(a, b) return (a:GetAttribute("Salaire") or 0) > (b:GetAttribute("Salaire") or 0) end)
	for i, b in ipairs(bornes) do
		local l = cree("Frame", { Size = UDim2.new(1, 0, 0, 54), BackgroundColor3 = rgb(30, 44, 84), LayoutOrder = i }, contenu)
		coins(l, 14); bord(l, COULEURS.vert[1], 2)
		txt(l, "💼 " .. b:GetAttribute("Emploi"), { Position = UDim2.new(0, 12, 0, 4), Size = UDim2.new(1, -150, 0, 26), TextXAlignment = Enum.TextXAlignment.Left })
		txt(l, (b:GetAttribute("Salaire") or 40) .. " 🪙/min · " .. (b:GetAttribute("Lieu") or ""), { Position = UDim2.new(0, 12, 0, 30), Size = UDim2.new(1, -150, 0, 18), TextXAlignment = Enum.TextXAlignment.Left, TextColor3 = OR })
		local go = bouton(l, "Y ALLER", "vert", { AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -10, 0.5, 0), Size = UDim2.new(0, 120, 0, 38) })
		go.Activated:Connect(function()
			local perso = joueur.Character
			if perso then perso:PivotTo(b.CFrame * CFrame.new(0, 2, -5)) end
			fermerFen(); montre("Appuie sur E à la borne pour postuler!")
		end)
	end
end }
local reglages = { neige = true, carte = true }
PAGES.Options = { "⚙️ OPTIONS", "mauve", "bleu", function()
	liste()
	for i, r in ipairs({ { "neige", "❄️ Neige qui tombe" }, { "carte", "🗺️ Mini-carte" } }) do
		local b = bouton(contenu, r[2] .. " : " .. (reglages[r[1]] and "OUI" or "NON"), reglages[r[1]] and "vert" or "rouge", { Size = UDim2.new(1, 0, 0, 46), LayoutOrder = i })
		b.Activated:Connect(function()
			reglages[r[1]] = not reglages[r[1]]
			if r[1] == "neige" then
				for _, o in ipairs(workspace:GetChildren()) do
					local e = o:IsA("BasePart") and o:FindFirstChildOfClass("ParticleEmitter")
					if e and o.Size.X == 100 then e.Enabled = reglages.neige end
				end
			end
			ouvrir("Options")
		end)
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
ouvrir = function(nom)
	local p = PAGES[nom]; if not p then return end
	vider()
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
	p[4]()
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
	montre(ok and "🎁 +500 $! Reviens dans 15 minutes!" or "⏳ Pas encore! Regarde le compteur.")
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
local loupe = txt(gui, "🔍 Carte", { AnchorPoint = Vector2.new(0, 1), Position = UDim2.new(0, 14, 1, -14 - T - 4), Size = UDim2.new(0, 80, 0, 20), BackgroundTransparency = 0.2, BackgroundColor3 = NUIT })
coins(loupe, 10)

-- ===== BOUCLE : mini-carte + nom du lieu =====
local t0 = 0
RunService.RenderStepped:Connect(function(dt)
	mini.Visible = reglages.carte; loupe.Visible = reglages.carte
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

gui.Parent = joueur:WaitForChild("PlayerGui")
maj()
task.delay(2, function() montre("🎄 Bienvenue à Saint-Tabarnouche!") end)
]==]
hud.Parent = spsc

CHS:SetWaypoint("Après Pack H")
print(string.format("✅ PACK H TERMINÉ : nouvelle interface + mini-carte (%d rues, %d bâtiments dessinés). Fais Play!", #rues, #blocs))
