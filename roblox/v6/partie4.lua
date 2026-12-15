--[[ SAINT-TABARNOUCHE v6 — PARTIE 4 : LES MENUS (boutique, roue du jour, calendrier de l'Avent, mon sac)
  Jeu ARRÊTÉ. Colle tout dans la barre de commande → Entrée. Attends « ✅ PARTIE 4 TERMINÉE ». ]]
if game:GetService("RunService"):IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
local CHS = game:GetService("ChangeHistoryService"); CHS:SetWaypoint("Avant course v6 P4")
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

if not RS:FindFirstChild("STCourseUI") then error("❌ Colle d'abord la Partie 2!") end
installer("LocalScript", "STCourseMenus", SP, [==========[
-- STCourseMenus : BOUTIQUE, ROUE DU JOUR, CALENDRIER DE L'AVENT (+ clochettes) et MON SAC (caisses, traînées, stats)
local Players = game:GetService("Players")
local RS = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")

local joueur = Players.LocalPlayer
local CFG = require(RS:WaitForChild("STCourseConfig"))
local U = require(RS:WaitForChild("STCourseUI"))
local REM = RS:WaitForChild("STCourseRemotes")
local Donnees, Demande, OuvrirMenu = REM.Donnees, REM.Demande, REM:WaitForChild("OuvrirMenu")
local ETAT = RS:WaitForChild("STCourseEtat")
local C = U.C

local gui = Instance.new("ScreenGui"); gui.Name = "STCourseMenus"; gui.ResetOnSpawn = false; gui.IgnoreGuiInset = true
gui.ZIndexBehavior = Enum.ZIndexBehavior.Sibling; gui.DisplayOrder = 8; gui.Parent = joueur:WaitForChild("PlayerGui")
local D = {}
local recuA = os.clock()
local quandDonnees = {}
Donnees.OnClientEvent:Connect(function(d) D = d; recuA = os.clock(); for _, f in ipairs(quandDonnees) do task.spawn(f) end end)

local function petitMessage(t)
	local f = Instance.new("Frame"); f.AnchorPoint = Vector2.new(0.5, 0); f.Position = UDim2.new(0.5, 0, 0, 120); f.Size = UDim2.fromOffset(480, 44); f.BackgroundColor3 = C.fond
	f.ZIndex = 80; f.Parent = gui; U.coin(f, 22); U.contour(f, 3)
	U.texte(f, { Text = t, Size = UDim2.new(1, -20, 1, -10), Position = UDim2.fromOffset(10, 5), ZIndex = 81 })
	U.pop(f, 0.8); task.delay(2.6, function() f:Destroy() end)
end
local function acheter(cle)
	local r = Demande:InvokeServer("acheter", cle)
	if r and r.msg then petitMessage(r.msg) end
	if r and r.simule then petitMessage("🧪 Achat simulé (test dans Studio)") end
end
local function acheterPasse(cle)
	local r = Demande:InvokeServer("acheterPasse", cle)
	if r and r.msg then petitMessage(r.msg) end
end
local function prixRobux(parent, robux, coul, props)
	local b = U.bouton(parent, "", coul or C.vert, props)
	U.emoji(b, U.ROBUX, { Size = UDim2.fromOffset(30, 30), Position = UDim2.new(0, 10, 0.5, -15), ZIndex = (props and props.ZIndex or 7) + 2, TextColor3 = C.blanc })
	U.titre(b, { Text = tostring(robux), Size = UDim2.new(1, -54, 1, -14), Position = UDim2.fromOffset(44, 7), ZIndex = (props and props.ZIndex or 7) + 2 }, 2.5)
	return b
end
local function trainee(id) for _, t in ipairs(CFG.TRAINEES) do if t.id == id then return t end end end
-- petite bande de couleurs pour montrer une traînée
local function apercuTrainee(parent, T, props)
	local f = Instance.new("Frame"); f.BackgroundColor3 = C.blanc; f.Size = UDim2.fromOffset(120, 22)
	for k, v in pairs(props or {}) do (f :: any)[k] = v end
	f.Parent = parent; U.coin(f, 11); U.contour(f, 2)
	local pts = {}
	for i, c in ipairs(T.couleurs) do table.insert(pts, ColorSequenceKeypoint.new((i - 1) / math.max(1, #T.couleurs - 1), c)) end
	if #pts == 1 then table.insert(pts, ColorSequenceKeypoint.new(1, T.couleurs[1])) end
	local g = Instance.new("UIGradient"); g.Color = ColorSequence.new(pts); g.Parent = f
	return f
end

---------------------------------------------------------------- 1. BOUTIQUE
local B = U.fenetre(gui, "boutique", "BOUTIQUE", "🛒", C.bleu, 1040, 640)
local bCorps = Instance.new("Frame"); bCorps.BackgroundTransparency = 1; bCorps.Size = UDim2.new(1, -150, 1, 0); bCorps.ZIndex = 7; bCorps.Parent = B.contenu
local bCote = Instance.new("Frame"); bCote.BackgroundTransparency = 1; bCote.AnchorPoint = Vector2.new(1, 0); bCote.Position = UDim2.fromScale(1, 0); bCote.Size = UDim2.new(0, 130, 1, 0)
bCote.ZIndex = 7; bCote.Parent = B.contenu
local bcl = Instance.new("UIListLayout"); bcl.Padding = UDim.new(0, 10); bcl.HorizontalAlignment = Enum.HorizontalAlignment.Center; bcl.Parent = bCote
local pagesB = {}
local function pageB(nom)
	local p = Instance.new("ScrollingFrame"); p.BackgroundTransparency = 1; p.Size = UDim2.fromScale(1, 1); p.ScrollBarThickness = 6; p.CanvasSize = UDim2.new()
	p.AutomaticCanvasSize = Enum.AutomaticSize.Y; p.Visible = false; p.ZIndex = 7; p.Parent = bCorps
	pagesB[nom] = p
	return p
end
local function montrerPageB(nom) for k, p in pairs(pagesB) do p.Visible = k == nom end end
for _, o in ipairs({ { "offres", "📅", "OFFRES" }, { "pieces", "🪙", "PIÈCES" }, { "passes", "⭐", "PASSES" }, { "codes", "🎟️", "CODES" } }) do
	local b = Instance.new("TextButton"); b.BackgroundTransparency = 1; b.Text = ""; b.Size = UDim2.fromOffset(120, 110); b.ZIndex = 8; b.Parent = bCote
	U.emoji(b, o[2], { Size = UDim2.fromOffset(74, 74), AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 0), ZIndex = 9 })
	U.titre(b, { Text = o[3], Size = UDim2.new(1, 0, 0, 28), Position = UDim2.new(0, 0, 1, -30), ZIndex = 9 }, 3)
	b.MouseButton1Click:Connect(function() montrerPageB(o[1]) end)
end

-- carte d'offre (fond coloré, titre, gros emoji, bouton prix)
local function carteOffre(parent, titre, coul, emojis, sous, robux, quand, props)
	local c = Instance.new("Frame"); c.BackgroundColor3 = coul; c.ZIndex = 8
	for k, v in pairs(props or {}) do (c :: any)[k] = v end
	c.Parent = parent; U.coin(c, 16); U.contour(c, 4)
	U.degrade(c, U.plusPale(coul, 0.25), U.plusFonce(coul, 0.8), 30)
	U.titre(c, { Text = titre, Size = UDim2.new(1, -20, 0, 38), Position = UDim2.fromOffset(12, 8), TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 9 }, 3)
	local st = U.texte(c, { Text = sous or "", Size = UDim2.new(0.7, 0, 0, 22), Position = UDim2.fromOffset(14, 48), TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 9, TextColor3 = U.rgb(255, 250, 200) }, 2)
	U.emoji(c, emojis, { Size = UDim2.new(1, -20, 0.4, 0), Position = UDim2.new(0, 10, 0, 74), ZIndex = 9 })
	local b = prixRobux(c, robux, C.vert, { AnchorPoint = Vector2.new(1, 1), Position = UDim2.new(1, -12, 1, -12), Size = UDim2.fromOffset(132, 50), ZIndex = 10 })
	b.MouseButton1Click:Connect(quand)
	return c, st
end
local pOffres = pageB("offres")
local olay = Instance.new("UIListLayout"); olay.Padding = UDim.new(0, 12); olay.SortOrder = Enum.SortOrder.LayoutOrder; olay.Parent = pOffres
local rangee1 = Instance.new("Frame"); rangee1.BackgroundTransparency = 1; rangee1.Size = UDim2.new(1, -12, 0, 260); rangee1.LayoutOrder = 1; rangee1.ZIndex = 8; rangee1.Parent = pOffres
local r1l = Instance.new("UIListLayout"); r1l.FillDirection = Enum.FillDirection.Horizontal; r1l.Padding = UDim.new(0, 12); r1l.Parent = rangee1
local PR = CFG.PRODUITS
local _, minuterieJour = carteOffre(rangee1, "OFFRE DU JOUR", C.turquoise, "🎁🎁", "NOUVEAU DANS 00:00:00", PR.offreJour.robux, function() acheter("offreJour") end, { Size = UDim2.new(0.31, 0, 1, 0) })
carteOffre(rangee1, "PACK DE TRAÎNÉES", C.rose, "🍁⚜️🧀", "3 NOUVELLES TRAÎNÉES", PR.packTrainees.robux, function() acheter("packTrainees") end, { Size = UDim2.new(0.31, 0, 1, 0) })
local mega, minuterieMega = carteOffre(rangee1, "MÉGA OFFRE", C.violet, "🎁🎁🎁🎁☕", "NOUVEAU DANS 00:00:00", PR.offreMega.robux, function() acheter("offreMega") end, { Size = UDim2.new(0.36, 0, 1, 0) })
local tagMega = Instance.new("Frame"); tagMega.AnchorPoint = Vector2.new(0, 1); tagMega.Position = UDim2.new(0, 8, 1, -18); tagMega.Size = UDim2.fromOffset(132, 32); tagMega.Rotation = -5
tagMega.BackgroundColor3 = C.jaune; tagMega.ZIndex = 11; tagMega.Parent = mega; U.coin(tagMega, 8); U.contour(tagMega, 3)
U.titre(tagMega, { Text = "MEILLEUR PRIX!", Size = UDim2.new(1, -10, 1, -8), Position = UDim2.fromOffset(5, 4), TextColor3 = C.noir, ZIndex = 12 }, 0)
-- GAGNE PLUS : boosts 2X
local etiq = Instance.new("Frame"); etiq.Size = UDim2.fromOffset(240, 40); etiq.BackgroundColor3 = C.noir; etiq.LayoutOrder = 2; etiq.ZIndex = 8; etiq.Parent = pOffres
U.coin(etiq, 6); U.contour(etiq, 2, C.blanc)
U.titre(etiq, { Text = "GAGNE PLUS", Size = UDim2.new(1, -20, 1, -10), Position = UDim2.fromOffset(10, 5), ZIndex = 9 }, 0)
local rangee2 = Instance.new("Frame"); rangee2.BackgroundTransparency = 1; rangee2.Size = UDim2.new(1, -12, 0, 250); rangee2.LayoutOrder = 3; rangee2.ZIndex = 8; rangee2.Parent = pOffres
local r2l = Instance.new("UIListLayout"); r2l.FillDirection = Enum.FillDirection.Horizontal; r2l.Padding = UDim.new(0, 12); r2l.Parent = rangee2
local actifs = {}
local function carteBoost(quoi, titre, emoji, coul, sous)
	local c = Instance.new("Frame"); c.Size = UDim2.new(0.49, 0, 1, 0); c.BackgroundColor3 = coul; c.ZIndex = 8; c.Parent = rangee2
	U.coin(c, 16); U.contour(c, 4); U.degrade(c, U.plusPale(coul, 0.2), U.plusFonce(coul, 0.75))
	local act = Instance.new("Frame"); act.Position = UDim2.fromOffset(-6, -14); act.Size = UDim2.fromOffset(170, 32); act.Rotation = -3; act.BackgroundColor3 = U.rgb(120, 240, 120)
	act.ZIndex = 11; act.Visible = false; act.Parent = c; U.contour(act, 2)
	local actT = U.titre(act, { Text = "ACTIF 00:00", Size = UDim2.new(1, -10, 1, -6), Position = UDim2.fromOffset(5, 3), TextColor3 = C.noir, ZIndex = 12 }, 0)
	actifs[quoi] = { act, actT }
	U.emoji(c, emoji, { Size = UDim2.fromOffset(100, 100), Position = UDim2.fromOffset(14, 26), ZIndex = 9 })
	U.titre(c, { Text = titre, Size = UDim2.new(1, -140, 0, 40), Position = UDim2.fromOffset(124, 20), TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 9 }, 3)
	U.texte(c, { Text = sous, Size = UDim2.new(1, -140, 0, 20), Position = UDim2.fromOffset(124, 60), TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 9 }, 2)
	local serveur = false
	local pourMoi = U.bouton(c, "POUR MOI", C.blanc, { Size = UDim2.fromOffset(130, 34), Position = UDim2.fromOffset(124, 88), ZIndex = 10 })
	local pourTous = U.bouton(c, "TOUT LE SERVEUR", C.noir, { Size = UDim2.fromOffset(170, 34), Position = UDim2.fromOffset(262, 88), ZIndex = 10 })
	pourMoi:FindFirstChildOfClass("TextLabel").TextColor3 = C.noir
	local prixT = {}
	local function majPrix()
		pourMoi.BackgroundColor3 = serveur and C.noir or C.blanc; pourMoi:FindFirstChildOfClass("TextLabel").TextColor3 = serveur and C.blanc or C.noir
		pourTous.BackgroundColor3 = serveur and C.blanc or C.noir; pourTous:FindFirstChildOfClass("TextLabel").TextColor3 = serveur and C.noir or C.blanc
		for _, e in ipairs(prixT) do e.t.Text = tostring(PR[e.cle(serveur)].robux) end
	end
	pourMoi.MouseButton1Click:Connect(function() serveur = false; majPrix() end)
	pourTous.MouseButton1Click:Connect(function() serveur = true; majPrix() end)
	for i, m in ipairs({ 15, 30, 60 }) do
		local x = (i - 1) / 3
		U.titre(c, { Text = m == 60 and "1 HEURE" or (m .. " MIN"), Size = UDim2.new(1 / 3, -16, 0, 26), Position = UDim2.new(x, 8, 0, 134), ZIndex = 9 }, 2.5)
		local cle = function(srv)
			if quoi == "pieces" then return (srv and "serveurPieces" or "pieces") .. m end
			return (srv and "serveurXp" or "xp") .. m
		end
		local b = prixRobux(c, PR[cle(false)].robux, C.vert, { Size = UDim2.new(1 / 3, -16, 0, 54), Position = UDim2.new(x, 8, 0, 168), ZIndex = 10 })
		local t = b:FindFirstChildWhichIsA("TextLabel", false)
		for _, o in ipairs(b:GetChildren()) do if o:IsA("TextLabel") and o.Font == U.TITRE then t = o end end
		table.insert(prixT, { t = t, cle = cle })
		b.MouseButton1Click:Connect(function() acheter(cle(serveur)) end)
	end
	majPrix()
end
carteBoost("pieces", "2X PIÈCES", "🪙", U.rgb(60, 150, 90), "S'ADDITIONNE AU PASSE 2X PIÈCES")
carteBoost("xp", "2X XP", "⭐", U.rgb(190, 60, 90), "S'ADDITIONNE AU VIP")
-- PIÈCES + CHOCOLATS
local pPieces = pageB("pieces")
local pgl = Instance.new("UIGridLayout"); pgl.CellSize = UDim2.new(0.31, 0, 0, 250); pgl.CellPadding = UDim2.fromOffset(12, 14); pgl.Parent = pPieces
carteOffre(pPieces, "SAC DE PIÈCES", C.jaune, "💰", "1 000 PIÈCES", PR.piecesP.robux, function() acheter("piecesP") end)
carteOffre(pPieces, "COFFRE", C.orange, "🪙🪙🪙", "5 000 PIÈCES", PR.piecesM.robux, function() acheter("piecesM") end)
carteOffre(pPieces, "BANQUE DE SAINT-T", C.rouge, "🏦", "15 000 PIÈCES", PR.piecesG.robux, function() acheter("piecesG") end)
carteOffre(pPieces, "1 CHOCOLAT CHAUD", U.rgb(150, 90, 60), "☕", "UNE DEUXIÈME CHANCE", PR.chocolat1.robux, function() acheter("chocolat1") end)
carteOffre(pPieces, "5 CHOCOLATS", U.rgb(120, 70, 50), "☕☕☕", "5 DEUXIÈMES CHANCES", PR.chocolat5.robux, function() acheter("chocolat5") end)
carteOffre(pPieces, "TOUR PREMIUM", C.rose, "🎡", "1 TOUR DE ROUE PREMIUM", PR.rouePremium.robux, function() acheter("rouePremium") end)
-- PASSES
local pPasses = pageB("passes")
local ppl = Instance.new("UIGridLayout"); ppl.CellSize = UDim2.new(0.31, 0, 0, 300); ppl.CellPadding = UDim2.fromOffset(12, 14); ppl.Parent = pPasses
local passesAffiches = {}
for _, p in ipairs({ { "double", "2X PIÈCES", "🪙", C.jaune }, { "doubleRoue", "DOUBLE TOUR", "🎡", C.rose }, { "vip", "VIP", "👑", C.violet } }) do
	local pa = CFG.PASSES[p[1]]
	local c, st = carteOffre(pPasses, p[2], p[4], p[3], "", pa.robux, function() acheterPasse(p[1]) end)
	st.Size = UDim2.new(1, -24, 0, 50); st.Text = string.upper(pa.nom); st.TextWrapped = true
	local deja = Instance.new("Frame"); deja.Size = UDim2.fromScale(1, 1); deja.BackgroundColor3 = C.noir; deja.BackgroundTransparency = 0.45; deja.ZIndex = 12; deja.Visible = false; deja.Parent = c
	U.coin(deja, 16); U.titre(deja, { Text = "✅ À TOI!", Size = UDim2.new(1, -20, 0, 50), Position = UDim2.new(0, 10, 0.5, -25), ZIndex = 13 }, 3)
	passesAffiches[p[1]] = deja
end
-- CODES
local pCodes = pageB("codes")
U.titre(pCodes, { Text = "🎟️ ENTRE UN CODE", Size = UDim2.new(1, -20, 0, 60), Position = UDim2.fromOffset(10, 40), ZIndex = 8 }, 4)
U.texte(pCodes, { Text = "Les codes sont donnés pendant les lives TikTok de Saint-Tabarnouche!", Size = UDim2.new(1, -40, 0, 30), Position = UDim2.fromOffset(20, 104), ZIndex = 8 }, 2)
local boite = Instance.new("TextBox"); boite.Size = UDim2.new(0.6, 0, 0, 70); boite.Position = UDim2.new(0.2, 0, 0, 160); boite.BackgroundColor3 = C.blanc; boite.PlaceholderText = "TON CODE ICI"
boite.Text = ""; boite.Font = U.TITRE; boite.TextScaled = true; boite.TextColor3 = C.noir; boite.ClearTextOnFocus = false; boite.ZIndex = 9; boite.Parent = pCodes
U.coin(boite, 14); U.contour(boite, 4)
local bCode = U.bouton(pCodes, "UTILISER", C.vert, { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 252), Size = UDim2.fromOffset(240, 64), ZIndex = 9 }, U.TITRE)
bCode.MouseButton1Click:Connect(function()
	local r = Demande:InvokeServer("code", boite.Text)
	if r and r.ok then U.recompense(gui, "CODE ACCEPTÉ!", r.lignes, C.vert); boite.Text = "" else petitMessage("❌ " .. ((r and r.msg) or "Code invalide")) end
end)
B.surOuvrir = function() montrerPageB("offres") end
montrerPageB("offres")

---------------------------------------------------------------- 2. ROUE DU JOUR
local W = U.fenetre(gui, "roue", "ROUE DU JOUR", "🎡", C.rouge, 960, 600)
local RAYON = 230
local roueCadre = Instance.new("Frame"); roueCadre.BackgroundTransparency = 1; roueCadre.Size = UDim2.fromOffset(RAYON * 2 + 20, RAYON * 2 + 20); roueCadre.Position = UDim2.fromOffset(10, 4)
roueCadre.ZIndex = 7; roueCadre.Parent = W.contenu
local bord = Instance.new("Frame"); bord.AnchorPoint = Vector2.new(0.5, 0.5); bord.Position = UDim2.fromScale(0.5, 0.5); bord.Size = UDim2.fromOffset(RAYON * 2 + 20, RAYON * 2 + 20)
bord.BackgroundColor3 = U.rgb(40, 24, 40); bord.ZIndex = 7; bord.Parent = roueCadre; U.coin(bord, RAYON + 10); U.contour(bord, 4)
local disque = Instance.new("Frame"); disque.Name = "Disque"; disque.AnchorPoint = Vector2.new(0.5, 0.5); disque.Position = UDim2.fromScale(0.5, 0.5); disque.Size = UDim2.fromOffset(RAYON * 2, RAYON * 2)
disque.BackgroundColor3 = C.blanc; disque.ZIndex = 8; disque.Parent = roueCadre; U.coin(disque, RAYON); disque.ClipsDescendants = false
local segFrames, segTextes = {}, {}
local function rayonFrame(angle, z)
	local h = Instance.new("Frame"); h.BackgroundTransparency = 1; h.AnchorPoint = Vector2.new(0.5, 0.5); h.Position = UDim2.fromScale(0.5, 0.5)
	h.Size = UDim2.fromOffset(RAYON * 0.105, RAYON * 2 - 8); h.Rotation = angle; h.ZIndex = z; h.Parent = disque
	return h
end
-- 8 pointes faites de fines lamelles (l'interface Roblox ne sait pas dessiner des pointes de tarte)
for i = 1, 8 do
	segFrames[i] = {}
	for k = 0, 9 do
		local h = rayonFrame((i - 1) * 45 + k * 4.5 + 2.25, 8)
		local barre = Instance.new("Frame"); barre.BorderSizePixel = 0; barre.Size = UDim2.new(1, 0, 0.5, 0); barre.ZIndex = 8; barre.Parent = h
		table.insert(segFrames[i], barre)
	end
	local h = rayonFrame((i - 0.5) * 45, 10)
	h.Size = UDim2.fromOffset(110, RAYON * 2)
	local ico = U.emoji(h, "🪙", { Size = UDim2.fromOffset(62, 62), AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 22), ZIndex = 11 })
	local t = U.titre(h, { Text = "", Size = UDim2.fromOffset(110, 34), AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 88), ZIndex = 11 }, 3)
	segTextes[i] = { ico = ico, t = t }
end
-- clous autour de la roue
for i = 0, 15 do
	local a = math.rad(i * 22.5)
	local cl = Instance.new("Frame"); cl.AnchorPoint = Vector2.new(0.5, 0.5); cl.Size = UDim2.fromOffset(14, 14); cl.BackgroundColor3 = C.blanc
	cl.Position = UDim2.new(0.5, math.sin(a) * (RAYON + 1), 0.5, -math.cos(a) * (RAYON + 1)); cl.ZIndex = 12; cl.Parent = disque; U.coin(cl, 7); U.contour(cl, 2)
end
local centre = Instance.new("Frame"); centre.AnchorPoint = Vector2.new(0.5, 0.5); centre.Position = UDim2.fromScale(0.5, 0.5); centre.Size = UDim2.fromOffset(74, 74)
centre.BackgroundColor3 = C.blanc; centre.ZIndex = 13; centre.Parent = roueCadre; U.coin(centre, 37); U.contour(centre, 4)
U.emoji(centre, "⚜️", { Size = UDim2.new(1, -16, 1, -16), Position = UDim2.fromOffset(8, 8), ZIndex = 14 })
local fleche = U.titre(roueCadre, { Text = "▼", Size = UDim2.fromOffset(64, 64), AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, -26), TextColor3 = C.blanc, ZIndex = 15 }, 4)
local modeRoue = "quotidienne"
local function dessinerRoue()
	local liste = modeRoue == "premium" and CFG.ROUE_PREMIUM or CFG.ROUE
	for i, e in ipairs(liste) do
		for _, b in ipairs(segFrames[i]) do b.BackgroundColor3 = e.couleur end
		segTextes[i].t.Text = e.texte
		segTextes[i].ico.Text = (e.type == "pieces" and "🪙") or (e.type == "caisse" and "🎁") or (e.type == "chocolat" and "☕") or (e.type == "clochettes" and "🔔") or "✨"
	end
end
-- panneau de droite
local droite = Instance.new("Frame"); droite.BackgroundTransparency = 1; droite.Position = UDim2.fromOffset(RAYON * 2 + 50, 0); droite.Size = UDim2.new(1, -(RAYON * 2 + 50), 1, 0); droite.ZIndex = 7; droite.Parent = W.contenu
local choisirMode = U.onglets(droite, { { id = "quotidienne", texte = "QUOTIDIENNE", largeur = 160 }, { id = "premium", texte = "PREMIUM", largeur = 140 } }, function(id) modeRoue = id; dessinerRoue(); task.defer(function() if W.maj then W.maj() end end) end)
local rTitre = U.titre(droite, { Text = "ROUE DU JOUR", Size = UDim2.new(1, 0, 0, 52), Position = UDim2.fromOffset(0, 60), TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 8 }, 4)
local rSous = U.titre(droite, { Text = "UN TOUR GRATUIT CHAQUE JOUR", Size = UDim2.new(1, 0, 0, 30), Position = UDim2.fromOffset(0, 112), TextXAlignment = Enum.TextXAlignment.Left, TextColor3 = U.rgb(255, 210, 160), ZIndex = 8 }, 3)
local bDetails = U.bouton(droite, "CHANCES", C.fond2, { AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -4, 0, 150), Size = UDim2.fromOffset(140, 38), ZIndex = 8 })
local bDouble = U.bouton(droite, "", C.rose, { Position = UDim2.fromOffset(0, 204), Size = UDim2.new(1, -4, 0, 100), ZIndex = 8 })
U.emoji(bDouble, "🎡🎡", { Size = UDim2.fromOffset(110, 70), Position = UDim2.fromOffset(8, 14), ZIndex = 10 })
U.titre(bDouble, { Text = "x2", Size = UDim2.fromOffset(70, 60), Position = UDim2.fromOffset(118, 18), ZIndex = 10 }, 4)
U.titre(bDouble, { Text = "DOUBLE TOUR", Size = UDim2.new(1, -200, 0, 32), Position = UDim2.fromOffset(192, 14), TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 10 }, 3)
U.texte(bDouble, { Text = "2 TOURS GRATUITS PAR JOUR · " .. U.ROBUX .. " " .. CFG.PASSES.doubleRoue.robux, Size = UDim2.new(1, -200, 0, 40), Position = UDim2.fromOffset(192, 48), TextXAlignment = Enum.TextXAlignment.Left, TextWrapped = true, ZIndex = 10 }, 2)
bDouble.MouseButton1Click:Connect(function() acheterPasse("doubleRoue") end)
local bTourner, bTournerT = U.bouton(droite, "TOURNE GRATUIT!", C.vert, { Position = UDim2.fromOffset(0, 330), Size = UDim2.new(1, -4, 0, 96), ZIndex = 8 }, U.TITRE)
local tourne = false
local rotationRoue = 0
function W.maj()
	if modeRoue == "premium" then
		rTitre.Text = "ROUE PREMIUM"; rSous.Text = "DES PRIX ÉNORMES · TRAÎNÉES LÉGENDAIRES"
		bDouble.Visible = false
		bTournerT.Text = (D.toursPremium or 0) > 0 and ("TOURNE! (x" .. D.toursPremium .. ")") or ("1 TOUR  " .. U.ROBUX .. " " .. CFG.PRODUITS.rouePremium.robux)
		bTourner.BackgroundColor3 = C.violet
	else
		rTitre.Text = "ROUE DU JOUR"; rSous.Text = "UN TOUR GRATUIT CHAQUE JOUR"
		bDouble.Visible = joueur:GetAttribute("Passe_doubleRoue") ~= true
		local n = D.rouesRestantes or 0
		bTourner.BackgroundColor3 = n > 0 and C.vert or C.gris
		bTournerT.Text = n > 0 and ("TOURNE GRATUIT!" .. (n > 1 and (" (x" .. n .. ")") or "")) or ("REVIENS DANS " .. U.temps((D.avantMinuit or 0) - (os.clock() - recuA)))
	end
end
table.insert(quandDonnees, function() if W.cadre.Visible and not tourne then W.maj() end end)
bDetails.MouseButton1Click:Connect(function()
	local liste = modeRoue == "premium" and CFG.ROUE_PREMIUM or CFG.ROUE
	local total = 0; for _, e in ipairs(liste) do total += e.poids end
	local lignes = {}
	for _, e in ipairs(liste) do table.insert(lignes, e.texte .. " : " .. string.format("%.1f", e.poids / total * 100) .. " %") end
	U.recompense(gui, "LES CHANCES", lignes, C.fond3)
end)
bTourner.MouseButton1Click:Connect(function()
	if tourne then return end
	if modeRoue == "premium" and (D.toursPremium or 0) <= 0 then acheter("rouePremium"); return end
	if modeRoue ~= "premium" and (D.rouesRestantes or 0) <= 0 then petitMessage("⏰ Reviens demain pour un autre tour gratuit!"); return end
	tourne = true
	local r = Demande:InvokeServer("roue", modeRoue)
	if not r or not r.ok then tourne = false; petitMessage((r and r.msg) or "Oups!"); return end
	-- la pointe gagnante finit en haut, sous la flèche
	local cible = rotationRoue - (rotationRoue % 360) + 360 * 6 + (360 - (r.index - 0.5) * 45) + math.random(-14, 14)
	rotationRoue = cible
	local tw = TweenService:Create(disque, TweenInfo.new(4.2, Enum.EasingStyle.Quart, Enum.EasingDirection.Out), { Rotation = cible })
	tw:Play()
	-- la flèche « clique »
	task.spawn(function()
		while tourne do fleche.Rotation = math.random(-14, 14); task.wait(0.06) end
		fleche.Rotation = 0
	end)
	tw.Completed:Wait()
	tourne = false
	U.recompense(gui, "T'AS GAGNÉ!", { r.texte }, C.rouge)
	W.maj()
end)
W.surOuvrir = function() choisirMode(modeRoue); dessinerRoue(); W.maj() end
dessinerRoue()

---------------------------------------------------------------- 3. CALENDRIER DE L'AVENT + BOUTIQUE DES CLOCHETTES
local K = U.fenetre(gui, "calendrier", "NOËL À SAINT-T", "🎄", U.rgb(210, 50, 60), 1040, 640)
local clochPill = Instance.new("Frame"); clochPill.AnchorPoint = Vector2.new(1, 0); clochPill.Position = UDim2.new(1, -80, 0, 14); clochPill.Size = UDim2.fromOffset(180, 46)
clochPill.BackgroundColor3 = U.rgb(180, 40, 50); clochPill.ZIndex = 13; clochPill.Parent = K.cadre; U.coin(clochPill, 23); U.contour(clochPill, 3)
U.emoji(clochPill, "🔔", { Size = UDim2.fromOffset(50, 50), Position = UDim2.fromOffset(-8, -2), ZIndex = 14 })
local clochPillT = U.titre(clochPill, { Text = "0", Size = UDim2.new(1, -60, 1, -10), Position = UDim2.fromOffset(46, 5), TextXAlignment = Enum.TextXAlignment.Right, ZIndex = 14 }, 3)
local kPages = {}
local choisirK = U.onglets(K.contenu, { { id = "cal", texte = "CALENDRIER", largeur = 170 }, { id = "cloch", texte = "BOUTIQUE DES CLOCHETTES", largeur = 300 } }, function(id)
	for k, p in pairs(kPages) do p.Visible = k == id end
end)
local pCal = Instance.new("Frame"); pCal.BackgroundTransparency = 1; pCal.Position = UDim2.fromOffset(0, 50); pCal.Size = UDim2.new(1, 0, 1, -50); pCal.ZIndex = 7; pCal.Parent = K.contenu; kPages.cal = pCal
local pCloch = Instance.new("ScrollingFrame"); pCloch.BackgroundTransparency = 1; pCloch.Position = UDim2.fromOffset(0, 50); pCloch.Size = UDim2.new(1, 0, 1, -50); pCloch.ZIndex = 7
pCloch.ScrollBarThickness = 6; pCloch.AutomaticCanvasSize = Enum.AutomaticSize.Y; pCloch.CanvasSize = UDim2.new(); pCloch.Visible = false; pCloch.Parent = K.contenu; kPages.cloch = pCloch
-- la maison-calendrier
local maisonCal = Instance.new("Frame"); maisonCal.Size = UDim2.new(0.74, 0, 1, 0); maisonCal.BackgroundColor3 = U.rgb(150, 82, 50); maisonCal.ZIndex = 7; maisonCal.Parent = pCal
U.coin(maisonCal, 12); U.contour(maisonCal, 4)
U.degrade(maisonCal, U.rgb(170, 96, 58), U.rgb(120, 64, 40))
U.neige(maisonCal, 9)
for i = 0, 22 do
	local l = Instance.new("Frame"); l.Size = UDim2.fromOffset(10, 14); l.Position = UDim2.new(i / 23, 6, 0, 16 + (i % 2) * 4); l.BackgroundColor3 = ({ C.rouge, C.vert, C.jaune, C.bleu })[i % 4 + 1]
	l.ZIndex = 10; l.Parent = maisonCal; U.coin(l, 5)
end
local grilleCal = Instance.new("Frame"); grilleCal.BackgroundTransparency = 1; grilleCal.Position = UDim2.fromOffset(14, 40); grilleCal.Size = UDim2.new(1, -28, 1, -50); grilleCal.ZIndex = 8; grilleCal.Parent = maisonCal
local COULEURS_CASES = { U.rgb(60, 130, 230), U.rgb(140, 70, 220), U.rgb(50, 160, 80), U.rgb(240, 190, 40), U.rgb(220, 50, 60) }
local DECOS = { "❄️", "🎀", "⭐", "🔔", "🎁" }
local cases = {}
local function caseCal(n, col, rang, largeurCol, hauteurRang)
	local b = Instance.new("TextButton"); b.AutoButtonColor = false; b.Text = ""; b.ZIndex = 9
	b.Size = UDim2.new(largeurCol, -8, hauteurRang, -8); b.Position = UDim2.new(col * largeurCol, 4, rang * hauteurRang, 4)
	local coul = COULEURS_CASES[n % 5 + 1]
	b.BackgroundColor3 = coul; b.Parent = grilleCal; U.coin(b, 10); U.contour(b, 3)
	U.ombrage(b)
	local neigeC = Instance.new("Frame"); neigeC.BackgroundColor3 = C.neige; neigeC.Size = UDim2.new(1, 4, 0, 10); neigeC.Position = UDim2.fromOffset(-2, -3); neigeC.ZIndex = 10; neigeC.Parent = b; U.coin(neigeC, 5)
	local deco = U.emoji(b, DECOS[n % 5 + 1], { Size = UDim2.new(0.55, 0, 0.55, 0), Position = UDim2.fromScale(0.04, 0.08), ZIndex = 10, TextTransparency = 0.35 })
	local t = U.titre(b, { Text = tostring(n), Size = UDim2.new(0.8, 0, 0.6, 0), Position = UDim2.fromScale(0.1, 0.22), ZIndex = 11 }, 4)
	local etat = U.emoji(b, "", { Size = UDim2.new(0.5, 0, 0.5, 0), AnchorPoint = Vector2.new(1, 1), Position = UDim2.fromScale(1.05, 1.08), ZIndex = 12 })
	local sc = Instance.new("UIScale"); sc.Parent = b
	cases[n] = { b = b, t = t, etat = etat, deco = deco, sc = sc, coul = coul }
	b.MouseButton1Click:Connect(function()
		local r = Demande:InvokeServer("calendrier", n)
		if r and r.ok then
			U.tween(sc, 0.12, { Scale = 1.25 }); task.delay(0.13, function() U.tween(sc, 0.25, { Scale = 1 }, Enum.EasingStyle.Back) end)
			U.recompense(gui, "CASE " .. n .. "!", { r.texte }, C.vert)
		elseif r and r.msg then petitMessage("🔒 " .. r.msg) end
	end)
end
-- 7 colonnes : 3 + (milieu : étoile, grosse case 25, porte) + 3
local LC, HR = 1 / 7, 1 / 4
local k = 1
for rang = 0, 3 do
	for _, col in ipairs({ 0, 1, 2, 4, 5, 6 }) do
		caseCal(CFG.ORDRE_CASES[k], col, rang, LC, HR); k += 1
	end
end
local etoile = Instance.new("Frame"); etoile.AnchorPoint = Vector2.new(0.5, 0.5); etoile.Position = UDim2.fromScale(3.5 * LC, 0.5 * HR); etoile.Size = UDim2.fromOffset(84, 84)
etoile.BackgroundColor3 = U.rgb(60, 40, 90); etoile.ZIndex = 9; etoile.Parent = grilleCal; U.coin(etoile, 42); U.contour(etoile, 4, U.rgb(220, 200, 230))
U.emoji(etoile, "⭐", { Size = UDim2.new(1, -16, 1, -16), Position = UDim2.fromOffset(8, 8), ZIndex = 10 })
do
	local b = Instance.new("TextButton"); b.AutoButtonColor = false; b.Text = ""; b.ZIndex = 9
	b.Size = UDim2.new(LC, 10, 2 * HR, -8); b.Position = UDim2.new(3 * LC, -5, HR, 4); b.BackgroundColor3 = C.vert; b.Parent = grilleCal
	U.coin(b, 12); U.contour(b, 4); U.ombrage(b)
	local rub1 = Instance.new("Frame"); rub1.BackgroundColor3 = C.rouge; rub1.Size = UDim2.new(0, 14, 1, 0); rub1.Position = UDim2.new(0.5, -7, 0, 0); rub1.ZIndex = 10; rub1.Parent = b
	local rub2 = Instance.new("Frame"); rub2.BackgroundColor3 = C.rouge; rub2.Size = UDim2.new(1, 0, 0, 14); rub2.Position = UDim2.new(0, 0, 0.5, -7); rub2.ZIndex = 10; rub2.Parent = b
	local neigeC = Instance.new("Frame"); neigeC.BackgroundColor3 = C.neige; neigeC.Size = UDim2.new(1, 6, 0, 16); neigeC.Position = UDim2.fromOffset(-3, -5); neigeC.ZIndex = 11; neigeC.Parent = b; U.coin(neigeC, 8)
	local t = U.titre(b, { Text = "25", Size = UDim2.new(0.9, 0, 0.4, 0), Position = UDim2.fromScale(0.05, 0.3), ZIndex = 12 }, 5)
	local etat = U.emoji(b, "", { Size = UDim2.new(0.5, 0, 0.3, 0), AnchorPoint = Vector2.new(1, 1), Position = UDim2.fromScale(1, 1), ZIndex = 12 })
	local sc = Instance.new("UIScale"); sc.Parent = b
	cases[25] = { b = b, t = t, etat = etat, sc = sc, coul = C.vert }
	b.MouseButton1Click:Connect(function()
		local r = Demande:InvokeServer("calendrier", 25)
		if r and r.ok then U.recompense(gui, "JOYEUX NOËL! 🎄", { r.texte }, C.jaune) elseif r and r.msg then petitMessage("🔒 " .. r.msg) end
	end)
end
local porteC = Instance.new("Frame"); porteC.AnchorPoint = Vector2.new(0.5, 1); porteC.Position = UDim2.new(3.5 * LC, 0, 1, 0); porteC.Size = UDim2.new(LC, -14, HR, -6)
porteC.BackgroundColor3 = U.rgb(200, 40, 50); porteC.ZIndex = 9; porteC.Parent = grilleCal; U.coin(porteC, 10); U.contour(porteC, 3)
U.emoji(porteC, "🎄", { Size = UDim2.new(0.7, 0, 0.7, 0), Position = UDim2.fromScale(0.15, 0.1), ZIndex = 10 })
-- côté droit : cases à ouvrir + exclusivités + tout ouvrir
local kd = Instance.new("Frame"); kd.BackgroundColor3 = U.rgb(60, 40, 110); kd.AnchorPoint = Vector2.new(1, 0); kd.Position = UDim2.fromScale(1, 0); kd.Size = UDim2.new(0.25, -6, 1, 0)
kd.ZIndex = 7; kd.Parent = pCal; U.coin(kd, 12); U.contour(kd, 3)
U.titre(kd, { Text = "CASES À OUVRIR", Size = UDim2.new(1, -12, 0, 30), Position = UDim2.fromOffset(6, 8), ZIndex = 8 }, 2.5)
local aOuvrirF = Instance.new("Frame"); aOuvrirF.AnchorPoint = Vector2.new(0.5, 0); aOuvrirF.Position = UDim2.new(0.5, 0, 0, 40); aOuvrirF.Size = UDim2.fromOffset(90, 54)
aOuvrirF.BackgroundColor3 = C.rouge; aOuvrirF.ZIndex = 8; aOuvrirF.Parent = kd; U.coin(aOuvrirF, 12); U.contour(aOuvrirF, 3)
local aOuvrirT = U.titre(aOuvrirF, { Text = "0", Size = UDim2.new(1, -10, 1, -10), Position = UDim2.fromOffset(5, 5), ZIndex = 9 }, 3)
local excl = Instance.new("Frame"); excl.Position = UDim2.fromOffset(8, 104); excl.Size = UDim2.new(1, -16, 0, 160); excl.BackgroundColor3 = U.rgb(255, 235, 240); excl.ZIndex = 8; excl.Parent = kd
U.coin(excl, 10); U.contour(excl, 3)
U.texte(excl, { Text = "SEULEMENT DANS CE CALENDRIER", Size = UDim2.new(1, -10, 0, 22), Position = UDim2.fromOffset(5, 4), TextColor3 = C.noir, ZIndex = 9 }, 0)
local ey = 32
for jour, r in pairs(CFG.CALENDRIER) do
	if r.type == "trainee" then
		local T = trainee(r.id)
		if T then
			U.texte(excl, { Text = "Case " .. jour .. " : " .. T.nom, Size = UDim2.new(1, -16, 0, 18), Position = UDim2.fromOffset(8, ey), TextXAlignment = Enum.TextXAlignment.Left, TextColor3 = C.noir, ZIndex = 9 }, 0)
			apercuTrainee(excl, T, { Position = UDim2.fromOffset(8, ey + 20), Size = UDim2.new(1, -16, 0, 14), ZIndex = 9 })
			ey += 42
		end
	end
end
local toutF = Instance.new("Frame"); toutF.AnchorPoint = Vector2.new(0, 1); toutF.Position = UDim2.new(0, 8, 1, -8); toutF.Size = UDim2.new(1, -16, 0, 160); toutF.BackgroundColor3 = C.vert
toutF.ZIndex = 8; toutF.Parent = kd; U.coin(toutF, 12); U.contour(toutF, 3); U.degrade(toutF, U.rgb(90, 200, 120), U.rgb(30, 120, 70))
U.emoji(toutF, "🏠", { Size = UDim2.fromOffset(60, 60), Position = UDim2.fromOffset(6, 8), ZIndex = 9 })
U.titre(toutF, { Text = "OUVRE TOUTES LES CASES MAINTENANT", Size = UDim2.new(1, -76, 0, 60), Position = UDim2.fromOffset(70, 8), TextWrapped = true, ZIndex = 9 }, 2.5)
local bTout = prixRobux(toutF, CFG.PRODUITS.calendrierTout.robux, C.vert, { AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -10), Size = UDim2.new(1, -20, 0, 54), ZIndex = 10 })
bTout.MouseButton1Click:Connect(function() acheter("calendrierTout") end)
local function majCal()
	clochPillT.Text = U.fmt(D.clochettes or 0)
	aOuvrirT.Text = tostring(D.casesDispo or 0)
	local jc = D.jourCal or 0
	for n, c in pairs(cases) do
		local ouverte = D.cal and D.cal[tostring(n)]
		if ouverte then
			c.b.BackgroundColor3 = U.plusFonce(c.coul, 0.45); c.t.TextTransparency = 0.5; c.etat.Text = "✅"
		elseif n <= jc then
			c.b.BackgroundColor3 = c.coul; c.t.TextTransparency = 0; c.etat.Text = "✨"
		else
			c.b.BackgroundColor3 = U.plusFonce(c.coul, 0.75); c.t.TextTransparency = 0.2; c.etat.Text = "🔒"
		end
	end
end
-- les cases prêtes « respirent »
task.spawn(function()
	local a = 0
	while true do
		a += task.wait(0.05)
		if K.cadre.Visible then
			local jc = D.jourCal or 0
			for n, c in pairs(cases) do
				if not (D.cal and D.cal[tostring(n)]) and n <= jc then c.sc.Scale = 1 + math.sin(a * 5 + n) * 0.04 else c.sc.Scale = 1 end
			end
		end
	end
end)
-- boutique des clochettes
local cgl = Instance.new("UIGridLayout"); cgl.CellSize = UDim2.new(0.235, 0, 0, 200); cgl.CellPadding = UDim2.fromOffset(10, 12); cgl.SortOrder = Enum.SortOrder.LayoutOrder; cgl.Parent = pCloch
local cartesCloch = {}
for i, T in ipairs(CFG.TRAINEES) do
	if T.clochettes > 0 then
		local coulR = CFG.COULEUR_RARETE[T.rarete]
		local c = Instance.new("Frame"); c.BackgroundColor3 = U.plusFonce(coulR, 0.55); c.LayoutOrder = i; c.ZIndex = 8; c.Parent = pCloch
		U.coin(c, 14); U.contour(c, 3); U.degrade(c, U.plusFonce(coulR, 0.7), U.plusFonce(coulR, 0.35))
		U.titre(c, { Text = string.upper(T.nom), Size = UDim2.new(1, -12, 0, 30), Position = UDim2.fromOffset(6, 8), ZIndex = 9 }, 2.5)
		U.texte(c, { Text = string.upper(T.rarete), Size = UDim2.new(1, -12, 0, 18), Position = UDim2.fromOffset(6, 40), TextColor3 = coulR, ZIndex = 9 }, 2)
		apercuTrainee(c, T, { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 72), Size = UDim2.new(1, -30, 0, 34), Rotation = -6, ZIndex = 9 })
		local b, bt = U.bouton(c, "🔔 " .. T.clochettes, C.rouge, { AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -10), Size = UDim2.new(1, -20, 0, 48), ZIndex = 10 }, U.TITRE)
		b.MouseButton1Click:Connect(function()
			if D.trainees and D.trainees[T.id] then
				Demande:InvokeServer("equiper", T.id); petitMessage("✨ " .. T.nom .. " équipée!")
				return
			end
			local r = Demande:InvokeServer("acheterTrainee", T.id)
			if r and r.ok then U.recompense(gui, "NOUVELLE TRAÎNÉE!", { "✨ " .. T.nom }, coulR) elseif r and r.msg then petitMessage(r.msg) end
		end)
		cartesCloch[T.id] = { b = b, t = bt, prix = T.clochettes }
	end
