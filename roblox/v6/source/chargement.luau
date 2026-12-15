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
