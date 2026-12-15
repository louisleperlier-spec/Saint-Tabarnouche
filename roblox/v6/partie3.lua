--[[ SAINT-TABARNOUCHE v6 — PARTIE 3 : LES ÉCRANS DE JEU
  Jeu ARRÊTÉ. Colle tout dans la barre de commande → Entrée. Attends « ✅ PARTIE 3 TERMINÉE ».
  Installe : ReplicatedFirst > STCourseChargement (écran de chargement)
             StarterPlayerScripts > STCourseClient (HUD, course, dash/glisse, avalanche, 2e chance, enseveli, bienvenue, tutoriel, missions) ]]
if game:GetService("RunService"):IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
local CHS = game:GetService("ChangeHistoryService"); CHS:SetWaypoint("Avant course v6 P3")
local RS = game:GetService("ReplicatedStorage")
local SSS = game:GetService("ServerScriptService")
local SP = game:GetService("StarterPlayer"):WaitForChild("StarterPlayerScripts")
local RF = game:GetService("ReplicatedFirst")
local function installer(classe, nom, parent, source)
	local vieux = parent:FindFirstChild(nom); if vieux then vieux:Destroy() end
	local s = Instance.new(classe); s.Name = nom; s.Source = source; s.Parent = parent
	print("  ✔ " .. parent.Name .. " > " .. nom)
	return s
end

