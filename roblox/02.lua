--[[ ================================================================
  SAINT-TABARNOUCHE v3 — PARTIE 2 : LE JEU + LE HUD
  À coller APRÈS la Partie 1, jeu ARRÊTÉ, dans « Execute a command », ⌘+Entrée.
  Ajoute :
   • Pièces 🪙 (sauvegardées si l'API DataStore est activée), emplois payés
     toutes les 10 s, démission, rôle « Maire » pour le créateur du jeu.
   • HUD : carte profil (avatar, nom, rôle, pièces), barre du bas
     Sac / Emplois / Téléport / Boutique / Paramètres, mini-carte ronde.
   • Boutique Saint-Tabarnouche : Vêtements / Véhicules / Maison / Spécial.
  Re-coller = remplace proprement.
=================================================================== ]]
local RunService = game:GetService("RunService")
if RunService:IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
if not workspace:FindFirstChild("SaintTabarnouche") then error("⚠️ Colle d'abord la Partie 1 (la ville).") end
print("🧭 Partie 2 : jeu + HUD...")

local CHS = game:GetService("ChangeHistoryService")
local RS = game:GetService("ReplicatedStorage")
local SSS = game:GetService("ServerScriptService")
local SP = game:GetService("StarterPlayer")
CHS:SetWaypoint("Avant Partie 2")
local spsc = SP:WaitForChild("StarterPlayerScripts")
for _, p in ipairs({ { RS, "STBoutique" }, { RS, "STRemotes" }, { SSS, "STServeur" }, { spsc, "STHud" } }) do
	local o = p[1]:FindFirstChild(p[2]); if o then o:Destroy() end
end

-- ===== catalogue partagé =====
local cat = Instance.new("ModuleScript"); cat.Name = "STBoutique"
cat.Source = [==[
return {
	{ id = "PullBleu", nom = "Pull Bleu Glacier", prix = 0, cat = "Vêtements", icone = "🧥", couleur = Color3.fromRGB(90, 200, 245) },
	{ id = "PullRose", nom = "Pull Rose Bonbon", prix = 500, cat = "Vêtements", icone = "🩷", couleur = Color3.fromRGB(255, 130, 200) },
	{ id = "Tuque", nom = "Tuque Québec", prix = 300, cat = "Vêtements", icone = "🧢", couleur = Color3.fromRGB(25, 60, 160) },
	{ id = "Deneigeuse", nom = "Déneigeuse Pro", prix = 2500, cat = "Véhicules", icone = "🚜", vitesse = 26 },
	{ id = "Motoneige", nom = "Motoneige Turbo", prix = 1800, cat = "Véhicules", icone = "🛷", vitesse = 32 },
	{ id = "Sapin", nom = "Sapin de salon", prix = 400, cat = "Maison", icone = "🎄" },
	{ id = "Foyer", nom = "Foyer en pierre", prix = 900, cat = "Maison", icone = "🔥" },
	{ id = "Poutine", nom = "Poutine d'Or", prix = 150, cat = "Spécial", icone = "🍟", soin = 50 },
	{ id = "Chocolat", nom = "Chocolat chaud", prix = 60, cat = "Spécial", icone = "☕", soin = 20 },
}
]==]
cat.Parent = RS

local rem = Instance.new("Folder"); rem.Name = "STRemotes"
for _, n in ipairs({ "Equiper", "Teleport", "Demissionner", "Notif" }) do local e = Instance.new("RemoteEvent"); e.Name = n; e.Parent = rem end
local acheter = Instance.new("RemoteFunction"); acheter.Name = "Acheter"; acheter.Parent = rem
rem.Parent = RS

-- ===== SERVEUR =====
local srv = Instance.new("Script"); srv.Name = "STServeur"
srv.Source = [==[
local Players = game:GetService("Players")
local RS = game:GetService("ReplicatedStorage")
local DSS = game:GetService("DataStoreService")
local CATALOGUE = require(RS:WaitForChild("STBoutique"))
local R = RS:WaitForChild("STRemotes")
local VILLE = workspace:WaitForChild("SaintTabarnouche")
local DEPART = 100

local store
pcall(function() store = DSS:GetDataStore("SaintTabarnouche_v3") end)
local inventaires = {}

local function article(id) for _, a in ipairs(CATALOGUE) do if a.id == id then return a end end end
local function notif(j, t) R.Notif:FireClient(j, t) end

local function charger(j)
	local data
	if store then pcall(function() data = store:GetAsync("j_" .. j.UserId) end) end
	data = data or {}
	j:SetAttribute("Pieces", data.pieces or DEPART)
	inventaires[j] = data.inv or { PullBleu = true }
	j:SetAttribute("Inventaire", table.concat((function() local t = {} for k in pairs(inventaires[j]) do table.insert(t, k) end return t end)(), ","))
	j:SetAttribute("Role", j.UserId == game.CreatorId and "Maire" or "Citoyen")
	j:SetAttribute("Emploi", "")
	j:SetAttribute("Salaire", 0)
end
local function sauver(j)
	if not store or not inventaires[j] then return end
	pcall(function() store:SetAsync("j_" .. j.UserId, { pieces = j:GetAttribute("Pieces"), inv = inventaires[j] }) end)
end
local function majInv(j)
	local t = {} for k in pairs(inventaires[j]) do table.insert(t, k) end
	j:SetAttribute("Inventaire", table.concat(t, ","))
end

-- vêtements : couleur du torse + tuque
local function habiller(j)
	local perso = j.Character; if not perso then return end
	local bc = perso:FindFirstChildOfClass("BodyColors")
	local pull = j:GetAttribute("Pull")
	local a = pull and article(pull)
	if bc and a and a.couleur then bc.TorsoColor3 = a.couleur; bc.LeftArmColor3 = a.couleur; bc.RightArmColor3 = a.couleur end
	local vieille = perso:FindFirstChild("TuqueQC"); if vieille then vieille:Destroy() end
	if j:GetAttribute("TuquePortee") then
		local tete = perso:FindFirstChild("Head")
		if tete then
			local m = Instance.new("Model"); m.Name = "TuqueQC"
			local t = Instance.new("Part"); t.Size = Vector3.new(1.3, 0.7, 1.3); t.Color = Color3.fromRGB(25, 60, 160); t.Material = Enum.Material.Fabric; t.CanCollide = false; t.Massless = true; t.Parent = m
			local p = Instance.new("Part"); p.Shape = Enum.PartType.Ball; p.Size = Vector3.new(0.5, 0.5, 0.5); p.Color = Color3.new(1, 1, 1); p.Material = Enum.Material.Fabric; p.CanCollide = false; p.Massless = true; p.Parent = m
			t.CFrame = tete.CFrame * CFrame.new(0, tete.Size.Y / 2 + 0.2, 0); p.CFrame = t.CFrame * CFrame.new(0, 0.55, 0)
			for _, x in ipairs({ t, p }) do local w = Instance.new("WeldConstraint"); w.Part0 = tete; w.Part1 = x; w.Parent = x end
			m.Parent = perso
		end
	end
	local hum = perso:FindFirstChildOfClass("Humanoid")
	local v = j:GetAttribute("Vehicule")
	local av = v and article(v)
	if hum then hum.WalkSpeed = av and av.vitesse or 16 end
end

Players.PlayerAdded:Connect(function(j)
	charger(j)
	j.CharacterAdded:Connect(function() task.wait(0.5); habiller(j) end)
end)
Players.PlayerRemoving:Connect(function(j) sauver(j); inventaires[j] = nil end)
game:BindToClose(function() for _, j in ipairs(Players:GetPlayers()) do sauver(j) end end)
task.spawn(function() while true do task.wait(120) for _, j in ipairs(Players:GetPlayers()) do sauver(j) end end end)

-- emplois : bornes
local function brancher(b)
	local pp = b:FindFirstChildOfClass("ProximityPrompt"); if not pp then return end
	pp.Triggered:Connect(function(j)
		j:SetAttribute("Emploi", b:GetAttribute("Emploi"))
		j:SetAttribute("Salaire", b:GetAttribute("Salaire") or 40)
		if j:GetAttribute("Role") ~= "Maire" then j:SetAttribute("Role", b:GetAttribute("Emploi")) end
		notif(j, "💼 Tu es maintenant " .. b:GetAttribute("Emploi") .. "! +" .. (b:GetAttribute("Salaire") or 40) .. " 🪙/min")
	end)
end
for _, b in ipairs(VILLE:WaitForChild("Bornes"):GetChildren()) do
	if b:GetAttribute("Emploi") then brancher(b) end
	if b:GetAttribute("Destination") then
		local pp = b:FindFirstChildOfClass("ProximityPrompt")
		if pp then pp.Triggered:Connect(function(j) notif(j, "✈️ L'aéroport arrive bientôt!") end) end
	end
end
R.Demissionner.OnServerEvent:Connect(function(j)
	j:SetAttribute("Emploi", ""); j:SetAttribute("Salaire", 0)
	if j:GetAttribute("Role") ~= "Maire" then j:SetAttribute("Role", "Citoyen") end
	notif(j, "👋 Tu as démissionné.")
end)
-- paie toutes les 10 s
task.spawn(function()
	while true do
		task.wait(10)
		for _, j in ipairs(Players:GetPlayers()) do
			local s = j:GetAttribute("Salaire") or 0
			if s > 0 then j:SetAttribute("Pieces", (j:GetAttribute("Pieces") or 0) + math.floor(s / 6)) end
		end
	end
end)

-- téléport
local DEST = RS:WaitForChild("STDestinations")
R.Teleport.OnServerEvent:Connect(function(j, nom)
	if typeof(nom) ~= "string" then return end
	local v = DEST:FindFirstChild(nom)
	local racine = j.Character and j.Character:FindFirstChild("HumanoidRootPart")
	if v and racine then j.Character:PivotTo(CFrame.new(v.Value + Vector3.new(math.random(-3, 3), 2, math.random(-3, 3)))) end
end)

-- boutique
R.Acheter.OnServerInvoke = function(j, id)
	if typeof(id) ~= "string" then return false, "?" end
	local a = article(id); if not a then return false, "Article inconnu" end
	local inv = inventaires[j]; if not inv then return false, "Attends un peu" end
	if inv[id] and not a.soin then return false, "Tu l'as déjà!" end
	local p = j:GetAttribute("Pieces") or 0
	if p < a.prix then return false, "Pas assez de pièces 🪙" end
	j:SetAttribute("Pieces", p - a.prix)
	if a.soin then
		local hum = j.Character and j.Character:FindFirstChildOfClass("Humanoid")
		if hum then hum.Health = math.min(hum.MaxHealth, hum.Health + a.soin) end
		return true, a.icone .. " Miam! +" .. a.soin .. " vie"
	end
	inv[id] = true; majInv(j)
	return true, a.icone .. " " .. a.nom .. " acheté!"
end
R.Equiper.OnServerEvent:Connect(function(j, id)
	local a = typeof(id) == "string" and article(id)
	if not a or not inventaires[j] or not inventaires[j][id] then return end
	if a.cat == "Vêtements" then
		if id == "Tuque" then j:SetAttribute("TuquePortee", not j:GetAttribute("TuquePortee")) else j:SetAttribute("Pull", id) end
	elseif a.cat == "Véhicules" then
		j:SetAttribute("Vehicule", j:GetAttribute("Vehicule") == id and nil or id)
	end
	habiller(j)
end)
]==]
srv.Parent = SSS

-- ===== CLIENT : HUD =====
local cli = Instance.new("LocalScript"); cli.Name = "STHud"
cli.Source = [==[
local Players = game:GetService("Players")
local RS = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")
local joueur = Players.LocalPlayer
local cam = workspace.CurrentCamera
local CATALOGUE = require(RS:WaitForChild("STBoutique"))
local R = RS:WaitForChild("STRemotes")
local DEST = RS:WaitForChild("STDestinations")

-- palette : sarcelle nuit, cyan glacier, vert bouton, or pièce
local FOND = Color3.fromRGB(18, 52, 70)
local FOND2 = Color3.fromRGB(28, 74, 96)
local BORD = Color3.fromRGB(70, 220, 255)
local VERT = Color3.fromRGB(40, 220, 110)
local OR = Color3.fromRGB(255, 200, 50)
local BLANC = Color3.fromRGB(245, 250, 255)
local ROUGE = Color3.fromRGB(230, 50, 60)
local POLICE = Enum.Font.FredokaOne

local function cree(c, props, parent)
	local o = Instance.new(c)
	for k, v in pairs(props) do o[k] = v end
	if parent then o.Parent = parent end
	return o
end
local function coins(o, r) cree("UICorner", { CornerRadius = UDim.new(0, r or 12) }, o) end
local function bord(o, c, e) cree("UIStroke", { Color = c or BORD, Thickness = e or 2, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }, o) end
local function txt(parent, t, props)
	local l = cree("TextLabel", { BackgroundTransparency = 1, Text = t, Font = POLICE, TextColor3 = BLANC, TextScaled = true }, parent)
	cree("UITextSizeConstraint", { MaxTextSize = 26, MinTextSize = 8 }, l)
	for k, v in pairs(props or {}) do l[k] = v end
	return l
end
local function bouton(parent, t, couleur, props)
	local b = cree("TextButton", { Text = t, Font = POLICE, TextScaled = true, TextColor3 = BLANC, BackgroundColor3 = couleur or VERT, AutoButtonColor = true }, parent)
	cree("UITextSizeConstraint", { MaxTextSize = 20, MinTextSize = 8 }, b)
	coins(b, 10)
	for k, v in pairs(props or {}) do b[k] = v end
	return b
end
local function format(n) local s = tostring(math.floor(n)); return (s:reverse():gsub("(%d%d%d)", "%1 "):reverse():gsub("^ ", "")) end

local gui = cree("ScreenGui", { Name = "STHud", ResetOnSpawn = false, ZIndexBehavior = Enum.ZIndexBehavior.Sibling, IgnoreGuiInset = false })

-- ===== CARTE PROFIL (haut gauche) =====
local carte = cree("Frame", { Position = UDim2.new(0, 10, 0, 8), Size = UDim2.new(0, 260, 0, 84), BackgroundColor3 = FOND }, gui)
coins(carte, 16); bord(carte, BORD, 2)
cree("UIGradient", { Color = ColorSequence.new(FOND2, FOND), Rotation = 90 }, carte)
local photo = cree("ImageLabel", { Position = UDim2.new(0, 6, 0.5, 0), AnchorPoint = Vector2.new(0, 0.5), Size = UDim2.new(0, 72, 0, 72), BackgroundColor3 = BORD }, carte)
coins(photo, 36); bord(photo, BLANC, 2)
task.spawn(function()
	local ok, img = pcall(function() return Players:GetUserThumbnailAsync(joueur.UserId, Enum.ThumbnailType.HeadShot, Enum.ThumbnailSize.Size150x150) end)
	if ok then photo.Image = img end
end)
txt(carte, joueur.DisplayName, { Position = UDim2.new(0, 86, 0, 6), Size = UDim2.new(1, -94, 0, 24), TextXAlignment = Enum.TextXAlignment.Left })
local role = cree("Frame", { Position = UDim2.new(0, 86, 0, 32), Size = UDim2.new(0, 110, 0, 20), BackgroundColor3 = Color3.fromRGB(40, 110, 200) }, carte)
coins(role, 8)
local roleTxt = txt(role, "Citoyen", { Size = UDim2.new(1, -8, 1, -2), Position = UDim2.new(0, 4, 0, 1) })
local piecesFond = cree("Frame", { Position = UDim2.new(0, 86, 0, 56), Size = UDim2.new(1, -96, 0, 22), BackgroundColor3 = Color3.fromRGB(10, 30, 44) }, carte)
coins(piecesFond, 11)
local pieces = txt(piecesFond, "🪙 0", { Size = UDim2.new(1, -12, 1, -2), Position = UDim2.new(0, 8, 0, 1), TextColor3 = OR, TextXAlignment = Enum.TextXAlignment.Left })
local emploiTxt = txt(gui, "", { Position = UDim2.new(0, 14, 0, 96), Size = UDim2.new(0, 260, 0, 18), TextXAlignment = Enum.TextXAlignment.Left, TextColor3 = Color3.fromRGB(150, 255, 190) })

local function maj()
	pieces.Text = "🪙 " .. format(joueur:GetAttribute("Pieces") or 0)
	roleTxt.Text = joueur:GetAttribute("Role") or "Citoyen"
	local e = joueur:GetAttribute("Emploi") or ""
	emploiTxt.Text = e ~= "" and ("💼 " .. e .. " · +" .. (joueur:GetAttribute("Salaire") or 0) .. " 🪙/min") or ""
end
joueur.AttributeChanged:Connect(maj)

-- ===== NOTIFICATION =====
local notif = cree("TextLabel", { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, -60), Size = UDim2.new(0, 360, 0, 44), BackgroundColor3 = FOND, Text = "", Font = POLICE, TextScaled = true, TextColor3 = BLANC }, gui)
coins(notif, 14); bord(notif, OR, 2)
cree("UIPadding", { PaddingLeft = UDim.new(0, 10), PaddingRight = UDim.new(0, 10), PaddingTop = UDim.new(0, 6), PaddingBottom = UDim.new(0, 6) }, notif)
local function montre(t)
	notif.Text = t
	TweenService:Create(notif, TweenInfo.new(0.25), { Position = UDim2.new(0.5, 0, 0, 10) }):Play()
	task.delay(2.6, function() if notif.Text == t then TweenService:Create(notif, TweenInfo.new(0.25), { Position = UDim2.new(0.5, 0, 0, -60) }):Play() end end)
end
R.Notif.OnClientEvent:Connect(montre)

-- ===== FENÊTRE (panneau à droite) =====
local panneau = cree("Frame", { AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -12, 0.5, 0), Size = UDim2.new(0, 460, 0, 300), BackgroundColor3 = FOND, Visible = false }, gui)
coins(panneau, 16); bord(panneau, BORD, 3)
cree("UISizeConstraint", { MaxSize = Vector2.new(460, 300) }, panneau)
local titre = txt(panneau, "", { Position = UDim2.new(0, 14, 0, 8), Size = UDim2.new(1, -70, 0, 30), TextColor3 = BORD, TextXAlignment = Enum.TextXAlignment.Left })
local fermer = bouton(panneau, "✕", ROUGE, { AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -8, 0, 8), Size = UDim2.new(0, 30, 0, 30) })
fermer.Activated:Connect(function() panneau.Visible = false end)
local onglets = cree("Frame", { Position = UDim2.new(0, 10, 0, 46), Size = UDim2.new(0, 110, 1, -56), BackgroundTransparency = 1 }, panneau)
cree("UIListLayout", { Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder }, onglets)
local contenu = cree("ScrollingFrame", { Position = UDim2.new(0, 128, 0, 46), Size = UDim2.new(1, -138, 1, -56), BackgroundColor3 = Color3.fromRGB(12, 38, 52), ScrollBarThickness = 6, AutomaticCanvasSize = Enum.AutomaticSize.Y, CanvasSize = UDim2.new() }, panneau)
coins(contenu, 12)
cree("UIPadding", { PaddingTop = UDim.new(0, 8), PaddingLeft = UDim.new(0, 8), PaddingRight = UDim.new(0, 8), PaddingBottom = UDim.new(0, 8) }, contenu)