end
local function majCloch()
	for id, c in pairs(cartesCloch) do
		local a = D.trainees and D.trainees[id]
		c.t.Text = a and (D.trainee == id and "ÉQUIPÉE ✔" or "ÉQUIPER") or ("🔔 " .. c.prix)
		c.b.BackgroundColor3 = a and C.vert or C.rouge
	end
end
K.surOuvrir = function() choisirK("cal"); majCal(); majCloch() end
table.insert(quandDonnees, function() if K.cadre.Visible then majCal(); majCloch() end end)

---------------------------------------------------------------- 4. MON SAC : caisses, traînées, stats
local S = U.fenetre(gui, "sac", "MON SAC", "🎒", C.vert, 980, 600)
local sPages = {}
local choisirS = U.onglets(S.contenu, { { id = "caisses", texte = "CAISSES", largeur = 150 }, { id = "trainees", texte = "TRAÎNÉES", largeur = 150 }, { id = "stats", texte = "MES STATS", largeur = 150 } }, function(id)
	for k2, p in pairs(sPages) do p.Visible = k2 == id end
end)
local function pageS(nom, scroll)
	local p = Instance.new(scroll and "ScrollingFrame" or "Frame"); p.BackgroundTransparency = 1; p.Position = UDim2.fromOffset(0, 50); p.Size = UDim2.new(1, 0, 1, -50); p.ZIndex = 7; p.Visible = false; p.Parent = S.contenu
	if scroll then (p :: any).ScrollBarThickness = 6; (p :: any).AutomaticCanvasSize = Enum.AutomaticSize.Y; (p :: any).CanvasSize = UDim2.new() end
	sPages[nom] = p
	return p