if not RS:FindFirstChild("STCourseConfig") then error("❌ Colle d'abord la Partie 2!") end
installer("LocalScript", "STCourseChargement", RF, [==========[
-- STCourseChargement : écran de chargement « La Grosse Avalanche de Saint-Tabarnouche » (ReplicatedFirst)
local Players = game:GetService("Players")
local RF = game:GetService("ReplicatedFirst")
local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")
local joueur = Players.LocalPlayer
pcall(function() RF:RemoveDefaultLoadingScreen() end)

local function rgb(r, g, b) return Color3.fromRGB(r, g, b) end
local NOIR = rgb(24, 18, 40)
local gui = Instance.new("ScreenGui"); gui.Name = "STChargement"; gui.IgnoreGuiInset = true; gui.ResetOnSpawn = false; gui.DisplayOrder = 100
gui.Parent = joueur:WaitForChild("PlayerGui")
local fond = Instance.new("Frame"); fond.Size = UDim2.fromScale(1, 1); fond.BackgroundColor3 = rgb(60, 40, 140); fond.Parent = gui
fond.BackgroundColor3 = Color3.new(1, 1, 1)
local g = Instance.new("UIGradient"); g.Color = ColorSequence.new({ ColorSequenceKeypoint.new(0, rgb(70, 60, 190)), ColorSequenceKeypoint.new(0.6, rgb(130, 90, 220)), ColorSequenceKeypoint.new(1, rgb(250, 160, 190)) }); g.Rotation = 90; g.Parent = fond
local function coin(o, r) local c = Instance.new("UICorner"); c.CornerRadius = UDim.new(0, r); c.Parent = o end
local function contour(o, e) local s = Instance.new("UIStroke"); s.Thickness = e; s.Color = NOIR; s.Parent = o; return s end
local function texte(props, ep)
	local t = Instance.new("TextLabel"); t.BackgroundTransparency = 1; t.Font = Enum.Font.LuckiestGuy; t.TextScaled = true; t.TextColor3 = Color3.new(1, 1, 1)
	for k, v in pairs(props) do (t :: any)[k] = v end
	local s = Instance.new("UIStroke"); s.Thickness = ep or 4; s.Color = NOIR; s.Parent = t
	t.Parent = props.Parent or fond
	return t
end
-- étoiles + lune
for i = 1, 40 do
	local e = Instance.new("Frame"); e.Size = UDim2.fromOffset(3, 3); e.BackgroundColor3 = Color3.new(1, 1, 1); e.BackgroundTransparency = (i % 3) * 0.25
	e.Position = UDim2.fromScale((i * 47 % 100) / 100, (i * 29 % 45) / 100); e.BorderSizePixel = 0; e.Parent = fond
end
local lune = Instance.new("Frame"); lune.Size = UDim2.fromOffset(90, 90); lune.Position = UDim2.new(0.82, 0, 0.08, 0); lune.BackgroundColor3 = rgb(255, 240, 200); lune.Parent = fond; coin(lune, 45)
-- montagnes en blocs
local function montagne(x, l, h, coul)
	local m = Instance.new("Frame"); m.AnchorPoint = Vector2.new(0.5, 1); m.Position = UDim2.new(x, 0, 0.78, 0); m.Size = UDim2.new(l, 0, h, 0); m.Rotation = 0
	m.BackgroundColor3 = coul; m.BorderSizePixel = 0; m.Parent = fond
	local pic = Instance.new("Frame"); pic.AnchorPoint = Vector2.new(0.5, 0.5); pic.Position = UDim2.fromScale(0.5, 0); pic.Size = UDim2.new(0.72, 0, 0.72, 0)
	pic.Rotation = 45; pic.BackgroundColor3 = coul; pic.BorderSizePixel = 0; pic.Parent = m
	local cap = Instance.new("Frame"); cap.AnchorPoint = Vector2.new(0.5, 0.5); cap.Position = UDim2.fromScale(0.5, 0.2); cap.Size = UDim2.fromScale(0.42, 0.42); cap.Rotation = 0
	cap.BackgroundColor3 = rgb(245, 246, 255); cap.BorderSizePixel = 0; cap.Parent = pic
end
montagne(0.18, 0.34, 0.28, rgb(90, 70, 170)); montagne(0.5, 0.42, 0.36, rgb(70, 54, 150)); montagne(0.84, 0.36, 0.26, rgb(100, 80, 180))
-- l'avalanche qui roule (grosse vague de neige à gauche)
local vague = Instance.new("Frame"); vague.AnchorPoint = Vector2.new(0, 1); vague.Position = UDim2.new(-0.05, 0, 0.8, 0); vague.Size = UDim2.new(0.5, 0, 0.62, 0)
vague.BackgroundTransparency = 1; vague.Parent = fond
local boules = {}
for i = 1, 9 do
	local b = Instance.new("Frame"); local t = 0.2 + (i % 4) * 0.1
	b.Size = UDim2.fromScale(t, t * 1.6); b.SizeConstraint = Enum.SizeConstraint.RelativeXX
	b.AnchorPoint = Vector2.new(0.5, 0.5); b.Position = UDim2.fromScale(0.1 + (i % 5) * 0.16, 0.25 + (i // 3) * 0.24)
	b.BackgroundColor3 = (i % 2 == 0) and rgb(250, 252, 255) or rgb(220, 228, 255); b.Parent = vague; coin(b, 999); contour(b, 3)
	boules[i] = b
end
local sol = Instance.new("Frame"); sol.AnchorPoint = Vector2.new(0, 1); sol.Position = UDim2.fromScale(0, 1); sol.Size = UDim2.fromScale(1, 0.24); sol.BackgroundColor3 = rgb(240, 242, 255)
sol.BorderSizePixel = 0; sol.Parent = fond
local solBord = Instance.new("Frame"); solBord.Size = UDim2.new(1, 0, 0, 6); solBord.BackgroundColor3 = rgb(200, 205, 240); solBord.BorderSizePixel = 0; solBord.Parent = sol
-- flocons
local flocons = {}
for i = 1, 50 do
	local f = Instance.new("Frame"); local t = 3 + (i % 4) * 2
	f.Size = UDim2.fromOffset(t, t); f.Position = UDim2.fromScale((i * 37 % 100) / 100, (i * 61 % 100) / 100); f.BackgroundColor3 = Color3.new(1, 1, 1)
	f.BackgroundTransparency = 0.15; f.BorderSizePixel = 0; f.Parent = fond; coin(f, 999)
	flocons[i] = { f = f, v = 0.0015 + (i % 5) * 0.0008, d = (i % 7) * 0.3 }
end
-- titre
local titre = Instance.new("Frame"); titre.AnchorPoint = Vector2.new(0.5, 0.5); titre.Position = UDim2.fromScale(0.56, 0.36); titre.Size = UDim2.fromScale(0.52, 0.42)
titre.BackgroundTransparency = 1; titre.Parent = fond
local t1 = texte({ Parent = titre, Text = "LA GROSSE", Size = UDim2.fromScale(0.62, 0.26), Position = UDim2.fromScale(0.02, 0.02), TextXAlignment = Enum.TextXAlignment.Left, Rotation = -4 }, 5)
local gr1 = Instance.new("UIGradient"); gr1.Color = ColorSequence.new(rgb(255, 230, 110), rgb(255, 140, 40)); gr1.Rotation = 90; gr1.Parent = t1
local t2 = texte({ Parent = titre, Text = "AVALANCHE", Size = UDim2.fromScale(1, 0.44), Position = UDim2.fromScale(0, 0.26), Rotation = -4 }, 7)
local gr2 = Instance.new("UIGradient"); gr2.Color = ColorSequence.new(rgb(255, 255, 255), rgb(130, 190, 255)); gr2.Rotation = 90; gr2.Parent = t2
local t3 = texte({ Parent = titre, Text = "DE SAINT-TABARNOUCHE", Size = UDim2.fromScale(0.86, 0.18), Position = UDim2.fromScale(0.1, 0.72), Rotation = -4, TextColor3 = rgb(255, 230, 240) }, 4)
-- tuque sur le « LA GROSSE »
local tuque = Instance.new("Frame"); tuque.Size = UDim2.fromScale(0.12, 0.17); tuque.Position = UDim2.fromScale(-0.03, -0.1); tuque.Rotation = -18; tuque.BackgroundColor3 = rgb(0, 70, 190)
tuque.Parent = titre; coin(tuque, 18); contour(tuque, 4)
local rebord = Instance.new("Frame"); rebord.AnchorPoint = Vector2.new(0.5, 1); rebord.Position = UDim2.fromScale(0.5, 1.08); rebord.Size = UDim2.fromScale(1.15, 0.32); rebord.BackgroundColor3 = Color3.new(1, 1, 1); rebord.Parent = tuque; coin(rebord, 8); contour(rebord, 3)
local pompon = Instance.new("Frame"); pompon.AnchorPoint = Vector2.new(0.5, 0.5); pompon.Position = UDim2.fromScale(0.5, -0.05); pompon.Size = UDim2.fromScale(0.42, 0.42); pompon.SizeConstraint = Enum.SizeConstraint.RelativeXX
pompon.BackgroundColor3 = Color3.new(1, 1, 1); pompon.Parent = tuque; coin(pompon, 999); contour(pompon, 3)
local fleur = texte({ Parent = tuque, Text = "⚜", Size = UDim2.fromScale(0.7, 0.5), Position = UDim2.fromScale(0.15, 0.1), Font = Enum.Font.FredokaOne }, 0)
-- barre de chargement
local bas = Instance.new("Frame"); bas.AnchorPoint = Vector2.new(0.5, 1); bas.Position = UDim2.new(0.5, 0, 1, -30); bas.Size = UDim2.new(0.5, 0, 0, 120); bas.BackgroundTransparency = 1; bas.Parent = fond
texte({ Parent = bas, Text = "CHARGEMENT DE LA VILLE…", Size = UDim2.new(1, 0, 0, 30), Font = Enum.Font.FredokaOne, TextColor3 = rgb(60, 40, 120) }, 0)
local barre = Instance.new("Frame"); barre.Position = UDim2.fromOffset(0, 38); barre.Size = UDim2.new(0.9, 0, 0, 30); barre.BackgroundColor3 = rgb(40, 30, 90); barre.Parent = bas
coin(barre, 15); local sb = contour(barre, 3); sb.Color = Color3.new(1, 1, 1)
local remp = Instance.new("Frame"); remp.Size = UDim2.fromScale(0, 1); remp.BackgroundColor3 = Color3.new(1, 1, 1); remp.Parent = barre; coin(remp, 15)
local gr3 = Instance.new("UIGradient"); gr3.Color = ColorSequence.new(rgb(190, 240, 255), rgb(70, 140, 255)); gr3.Parent = remp
local pct = texte({ Parent = bas, Text = "0%", Size = UDim2.new(0.1, 0, 0, 26), Position = UDim2.new(0.92, 0, 0, 40), Font = Enum.Font.FredokaOne }, 3)
local astuce = texte({ Parent = bas, Text = "", Size = UDim2.new(1, 0, 0, 24), Position = UDim2.fromOffset(0, 80), Font = Enum.Font.FredokaOne, TextColor3 = rgb(60, 40, 120) }, 0)
local ASTUCES = {
	"UN CHOCOLAT CHAUD TE DONNE UNE DEUXIÈME CHANCE",
	"GLISSE (C) SOUS LES BARRES, SAUTE PAR-DESSUS LES BANCS DE NEIGE",
	"LA PELLE À NEIGE BLOQUE LE PROCHAIN OBSTACLE",
	"DÉPASSE LE PLUS RECHERCHÉ POUR +100 PIÈCES",
	"TOURNE LA ROUE DU JOUR : C'EST GRATUIT!",
	"OUVRE UNE CASE DU CALENDRIER CHAQUE JOUR JUSQU'À NOËL",
	"LE CAFÉ TABARNOUCHE TE DONNE UN GROS BOOST",
	"SUR LE LAC GELÉ, ÇA GLISSE EN TABARNOUCHE!",
}

local debut = os.clock()
local fini = false
local cnx = RunService.RenderStepped:Connect(function(dt)
	local a = os.clock() - debut
	for i, b in ipairs(boules) do b.Rotation = a * 60 * (i % 2 == 0 and 1 or -1) end
	vague.Position = UDim2.new(-0.06 + math.sin(a * 1.5) * 0.01, 0, 0.8, 0)
	for _, f in ipairs(flocons) do
		local p = f.f.Position
		local y = p.Y.Scale + f.v
		if y > 1.02 then y = -0.02 end
		f.f.Position = UDim2.fromScale((p.X.Scale + math.sin(a + f.d) * 0.0006) % 1, y)
	end
	titre.Rotation = math.sin(a * 2) * 1.2
	astuce.Text = ASTUCES[(math.floor(a / 3.2) % #ASTUCES) + 1]
end)
-- progression : assets chargés + minimum 4 secondes (pour voir le bel écran!)
local cible = 0
task.spawn(function()
	while not fini do
		local charge = game:IsLoaded() and 1 or 0.6
		local temps = math.clamp((os.clock() - debut) / 4.5, 0, 1)
		cible = math.min(charge, temps)
		local actuel = remp.Size.X.Scale
		local nouv = actuel + (cible - actuel) * 0.15
		remp.Size = UDim2.fromScale(nouv, 1)
		pct.Text = math.floor(nouv * 100 + 0.5) .. "%"
		if nouv > 0.995 then break end
		task.wait(1 / 30)
	end
end)
if not game:IsLoaded() then game.Loaded:Wait() end
repeat task.wait(0.1) until remp.Size.X.Scale > 0.99 or os.clock() - debut > 12
fini = true
remp.Size = UDim2.fromScale(1, 1); pct.Text = "100%"
task.wait(0.3)
-- sortie : tout glisse vers le haut
local tw = TweenService:Create(fond, TweenInfo.new(0.7, Enum.EasingStyle.Quad, Enum.EasingDirection.In), { Position = UDim2.fromScale(0, -1.05) })
tw:Play(); tw.Completed:Wait()
cnx:Disconnect()
gui:Destroy()
]==========])
installer("LocalScript", "STCourseClient", SP, [==========[
-- STCourseClient : l'écran de jeu de « La Grosse Avalanche » (Saint-Tabarnouche v6)
-- HUD du lobby, missions, course (vitesse, dash, glisse, objet), avalanche, « le plus recherché »,
-- deuxième chance, ENSEVELI + regarder les autres, bienvenue 2X, tutoriel.
local Players = game:GetService("Players")
local RS = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local UIS = game:GetService("UserInputService")
local TweenService = game:GetService("TweenService")
local PPS = game:GetService("ProximityPromptService")

local joueur = Players.LocalPlayer
local CFG = require(RS:WaitForChild("STCourseConfig"))
local U = require(RS:WaitForChild("STCourseUI"))
local REM = RS:WaitForChild("STCourseRemotes")
local Donnees, Notif, Action, Demande = REM.Donnees, REM.Notif, REM.Action, REM.Demande
local OuvrirMenu = REM:WaitForChild("OuvrirMenu")
local ETAT = RS:WaitForChild("STCourseEtat")
local COURSE = workspace:WaitForChild("STCourse")
local C = U.C
local cam = workspace.CurrentCamera

local function maintenant() return workspace:GetServerTimeNow() end
local D = {}   -- dernières données reçues du serveur
local recuA = os.clock()

local gui = Instance.new("ScreenGui"); gui.Name = "STCourseHUD"; gui.ResetOnSpawn = false; gui.IgnoreGuiInset = true
gui.ZIndexBehavior = Enum.ZIndexBehavior.Sibling; gui.DisplayOrder = 5; gui.Parent = joueur:WaitForChild("PlayerGui")
local tactile = UIS.TouchEnabled and not UIS.KeyboardEnabled

---------------------------------------------------------------- TOAST (annonces en haut)
local toast = Instance.new("Frame"); toast.AnchorPoint = Vector2.new(0.5, 0); toast.Position = UDim2.new(0.5, 0, 0, 120); toast.Size = UDim2.fromOffset(520, 44)
toast.BackgroundColor3 = C.fond; toast.Visible = false; toast.ZIndex = 50; toast.Parent = gui; U.coin(toast, 22); U.contour(toast, 3)
local toastT = U.texte(toast, { Size = UDim2.new(1, -24, 1, -10), Position = UDim2.fromOffset(12, 5), ZIndex = 51 })
local toastId = 0
local function annonce(t, duree)
	toastId += 1; local id = toastId
	toastT.Text = t; toast.Visible = true; U.pop(toast, 0.8)
	task.delay(duree or 3, function() if toastId == id then toast.Visible = false end end)
end

---------------------------------------------------------------- HAUT : minuterie + barre de progression
local haut = Instance.new("Frame"); haut.AnchorPoint = Vector2.new(0.5, 0); haut.Position = UDim2.new(0.5, 0, 0, 10); haut.Size = UDim2.fromOffset(440, 40)
haut.BackgroundColor3 = U.rgb(150, 215, 255); haut.ZIndex = 10; haut.Parent = gui; U.coin(haut, 20); U.contour(haut, 3)
U.degrade(haut, U.rgb(200, 236, 255), U.rgb(120, 190, 250))
local hautRemp = Instance.new("Frame"); hautRemp.BackgroundColor3 = C.blanc; hautRemp.BackgroundTransparency = 0.4; hautRemp.Size = UDim2.fromScale(0, 1); hautRemp.ZIndex = 10
hautRemp.BorderSizePixel = 0; hautRemp.Parent = haut; U.coin(hautRemp, 20)
local hautT = U.titre(haut, { Size = UDim2.new(1, -20, 1, -10), Position = UDim2.fromOffset(10, 5), Text = "PROCHAINE COURSE DANS 1:00", ZIndex = 11 }, 3)

-- barre de progression de la course (avalanche à gauche, têtes des coureurs)
local prog = Instance.new("Frame"); prog.AnchorPoint = Vector2.new(0.5, 0); prog.Position = UDim2.new(0.5, 0, 0, 22); prog.Size = UDim2.new(0.42, 0, 0, 12)
prog.BackgroundColor3 = C.noir; prog.Visible = false; prog.ZIndex = 10; prog.Parent = gui; U.coin(prog, 6); U.contour(prog, 2, C.blanc)
local progAv = Instance.new("Frame"); progAv.BackgroundColor3 = U.rgb(200, 230, 255); progAv.Size = UDim2.fromScale(0, 1); progAv.ZIndex = 11; progAv.Parent = prog; U.coin(progAv, 6)
local avIco = U.emoji(prog, "🏔️", { Size = UDim2.fromOffset(44, 44), AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(0, -2, 0.5, 0), ZIndex = 12 })
local tetes = {}   -- [userId] = frame
local thumbCache = {}
local function vignette(uid)
	if thumbCache[uid] then return thumbCache[uid] end
	local ok, img = pcall(function() return Players:GetUserThumbnailAsync(uid, Enum.ThumbnailType.HeadShot, Enum.ThumbnailSize.Size48x48) end)
	thumbCache[uid] = ok and img or ""
	return thumbCache[uid]
end
local function tete(uid, parent, taille)
	local f = Instance.new("ImageLabel"); f.BackgroundColor3 = C.fond2; f.Size = UDim2.fromOffset(taille, taille); f.AnchorPoint = Vector2.new(0.5, 0.5)
	f.ZIndex = 13; f.Parent = parent; U.coin(f, taille // 2); U.contour(f, 2, C.blanc)
	task.spawn(function() f.Image = vignette(uid) end)
	return f
end

---------------------------------------------------------------- GAUCHE : pièces + boutons du lobby
local gauche = Instance.new("Frame"); gauche.BackgroundTransparency = 1; gauche.Position = UDim2.fromOffset(16, 120); gauche.Size = UDim2.fromOffset(250, 420)
gauche.ZIndex = 10; gauche.Parent = gui
local lim = Instance.new("UIScale"); lim.Parent = gauche
local function barreMonnaie(y, emoji, coul)
	local f = Instance.new("Frame"); f.Position = UDim2.fromOffset(0, y); f.Size = UDim2.fromOffset(176, 40); f.BackgroundColor3 = coul; f.ZIndex = 10; f.Parent = gauche
	U.coin(f, 12); U.contour(f, 3); U.degrade(f, U.plusPale(coul, 0.3), coul)
	U.emoji(f, emoji, { Size = UDim2.fromOffset(40, 40), Position = UDim2.fromOffset(-6, 0), ZIndex = 11 })
	local t = U.titre(f, { Size = UDim2.new(1, -46, 1, -10), Position = UDim2.fromOffset(38, 5), TextXAlignment = Enum.TextXAlignment.Right, Text = "0", ZIndex = 11 }, 2.5)
	return f, t
end
local _, piecesT = barreMonnaie(0, "🪙", C.jaune)
local _, clochT = barreMonnaie(46, "🔔", U.rgb(235, 80, 90))
-- pastilles de boost « 2X 14:53 »
local boosts = Instance.new("Frame"); boosts.BackgroundTransparency = 1; boosts.Position = UDim2.fromOffset(184, 0); boosts.Size = UDim2.fromOffset(120, 86); boosts.ZIndex = 10; boosts.Parent = gauche
local bl = Instance.new("UIListLayout"); bl.Padding = UDim.new(0, 6); bl.Parent = boosts
local function pastilleBoost(emoji)
	local f = Instance.new("Frame"); f.Size = UDim2.fromOffset(118, 36); f.BackgroundColor3 = C.fond; f.Visible = false; f.ZIndex = 10; f.Parent = boosts
	U.coin(f, 18); U.contour(f, 2)
	U.emoji(f, emoji, { Size = UDim2.fromOffset(30, 30), Position = UDim2.fromOffset(4, 3), ZIndex = 11 })
	local t = U.texte(f, { Size = UDim2.new(1, -42, 1, -10), Position = UDim2.fromOffset(36, 5), Text = "2X 15:00", ZIndex = 11 })
	return f, t
end
local bPiecesF, bPiecesT = pastilleBoost("🪙")
local bXPF, bXPT = pastilleBoost("⭐")
-- niveau
local nivF = Instance.new("Frame"); nivF.Position = UDim2.fromOffset(0, 92); nivF.Size = UDim2.fromOffset(176, 24); nivF.BackgroundColor3 = C.fond; nivF.ZIndex = 10; nivF.Parent = gauche
U.coin(nivF, 12); U.contour(nivF, 2)
local nivRemp = Instance.new("Frame"); nivRemp.BackgroundColor3 = C.violet; nivRemp.Size = UDim2.fromScale(0, 1); nivRemp.ZIndex = 10; nivRemp.Parent = nivF; U.coin(nivRemp, 12)
local nivT = U.texte(nivF, { Size = UDim2.new(1, -12, 1, -6), Position = UDim2.fromOffset(6, 3), Text = "NIV 1", ZIndex = 11 }, 2)
-- grille 2 x 2 de gros boutons carrés
local grille = Instance.new("Frame"); grille.BackgroundTransparency = 1; grille.Position = UDim2.fromOffset(0, 126); grille.Size = UDim2.fromOffset(176, 176); grille.ZIndex = 10; grille.Parent = gauche
local gl = Instance.new("UIGridLayout"); gl.CellSize = UDim2.fromOffset(82, 80); gl.CellPadding = UDim2.fromOffset(10, 10); gl.Parent = grille
local function boutonCarre(emoji, coul, menu, nom)
	local b = U.bouton(grille, "", coul, { Name = nom })
	U.emoji(b, emoji, { Size = UDim2.new(1, -16, 1, -24), Position = UDim2.fromOffset(8, 4), ZIndex = 12 })
	U.texte(b, { Text = nom, Size = UDim2.new(1, -6, 0, 18), Position = UDim2.new(0, 3, 1, -22), ZIndex = 12 }, 2)
	b.MouseButton1Click:Connect(function() OuvrirMenu:Fire(menu) end)
	return b
end
local bBoutique = boutonCarre("🛒", C.bleu, "boutique", "BOUTIQUE")
local bSac = boutonCarre("🎒", C.vert, "sac", "MON SAC")
local bRoue = boutonCarre("🎡", C.orange, "roue", "ROUE")
local bCal = boutonCarre("🎄", C.rouge, "calendrier", "CALENDRIER")
-- AFK + pratique + regarder
local afk = Instance.new("TextButton"); afk.AutoButtonColor = false; afk.Text = ""; afk.Position = UDim2.fromOffset(0, 312); afk.Size = UDim2.fromOffset(176, 40)
afk.BackgroundColor3 = C.fond; afk.ZIndex = 10; afk.Parent = gauche; U.coin(afk, 12); U.contour(afk, 3)
U.titre(afk, { Text = "AFK", Size = UDim2.fromOffset(60, 26), Position = UDim2.fromOffset(12, 7), TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 11 }, 2)
local inter = Instance.new("Frame"); inter.AnchorPoint = Vector2.new(1, 0.5); inter.Position = UDim2.new(1, -10, 0.5, 0); inter.Size = UDim2.fromOffset(62, 28)
inter.BackgroundColor3 = C.rouge; inter.ZIndex = 11; inter.Parent = afk; U.coin(inter, 14); U.contour(inter, 2)
local rond = Instance.new("Frame"); rond.Size = UDim2.fromOffset(22, 22); rond.Position = UDim2.fromOffset(3, 3); rond.BackgroundColor3 = C.blanc; rond.ZIndex = 12; rond.Parent = inter; U.coin(rond, 11)
local estAFK = false
afk.MouseButton1Click:Connect(function()
	estAFK = not estAFK
	inter.BackgroundColor3 = estAFK and C.vert or C.rouge
	U.tween(rond, 0.15, { Position = estAFK and UDim2.fromOffset(37, 3) or UDim2.fromOffset(3, 3) })
	Demande:InvokeServer("afk", estAFK)
	annonce(estAFK and "😴 AFK : tu ne seras pas dans les prochaines courses" or "🏃 Tu es de retour dans les courses!")
end)
local bPratique = U.bouton(gauche, "ARÈNE DE PRATIQUE", C.turquoise, { Position = UDim2.fromOffset(0, 360), Size = UDim2.fromOffset(176, 36) })
local bRegarder = U.bouton(gauche, "REGARDER", C.rouge, { Position = UDim2.fromOffset(0, 402), Size = UDim2.fromOffset(176, 36) })
local bAller = U.bouton(gui, "🏁 ALLER À LA COURSE", C.vert, { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 58), Size = UDim2.fromOffset(250, 42), Visible = false, ZIndex = 10 })
bPratique.MouseButton1Click:Connect(function()
	local r = Demande:InvokeServer("pratique"); if r and r.msg then annonce(r.msg) end
end)
bAller.MouseButton1Click:Connect(function() Demande:InvokeServer("lobby") end)

---------------------------------------------------------------- BAS : MISSIONS DE DÉPART
local miss = Instance.new("Frame"); miss.AnchorPoint = Vector2.new(0.5, 1); miss.Position = UDim2.new(0.5, 0, 1, -14); miss.Size = UDim2.fromOffset(560, 150)
miss.BackgroundColor3 = U.rgb(250, 140, 110); miss.ZIndex = 10; miss.Parent = gui; U.coin(miss, 18); U.contour(miss, 4)
U.degrade(miss, U.rgb(255, 196, 140), U.rgb(240, 100, 140), 0)
local missEnt = Instance.new("Frame"); missEnt.Position = UDim2.fromOffset(16, -22); missEnt.Size = UDim2.fromOffset(250, 38); missEnt.Rotation = -2; missEnt.BackgroundColor3 = C.violet
missEnt.ZIndex = 12; missEnt.Parent = miss; U.coin(missEnt, 6); U.contour(missEnt, 3)
local missTitre = U.titre(missEnt, { Size = UDim2.new(1, -16, 1, -8), Position = UDim2.fromOffset(8, 4), Text = "MISSIONS DE DÉPART", ZIndex = 13 }, 2.5)
local missCompte = Instance.new("Frame"); missCompte.Position = UDim2.fromOffset(276, -18); missCompte.Size = UDim2.fromOffset(70, 32); missCompte.BackgroundColor3 = C.blanc
missCompte.ZIndex = 12; missCompte.Parent = miss; U.coin(missCompte, 16); U.contour(missCompte, 3)
local missCompteT = U.titre(missCompte, { Size = UDim2.new(1, -10, 1, -8), Position = UDim2.fromOffset(5, 4), Text = "0/8", TextColor3 = C.noir, ZIndex = 13 }, 0)
local missTexte = U.titre(miss, { Size = UDim2.new(0.66, 0, 0, 34), Position = UDim2.fromOffset(18, 24), TextXAlignment = Enum.TextXAlignment.Left, Text = "", ZIndex = 11 }, 3)
local missBarre = Instance.new("Frame"); missBarre.Position = UDim2.fromOffset(18, 64); missBarre.Size = UDim2.new(0.66, 0, 0, 30); missBarre.BackgroundColor3 = U.rgb(120, 30, 80)
missBarre.ZIndex = 11; missBarre.Parent = miss; U.coin(missBarre, 15); U.contour(missBarre, 3)
local missRemp = Instance.new("Frame"); missRemp.BackgroundColor3 = C.vert; missRemp.Size = UDim2.fromScale(0, 1); missRemp.ZIndex = 11; missRemp.Parent = missBarre; U.coin(missRemp, 15)
local missBarreT = U.titre(missBarre, { Size = UDim2.new(1, -10, 1, -8), Position = UDim2.fromOffset(5, 4), Text = "0 / 1", ZIndex = 12 }, 2.5)
local missTout = U.texte(miss, { Size = UDim2.new(0.66, 0, 0, 26), Position = UDim2.fromOffset(18, 104), TextXAlignment = Enum.TextXAlignment.Left, Text = "TOUT FINI : 🎁🎁🎁🎁🎁 + 1 000 🪙", ZIndex = 11 }, 2.5)
local missRec = Instance.new("Frame"); missRec.AnchorPoint = Vector2.new(1, 0); missRec.Position = UDim2.new(1, -16, 0, 14); missRec.Size = UDim2.fromOffset(150, 122)
missRec.BackgroundColor3 = U.rgb(255, 230, 220); missRec.ZIndex = 11; missRec.Parent = miss; U.coin(missRec, 14); U.contour(missRec, 3)
local recTag = Instance.new("Frame"); recTag.AnchorPoint = Vector2.new(0.5, 0.5); recTag.Position = UDim2.new(0.5, 0, 0, 2); recTag.Size = UDim2.fromOffset(130, 28); recTag.BackgroundColor3 = C.vert
recTag.ZIndex = 13; recTag.Parent = missRec; U.coin(recTag, 8); U.contour(recTag, 3)
U.titre(recTag, { Text = "RÉCOMPENSE", Size = UDim2.new(1, -10, 1, -6), Position = UDim2.fromOffset(5, 3), ZIndex = 14 }, 2)
local recIco = U.emoji(missRec, "🎁", { Size = UDim2.fromOffset(70, 70), AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 18), ZIndex = 12 })
local recN = U.titre(missRec, { Text = "x1", Size = UDim2.fromOffset(60, 28), AnchorPoint = Vector2.new(1, 1), Position = UDim2.new(1, -8, 1, -6), ZIndex = 13 }, 3)
local bReclamer = U.bouton(missRec, "RÉCLAMER!", C.vert, { AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -6), Size = UDim2.fromOffset(134, 40), Visible = false, ZIndex = 14 }, U.TITRE)
local bReplier = U.bouton(gui, "⌄", C.fond, { AnchorPoint = Vector2.new(0, 1), Size = UDim2.fromOffset(40, 64), ZIndex = 10 })
local replie = false
local missionCle = "depart"
bReplier.MouseButton1Click:Connect(function()
	replie = not replie
	U.tween(miss, 0.25, { Position = replie and UDim2.new(0.5, 0, 1, 140) or UDim2.new(0.5, 0, 1, -14) })
	bReplier:FindFirstChildOfClass("TextLabel").Text = replie and "⌃" or "⌄"
end)
bReclamer.MouseButton1Click:Connect(function()
	local r = Demande:InvokeServer("mission", missionCle)
	if r and r.ok then U.recompense(gui, "MISSION RÉUSSIE!", r.lignes, C.rose) elseif r and r.msg then annonce(r.msg) end
end)

---------------------------------------------------------------- DROITE : DASH / GLISSE / OBJET
local actions = Instance.new("Frame"); actions.BackgroundTransparency = 1; actions.AnchorPoint = Vector2.new(1, 1); actions.Position = UDim2.new(1, tactile and -150 or -20, 1, tactile and -20 or -20)
actions.Size = UDim2.fromOffset(250, 250); actions.ZIndex = 10; actions.Visible = false; actions.Parent = gui
local function rondAction(txt, sous, x, y)
	local b = Instance.new("TextButton"); b.AutoButtonColor = false; b.Text = ""; b.Size = UDim2.fromOffset(104, 104); b.Position = UDim2.fromOffset(x, y)
	b.BackgroundColor3 = U.rgb(200, 205, 225); b.BackgroundTransparency = 0.35; b.ZIndex = 10; b.Parent = actions
	U.coin(b, 52); U.contour(b, 4, C.blanc)
	local t = U.titre(b, { Text = txt, Size = UDim2.new(1, -18, 0, 34), Position = UDim2.new(0, 9, 0.5, -17), ZIndex = 11 }, 2.5)
	U.texte(b, { Text = sous, Size = UDim2.new(1, -30, 0, 16), Position = UDim2.new(0, 15, 1, -26), ZIndex = 11, TextTransparency = 0.2 }, 1.5)
	local rech = Instance.new("Frame"); rech.Name = "Recharge"; rech.AnchorPoint = Vector2.new(0, 1); rech.Position = UDim2.fromScale(0, 1); rech.Size = UDim2.fromScale(1, 0)
	rech.BackgroundColor3 = C.noir; rech.BackgroundTransparency = 0.5; rech.ZIndex = 12; rech.Parent = b; U.coin(rech, 52)
	return b, t
end
local bDash = rondAction("DASH", tactile and "▲" or "SHIFT", 0, 0)
local bGlisse = rondAction("GLISSE", tactile and "▼" or "C", 0, 118)
local bObjet, bObjetT = rondAction("OBJET", tactile and "" or "F", 124, 0)

---------------------------------------------------------------- COURSE : place, coureurs, chocolats, vitesse
local course = Instance.new("Frame"); course.BackgroundTransparency = 1; course.Size = UDim2.fromScale(1, 1); course.Visible = false; course.ZIndex = 10; course.Parent = gui
local placeT = U.titre(course, { AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -250, 0, 64), Size = UDim2.fromOffset(110, 80), Text = "1", TextXAlignment = Enum.TextXAlignment.Right, ZIndex = 11 }, 5)
local placeSuf = U.titre(course, { AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -208, 0, 66), Size = UDim2.fromOffset(42, 30), Text = "ER", ZIndex = 11 }, 3)
local placeSur = U.texte(course, { AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -200, 0, 112), Size = UDim2.fromOffset(60, 22), Text = "SUR 9", ZIndex = 11 }, 2)
local restF = Instance.new("Frame"); restF.AnchorPoint = Vector2.new(1, 0); restF.Position = UDim2.new(1, -24, 0, 76); restF.Size = UDim2.fromOffset(160, 50); restF.Rotation = -3
restF.BackgroundColor3 = C.noir; restF.ZIndex = 11; restF.Parent = course; U.coin(restF, 6); U.contour(restF, 3, C.blanc)
local restBande = Instance.new("Frame"); restBande.Size = UDim2.new(0, 10, 1, 0); restBande.BackgroundColor3 = C.cyan; restBande.ZIndex = 12; restBande.Parent = restF
local restT = U.titre(restF, { Size = UDim2.new(1, -30, 1, -12), Position = UDim2.fromOffset(20, 6), Text = "👤 9/9", ZIndex = 12 }, 2.5)
local chocoT = U.titre(course, { AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -24, 0, 134), Size = UDim2.fromOffset(140, 40), Text = "☕ x1", ZIndex = 11 }, 3)
local vitF = Instance.new("Frame"); vitF.AnchorPoint = Vector2.new(0.5, 1); vitF.Position = UDim2.new(0.5, -170, 1, -20); vitF.Size = UDim2.fromOffset(100, 72); vitF.Rotation = -3
vitF.BackgroundColor3 = C.noir; vitF.ZIndex = 11; vitF.Parent = course; U.contour(vitF, 3, C.blanc)
local vitT = U.titre(vitF, { Size = UDim2.new(1, -10, 0, 44), Position = UDim2.fromOffset(5, 4), Text = "0", ZIndex = 12 }, 0)
U.texte(vitF, { Size = UDim2.new(1, -10, 0, 16), Position = UDim2.new(0, 5, 1, -20), Text = "VITESSE", TextColor3 = C.cyan, ZIndex = 12 }, 0)
local segF = Instance.new("Frame"); segF.AnchorPoint = Vector2.new(0, 1); segF.Position = UDim2.new(0.5, -110, 1, -28); segF.Size = UDim2.fromOffset(340, 52); segF.BackgroundTransparency = 1
segF.ZIndex = 11; segF.Parent = course
local segs = {}
for i = 1, 16 do
	local s = Instance.new("Frame"); s.Size = UDim2.fromOffset(16, 46); s.Position = UDim2.fromOffset((i - 1) * 21, 4); s.Rotation = 12; s.BackgroundColor3 = C.gris
	s.ZIndex = 12; s.Parent = segF; U.coin(s, 6); U.contour(s, 2)
	segs[i] = s
end
-- voile rouge quand l'avalanche est proche
local danger = Instance.new("Frame"); danger.Size = UDim2.fromScale(1, 1); danger.BackgroundColor3 = U.rgb(220, 240, 255); danger.BackgroundTransparency = 1; danger.ZIndex = 9; danger.Parent = gui
local dangerG = Instance.new("UIGradient"); dangerG.Transparency = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0), NumberSequenceKeypoint.new(0.25, 1), NumberSequenceKeypoint.new(0.75, 1), NumberSequenceKeypoint.new(1, 0) }); dangerG.Parent = danger
local dangerT = U.titre(gui, { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 160), Size = UDim2.fromOffset(600, 40), Text = "⚠️ L'AVALANCHE EST JUSTE DERRIÈRE!", TextColor3 = U.rgb(255, 230, 120), Visible = false, ZIndex = 20 }, 4)
-- gros texte au centre (3, 2, 1, PARTEZ!)
local grosT = U.titre(gui, { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.42), Size = UDim2.fromOffset(500, 170), Text = "", TextColor3 = C.jaune, ZIndex = 40 }, 6)
local function gros(t, coul)
	grosT.Text = t; grosT.TextColor3 = coul or C.jaune; grosT.Visible = true; U.pop(grosT, 1.8)