local function vider()
	for _, o in ipairs(contenu:GetChildren()) do if not o:IsA("UIPadding") then o:Destroy() end end
	for _, o in ipairs(onglets:GetChildren()) do if not o:IsA("UIListLayout") then o:Destroy() end end
end
local function grille() cree("UIGridLayout", { CellSize = UDim2.new(0.31, 0, 0, 120), CellPadding = UDim2.new(0.03, 0, 0, 8), SortOrder = Enum.SortOrder.LayoutOrder }, contenu) end
local function liste() cree("UIListLayout", { Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder }, contenu) end
local function possede(id) for s in string.gmatch(joueur:GetAttribute("Inventaire") or "", "[^,]+") do if s == id then return true end end return false end

local ouvrir -- déclarée plus bas
local function carteArticle(a, i, mode)
	local c = cree("Frame", { BackgroundColor3 = FOND2, LayoutOrder = i }, contenu)
	coins(c, 12); bord(c, Color3.fromRGB(60, 140, 170), 1)
	if a.prix == 0 then
		local g = cree("TextLabel", { AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -4, 0, 4), Size = UDim2.new(0, 54, 0, 16), BackgroundColor3 = Color3.fromRGB(70, 80, 90), Text = "GRATUIT", Font = POLICE, TextScaled = true, TextColor3 = BLANC }, c)
		coins(g, 6)
	end
	txt(c, a.icone, { Position = UDim2.new(0.5, 0, 0, 6), AnchorPoint = Vector2.new(0.5, 0), Size = UDim2.new(0, 46, 0, 40) })
	txt(c, a.nom, { Position = UDim2.new(0, 4, 0, 48), Size = UDim2.new(1, -8, 0, 18) })
	if a.prix > 0 then txt(c, "🪙 " .. format(a.prix), { Position = UDim2.new(0, 4, 0, 66), Size = UDim2.new(1, -8, 0, 16), TextColor3 = OR }) end
	local deja = possede(a.id) and not a.soin
	local b = bouton(c, mode == "sac" and "ÉQUIPER" or (deja and "À TOI ✓" or "ACHETER"), deja and mode ~= "sac" and Color3.fromRGB(80, 90, 100) or VERT, { Position = UDim2.new(0, 6, 1, -30), Size = UDim2.new(1, -12, 0, 24) })
	b.Activated:Connect(function()
		if mode == "sac" then R.Equiper:FireServer(a.id); montre(a.icone .. " " .. a.nom); return end
		if deja then montre("Tu l'as déjà! Va dans ton Sac pour l'équiper."); return end
		local ok, msg = R.Acheter:InvokeServer(a.id)
		montre(msg or "")
		if ok then task.wait(0.2); ouvrir("Boutique", a.cat) end
	end)