end
-- caisses
local pCaisses = pageS("caisses")
local caisseIco = U.emoji(pCaisses, "🎁", { Size = UDim2.fromOffset(220, 220), AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.3, 0, 0, 20), ZIndex = 8 })
local caisseN = U.titre(pCaisses, { Text = "x0", Size = UDim2.fromOffset(160, 60), AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.3, 0, 0, 240), ZIndex = 9 }, 4)
local bOuvrir = U.bouton(pCaisses, "OUVRIR!", C.jaune, { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.3, 0, 0, 316), Size = UDim2.fromOffset(260, 70), ZIndex = 9 }, U.TITRE)
local caisseInfo = U.texte(pCaisses, { Text = "Gagne des caisses avec les MISSIONS, la ROUE, le CALENDRIER et la BOUTIQUE.", Size = UDim2.new(0.4, 0, 0, 80), Position = UDim2.new(0.58, 0, 0, 30), TextWrapped = true, ZIndex = 8 }, 2)
local chances = U.texte(pCaisses, { Text = "", Size = UDim2.new(0.4, 0, 0, 260), Position = UDim2.new(0.58, 0, 0, 120), TextWrapped = true, TextXAlignment = Enum.TextXAlignment.Left, TextYAlignment = Enum.TextYAlignment.Top, TextScaled = false, TextSize = 20, ZIndex = 8 }, 2)
do
	local total = 0; for _, e in ipairs(CFG.CAISSE) do total += e.poids end
	local l = { "DANS UNE CAISSE :" }
	for _, e in ipairs(CFG.CAISSE) do
		local nom = (e.type == "pieces" and (e.n .. " pièces")) or (e.type == "chocolat" and "Chocolat chaud") or (e.type == "clochettes" and (e.n .. " clochettes")) or ("Traînée " .. e.rarete)
		table.insert(l, "• " .. nom .. " — " .. string.format("%.1f", e.poids / total * 100) .. " %")
	end
	chances.Text = table.concat(l, "\n")