end

---------------------------------------------------------------- PANNEAUX PLEIN ÉCRAN : bannière, plus recherché, 2e chance, enseveli
local function plein(nom, z)
	local f = Instance.new("Frame"); f.Name = nom; f.Size = UDim2.fromScale(1, 1); f.BackgroundTransparency = 1; f.Visible = false; f.ZIndex = z; f.Parent = gui
	return f
end
-- bannière « L'AVALANCHE ARRIVE! »
local banniere = plein("Banniere", 30)
local banTop = Instance.new("Frame"); banTop.Size = UDim2.new(1, 0, 0.11, 0); banTop.BackgroundColor3 = C.noir; banTop.ZIndex = 30; banTop.Parent = banniere
local banBas = Instance.new("Frame"); banBas.AnchorPoint = Vector2.new(0, 1); banBas.Position = UDim2.fromScale(0, 1); banBas.Size = UDim2.new(1, 0, 0.11, 0); banBas.BackgroundColor3 = C.noir; banBas.ZIndex = 30; banBas.Parent = banniere
local ban1 = U.titre(banniere, { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.36), Size = UDim2.fromOffset(820, 130), Text = "L'AVALANCHE", TextColor3 = U.rgb(220, 240, 255), ZIndex = 31, Rotation = -3 }, 7)
local ban2 = U.titre(banniere, { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.55), Size = UDim2.fromOffset(640, 110), Text = "ARRIVE!", TextColor3 = U.rgb(255, 110, 120), ZIndex = 31, Rotation = -3 }, 7)
U.texte(banniere, { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.72), Size = UDim2.fromOffset(760, 34), Text = "COURS PLUS VITE QUE LA NEIGE. LE DERNIER DEBOUT GAGNE!", ZIndex = 31 }, 3)
U.degrade(ban1, C.blanc, U.rgb(120, 190, 255))