end

local PAGES = {}
PAGES.Boutique = function(onglet)
	titre.Text = "🛒 BOUTIQUE SAINT-TABARNOUCHE"
	onglet = onglet or "Vêtements"
	for i, c in ipairs({ "Vêtements", "Véhicules", "Maison", "Spécial" }) do
		local b = bouton(onglets, c, c == onglet and Color3.fromRGB(40, 170, 220) or FOND2, { Size = UDim2.new(1, 0, 0, 36), LayoutOrder = i })
		b.Activated:Connect(function() ouvrir("Boutique", c) end)
	end
	grille()
	local i = 0
	for _, a in ipairs(CATALOGUE) do if a.cat == onglet then i += 1; carteArticle(a, i, "boutique") end end
end
PAGES.Sac = function()
	titre.Text = "🎒 MON SAC"
	grille()
	local i = 0
	for _, a in ipairs(CATALOGUE) do if possede(a.id) then i += 1; carteArticle(a, i, "sac") end end
	if i == 0 then txt(contenu, "Ton sac est vide.", { Size = UDim2.new(1, 0, 0, 30) }) end
end
PAGES.Emplois = function()
	titre.Text = "💼 EMPLOIS"
	liste()
	local bornes = workspace:WaitForChild("SaintTabarnouche"):WaitForChild("Bornes")
	local i = 0
	for _, b in ipairs(bornes:GetChildren()) do
		if b:GetAttribute("Emploi") then
			i += 1
			local l = cree("Frame", { Size = UDim2.new(1, 0, 0, 44), BackgroundColor3 = FOND2, LayoutOrder = i }, contenu)
			coins(l, 10)
			txt(l, b:GetAttribute("Emploi") .. "  ·  " .. b:GetAttribute("Salaire") .. " 🪙/min", { Position = UDim2.new(0, 8, 0, 4), Size = UDim2.new(1, -110, 1, -8), TextXAlignment = Enum.TextXAlignment.Left })
			local go = bouton(l, "Y aller", VERT, { AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -6, 0.5, 0), Size = UDim2.new(0, 90, 0, 32) })
			go.Activated:Connect(function()
				local perso = joueur.Character
				if perso then perso:PivotTo(b.CFrame * CFrame.new(0, 2, -5)) end
				panneau.Visible = false
				montre("Appuie sur E à la borne pour postuler!")
			end)
		end
	end
	if (joueur:GetAttribute("Emploi") or "") ~= "" then
		local d = bouton(contenu, "Démissionner", ROUGE, { Size = UDim2.new(1, 0, 0, 36), LayoutOrder = 999 })
		d.Activated:Connect(function() R.Demissionner:FireServer(); panneau.Visible = false end)
	end