end
local ouvre = false
bOuvrir.MouseButton1Click:Connect(function()
	if ouvre then return end
	if (D.caisses or 0) <= 0 then petitMessage("Pas de caisse! Fais tes missions 🎯"); return end
	ouvre = true
	for i = 1, 12 do caisseIco.Rotation = (i % 2 == 0) and 12 or -12; caisseIco.Size = UDim2.fromOffset(220 + i * 4, 220 + i * 4); task.wait(0.06) end
	caisseIco.Rotation = 0; caisseIco.Size = UDim2.fromOffset(220, 220)
	local r = Demande:InvokeServer("caisse")
	ouvre = false
	if r and r.ok then
		local coul = r.rarete and CFG.COULEUR_RARETE[r.rarete] or C.jaune
		U.recompense(gui, r.rarete and string.upper(r.rarete) .. "!" or "SURPRISE!", { r.texte }, coul)
	elseif r and r.msg then petitMessage(r.msg) end
end)
-- traînées
local pTr = pageS("trainees", true)
local tgl = Instance.new("UIGridLayout"); tgl.CellSize = UDim2.new(0.235, 0, 0, 180); tgl.CellPadding = UDim2.fromOffset(10, 12); tgl.SortOrder = Enum.SortOrder.LayoutOrder; tgl.Parent = pTr
local cartesTr = {}
for i, T in ipairs(CFG.TRAINEES) do
	local coulR = CFG.COULEUR_RARETE[T.rarete]
	local c = Instance.new("Frame"); c.BackgroundColor3 = U.plusFonce(coulR, 0.5); c.LayoutOrder = i; c.ZIndex = 8; c.Parent = pTr; U.coin(c, 14); U.contour(c, 3)
	U.titre(c, { Text = string.upper(T.nom), Size = UDim2.new(1, -12, 0, 28), Position = UDim2.fromOffset(6, 8), ZIndex = 9 }, 2.5)
	U.texte(c, { Text = string.upper(T.rarete), Size = UDim2.new(1, -12, 0, 16), Position = UDim2.fromOffset(6, 38), TextColor3 = coulR, ZIndex = 9 }, 2)
	apercuTrainee(c, T, { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 64), Size = UDim2.new(1, -30, 0, 30), Rotation = -6, ZIndex = 9 })
	local b, bt = U.bouton(c, "", C.vert, { AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -10), Size = UDim2.new(1, -20, 0, 44), ZIndex = 10 }, U.TITRE)
	local verrou = Instance.new("Frame"); verrou.Size = UDim2.fromScale(1, 1); verrou.BackgroundColor3 = C.noir; verrou.BackgroundTransparency = 0.35; verrou.ZIndex = 12; verrou.Parent = c; U.coin(verrou, 14)
	local d = "Caisse"
	for jour, r in pairs(CFG.CALENDRIER) do if r.type == "trainee" and r.id == T.id then d = "Calendrier, case " .. jour end end
	if T.clochettes > 0 then d = "🔔 " .. T.clochettes .. " clochettes" end
	U.texte(verrou, { Text = "🔒\n" .. d, Size = UDim2.new(1, -16, 0, 70), Position = UDim2.new(0, 8, 0.5, -10), TextWrapped = true, ZIndex = 13 }, 2)
	b.MouseButton1Click:Connect(function()
		Demande:InvokeServer("equiper", D.trainee == T.id and "" or T.id)
	end)
	cartesTr[T.id] = { verrou = verrou, bt = bt, b = b }