-- « QUI EST LE PLUS RECHERCHÉ? »
local recherche = plein("PlusRecherche", 30)
U.texte(recherche, { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 56), Size = UDim2.fromOffset(500, 40), Text = "QUI EST LE", ZIndex = 31 }, 3)
local rT = U.titre(recherche, { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 104), Size = UDim2.fromOffset(820, 88), Text = "PLUS RECHERCHÉ?", TextColor3 = C.jaune, ZIndex = 31 }, 6)
U.degrade(rT, U.rgb(255, 230, 90), U.rgb(255, 120, 60))
local rLigne = Instance.new("Frame"); rLigne.AnchorPoint = Vector2.new(0.5, 0); rLigne.Position = UDim2.new(0.5, 0, 0, 198); rLigne.Size = UDim2.fromOffset(560, 12); rLigne.ZIndex = 31; rLigne.Parent = recherche
U.coin(rLigne, 6); U.contour(rLigne, 2); U.degrade(rLigne, C.jaune, C.rouge, 0)
local rNom = U.titre(recherche, { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 216), Size = UDim2.fromOffset(600, 40), Text = "", ZIndex = 31 }, 3)
local rSous = U.texte(recherche, { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 258), Size = UDim2.fromOffset(600, 28), Text = "DÉPASSE-LE POUR +100 🪙", TextColor3 = U.rgb(255, 230, 150), ZIndex = 31 }, 2.5)
local rTetes = Instance.new("Frame"); rTetes.AnchorPoint = Vector2.new(0.5, 1); rTetes.Position = UDim2.new(0.5, 0, 1, -60); rTetes.Size = UDim2.fromOffset(700, 110); rTetes.BackgroundTransparency = 1; rTetes.ZIndex = 31; rTetes.Parent = recherche
local rtl = Instance.new("UIListLayout"); rtl.FillDirection = Enum.FillDirection.Horizontal; rtl.HorizontalAlignment = Enum.HorizontalAlignment.Center; rtl.Padding = UDim.new(0, 18); rtl.Parent = rTetes

-- DEUXIÈME CHANCE?
local chance = plein("DeuxiemeChance", 45)
chance.BackgroundTransparency = 0; chance.BackgroundColor3 = U.rgb(40, 30, 110)
U.degrade(chance, U.rgb(70, 50, 170), U.rgb(20, 14, 70))
local flocons = {}
for i = 1, 26 do
	local fl = U.texte(chance, { Text = "❄", Size = UDim2.fromOffset(20 + (i % 5) * 10, 20 + (i % 5) * 10), Position = UDim2.fromScale((i * 37 % 100) / 100, (i * 53 % 100) / 100), TextTransparency = 0.5, ZIndex = 45 }, 0)
	flocons[i] = fl
end
U.emoji(chance, "☕", { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0.06, 0), Size = UDim2.fromOffset(130, 130), ZIndex = 46 })
U.titre(chance, { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0.27, 0), Size = UDim2.fromOffset(900, 110), Text = "DEUXIÈME CHANCE?", ZIndex = 46 }, 7)
local chanceRest = U.titre(chance, { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0.45, 0), Size = UDim2.fromOffset(500, 40), Text = "COUREURS RESTANTS : 7", ZIndex = 46 }, 3)
local bOui, bOuiT = U.bouton(chance, "BOIS UN CHOCOLAT CHAUD   x2", C.vert, { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0.54, 0), Size = UDim2.fromOffset(560, 84), ZIndex = 47 }, U.TITRE)
local chanceBarre = Instance.new("Frame"); chanceBarre.AnchorPoint = Vector2.new(0.5, 0); chanceBarre.Position = UDim2.new(0.5, 0, 0.71, 0); chanceBarre.Size = UDim2.fromOffset(500, 22)
chanceBarre.BackgroundColor3 = C.noir; chanceBarre.ZIndex = 46; chanceBarre.Parent = chance; U.coin(chanceBarre, 11); U.contour(chanceBarre, 3)
local chanceRemp = Instance.new("Frame"); chanceRemp.BackgroundColor3 = C.vert; chanceRemp.Size = UDim2.fromScale(1, 1); chanceRemp.ZIndex = 47; chanceRemp.Parent = chanceBarre; U.coin(chanceRemp, 11)
local chanceSec = U.titre(chance, { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0.76, 0), Size = UDim2.fromOffset(300, 30), Text = "SE FERME DANS 5", ZIndex = 46 }, 3)
local bNon = U.bouton(chance, "NON", C.gris, { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0.82, 0), Size = UDim2.fromOffset(200, 64), ZIndex = 47 }, U.TITRE)

