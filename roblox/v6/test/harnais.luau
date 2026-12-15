-- Harnais : horloge simulée + services manquants (s'ajoute après mock.luau)
local M = __methods
horloge = 0
local file = {}
task = {}
function task.wait(d)
	if not coroutine.isyieldable() then horloge += (d or 0.03); return d or 0.03 end
	table.insert(file, { co = coroutine.running(), t = horloge + (d or 1 / 30) })
	return coroutine.yield()
end
local function reprendre(co, ...)
	local ok, e = coroutine.resume(co, ...)
	if not ok then error(debug.traceback(co, tostring(e)), 0) end
end
function task.spawn(f, ...) local co = type(f) == "thread" and f or coroutine.create(f); reprendre(co, ...); return co end
task.defer = task.spawn
function task.delay(d, f, ...) local a = { ... }; table.insert(file, { co = coroutine.create(function() f(table.unpack(a)) end), t = horloge + (d or 0) }) end
local _os = os
os = setmetatable({ clock = function() return horloge end, time = function() return 1797000000 + math.floor(horloge) end }, { __index = _os })
Random = { new = function(seed)
	local r = { s = seed or 1 }
	local function nx(self) self.s = (self.s * 1103515245 + 12345) % 2147483648; return self.s / 2147483648 end
	function r:NextNumber(a, b) local x = nx(self); if a then return a + (b - a) * x end; return x end
	function r:NextInteger(a, b) return a + math.floor(nx(self) * (b - a + 1)) end
	return r
end }
OverlapParams = { new = function() return {} end }
CFrame.lookAt = function(a, b) return CFrame.new(a.X, a.Y, a.Z) end
rawset(workspace, "GetServerTimeNow", function() return horloge end)
rawset(workspace, "GetPartBoundsInBox", function() return {} end)
local cam = Instance.new("Camera"); cam.ViewportSize = Vector2.new(1280, 720); cam.FieldOfView = 70; cam.CFrame = CFrame.new(0, 0, 0); cam.Parent = workspace
workspace.CurrentCamera = cam
rawset(game, "IsLoaded", function() return true end)
function M:GetPropertyChangedSignal(n) return self[n .. "Changed"] end
function M:Play() end
function M:Stop() end
function M:Emit() end
function M:AddItem() end
function M:Create(o, info, props) local t = Instance.new("Tween"); for k, v in pairs(props) do o[k] = v end; return t end
function M:FireAllClients(...) for _, j in ipairs(__joueurs) do self:FireClient(j, ...) end end
function M:FireClient(j, ...) __notifs = __notifs or {}; table.insert(__notifs, { j, ... }); if j == __local then self.OnClientEvent:Fire(...) end end
function M:FireServer(...) self.OnServerEvent:Fire(__local, ...) end
function M:InvokeServer(...) return self._props.OnServerInvoke(__local, ...) end
function M:Fire(...) self.Event:Fire(...) end
function M:GetOrderedDataStore() return { SetAsync = function() end, GetSortedAsync = function() return { GetCurrentPage = function() return { { key = "1", value = 3 } } end } end } end
function M:UserOwnsGamePassAsync() return false end
function M:PromptProductPurchase(j, id) __achat = id end
function M:PromptGamePassPurchase(j, id) __achat = id end
function M:GetPlayerFromCharacter(ch) for _, j in ipairs(__joueurs) do if j.Character == ch then return j end end end
function M:GetPlayerByUserId(id) for _, j in ipairs(__joueurs) do if j.UserId == id then return j end end end
function M:GetNameFromUserIdAsync(id) return "Joueur" .. id end
function M:GetUserThumbnailAsync() return "rbxthumb://x" end
function M:RemoveDefaultLoadingScreen() end
function M:Inverse() return self end
local RunService = game:GetService("RunService")
function avancer(sec, pas)
	pas = pas or 0.1
	local fin = horloge + sec
	local prochainCadre = horloge
	while horloge < fin do
		table.sort(file, function(a, b) return a.t < b.t end)
		local e = file[1]
		local tCadre = prochainCadre
		if e and e.t <= tCadre and e.t <= fin then
			table.remove(file, 1); horloge = math.max(horloge, e.t); reprendre(e.co, 1 / 30)
		else
			horloge = math.min(tCadre, fin); prochainCadre = horloge + pas
			RunService.Heartbeat:Fire(pas); RunService.RenderStepped:Fire(pas)
			if horloge >= fin then break end
		end
	end
end
function nouveauJoueur(id, nom)
	local j = Instance.new("Player"); j.Name = nom; j.UserId = id; j.DisplayName = nom
	local pg = Instance.new("PlayerGui"); pg.Name = "PlayerGui"; pg.Parent = j
	local ch = Instance.new("Model"); ch.Name = nom
	local hrp = Instance.new("Part"); hrp.Name = "HumanoidRootPart"; hrp.AssemblyLinearVelocity = Vector3.zero; hrp.Parent = ch
	local head = Instance.new("Part"); head.Name = "Head"; head.Parent = ch
	local h = Instance.new("Humanoid"); h.Health = 100; h.MoveDirection = Vector3.new(0, 0, -1); h.HipHeight = 2; h.RigType = Enum.HumanoidRigType.R15; h.WalkSpeed = 16; h.Parent = ch
	ch.Parent = workspace
	j.Character = ch
	j.Parent = game:GetService("Players")
	return j
end
local nouveau = Instance.new
Instance.new = function(cl, parent)
	local o = nouveau(cl, parent)
	if cl:match("Frame$") or cl:match("^Text") or cl:match("^Image") or cl == "ScreenGui" or cl:match("Gui$") then
		local p = rawget(o, "_props")
		p.ZIndex = 1; p.Rotation = 0; p.Visible = true; p.BackgroundTransparency = 0; p.TextTransparency = 0
		p.Size = UDim2.new(0, 0, 0, 0); p.Position = UDim2.new(0, 0, 0, 0); p.Enabled = true
	end
	if cl == "UIScale" then rawget(o, "_props").Scale = 1 end
	return o
end
local pivotOrig = __methods.PivotTo
function __methods:PivotTo(cf)
	local h = self:FindFirstChild("HumanoidRootPart")
	if h then
		local delta = cf * h.CFrame:Inverse()
		for _, d in ipairs(self:GetDescendants()) do if d:IsA("BasePart") then d.CFrame = delta * d.CFrame end end
		return
	end
	return pivotOrig(self, cf)
end
-- export de l'interface (pour l'aperçu HTML)
local function enc(v)
	local t = type(v)
	if t == "number" then if v ~= v or v == math.huge or v == -math.huge then return "0" end; return string.format("%.4f", v) end
	if t == "boolean" then return tostring(v) end
	if t == "string" then return '"' .. v:gsub('\\', '\\\\'):gsub('"', '\\"'):gsub('\n', '\\n') .. '"' end
	if t == "table" then
		if rawget(v, "_p") then return '"' .. v._p .. '"' end
		if v.X and type(v.X) == "table" and v.X.Scale ~= nil then return string.format('{"xs":%s,"xo":%s,"ys":%s,"yo":%s}', enc(v.X.Scale), enc(v.X.Offset), enc(v.Y.Scale), enc(v.Y.Offset)) end
		if v.Scale ~= nil and v.Offset ~= nil then return string.format('{"s":%s,"o":%s}', enc(v.Scale), enc(v.Offset)) end
		if v.R and v.G and v.B then return string.format('[%s,%s,%s]', enc(v.R), enc(v.G), enc(v.B)) end
		if v.X and v.Y and type(v.X) == "number" then return string.format('{"x":%s,"y":%s}', enc(v.X), enc(v.Y)) end
		if v[1] ~= nil then local p = {}; for i, x in ipairs(v) do p[i] = enc(x) end; return "[" .. table.concat(p, ",") .. "]" end
		return "null"
	end
	return "null"