end
PAGES["Téléport"] = function()
	titre.Text = "✨ OÙ VEUX-TU ALLER?"
	grille()
	local d = DEST:GetChildren()
	table.sort(d, function(a, b) return (a:GetAttribute("Ordre") or 0) < (b:GetAttribute("Ordre") or 0) end)
	for i, v in ipairs(d) do
		local b = bouton(contenu, (v:GetAttribute("Icone") or "📍") .. "\n" .. v.Name, FOND2, { LayoutOrder = i })
		bord(b, BORD, 1)
		b.Activated:Connect(function() R.Teleport:FireServer(v.Name); panneau.Visible = false end)
	end
end
local reglages = { neige = true, carte = true }
PAGES["Paramètres"] = function()
	titre.Text = "⚙️ PARAMÈTRES"
	liste()
	for i, r in ipairs({ { "neige", "❄️ Neige qui tombe" }, { "carte", "🗺️ Mini-carte" } }) do
		local b = bouton(contenu, r[2] .. " : " .. (reglages[r[1]] and "OUI" or "NON"), reglages[r[1]] and VERT or Color3.fromRGB(90, 100, 110), { Size = UDim2.new(1, 0, 0, 40), LayoutOrder = i })
		b.Activated:Connect(function()
			reglages[r[1]] = not reglages[r[1]]
			if r[1] == "neige" then
				for _, o in ipairs(workspace:GetChildren()) do
					if o:IsA("Part") and o:FindFirstChildOfClass("ParticleEmitter") and o.Size.X == 100 then o:FindFirstChildOfClass("ParticleEmitter").Enabled = reglages.neige end
				end
			end
			ouvrir("Paramètres")
		end)
	end