-- ENSEVELI! (éliminé) + regarder les autres
local enseveli = plein("Enseveli", 35)
local ensT = U.titre(enseveli, { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.36), Size = UDim2.fromOffset(760, 130), Text = "ENSEVELI!", Rotation = -4, ZIndex = 36 }, 7)
U.degrade(ensT, C.blanc, U.rgb(120, 200, 255))
local ensRub = Instance.new("Frame"); ensRub.AnchorPoint = Vector2.new(0.5, 0.5); ensRub.Position = UDim2.fromScale(0.5, 0.53); ensRub.Size = UDim2.fromOffset(420, 52); ensRub.Rotation = -4
ensRub.BackgroundColor3 = C.rouge; ensRub.ZIndex = 36; ensRub.Parent = enseveli; U.contour(ensRub, 3, C.blanc)
local ensPlace = U.titre(ensRub, { Size = UDim2.new(1, -20, 1, -12), Position = UDim2.fromOffset(10, 6), Text = "T'AS FINI 8E", ZIndex = 37 }, 3)
local ensProch = U.titre(enseveli, { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.64), Size = UDim2.fromOffset(600, 40), Text = "PROCHAINE COURSE DANS ENVIRON 2:05", ZIndex = 36 }, 3)
local ensB1 = U.bouton(enseveli, "LOBBY", C.jaune, { AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(0.5, -8, 0.73, 0), Size = UDim2.fromOffset(170, 50), ZIndex = 37 }, U.TITRE)
local ensB2 = U.bouton(enseveli, "ARÈNE DE PRATIQUE", C.turquoise, { AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0.5, 8, 0.73, 0), Size = UDim2.fromOffset(300, 50), ZIndex = 37 }, U.TITRE)
-- barre « TU REGARDES »
local spec = Instance.new("Frame"); spec.AnchorPoint = Vector2.new(0.5, 1); spec.Position = UDim2.new(0.5, 0, 1, -16); spec.Size = UDim2.fromOffset(600, 100); spec.BackgroundTransparency = 1
spec.Visible = false; spec.ZIndex = 36; spec.Parent = gui
local specCarte = Instance.new("Frame"); specCarte.AnchorPoint = Vector2.new(0.5, 0.5); specCarte.Position = UDim2.fromScale(0.5, 0.5); specCarte.Size = UDim2.fromOffset(420, 92); specCarte.Rotation = -1
specCarte.BackgroundColor3 = C.bleu; specCarte.ZIndex = 36; specCarte.Parent = spec; U.contour(specCarte, 3, C.blanc); U.degrade(specCarte, U.rgb(80, 150, 255), U.rgb(30, 80, 210), 0)
local specBande = Instance.new("Frame"); specBande.Size = UDim2.new(0, 12, 1, 0); specBande.BackgroundColor3 = C.rouge; specBande.ZIndex = 37; specBande.Parent = specCarte
local specTete = Instance.new("ImageLabel"); specTete.Position = UDim2.fromOffset(26, 8); specTete.Size = UDim2.fromOffset(76, 76); specTete.BackgroundColor3 = C.fond; specTete.ZIndex = 37; specTete.Parent = specCarte
U.coin(specTete, 38); U.contour(specTete, 3, C.blanc)
U.titre(specCarte, { Text = "TU REGARDES", Size = UDim2.fromOffset(200, 26), Position = UDim2.fromOffset(116, 10), TextXAlignment = Enum.TextXAlignment.Left, TextColor3 = U.rgb(200, 230, 255), ZIndex = 37 }, 2)
local specNom = U.titre(specCarte, { Text = "", Size = UDim2.new(1, -130, 0, 40), Position = UDim2.fromOffset(116, 38), TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 37 }, 3)
local specG = U.bouton(spec, "<", C.bleu, { AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(0.5, -222, 0.5, 0), Size = UDim2.fromOffset(76, 76), ZIndex = 37 }, U.TITRE)
local specD = U.bouton(spec, ">", C.bleu, { AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0.5, 222, 0.5, 0), Size = UDim2.fromOffset(76, 76), ZIndex = 37 }, U.TITRE)
local specX = U.bouton(spec, "✖", C.rouge, { AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 0, -4), Size = UDim2.fromOffset(120, 36), ZIndex = 37, Visible = false })

---------------------------------------------------------------- BIENVENUE (2X les 15 premières minutes)
local bienv = Instance.new("Frame"); bienv.AnchorPoint = Vector2.new(0.5, 0.5); bienv.Position = UDim2.fromScale(0.5, 0.42); bienv.Size = UDim2.fromOffset(640, 250)
bienv.BackgroundColor3 = C.bleu; bienv.Visible = false; bienv.ZIndex = 55; bienv.Parent = gui; U.coin(bienv, 24); U.contour(bienv, 5)
U.degrade(bienv, U.rgb(110, 200, 255), U.rgb(120, 80, 230), 20)
U.neige(bienv, 56)
U.titre(bienv, { Text = "BIENVENUE!", Size = UDim2.fromOffset(420, 70), Position = UDim2.fromOffset(28, 22), TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 57 }, 5)
U.emoji(bienv, "🪙", { Size = UDim2.fromOffset(86, 86), Position = UDim2.fromOffset(30, 92), ZIndex = 57 })
U.titre(bienv, { Text = "2X PIÈCES", Size = UDim2.fromOffset(200, 50), Position = UDim2.fromOffset(118, 110), ZIndex = 57 }, 4)
U.emoji(bienv, "⭐", { Size = UDim2.fromOffset(80, 80), Position = UDim2.fromOffset(340, 96), ZIndex = 57 })
U.titre(bienv, { Text = "2X XP", Size = UDim2.fromOffset(160, 50), Position = UDim2.fromOffset(430, 110), ZIndex = 57 }, 4)
local bienvBarre = Instance.new("Frame"); bienvBarre.AnchorPoint = Vector2.new(0.5, 1); bienvBarre.Position = UDim2.new(0.5, 0, 1, -18); bienvBarre.Size = UDim2.new(1, -40, 0, 46)
bienvBarre.BackgroundColor3 = C.vert; bienvBarre.ZIndex = 57; bienvBarre.Parent = bienv; U.coin(bienvBarre, 23); U.contour(bienvBarre, 4)
local bienvT = U.titre(bienvBarre, { Text = "EN COURS : 15:00", Size = UDim2.new(1, -20, 1, -12), Position = UDim2.fromOffset(10, 6), ZIndex = 58 }, 3)
local bienvClic = Instance.new("TextButton"); bienvClic.BackgroundTransparency = 1; bienvClic.Text = ""; bienvClic.Size = UDim2.fromScale(1, 1); bienvClic.ZIndex = 59; bienvClic.Parent = bienv
bienvClic.MouseButton1Click:Connect(function() bienv.Visible = false end)

---------------------------------------------------------------- TUTORIEL
local tuto = U.fenetre(gui, "tuto", "TUTORIEL", "🏔️", C.cyan, 680, 420)
tuto.cadre.ZIndex = 52
U.titre(tuto.contenu, { Text = "PRÊT À COURIR?", Size = UDim2.new(1, 0, 0, 44), Position = UDim2.fromOffset(0, 6), ZIndex = 8 }, 3)
local bApprendre = U.bouton(tuto.contenu, "", C.vert, { Size = UDim2.new(1, -40, 0, 130), Position = UDim2.fromOffset(20, 62), ZIndex = 8 })
U.emoji(bApprendre, "🎁", { Size = UDim2.fromOffset(110, 110), Position = UDim2.fromOffset(16, 10), ZIndex = 10 })
U.titre(bApprendre, { Text = "APPRENDS À BOUGER", Size = UDim2.new(1, -150, 0, 60), Position = UDim2.fromOffset(136, 14), ZIndex = 10 }, 4)
U.titre(bApprendre, { Text = "2 MINUTES, AVEC UNE RÉCOMPENSE", Size = UDim2.new(1, -150, 0, 34), Position = UDim2.fromOffset(136, 78), ZIndex = 10 }, 3)
local bPasser = U.bouton(tuto.contenu, "JE SAIS DÉJÀ", C.rouge, { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 224), Size = UDim2.fromOffset(330, 64), ZIndex = 8 }, U.TITRE)
-- liste des étapes du tutoriel (en haut à gauche pendant la pratique)
local tutoListe = Instance.new("Frame"); tutoListe.Position = UDim2.fromOffset(280, 120); tutoListe.Size = UDim2.fromOffset(300, 214); tutoListe.BackgroundColor3 = C.fond
tutoListe.BackgroundTransparency = 0.1; tutoListe.Visible = false; tutoListe.ZIndex = 20; tutoListe.Parent = gui; U.coin(tutoListe, 16); U.contour(tutoListe, 3)
U.titre(tutoListe, { Text = "🎯 APPRENDS À BOUGER", Size = UDim2.new(1, -20, 0, 30), Position = UDim2.fromOffset(10, 8), ZIndex = 21 }, 2.5)
local ETAPES = {
	{ id = "vitesse", texte = "Cours (vitesse 26+)" },
	{ id = "dash", texte = "Fais un DASH" },
	{ id = "saut", texte = "SAUTE par-dessus le banc" },
	{ id = "glisse", texte = "GLISSE sous la barre" },
	{ id = "objet", texte = "Prends et utilise un cadeau ?" },
}
local etapeT, etapeFaite = {}, {}
for i, e in ipairs(ETAPES) do
	etapeT[e.id] = U.texte(tutoListe, { Text = "⬜ " .. e.texte, Size = UDim2.new(1, -24, 0, 28), Position = UDim2.fromOffset(12, 40 + (i - 1) * 34), TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 21 }, 2)
end
local enTuto = false
local function cocher(id)
	if not enTuto or etapeFaite[id] then return end
	etapeFaite[id] = true
	for _, e in ipairs(ETAPES) do if e.id == id then etapeT[id].Text = "✅ " .. e.texte; etapeT[id].TextColor3 = C.vert end end
	local tout = true; for _, e in ipairs(ETAPES) do if not etapeFaite[e.id] then tout = false end end
	if tout then
		enTuto = false; tutoListe.Visible = false
		local r = Demande:InvokeServer("tuto")
		if r and r.ok then U.recompense(gui, "TUTORIEL RÉUSSI!", r.lignes, C.cyan) end
	end
end
bApprendre.MouseButton1Click:Connect(function()
	tuto.fermerFenetre(); enTuto = true; tutoListe.Visible = true; Demande:InvokeServer("pratique")
end)
bPasser.MouseButton1Click:Connect(function() tuto.fermerFenetre(); Demande:InvokeServer("tutoPasser") end)

---------------------------------------------------------------- MISE À JOUR DES DONNÉES
local function majMissions()
	if not D.missionDep then return end
	local m = CFG.MISSIONS_DEPART[D.missionDep]
	if m then
		missionCle = "depart"
		missTitre.Text = "MISSIONS DE DÉPART"
		missCompteT.Text = (D.missionDep - 1) .. "/" .. #CFG.MISSIONS_DEPART
		missTexte.Text = string.upper(m.texte)
		local n = math.min(D.missionDepN or 0, m.but)
		missRemp.Size = UDim2.fromScale(n / m.but, 1); missBarreT.Text = n .. " / " .. m.but
		recIco.Text = "🎁"; recN.Text = "x" .. m.caisses
		bReclamer.Visible = n >= m.but; missTout.Visible = true
	else
		-- missions du jour : la première pas encore réclamée
		missTitre.Text = "MISSIONS DU JOUR"
		local faites, cible = 0, nil
		for _, mj in ipairs(D.missionsJour or {}) do if mj.faite then faites += 1 elseif not cible then cible = mj end end
		missCompteT.Text = faites .. "/" .. #(D.missionsJour or {})
		missTout.Visible = true; missTout.Text = "NOUVELLES MISSIONS DANS " .. U.temps((D.avantMinuit or 0) - (os.clock() - recuA))
		if cible then
			missionCle = cible.id
			missTexte.Text = string.upper(cible.texte)
			local n = math.min(cible.n, cible.but)
			missRemp.Size = UDim2.fromScale(n / cible.but, 1); missBarreT.Text = n .. " / " .. cible.but
			recIco.Text = "🪙"; recN.Text = tostring(cible.pieces)
			bReclamer.Visible = n >= cible.but
		else
			missTexte.Text = "BRAVO! TOUT EST FAIT AUJOURD'HUI"; missRemp.Size = UDim2.fromScale(1, 1); missBarreT.Text = "✅"; bReclamer.Visible = false
			recIco.Text = "✅"; recN.Text = ""
		end
	end