end
-- stats
local pStats = pageS("stats")
local statsT = U.texte(pStats, { Text = "", Size = UDim2.new(1, -40, 1, -20), Position = UDim2.fromOffset(20, 10), TextScaled = false, TextSize = 28, TextXAlignment = Enum.TextXAlignment.Left, TextYAlignment = Enum.TextYAlignment.Top, ZIndex = 8 }, 2.5)
local function majSac()
	caisseN.Text = "x" .. (D.caisses or 0)
	for id, c in pairs(cartesTr) do
		local a = D.trainees and D.trainees[id]
		c.verrou.Visible = not a
		c.bt.Text = D.trainee == id and "ENLEVER" or "ÉQUIPER"
		c.b.BackgroundColor3 = D.trainee == id and C.rouge or C.vert
	end
	local s = D.statsVie or {}
	statsT.Text = table.concat({
		"⭐ Niveau " .. (D.niveau or 1) .. "   (" .. (D.xp or 0) .. " / " .. (D.xpBut or 0) .. " XP)",
		"🏆 Victoires : " .. (D.victoires or 0),
		"🏁 Courses : " .. (s.courses or 0) .. "     🎯 Top 3 : " .. (s.top3 or 0) .. "     🏆 Arches passées : " .. (s.arrivees or 0),
		"⏱️ Plus longue survie : " .. (s.survieMax or 0) .. " s",
		"💨 Dash : " .. (s.dash or 0) .. "     🛷 Glissades : " .. (s.glisse or 0),
		"🎁 Cadeaux mystère : " .. (s.objets or 0) .. "     ⚪ Coureurs gelés : " .. (s.touches or 0),
		"☕ Chocolats chauds : " .. (D.chocolats or 0) .. "     🔔 Clochettes : " .. (D.clochettes or 0),
	}, "\n\n")