end
local CHAMPS = { "Name", "Size", "Position", "AnchorPoint", "Rotation", "BackgroundColor3", "BackgroundTransparency", "Visible", "ZIndex", "Text", "TextColor3", "Font",
	"TextXAlignment", "TextYAlignment", "TextScaled", "TextSize", "TextWrapped", "TextTransparency", "Image", "CornerRadius", "Thickness", "Color", "ApplyStrokeMode",
	"Scale", "MaxSize", "Padding", "FillDirection", "HorizontalAlignment", "VerticalAlignment", "CellSize", "CellPadding", "LayoutOrder", "ClipsDescendants",
	"PaddingLeft", "PaddingRight", "PaddingTop", "PaddingBottom", "SizeConstraint", "Enabled", "PlaceholderText", "Transparency", "BorderSizePixel" }
function __exportGui(o)
	local p = rawget(o, "_props")
	local parts = { '"c":"' .. o._class .. '"' }
	for _, k in ipairs(CHAMPS) do
		local v = p[k]
		if v ~= nil then table.insert(parts, '"' .. k .. '":' .. enc(v)) end
	end
	if o._class == "UIGradient" and p.Color then
		local c = p.Color[1]
		local ks = {}
		if type(c) == "table" and c.R then table.insert(ks, enc(c)); table.insert(ks, enc(p.Color[2] or c))
		elseif type(c) == "table" then for _, kp in ipairs(p.Color[1]) do table.insert(ks, enc(kp[2])) end end
		table.insert(parts, '"cols":[' .. table.concat(ks, ",") .. ']')
	end
	local enf = {}
	for _, ch in ipairs(o._children) do table.insert(enf, __exportGui(ch)) end
	table.insert(parts, '"k":[' .. table.concat(enf, ",") .. ']')
	return "{" .. table.concat(parts, ",") .. "}"
end