end
local function majPastilles()
	U.pastille(bRoue, (D.rouesRestantes or 0) > 0 and "!" or nil)
	U.pastille(bCal, (D.casesDispo or 0) > 0 and tostring(D.casesDispo) or nil)
	U.pastille(bSac, (D.caisses or 0) > 0 and tostring(D.caisses) or nil)
	U.pastille(bBoutique, "!")
end
Donnees.OnClientEvent:Connect(function(d)
	D = d; recuA = os.clock()
	clochT.Text = U.fmt(d.clochettes)
	nivT.Text = "NIV " .. d.niveau .. "   " .. d.xp .. " / " .. d.xpBut .. " XP"
	nivRemp.Size = UDim2.fromScale(math.clamp(d.xp / d.xpBut, 0, 1), 1)
	chocoT.Text = "☕ x" .. d.chocolats
	majMissions(); majPastilles()
end)
local function majPieces() piecesT.Text = U.fmt(joueur:GetAttribute("Pieces") or 0) end
joueur:GetAttributeChangedSignal("Pieces"):Connect(majPieces); majPieces()

---------------------------------------------------------------- L'AVALANCHE (dessinée sur ton écran, même formule que le serveur)
local avalanche = nil
local boules = {}
local morceaux = {}
local function construireAvalanche()
	if avalanche then return end
	local m = Instance.new("Model"); m.Name = "AvalancheLocale"
	local function bloc(taille, cf, coul, mat, forme)
		local p = Instance.new("Part"); p.Anchored = true; p.CanCollide = false; p.CanQuery = false; p.CanTouch = false; p.CastShadow = false
		p.Size = taille; p.CFrame = cf; p.Color = coul; p.Material = mat or Enum.Material.Snow; if forme then p.Shape = forme end; p.Parent = m
		morceaux[p] = cf
		return p
	end
	-- (cf relatifs au front de l'avalanche, en z = 0, elle avance vers -Z)
	local corps = bloc(Vector3.new(80, 46, 120), CFrame.new(0, 22, 62), U.rgb(236, 240, 255))
	bloc(Vector3.new(84, 20, 30), CFrame.new(0, 48, 30) * CFrame.Angles(math.rad(-25), 0, 0), C.blanc)
	bloc(Vector3.new(82, 10, 16), CFrame.new(0, 40, 2) * CFrame.Angles(math.rad(35), 0, 0), U.rgb(220, 230, 255))
	for i = 1, 10 do
		local b = bloc(Vector3.new(1, 1, 1) * (7 + (i % 3) * 3), CFrame.new(-38 + i * 7.6, 4 + (i % 3) * 2, -2), (i % 2 == 0) and C.blanc or U.rgb(210, 220, 250), Enum.Material.Snow, Enum.PartType.Ball)
		boules[i] = { p = b, base = b.CFrame }; morceaux[b] = nil
	end
	for i = 1, 6 do bloc(Vector3.new(4, 4, 4), CFrame.new(-30 + i * 9, 30, 6) * CFrame.Angles(i, i * 2, 0), U.rgb(200, 210, 240)) end
	local att = Instance.new("Attachment"); att.Position = Vector3.new(0, 0, -60); att.Parent = corps
	local pe = Instance.new("ParticleEmitter"); pe.Texture = "rbxasset://textures/particles/smoke_main.dds"; pe.Color = ColorSequence.new(C.blanc)
	pe.Size = NumberSequence.new(6, 14); pe.Transparency = NumberSequence.new(0.2, 1); pe.Lifetime = NumberRange.new(1, 2); pe.Rate = 60
	pe.Speed = NumberRange.new(10, 30); pe.SpreadAngle = Vector2.new(80, 40); pe.EmissionDirection = Enum.NormalId.Front; pe.Parent = att
	local att2 = Instance.new("Attachment"); att2.Position = Vector3.new(0, 20, -60); att2.Parent = corps
	local pe2 = pe:Clone(); pe2.Parent = att2
	if CFG.SONS.avalanche ~= "" then
		local s = Instance.new("Sound"); s.SoundId = CFG.SONS.avalanche; s.Looped = true; s.Volume = 1.2; s.RollOffMaxDistance = 260; s.Parent = corps; s:Play()
	end
	m.Parent = workspace
	avalanche = m
end
local function detruireAvalanche() if avalanche then avalanche:Destroy(); avalanche = nil; boules = {}; morceaux = {} end end

---------------------------------------------------------------- DÉPLACEMENT : élan, dash, glisse, obstacles, objets
local hum, hrp
local elan = CFG.VITESSE_BASE
local bonus, bonusFin = 0, 0
local dashFin, dashPret = 0, 0
local glisseFin, glissePret = 0, 0
local geleFin = 0
local bouclier = false
local superSautFin = 0
local hipNormal = 2
local toucheRecente = {}
local params = OverlapParams.new(); params.FilterType = Enum.RaycastFilterType.Include
params.FilterDescendantsInstances = { COURSE:WaitForChild("Obstacles"), COURSE:WaitForChild("Boosts") }

local function surPersonnage(ch)
	hum = ch:WaitForChild("Humanoid"); hrp = ch:WaitForChild("HumanoidRootPart")
	hipNormal = hum.HipHeight
	hum.UseJumpPower = true
	elan = CFG.VITESSE_BASE
	hum.StateChanged:Connect(function(_, nouv)
		if nouv == Enum.HumanoidStateType.Jumping and joueur:GetAttribute("Pratique") then
			task.delay(0.35, function() if hrp and hrp.Position.Y > 4 then cocher("saut") end end)
		end
	end)
end
if joueur.Character then task.spawn(surPersonnage, joueur.Character) end
joueur.CharacterAdded:Connect(surPersonnage)

local function enJeu()
	local e = joueur:GetAttribute("Course")
	return (e == "court" and ETAT:GetAttribute("Phase") == "course") or joueur:GetAttribute("Pratique") == true
end

local fumee
local function bouffee(couleur)
	if not hrp then return end
	local a = Instance.new("Attachment"); a.Position = Vector3.new(0, -2.5, 0); a.Parent = hrp
	local pe = Instance.new("ParticleEmitter"); pe.Texture = "rbxasset://textures/particles/smoke_main.dds"; pe.Color = ColorSequence.new(couleur or C.blanc)
	pe.Size = NumberSequence.new(2, 5); pe.Transparency = NumberSequence.new(0.1, 1); pe.Lifetime = NumberRange.new(0.4, 0.8); pe.Speed = NumberRange.new(4, 10)
	pe.SpreadAngle = Vector2.new(180, 30); pe.Rate = 0; pe.Parent = a; pe:Emit(26)
	game:GetService("Debris"):AddItem(a, 1.5)
end
local function dash()
	if not enJeu() or not hum or os.clock() < dashPret then return end
	dashPret = os.clock() + CFG.DASH_RECHARGE; dashFin = os.clock() + CFG.DASH_DUREE
	if hrp then hrp.AssemblyLinearVelocity += hrp.CFrame.LookVector * 40 end
	U.tween(cam, 0.12, { FieldOfView = 86 }); task.delay(0.35, function() U.tween(cam, 0.4, { FieldOfView = 70 }) end)
	bouffee(U.rgb(200, 230, 255)); Action:FireServer("dash"); cocher("dash")
end
local function glisse()
	if not enJeu() or not hum or os.clock() < glissePret then return end
	glissePret = os.clock() + CFG.GLISSE_DUREE + CFG.GLISSE_RECHARGE; glisseFin = os.clock() + CFG.GLISSE_DUREE
	if hum.RigType == Enum.HumanoidRigType.R15 then hum.HipHeight = math.max(0.3, hipNormal * 0.25) end
	hum.CameraOffset = Vector3.new(0, -1.6, 0)
	bouffee(); fumee = true; Action:FireServer("glisse")
end
local function utiliserObjet()
	if not joueur:GetAttribute("Objet") then return end
	Action:FireServer("objet")
end
bDash.MouseButton1Click:Connect(dash); bGlisse.MouseButton1Click:Connect(glisse); bObjet.MouseButton1Click:Connect(utiliserObjet)
UIS.InputBegan:Connect(function(inp, gp)
	if gp then return end
	local k = inp.KeyCode
	if k == Enum.KeyCode.LeftShift or k == Enum.KeyCode.Q or k == Enum.KeyCode.ButtonX then dash()
	elseif k == Enum.KeyCode.C or k == Enum.KeyCode.LeftControl or k == Enum.KeyCode.ButtonB then glisse()
	elseif k == Enum.KeyCode.F or k == Enum.KeyCode.ButtonY then utiliserObjet() end
end)
local function majObjet()
	local o = joueur:GetAttribute("Objet")
	local def = o and CFG.OBJETS[o]
	bObjetT.Text = def and def.emoji or "OBJET"
	bObjet.BackgroundColor3 = def and C.jaune or U.rgb(200, 205, 225)
	if def then U.pop(bObjet, 1.3) end
end
joueur:GetAttributeChangedSignal("Objet"):Connect(majObjet); majObjet()

local function frappe(o)
	if bouclier then
		bouclier = false; annonce("🪣 Ta pelle a bloqué l'obstacle!", 1.5)
		if hrp and hrp.Parent then local h = hrp.Parent:FindFirstChild("STBouclier"); if h then h:Destroy() end end
		return
	end
	elan = math.max(CFG.VITESSE_BASE * 0.6, elan * CFG.ELAN_PERTE_OBSTACLE)
	bonus = 0
	danger.BackgroundColor3 = U.rgb(255, 80, 80); danger.BackgroundTransparency = 0.3
	U.tween(danger, 0.5, { BackgroundTransparency = 1 })
	local typ = o:GetAttribute("Obstacle")
	annonce(typ == "glisse" and "💥 Ouch! Fallait GLISSER (C)" or (typ == "saut" and "💥 Ouch! Fallait SAUTER (Espace)" or "💥 Bang!"), 1.2)
end

-- vitesse + obstacles à chaque image
local dernierVit = -1
local etaitEnJeu = true
RunService.Heartbeat:Connect(function(dt)
	if not hum or not hrp or not hum.Parent then return end
	local t = os.clock()
	if not enJeu() then
		if etaitEnJeu then
			etaitEnJeu = false
			hum.WalkSpeed = 20; hum.JumpPower = 50; hum.HipHeight = hipNormal; hum.CameraOffset = Vector3.zero
			bouclier = false
			local h = hum.Parent and hum.Parent:FindFirstChild("STBouclier"); if h then h:Destroy() end
		end
		return
	end
	if not etaitEnJeu then etaitEnJeu = true; elan = CFG.VITESSE_BASE end
	-- élan : monte quand tu cours, baisse quand tu t'arrêtes
	if hum.MoveDirection.Magnitude > 0.1 then elan = math.min(CFG.VITESSE_MAX, elan + CFG.ELAN_GAIN * dt)
	else elan = math.max(CFG.VITESSE_BASE, elan - 12 * dt) end
	if t > bonusFin then bonus = 0 end
	local v = elan + bonus
	if t < dashFin then v += CFG.DASH_BONUS end
	if t < glisseFin then v += 4 elseif hum.HipHeight ~= hipNormal then hum.HipHeight = hipNormal; hum.CameraOffset = Vector3.zero end
	if t < geleFin then v = 0 end
	hum.WalkSpeed = v
	hum.JumpPower = t < superSautFin and 95 or CFG.SAUT
	if v >= 26 then cocher("vitesse") end
	-- obstacles (boîte plus basse quand tu glisses = tu passes sous les barres)
	local glissant = t < glisseFin
	local centre = hrp.CFrame * CFrame.new(0, glissant and -1.6 or -0.2, 0)
	local taille = glissant and Vector3.new(2.6, 1.6, 2.2) or Vector3.new(2.6, 4.6, 2.2)
	for _, o in ipairs(workspace:GetPartBoundsInBox(centre, taille, params)) do
		if not toucheRecente[o] or t - toucheRecente[o] > 0.9 then
			toucheRecente[o] = t
			local b = o:GetAttribute("Boost")
			if b then
				bonus = b; bonusFin = t + (b > 0 and 1.6 or 1)
				if b > 0 then U.tween(cam, 0.15, { FieldOfView = 82 }); task.delay(0.5, function() U.tween(cam, 0.5, { FieldOfView = 70 }) end) end
			elseif o:GetAttribute("Obstacle") then
				local typ = o:GetAttribute("Obstacle")
				if typ == "glisse" and glissant then cocher("glisse") else frappe(o) end
			end
		end
	end
	if glissant then
		-- coché « glisse » aussi si tu glisses sous une barre sans la toucher
		local sous = workspace:GetPartBoundsInBox(hrp.CFrame * CFrame.new(0, 1.8, 0), Vector3.new(2, 3, 2), params)
		for _, o in ipairs(sous) do if o:GetAttribute("Obstacle") == "glisse" then cocher("glisse") end end
	end
	local vi = math.floor(hum.WalkSpeed + 0.5)
	if vi ~= dernierVit then
		dernierVit = vi; vitT.Text = tostring(vi)
		local n = math.clamp(math.floor((hum.WalkSpeed / (CFG.VITESSE_MAX + 10)) * 16 + 0.5), 0, 16)
		for i, s in ipairs(segs) do s.BackgroundColor3 = i <= n and (i > 12 and C.jaune or (i > 8 and C.orange or C.cyan)) or C.gris end
	end
end)

---------------------------------------------------------------- REGARDER LES AUTRES
local specListe, specIdx = {}, 1
local enSpec = false
local function coureursVivants()
	local l = {}
	for _, p in ipairs(Players:GetPlayers()) do
		local e = p:GetAttribute("Course")
		if p ~= joueur and (e == "court" or e == "chance") and p.Character and p.Character:FindFirstChildOfClass("Humanoid") then table.insert(l, p) end
	end
	return l
end
local function majSpec()
	specListe = coureursVivants()
	if #specListe == 0 then
		spec.Visible = false
		if hum then cam.CameraSubject = hum end
		return
	end
	specIdx = ((specIdx - 1) % #specListe) + 1
	local p = specListe[specIdx]
	cam.CameraSubject = p.Character:FindFirstChildOfClass("Humanoid")
	specNom.Text = string.upper(p.DisplayName)
	task.spawn(function() specTete.Image = vignette(p.UserId) end)
	spec.Visible = true
end
local function arreterSpec()
	enSpec = false; spec.Visible = false; specX.Visible = false
	if hum then cam.CameraSubject = hum end
end
specG.MouseButton1Click:Connect(function() specIdx -= 1; majSpec() end)
specD.MouseButton1Click:Connect(function() specIdx += 1; majSpec() end)
specX.MouseButton1Click:Connect(arreterSpec)
bRegarder.MouseButton1Click:Connect(function()
	if ETAT:GetAttribute("Phase") ~= "course" then annonce("Pas de course en ce moment. Attends le départ!"); return end
	enSpec = true; specX.Visible = true; majSpec()
end)
ensB1.MouseButton1Click:Connect(function() enseveli.Visible = false; arreterSpec(); Demande:InvokeServer("lobby") end)
ensB2.MouseButton1Click:Connect(function() enseveli.Visible = false; arreterSpec(); Demande:InvokeServer("pratique") end)

---------------------------------------------------------------- MESSAGES DU SERVEUR
local chanceFin = 0
local function jouerSon(id) if id and id ~= "" then local s = Instance.new("Sound"); s.SoundId = id; s.Parent = gui; s:Play(); game:GetService("Debris"):AddItem(s, 6) end end
Notif.OnClientEvent:Connect(function(n)
	if n.type == "annonce" then annonce(n.texte)
	elseif n.type == "niveau" then gros("NIVEAU " .. n.niveau .. "!", C.cyan); task.delay(1.4, function() grosT.Visible = false end); annonce("⭐ Niveau " .. n.niveau .. "! +1 ☕ chocolat chaud")
	elseif n.type == "bienvenue" then
		task.delay(4.5, function()
			bienv.Visible = true; U.pop(bienv, 0.6)
			task.delay(6, function() bienv.Visible = false end)
		end)
	elseif n.type == "tuto" then
		task.delay(11, function() if not enTuto then tuto.ouvrir() end end)
	elseif n.type == "objetPris" then
		local d = CFG.OBJETS[n.objet]; annonce(d.emoji .. " " .. d.nom .. " : " .. d.desc .. (tactile and "" or " (F)"), 2.5)
		cocher("objetPris")
	elseif n.type == "effet" then
		local o = n.objet
		if o == "cafe" then bonus = 14; bonusFin = os.clock() + 3; bouffee(U.rgb(160, 100, 50))
		elseif o == "pelle" then
			bouclier = true
			if hrp and hrp.Parent and not hrp.Parent:FindFirstChild("STBouclier") then
				local h = Instance.new("Highlight"); h.Name = "STBouclier"; h.FillColor = C.cyan; h.FillTransparency = 0.7; h.OutlineColor = C.blanc; h.Parent = hrp.Parent
			end
		elseif o == "raquettes" then superSautFin = os.clock() + 4; annonce("🎿 Super saut pendant 4 s!", 1.5)
		elseif o == "boule" and hrp then
			local b = Instance.new("Part"); b.Shape = Enum.PartType.Ball; b.Size = Vector3.new(2.4, 2.4, 2.4); b.Material = Enum.Material.Snow; b.Color = C.blanc
			b.Anchored = true; b.CanCollide = false; b.CFrame = hrp.CFrame * CFrame.new(0, 2, -3); b.Parent = workspace
			U.tween(b, 0.6, { CFrame = hrp.CFrame * CFrame.new(0, 4, -70) }); game:GetService("Debris"):AddItem(b, 0.7)
		end
		cocher("objet")
	elseif n.type == "gele" then
		geleFin = os.clock() + n.secondes; annonce("🥶 " .. n.par .. " t'a lancé une boule de neige!", 1.5)
		if hrp and hrp.Parent then
			local h = Instance.new("Highlight"); h.FillColor = U.rgb(170, 220, 255); h.FillTransparency = 0.3; h.Parent = hrp.Parent
			game:GetService("Debris"):AddItem(h, n.secondes)
		end
	elseif n.type == "deuxchance" then
		chanceFin = os.clock() + n.secondes
		chanceRest.Text = "COUREURS RESTANTS : " .. n.restants
		bOuiT.Text = (n.chocolats > 0) and ("BOIS UN CHOCOLAT CHAUD   x" .. n.chocolats) or ("ACHÈTE UN CHOCOLAT   " .. U.ROBUX .. " " .. CFG.PRODUITS.chocolat1.robux)
		chance.Visible = true; U.pop(chance, 1.1)
	elseif n.type == "sauve" then
		chance.Visible = false; gros("SAUVÉ!", C.vert); task.delay(1, function() grosT.Visible = false end)
		elan = CFG.VITESSE_MAX * 0.8
	elseif n.type == "elimine" then
		chance.Visible = false
		ensT.Text = "ENSEVELI!"; ensPlace.Text = "T'AS FINI " .. U.ordinal(n.place)
		enseveli.Visible = true; U.pop(ensT, 1.6); jouerSon(CFG.SONS.elimine)
		task.delay(2.5, function() if enseveli.Visible then enSpec = true; majSpec() end end)
	elseif n.type == "arrive" then
		ensT.Text = n.dernier and "LE DERNIER DEBOUT!" or "T'AS SURVÉCU!"
		ensPlace.Text = "T'AS FINI " .. U.ordinal(n.place)
		enseveli.Visible = true; U.pop(ensT, 1.6)
		task.delay(2.5, function() if enseveli.Visible then enSpec = true; majSpec() end end)
	elseif n.type == "resultat" then
		local lignes = {
			"🏁 " .. U.ordinal(n.place) .. " sur " .. n.total .. "   ·   ⏱️ " .. n.survie .. " s",
			"🪙 +" .. U.fmt(n.pieces) .. " pièces" .. (n.multPieces > 1 and ("  (x" .. n.multPieces .. ")") or ""),
			"⭐ +" .. n.xp .. " XP     🔔 +" .. n.clochettes,
		}
		if n.recherche then table.insert(lignes, "🎯 T'as battu le plus recherché! (+100)") end
		task.delay(1.2, function() U.recompense(gui, n.gagne and "VICTOIRE! 👑" or "FIN DE LA COURSE", lignes, n.gagne and C.jaune or C.bleu) end)
		jouerSon(CFG.SONS.recompense)
	elseif n.type == "recompense" then
		U.recompense(gui, n.titre, n.lignes, C.violet)
	end
end)
bOui.MouseButton1Click:Connect(function()
	if (D.chocolats or 0) > 0 then
		Demande:InvokeServer("deuxchance", true)
	else
		Demande:InvokeServer("acheter", "chocolat1")
	end
end)
bNon.MouseButton1Click:Connect(function() chance.Visible = false; Demande:InvokeServer("deuxchance", false) end)
-- si on vient d'acheter un chocolat pendant la 2e chance : on le boit tout de suite
Donnees.OnClientEvent:Connect(function(d)
	if chance.Visible and d.chocolats > 0 and joueur:GetAttribute("Course") == "chance" then Demande:InvokeServer("deuxchance", true) end
end)

---------------------------------------------------------------- MENUS PAR LES KIOSQUES (touche E)
PPS.PromptTriggered:Connect(function(pr)
	if pr.Name ~= "STMenu" then return end
	local menu = pr.Parent and pr.Parent:GetAttribute("Menu")
	if menu == "pratique" then Demande:InvokeServer("pratique") elseif menu then OuvrirMenu:Fire(menu) end
end)

---------------------------------------------------------------- PHASES DE LA COURSE
local derniereSec = -1
local phasePrec = nil
local ecranLobby = COURSE.Lobby:FindFirstChild("EcranCourse")
local ecranHaut = ecranLobby and ecranLobby:FindFirstChild("Haut", true)
local ecranGros = ecranLobby and ecranLobby:FindFirstChild("Gros", true)
local camIntro = false
local hudVille = nil
local function cacherVille(cacher)
	hudVille = hudVille or joueur.PlayerGui:FindFirstChild("STMaisonUI")
	if hudVille then hudVille.Enabled = not cacher end
end
local function debutPhase(ph)
	if ph == "intro" then
		local moi = joueur:GetAttribute("Course") == "court"
		if moi then
			construireAvalanche()
			-- « le plus recherché » : caméra sur lui + têtes des coureurs
			local uid = ETAT:GetAttribute("Recherche") or 0
			local p = Players:GetPlayerByUserId(uid)
			for _, o in ipairs(rTetes:GetChildren()) do if o:IsA("Frame") then o:Destroy() end end
			local ids = string.split(ETAT:GetAttribute("Coureurs") or "", ",")
			for i = 1, math.min(5, #ids) do
				local id = tonumber(ids[i])
				if id then
					local f = Instance.new("Frame"); f.BackgroundTransparency = 1; f.Size = UDim2.fromOffset(110, 110); f.ZIndex = 31; f.Parent = rTetes
					local tt = tete(id, f, 80); tt.Position = UDim2.new(0.5, 0, 0, 42)
					local pl = Players:GetPlayerByUserId(id)
					U.texte(f, { Text = pl and string.upper(pl.Name) or "", Size = UDim2.new(1, 20, 0, 18), Position = UDim2.new(0, -10, 1, -18), ZIndex = 32 }, 1.5)
				end
			end
			rNom.Text = p and ("🎯 " .. string.upper(p.DisplayName)) or ""
			recherche.Visible = true
			if p and p.Character and p.Character:FindFirstChild("Head") then
				camIntro = true
				cam.CameraType = Enum.CameraType.Scriptable
				local h = p.Character.Head
				cam.CFrame = CFrame.lookAt(h.Position + Vector3.new(0, 1, -11), h.Position)
				U.tween(cam, 3, { CFrame = CFrame.lookAt(h.Position + Vector3.new(0, 0.5, -7), h.Position) })
			end
			cacherVille(true)
		end
	elseif ph == "course" then
		recherche.Visible = false
		if camIntro then camIntro = false; cam.CameraType = Enum.CameraType.Custom end
		if joueur:GetAttribute("Course") == "court" then
			elan = CFG.VITESSE_BASE
			grosT.Visible = false
			banniere.Visible = true
			ban1.Position = UDim2.fromScale(-0.5, 0.36); ban2.Position = UDim2.fromScale(1.5, 0.55)
			U.tween(ban1, 0.4, { Position = UDim2.fromScale(0.5, 0.36) }, Enum.EasingStyle.Back)
			U.tween(ban2, 0.4, { Position = UDim2.fromScale(0.5, 0.55) }, Enum.EasingStyle.Back)
			task.delay(2.4, function() banniere.Visible = false end)
			jouerSon(CFG.SONS.depart)
		end
		construireAvalanche()
		-- têtes sur la barre de progression
		for _, f in pairs(tetes) do f:Destroy() end; tetes = {}
		for _, s in ipairs(string.split(ETAT:GetAttribute("Coureurs") or "", ",")) do
			local id = tonumber(s)
			if id then
				local f = tete(id, prog, id == joueur.UserId and 40 or 30)
				f.Position = UDim2.fromScale(0, 0.5)
				if id == joueur.UserId then
					f.ZIndex = 15
					local tag = Instance.new("Frame"); tag.AnchorPoint = Vector2.new(0.5, 0); tag.Position = UDim2.new(0.5, 0, 1, 2); tag.Size = UDim2.fromOffset(40, 18)
					tag.BackgroundColor3 = C.rouge; tag.ZIndex = 16; tag.Parent = f; U.contour(tag, 2)
					U.titre(tag, { Text = "TOI", Size = UDim2.new(1, -4, 1, -4), Position = UDim2.fromOffset(2, 2), ZIndex = 17 }, 1.5)
				end
				tetes[id] = f
			end
		end
	elseif ph == "fin" then
		dangerT.Visible = false; danger.BackgroundTransparency = 1
	elseif ph == "attente" then
		detruireAvalanche(); enseveli.Visible = false; chance.Visible = false; banniere.Visible = false; recherche.Visible = false
		arreterSpec(); cacherVille(false)
		if camIntro then camIntro = false; cam.CameraType = Enum.CameraType.Custom end
		joueur:SetAttribute("Objet", nil)
	end
end

RunService.RenderStepped:Connect(function()
	local ph = ETAT:GetAttribute("Phase") or "attente"
	if ph ~= phasePrec then phasePrec = ph; debutPhase(ph) end
	local reste = (ETAT:GetAttribute("Fin") or 0) - maintenant()
	local moi = joueur:GetAttribute("Course")
	local enCourse = moi == "court" or moi == "chance"
	-- textes du haut + écran géant de la place
	if ph == "attente" then
		hautT.Text = "PROCHAINE COURSE DANS " .. U.temps(reste); haut.Visible = true; prog.Visible = false
		hautRemp.Size = UDim2.fromScale(1 - math.clamp(reste / CFG.ATTENTE, 0, 1), 1)
		if ecranHaut then ecranHaut.Text = "PROCHAINE COURSE DANS"; ecranGros.Text = tostring(math.max(0, math.ceil(reste))) end
	elseif ph == "intro" then
		haut.Visible = not enCourse; prog.Visible = false
		hautT.Text = "LA COURSE COMMENCE!"
		if ecranHaut then ecranHaut.Text = "ATTACHEZ VOS TUQUES!"; ecranGros.Text = tostring(math.max(0, math.ceil(reste))) end
		if enCourse and reste <= 3.2 then
			if recherche.Visible then recherche.Visible = false; if camIntro then camIntro = false; cam.CameraType = Enum.CameraType.Custom end end
			local s = math.max(1, math.ceil(reste))
			if s ~= derniereSec then derniereSec = s; gros(tostring(s), C.blanc) end
		end
	elseif ph == "course" then
		derniereSec = -1
		local t = maintenant() - (ETAT:GetAttribute("T0") or 0)
		if ecranHaut then ecranHaut.Text = "LA COURSE EST PARTIE!"; ecranGros.Text = (ETAT:GetAttribute("Restants") or 0) .. " / " .. (ETAT:GetAttribute("Total") or 0) end
		haut.Visible = not enCourse and not enseveli.Visible
		hautT.Text = "COURSE EN COURS · " .. (ETAT:GetAttribute("Restants") or 0) .. " COUREURS"
		prog.Visible = enCourse or enSpec or enseveli.Visible
		-- avalanche
		local avZ = CFG.avalancheZ(t)
		local longueur = CFG.DEPART_Z - CFG.ARRIVEE_Z
		progAv.Size = UDim2.fromScale(math.clamp((CFG.DEPART_Z - avZ) / longueur, 0, 1), 1)
		if avalanche then
			local ici = CFrame.new(0, 0, avZ)
			for p, cf in pairs(morceaux) do p.CFrame = ici * cf end
			for i, b in ipairs(boules) do b.p.CFrame = CFrame.new(0, 0, avZ) * b.base * CFrame.Angles(-t * 6 - i, 0, 0) end
		end
		for id, f in pairs(tetes) do
			local p = Players:GetPlayerByUserId(id)
			local r = p and p.Character and p.Character:FindFirstChild("HumanoidRootPart")
			local e = p and p:GetAttribute("Course")
			if r and e ~= "elimine" then
				f.Visible = true
				f.Position = UDim2.fromScale(math.clamp((CFG.DEPART_Z - r.Position.Z) / longueur, 0, 1), 0.5)
			else
				f.Visible = false
			end
		end
		-- HUD de course
		if moi == "court" and hrp then
			local pl = joueur:GetAttribute("Place") or 1
			placeT.Text = tostring(pl); placeSuf.Text = pl == 1 and "ER" or "E"
			placeSur.Text = "SUR " .. (ETAT:GetAttribute("Total") or 1)
			restT.Text = "👤 " .. (ETAT:GetAttribute("Restants") or 0) .. "/" .. (ETAT:GetAttribute("Total") or 0)
			local ecart = avZ - hrp.Position.Z
			local proche = ecart < 45
			dangerT.Visible = proche
			danger.BackgroundColor3 = U.rgb(220, 240, 255)
			danger.BackgroundTransparency = proche and (0.35 + ecart / 90) or 1
			if proche then cam.CFrame *= CFrame.Angles(math.rad(math.random(-10, 10) / 30), math.rad(math.random(-10, 10) / 30), 0) end
		else
			dangerT.Visible = false
		end
	end
	course.Visible = moi == "court" and ph == "course"
	actions.Visible = enJeu() or (moi == "court" and ph == "intro")
	gauche.Visible = not enCourse and not enseveli.Visible
	miss.Visible = not enCourse and not enseveli.Visible and ph ~= "intro"
	bReplier.Visible = miss.Visible
	bReplier.Position = UDim2.new(0.5, 288, 1, -40)
	-- loin de la place? bouton pour y aller
	local surPlace = false
	if hrp then
		local p, a, b = hrp.Position, CFG.LOBBY_MIN, CFG.LOBBY_MAX
		surPlace = p.X >= a.X and p.X <= b.X and p.Z >= a.Z and p.Z <= b.Z
	end
	bAller.Visible = ph == "attente" and not surPlace and not enCourse and reste < 45
	-- 2e chance : barre qui descend
	if chance.Visible then
		local r = math.max(0, chanceFin - os.clock())
		chanceRemp.Size = UDim2.fromScale(r / CFG.DEUXIEME_CHANCE_SECONDES, 1)
		chanceSec.Text = "SE FERME DANS " .. math.ceil(r)
		for i, fl in ipairs(flocons) do
			local y = (fl.Position.Y.Scale + 0.002 * (1 + i % 3)) % 1.05
			fl.Position = UDim2.fromScale(fl.Position.X.Scale, y)
		end
		if r <= 0 then chance.Visible = false end
	end
	if enseveli.Visible then
		local prochaine = (ph == "attente") and reste or ((ph == "course" and reste or 0) + CFG.ATTENTE)
		ensProch.Text = "PROCHAINE COURSE DANS ENVIRON " .. U.temps(math.min(prochaine, CFG.DUREE_MAX + CFG.ATTENTE))
	end
	if enSpec and spec.Visible and #specListe > 0 then
		local p = specListe[specIdx]
		local e = p and p:GetAttribute("Course")
		if not p or not p.Parent or (e ~= "court" and e ~= "chance") then majSpec() end
	end
	-- boosts
	local ecoule = os.clock() - recuA
	local bp = math.max((D.boostPieces or 0) - ecoule, (D.bienvenue or 0) - ecoule, (ETAT:GetAttribute("BoostServeurPieces") or 0) - maintenant())
	local bx = math.max((D.boostXP or 0) - ecoule, (D.bienvenue or 0) - ecoule, (ETAT:GetAttribute("BoostServeurXP") or 0) - maintenant())
	bPiecesF.Visible = bp > 0; bPiecesT.Text = "2X " .. U.temps(bp)
	bXPF.Visible = bx > 0; bXPT.Text = "2X " .. U.temps(bx)
	if bienv.Visible then bienvT.Text = "EN COURS : " .. U.temps((D.bienvenue or 0) - ecoule) end
end)

-- les cadeaux mystère et la roue décorative tournent (seulement sur ton écran)
task.spawn(function()
	local cadeaux = COURSE:WaitForChild("CadeauxMystere")
	local roue = COURSE.Lobby:FindFirstChild("RoueDeco")
	local base = {}
	for _, c in ipairs(cadeaux:GetChildren()) do base[c] = c.CFrame end
	local a = 0
	while true do
		local dt = task.wait(1 / 30); a += dt
		if hrp then
			for c, cf in pairs(base) do
				if (c.Position - hrp.Position).Magnitude < 260 then
					local nouv = cf * CFrame.new(0, math.sin(a * 2 + cf.Z) * 0.6, 0) * CFrame.Angles(0, a * 1.5, 0)
					c.CFrame = nouv
					for _, r in ipairs(c:GetChildren()) do if r:IsA("BasePart") then r.CFrame = nouv end end
				end
			end
		end
		if roue then roue.CFrame *= CFrame.Angles(math.rad(20) * dt, 0, 0) end
	end
end)

-- échelle des boutons sur petit écran (téléphone)
local function echelle()
	local h = cam.ViewportSize.Y
	local s = math.clamp(h / 820, 0.62, 1)
	lim.Scale = s
	for _, f in ipairs({ miss, actions, chance, enseveli, recherche, bienv }) do
		U.echelle(f, s)
	end
end
cam:GetPropertyChangedSignal("ViewportSize"):Connect(echelle); echelle()

Demande:InvokeServer("rafraichir")
print("✅ STCourseClient prêt")
]==========])

print("✅ PARTIE 3 TERMINÉE : les écrans de jeu sont installés. Colle maintenant la Partie 4.")
CHS:SetWaypoint("Course v6 Partie 3")
