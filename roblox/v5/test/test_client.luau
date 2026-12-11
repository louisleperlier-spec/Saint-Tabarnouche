-- Test de bout en bout du client (faux Roblox) : ouvrir Construire, choisir un objet, viser, poser, revendre
local function unit(v) return v.Unit end
CFrame.lookAt = function(a, b)
	local f = unit(b - a); local r = unit(Vector3.new(-f.Z, 0, f.X)); if r.X ~= r.X then r = Vector3.new(1, 0, 0) end
	local u = Vector3.new(r.Y * f.Z - r.Z * f.Y, r.Z * f.X - r.X * f.Z, r.X * f.Y - r.Y * f.X)
	local cf = CFrame.new(a.X, a.Y, a.Z)
	cf.R = { r.X, u.X, -f.X, r.Y, u.Y, -f.Y, r.Z, u.Z, -f.Z }
	return cf
end
local cfmt = getmetatable(CFrame.new())
local oldIndex = cfmt.__index
cfmt.__index = function(t, k) if k == "Lerp" then return function(a, b) return b end end; return oldIndex(t, k) end
RaycastParams = { new = function() return {} end }
local cam = Instance.new("Camera"); cam.ViewportSize = Vector2.new(1280, 720); cam.CFrame = CFrame.new(0, 50, 0); cam.Parent = workspace
rawset(workspace, "CurrentCamera", cam)
local cible = nil
function cam:ViewportPointToRay() local o = self.CFrame.Position; return { Origin = o, Direction = unit(cible - o) } end
cam.ScreenPointToRay = cam.ViewportPointToRay
rawset(workspace, "Raycast", function(_, o, d)
	local f = workspace.SaintTabarnoucheV5.Maisons:FindFirstChild("Terrain_04")
	local m = f and f:GetChildren()[1]
	if m then return { Instance = m:GetChildren()[1] } end
end)
local UIS = game:GetService("UserInputService"); rawset(UIS, "GetMouseLocation", function() return Vector2.new(640, 360) end)

local Players = game:GetService("Players")
local j = Instance.new("Player"); j.Name = "Louis"; j.UserId = 7; j.DisplayName = "Louis"
local ch = Instance.new("Model"); local hum = Instance.new("Humanoid"); hum.Parent = ch; local hrp = Instance.new("Part"); hrp.Name = "HumanoidRootPart"; hrp.Parent = ch; j.Character = ch
Instance.new("PlayerGui").Parent = j
j.Parent = Players; rawset(Players, "LocalPlayer", j)
__joueurs = { j }
local RS = game:GetService("ReplicatedStorage")
local Action = RS.STMaisonRemotes.Action
rawset(Action, "InvokeServer", function(self, ...) return Action.OnServerInvoke(j, ...) end)
local horloge = 0; local _os = os; os = setmetatable({ clock = function() horloge += 1; return horloge end }, { __index = _os })

assert(loadstring(game:GetService("ServerScriptService").STMaisonServeur.Source, "serveur"))()
assert(loadstring(game:GetService("StarterPlayer").StarterPlayerScripts.STMaisonClient.Source, "client"))()
local gui = j.PlayerGui.STMaisonUI
local function boutonTexte(t)
	for _, d in ipairs(gui:GetDescendants()) do if d._class == "TextLabel" and d.Text == t then return d.Parent end end
	error("bouton introuvable: " .. t)
end
-- sans terrain : Construire -> on est amené à un terrain libre
boutonTexte("🏠 Construire").MouseButton1Click:Fire()
assert(ch._pivot, "téléporté au terrain libre")
-- réclamer le terrain 4
assert(Action:InvokeServer("Reclamer", 4))
j:SetAttribute("Terrain", 4)
boutonTexte("🏠 Construire").MouseButton1Click:Fire()
local RunService = game:GetService("RunService")
-- l'onglet « Murs et toits » montre des cartes : on choisit « Mur avec fenêtre »
boutonTexte("Mur avec fenêtre").MouseButton1Click:Fire()
local t4 = workspace.SaintTabarnoucheV5.Terrains.Terrain_04
cible = t4.Position + Vector3.new(7.3, 0.5, -9.1)
RunService.RenderStepped:Fire(0.016)
boutonTexte("✅ Poser").MouseButton1Click:Fire()
local f = workspace.SaintTabarnoucheV5.Maisons.Terrain_04
assert(#f:GetChildren() == 1, "objet posé")
local m = f:GetChildren()[1]
local p = m._pivot.Position
print(("posé à %.1f %.1f %.1f"):format(p.X, p.Y, p.Z))
assert(math.abs(p.X - (t4.Position.X + 8)) < 0.01 and math.abs(p.Z - (t4.Position.Z - 8)) < 0.01, "grille de 4")
-- tourner + couleur + étage + autre catégorie
boutonTexte("↻").MouseButton1Click:Fire(); boutonTexte("🎨").MouseButton1Click:Fire(); boutonTexte("⬆").MouseButton1Click:Fire()
boutonTexte("🛋️ Salon").MouseButton1Click:Fire()
boutonTexte("Sofa").MouseButton1Click:Fire()
RunService.RenderStepped:Fire(0.016)
boutonTexte("✅ Poser").MouseButton1Click:Fire()
assert(#f:GetChildren() == 2, "sofa posé à l'étage")
-- revendre
boutonTexte("🗑️").MouseButton1Click:Fire()
RunService.RenderStepped:Fire(0.016)
boutonTexte("✅ Poser").MouseButton1Click:Fire()
assert(#f:GetChildren() == 1, "objet revendu")
boutonTexte("✖").MouseButton1Click:Fire()
print("✅ TEST CLIENT OK, pièces: " .. j:GetAttribute("Pieces"))