end
S.surOuvrir = function() choisirS("caisses"); majSac() end
table.insert(quandDonnees, function() if S.cadre.Visible then majSac() end end)

---------------------------------------------------------------- OUVRIR / FERMER
OuvrirMenu.Event:Connect(function(nom)
	local w = U.fenetres[nom]
	if not w then return end
	if w.cadre.Visible then w.fermerFenetre() else w.ouvrir() end
end)
-- minuteries (offres du jour, actif, passes)
RunService.RenderStepped:Connect(function()
	local ecoule = os.clock() - recuA
	if B.cadre.Visible then
		local s = U.temps((D.avantMinuit or 0) - ecoule)
		minuterieJour.Text = "NOUVEAU DANS " .. s; minuterieMega.Text = "NOUVEAU DANS " .. s
		local srvP = (ETAT:GetAttribute("BoostServeurPieces") or 0) - workspace:GetServerTimeNow()
		local srvX = (ETAT:GetAttribute("BoostServeurXP") or 0) - workspace:GetServerTimeNow()
		local bp = math.max((D.boostPieces or 0) - ecoule, srvP)
		local bx = math.max((D.boostXP or 0) - ecoule, srvX)
		actifs.pieces[1].Visible = bp > 0; actifs.pieces[2].Text = "ACTIF " .. U.temps(bp)
		actifs.xp[1].Visible = bx > 0; actifs.xp[2].Text = "ACTIF " .. U.temps(bx)
		for cle, f in pairs(passesAffiches) do f.Visible = joueur:GetAttribute("Passe_" .. cle) == true end
	end
	if W.cadre.Visible and not tourne and modeRoue ~= "premium" and (D.rouesRestantes or 0) <= 0 then
		bTournerT.Text = "REVIENS DANS " .. U.temps((D.avantMinuit or 0) - ecoule)
	end
end)
-- taille des fenêtres sur téléphone
local cam = workspace.CurrentCamera
local function echelle()
	local v = cam.ViewportSize
	for _, w in pairs(U.fenetres) do
		local lim = w.cadre:FindFirstChildOfClass("UISizeConstraint")
		local tx, ty = lim.MaxSize.X, lim.MaxSize.Y
		local s = math.min(1, (v.X - 20) / tx, (v.Y - 30) / ty)
		U.echelle(w.cadre, math.max(0.45, s))
		w.cadre.Size = UDim2.fromOffset(tx, ty)
	end
end
cam:GetPropertyChangedSignal("ViewportSize"):Connect(echelle); echelle()
print("✅ STCourseMenus prêt")
]==========])

print("✅ PARTIE 4 TERMINÉE : tout est installé! Clique Play (▶) pour tester la Grosse Avalanche.")
CHS:SetWaypoint("Course v6 Partie 4")