end
ouvrir = function(page, arg)
	vider()
	panneau.Visible = true
	PAGES[page](arg)
end

-- ===== BARRE DU BAS (gauche) =====
local barre = cree("Frame", { AnchorPoint = Vector2.new(0, 1), Position = UDim2.new(0, 10, 1, -10), Size = UDim2.new(0, 5 * 66 + 12, 0, 70), BackgroundColor3 = Color3.fromRGB(30, 40, 52), BackgroundTransparency = 0.15 }, gui)
coins(barre, 14)
cree("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 6), VerticalAlignment = Enum.VerticalAlignment.Center }, barre)
cree("UIPadding", { PaddingLeft = UDim.new(0, 6) }, barre)
for i, b in ipairs({ { "🎒", "Sac" }, { "💼", "Emplois" }, { "✨", "Téléport" }, { "🏪", "Boutique" }, { "⚙️", "Paramètres" } }) do
	local btn = cree("TextButton", { Text = "", Size = UDim2.new(0, 60, 0, 60), BackgroundColor3 = Color3.fromRGB(55, 65, 80), LayoutOrder = i, AutoButtonColor = true }, barre)
	coins(btn, 10); bord(btn, Color3.fromRGB(90, 100, 120), 1)
	txt(btn, b[1], { Size = UDim2.new(1, 0, 0, 34), Position = UDim2.new(0, 0, 0, 4) })
	txt(btn, b[2], { Size = UDim2.new(1, -4, 0, 14), Position = UDim2.new(0, 2, 1, -18) })
	btn.Activated:Connect(function()
		if panneau.Visible and titre.Text ~= "" and PAGES[b[2]] and string.find(titre.Text, string.upper(string.sub(b[2], 1, 3)), 1, true) then panneau.Visible = false return end
		ouvrir(b[2])
	end)
end

-- ===== MINI-CARTE RONDE (au-dessus de la barre) =====
local T = 150
local mini = cree("Frame", { AnchorPoint = Vector2.new(0, 1), Position = UDim2.new(0, 14, 1, -90), Size = UDim2.new(0, T, 0, T), BackgroundColor3 = Color3.fromRGB(235, 240, 248), ClipsDescendants = true }, gui)
coins(mini, T); bord(mini, Color3.fromRGB(40, 50, 60), 4)
local monde = cree("Frame", { Size = UDim2.new(0, T * 3, 0, T * 3), BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5) }, mini)
local ECH = T * 3 / 800 -- 800 studs = 3 fois la carte
local function rueMini(cx, cz, lx, lz)
	cree("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, cx * ECH, 0.5, cz * ECH), Size = UDim2.new(0, math.max(3, lx * ECH), 0, math.max(3, lz * ECH)), BackgroundColor3 = Color3.fromRGB(80, 86, 100), BorderSizePixel = 0 }, monde)
end
rueMini(0, -72, 168, 24); rueMini(0, 72, 168, 24); rueMini(-72, 0, 24, 168); rueMini(72, 0, 24, 168)
rueMini(-222, 0, 276, 24); rueMini(222, 0, 276, 24); rueMini(0, -255, 24, 210); rueMini(0, 222, 24, 276)
rueMini(0, -340, 704, 20); rueMini(0, 340, 704, 20); rueMini(-340, 0, 20, 660); rueMini(340, 0, 20, 660)
for _, v in ipairs(DEST:GetChildren()) do
	local ic = txt(monde, v:GetAttribute("Icone") or "📍", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, v.Value.X * ECH, 0.5, v.Value.Z * ECH), Size = UDim2.new(0, 20, 0, 20), BackgroundTransparency = 0, BackgroundColor3 = BLANC, ZIndex = 2 })
	coins(ic, 10)
end
local fleche = txt(mini, "▲", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0.5, 0), Size = UDim2.new(0, 20, 0, 20), TextColor3 = Color3.fromRGB(20, 20, 30), ZIndex = 5 })

RunService.RenderStepped:Connect(function()
	mini.Visible = reglages.carte
	local perso = joueur.Character
	local r = perso and perso:FindFirstChild("HumanoidRootPart")
	if r then
		monde.Position = UDim2.new(0.5, -r.Position.X * ECH, 0.5, -r.Position.Z * ECH)
		local look = cam.CFrame.LookVector
		fleche.Rotation = math.deg(math.atan2(look.X, -look.Z))
	end
end)

gui.Parent = joueur:WaitForChild("PlayerGui")
maj()
task.delay(2, function() montre("🎄 Bienvenue à Saint-Tabarnouche!") end)
]==]
cli.Parent = spsc

CHS:SetWaypoint("Partie 2 installée")
print("✅ PARTIE 2 TERMINÉE! HUD, emplois, boutique et téléport installés. Fais Play!")
