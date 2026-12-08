--[[ SAINT-TABARNOUCHE — PACK D : HUD comme tes images
  À coller APRÈS la Partie 2 (le HUD). Barre « Execute a command », ⌘+Entrée.
  Ajoute par-dessus le HUD existant :
  • « Niv. X » + barre verte d'expérience sur ta carte profil
  • en haut à droite : barre rapide 🍟 Poutine · ☕ Chocolat chaud · 🔮 Neige oui/non · 🎆 Feux d'artifice
  • en dessous : le nom du lieu où tu es (📍 Place centrale, ✈️ Aéroport, 🚀 Espace d'NASTA...)
  Re-coller = remplace proprement. ]]
if game:GetService("RunService"):IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
local SP = game:GetService("StarterPlayer"):WaitForChild("StarterPlayerScripts")
local v = SP:FindFirstChild("STHud2"); if v then v:Destroy() end
local s = Instance.new("LocalScript"); s.Name = "STHud2"
s.Source = [==[
local Players = game:GetService("Players")
local RS = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local joueur = Players.LocalPlayer
local R = RS:WaitForChild("STRemotes")
local DEST = RS:WaitForChild("STDestinations")
local FOND, BORD, POLICE = Color3.fromRGB(27, 33, 48), Color3.fromRGB(90, 100, 120), Enum.Font.FredokaOne
local function cree(c, props, parent) local o = Instance.new(c); for k, v in pairs(props) do o[k] = v end; o.Parent = parent; return o end
local function coins(o, r) cree("UICorner", { CornerRadius = UDim.new(0, r or 10) }, o) end

local gui = cree("ScreenGui", { Name = "STHud2", ResetOnSpawn = false, DisplayOrder = 5 }, joueur:WaitForChild("PlayerGui"))

-- niveau (sur la carte profil, à droite du rôle)
local niv = cree("TextLabel", { Position = UDim2.new(0, 210, 0, 38), Size = UDim2.new(0, 58, 0, 16), BackgroundTransparency = 1, Font = POLICE, TextScaled = true, TextColor3 = Color3.new(1, 1, 1), Text = "Niv. 1" }, gui)
local fondBarre = cree("Frame", { Position = UDim2.new(0, 210, 0, 56), Size = UDim2.new(0, 56, 0, 5), BackgroundColor3 = Color3.fromRGB(60, 70, 90) }, gui); coins(fondBarre, 3)
local barre = cree("Frame", { Size = UDim2.new(0, 0, 1, 0), BackgroundColor3 = Color3.fromRGB(60, 212, 110) }, fondBarre); coins(barre, 3)
local function majNiveau()
	local p = joueur:GetAttribute("Pieces") or 0
	local n = 1 + math.floor(math.sqrt(p / 120))
	local bas, haut = (n - 1) ^ 2 * 120, n * n * 120
	niv.Text = "Niv. " .. n
	barre.Size = UDim2.new(math.clamp((p - bas) / (haut - bas), 0, 1), 0, 1, 0)
end
joueur:GetAttributeChangedSignal("Pieces"):Connect(majNiveau); majNiveau()

-- petit message
local toast = cree("TextLabel", { AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -110), Size = UDim2.new(0, 300, 0, 36), BackgroundColor3 = FOND, BackgroundTransparency = 0.1, Font = POLICE, TextScaled = true, TextColor3 = Color3.new(1, 1, 1), Visible = false }, gui)
coins(toast, 12); cree("UIPadding", { PaddingTop = UDim.new(0, 6), PaddingBottom = UDim.new(0, 6) }, toast)
local function dire(t) toast.Text = t; toast.Visible = true; task.delay(2, function() if toast.Text == t then toast.Visible = false end end) end

-- barre rapide (haut droite, sous le menu Roblox)
local hot = cree("Frame", { AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -10, 0, 48), Size = UDim2.new(0, 4 * 50 + 14, 0, 58), BackgroundColor3 = FOND, BackgroundTransparency = 0.15 }, gui)
coins(hot, 12)
cree("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 4), VerticalAlignment = Enum.VerticalAlignment.Center, HorizontalAlignment = Enum.HorizontalAlignment.Center }, hot)
local function neige()
	for _, p in ipairs(workspace:GetChildren()) do
		local e = p:IsA("BasePart") and p:FindFirstChildOfClass("ParticleEmitter")
		if e and p.Size.X == 100 then e.Enabled = not e.Enabled; dire(e.Enabled and "❄️ Il neige!" or "Neige arrêtée") end
	end
end
local function feux()
	local c = joueur.Character; local r = c and c:FindFirstChild("HumanoidRootPart"); if not r then return end
	for i = 1, 4 do
		task.delay(i * 0.35, function()
			local p = Instance.new("Part"); p.Anchored = true; p.CanCollide = false; p.Transparency = 1; p.Size = Vector3.one
			p.Position = r.Position + Vector3.new(math.random(-25, 25), 35 + math.random(0, 15), math.random(-25, 25)); p.Parent = workspace
			local e = Instance.new("ParticleEmitter"); e.Texture = "rbxasset://textures/particles/sparkles_main.dds"
			e.Color = ColorSequence.new(({ Color3.fromRGB(255, 70, 70), Color3.fromRGB(70, 220, 110), Color3.fromRGB(255, 200, 70), Color3.fromRGB(255, 255, 255) })[i])
			e.Speed = NumberRange.new(25, 35); e.SpreadAngle = Vector2.new(180, 180); e.Lifetime = NumberRange.new(1, 1.6); e.Drag = 3; e.Acceleration = Vector3.new(0, -15, 0)
			e.Size = NumberSequence.new(0.8, 0); e.LightEmission = 1; e.Rate = 0; e.Parent = p; e:Emit(120)
			game:GetService("Debris"):AddItem(p, 3)
		end)
	end
end
local SLOTS = {
	{ "🍟", function() local ok, msg = R.Acheter:InvokeServer("Poutine"); dire(msg or "") end },
	{ "☕", function() local ok, msg = R.Acheter:InvokeServer("Chocolat"); dire(msg or "") end },
	{ "🔮", neige },
	{ "🎆", feux },
}
for i, s in ipairs(SLOTS) do
	local b = cree("TextButton", { Size = UDim2.new(0, 46, 0, 46), BackgroundColor3 = Color3.fromRGB(42, 51, 70), Text = s[1], TextScaled = true, Font = Enum.Font.SourceSans, LayoutOrder = i, AutoButtonColor = true }, hot)
	coins(b, 10); cree("UIStroke", { Color = i == 1 and Color3.fromRGB(60, 212, 110) or BORD, Thickness = 2, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }, b)
	cree("UIPadding", { PaddingTop = UDim.new(0, 6), PaddingBottom = UDim.new(0, 6) }, b)
	b.Activated:Connect(s[2])
end

-- nom du lieu
local zone = cree("TextLabel", { AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -10, 0, 112), Size = UDim2.new(0, 214, 0, 30), BackgroundColor3 = FOND, BackgroundTransparency = 0.15, Font = POLICE, TextScaled = true, TextColor3 = Color3.new(1, 1, 1), Text = "📍 Saint-Tabarnouche" }, gui)
coins(zone, 10); cree("UIPadding", { PaddingTop = UDim.new(0, 4), PaddingBottom = UDim.new(0, 4), PaddingLeft = UDim.new(0, 8), PaddingRight = UDim.new(0, 8) }, zone)
while true do
	task.wait(0.5)
	local c = joueur.Character; local r = c and c:FindFirstChild("HumanoidRootPart")
	if r then
		local best, bd = nil, 90
		for _, d in ipairs(DEST:GetChildren()) do
			if d:IsA("Vector3Value") then local q = (d.Value - r.Position).Magnitude; if q < bd then bd = q; best = d end end
		end
		if r.Position.Y > 400 then zone.Text = "🏠 Lobby"
		elseif best then zone.Text = (best:GetAttribute("Icone") or "📍") .. " " .. best.Name
		else zone.Text = "📍 Saint-Tabarnouche" end
	end
end
]==]
s.Parent = SP
print("✅ PACK D TERMINÉ : niveau, barre rapide et nom du lieu ajoutés au HUD!")
