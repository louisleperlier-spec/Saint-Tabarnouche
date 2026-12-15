-- Faux Roblox minimal pour exécuter les packs hors de Studio et exporter les pièces (aperçu + test)
local sqrt, cos, sin = math.sqrt, math.cos, math.sin
local V3mt = {}
local function V3(x, y, z) return setmetatable({ X = x or 0, Y = y or 0, Z = z or 0 }, V3mt) end
V3mt.__add = function(a, b) return V3(a.X + b.X, a.Y + b.Y, a.Z + b.Z) end
V3mt.__sub = function(a, b) return V3(a.X - b.X, a.Y - b.Y, a.Z - b.Z) end
V3mt.__mul = function(a, b)
	if type(a) == "number" then return V3(b.X * a, b.Y * a, b.Z * a) end
	if type(b) == "number" then return V3(a.X * b, a.Y * b, a.Z * b) end
	return V3(a.X * b.X, a.Y * b.Y, a.Z * b.Z)
end
V3mt.__div = function(a, b) return V3(a.X / b, a.Y / b, a.Z / b) end
V3mt.__unm = function(a) return V3(-a.X, -a.Y, -a.Z) end
V3mt.__index = function(t, k)
	if k == "Magnitude" then return sqrt(t.X ^ 2 + t.Y ^ 2 + t.Z ^ 2) end
	if k == "Unit" then local m = sqrt(t.X ^ 2 + t.Y ^ 2 + t.Z ^ 2); return V3(t.X / m, t.Y / m, t.Z / m) end
	if k == "Dot" then return function(a, b) return a.X * b.X + a.Y * b.Y + a.Z * b.Z end end
	if k == "Lerp" then return function(a, b, al) return a + (b - a) * al end end
end
Vector3 = { new = V3, zero = V3(0, 0, 0), one = V3(1, 1, 1), xAxis = V3(1, 0, 0), yAxis = V3(0, 1, 0), zAxis = V3(0, 0, 1) }

local CFmt = {}
local function CF(px, py, pz, R) return setmetatable({ px = px, py = py, pz = pz, R = R or { 1, 0, 0, 0, 1, 0, 0, 0, 1 } }, CFmt) end
local function mulR(a, b)
	local r = {}
	for i = 0, 2 do for j = 0, 2 do
		r[i * 3 + j + 1] = a[i * 3 + 1] * b[j + 1] + a[i * 3 + 2] * b[3 + j + 1] + a[i * 3 + 3] * b[6 + j + 1]
	end end
	return r
end
local function apply(R, x, y, z) return R[1] * x + R[2] * y + R[3] * z, R[4] * x + R[5] * y + R[6] * z, R[7] * x + R[8] * y + R[9] * z end
CFmt.__mul = function(a, b)
	if getmetatable(b) == CFmt then
		local x, y, z = apply(a.R, b.px, b.py, b.pz)
		return CF(a.px + x, a.py + y, a.pz + z, mulR(a.R, b.R))
	end
	local x, y, z = apply(a.R, b.X, b.Y, b.Z); return V3(a.px + x, a.py + y, a.pz + z)
end
CFmt.__add = function(a, v) return CF(a.px + v.X, a.py + v.Y, a.pz + v.Z, a.R) end
CFmt.__sub = function(a, v) return CF(a.px - v.X, a.py - v.Y, a.pz - v.Z, a.R) end
local function transpose(R) return { R[1], R[4], R[7], R[2], R[5], R[8], R[3], R[6], R[9] } end
CFmt.__index = function(t, k)
	if k == "Position" or k == "p" then return V3(t.px, t.py, t.pz) end
	if k == "X" then return t.px elseif k == "Y" then return t.py elseif k == "Z" then return t.pz end
	if k == "LookVector" then return V3(-t.R[3], -t.R[6], -t.R[9]) end
	if k == "RightVector" then return V3(t.R[1], t.R[4], t.R[7]) end
	if k == "UpVector" then return V3(t.R[2], t.R[5], t.R[8]) end
	if k == "Rotation" then return CF(0, 0, 0, t.R) end
	if k == "Inverse" then return function(s)
		local Rt = transpose(s.R); local x, y, z = apply(Rt, -s.px, -s.py, -s.pz); return CF(x, y, z, Rt) end end
	if k == "ToObjectSpace" then return function(s, o) return s:Inverse() * o end end
	if k == "PointToWorldSpace" then return function(s, v) return s * v end end
	if k == "PointToObjectSpace" then return function(s, v) return s:Inverse() * v end end
	if k == "ToEulerAnglesYXZ" then return function() return 0, math.atan2(t.R[3], t.R[9]), 0 end end
end
local function Rx(a) return { 1, 0, 0, 0, cos(a), -sin(a), 0, sin(a), cos(a) } end
local function Ry(a) return { cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a) } end
local function Rz(a) return { cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1 } end
CFrame = {
	new = function(x, y, z)
		if type(x) == "table" then return CF(x.X, x.Y, x.Z) end
		return CF(x or 0, y or 0, z or 0)
	end,
	Angles = function(a, b, c) return CF(0, 0, 0, mulR(mulR(Rx(a), Ry(b)), Rz(c))) end,
	fromEulerAnglesYXZ = function(a, b, c) return CF(0, 0, 0, mulR(mulR(Ry(b), Rx(a)), Rz(c))) end,
	identity = CF(0, 0, 0),
}
CFrame.fromEulerAnglesXYZ = CFrame.Angles
CFrame.fromOrientation = CFrame.fromEulerAnglesYXZ
local C3mt = { __eq = function(a, b) return a.R == b.R and a.G == b.G and a.B == b.B end }
C3mt.__index = { Lerp = function(a, b, t) return Color3.new(a.R + (b.R - a.R) * t, a.G + (b.G - a.G) * t, a.B + (b.B - a.B) * t) end }
Color3 = { fromRGB = function(r, g, b) return setmetatable({ R = r / 255, G = g / 255, B = b / 255 }, C3mt) end,
	new = function(r, g, b) return setmetatable({ R = r or 0, G = g or 0, B = b or 0 }, C3mt) end }
Color3.fromHex = function() return Color3.new(1, 1, 1) end
local function enumProxy(path)
	return setmetatable({ Name = path:match("[^%.]+$"), _p = path }, { __index = function(t, k) local v = enumProxy(path .. "." .. k); rawset(t, k, v); return v end,
		__tostring = function() return path end })
end
Enum = enumProxy("Enum")
UDim = { new = function(a, b) return { Scale = a, Offset = b } end }
UDim2 = { new = function(a, b, c, d) return { X = UDim.new(a, b), Y = UDim.new(c, d) } end,
	fromScale = function(a, b) return UDim2.new(a, 0, b, 0) end, fromOffset = function(a, b) return UDim2.new(0, a, 0, b) end }
Vector2 = { new = function(x, y) return { X = x or 0, Y = y or 0 } end }
NumberRange = { new = function(a, b) return { Min = a, Max = b or a } end }
NumberSequence = { new = function(a) return { a } end }
NumberSequenceKeypoint = { new = function(a, b) return { a, b } end }
ColorSequence = { new = function(a, b) return { a, b } end }
ColorSequenceKeypoint = { new = function(a, b) return { a, b } end }
TweenInfo = { new = function(...) return { ... } end }
PhysicalProperties = { new = function(...) return { ... } end }

local BASEPARTS = { Part = true, WedgePart = true, SpawnLocation = true, MeshPart = true, TrussPart = true, CornerWedgePart = true }
local Imt = {}
local methods = {}
local ALL = {}
local function newInst(class, name)
	local o = setmetatable({ _class = class, _children = {}, _props = { Name = name or class, ClassName = class }, _attr = {} }, Imt)
	if BASEPARTS[class] then
		o._props.Size = V3(4, 1, 2); o._props.CFrame = CF(0, 0, 0); o._props.Transparency = 0; o._props.Color = Color3.fromRGB(163, 162, 165)
		o._props.CanCollide = true
	end
	ALL[#ALL + 1] = o
	return o
end
Imt.__index = function(t, k)
	local p = rawget(t, "_props")
	if p[k] ~= nil then return p[k] end
	if methods[k] then return methods[k] end
	if k == "Parent" then return nil end
	if k == "Position" and p.CFrame then return p.CFrame.Position end
	if k == "Changed" or k:match("Changed$") or k == "Triggered" or k == "Touched" or k:match("Added$") or k:match("Removing$") or k == "PromptTriggered" or k == "OnClientEvent" or k == "OnServerEvent" or k == "RenderStepped" or k == "Heartbeat" or k:match("^Input") or k == "MouseButton1Click" or k == "Died" or k:match("^MouseButton") or k == "MouseLeave" or k == "Completed" or k == "Event" or k:match("Finished$") or k == "Loaded" or k == "Activated" or k == "FocusLost" then
		local sig = rawget(t, "_sig"); if not sig then sig = {}; rawset(t, "_sig", sig) end
		if not sig[k] then
			local s = { fns = {} }
			function s:Connect(f) table.insert(self.fns, f); return { Disconnect = function() end } end
			function s:Fire(...) for _, f in ipairs(self.fns) do f(...) end end
			function s:Wait() return end
			function s:Once(f) table.insert(self.fns, f) end
			sig[k] = s
		end
		return sig[k]
	end
	for _, c in ipairs(rawget(t, "_children")) do if c._props.Name == k then return c end end
	return nil
end
Imt.__newindex = function(t, k, v)
	if k == "Parent" then
		local old = t._props.Parent
		if old then for i, c in ipairs(old._children) do if c == t then table.remove(old._children, i); break end end end
		t._props.Parent = v
		if v then table.insert(v._children, t) end
		return
	end
	if k == "Position" and BASEPARTS[t._class] then local c = t._props.CFrame; t._props.CFrame = CF(v.X, v.Y, v.Z, c and c.R); return end
	t._props[k] = v
end
function methods:FindFirstChild(n, rec)
	for _, c in ipairs(self._children) do if c._props.Name == n then return c end end
	if rec then for _, c in ipairs(self._children) do local r = c:FindFirstChild(n, true); if r then return r end end end
	return nil
end
function methods:FindFirstChildOfClass(cl) for _, c in ipairs(self._children) do if c._class == cl then return c end end end
function methods:FindFirstChildWhichIsA(cl) for _, c in ipairs(self._children) do if c:IsA(cl) then return c end end end
function methods:WaitForChild(n) return self:FindFirstChild(n) end
function methods:GetChildren() local r = {}; for i, c in ipairs(self._children) do r[i] = c end; return r end
function methods:GetDescendants()
	local r = {}
	local function rec(o) for _, c in ipairs(o._children) do r[#r + 1] = c; rec(c) end end
	rec(self); return r
end
function methods:Destroy() self.Parent = nil; self._destroyed = true end
function methods:ClearAllChildren() for _, c in ipairs(self:GetChildren()) do c:Destroy() end end
function methods:IsA(cl)
	if cl == self._class or cl == "Instance" then return true end
	if cl == "BasePart" then return BASEPARTS[self._class] == true end
	if cl == "LuaSourceContainer" then return self._class == "Script" or self._class == "LocalScript" or self._class == "ModuleScript" end
	if cl == "GuiObject" then return self._class:match("^Text") ~= nil or self._class:match("Frame$") ~= nil or self._class:match("Image") ~= nil end
	return false
end
function methods:IsDescendantOf(a) local p = self._props.Parent; while p do if p == a then return true end; p = p._props.Parent end; return false end
function methods:FindFirstAncestor(n) local p = self._props.Parent; while p do if p._props.Name == n then return p end; p = p._props.Parent end end
function methods:FindFirstAncestorOfClass(n) local p = self._props.Parent; while p do if p._class == n then return p end; p = p._props.Parent end end
function methods:SetAttribute(k, v) self._attr[k] = v end
function methods:GetAttribute(k) return self._attr[k] end
function methods:GetAttributes() return self._attr end
function methods:Clone()
	local function cp(o)
		local n = newInst(o._class)
		for k, v in pairs(o._props) do if k ~= "Parent" then n._props[k] = v end end
		for k, v in pairs(o._attr) do n._attr[k] = v end
		for _, c in ipairs(o._children) do cp(c).Parent = n end
		return n
	end
	return cp(self)
end
function methods:PivotTo(cf)
	local ancien = self._pivot or self._props.WorldPivot or CF(0, 0, 0)
	local delta = cf * ancien:Inverse()
	for _, d in ipairs(self:GetDescendants()) do if BASEPARTS[d._class] then d._props.CFrame = delta * d._props.CFrame end end
	self._pivot = cf
end
function methods:GetPivot() return self._pivot or (self._props.PrimaryPart and self._props.PrimaryPart.CFrame) or CF(0, 0, 0) end
function methods:SetPrimaryPartCFrame(cf) self._pivot = cf end
function methods:GetBoundingBox() return CF(0, 0, 0), V3(1, 1, 1) end

__methods = methods
Instance = { new = function(cl, parent) local o = newInst(cl); if parent then o.Parent = parent end; return o end }
game = newInst("DataModel", "Game")
workspace = newInst("Workspace"); workspace.Parent = game
local services = { Workspace = workspace }
function game:GetService(n)
	if services[n] then return services[n] end
	local s = newInst(n); s.Parent = game; services[n] = s
	if n == "StarterPlayer" then newInst("StarterPlayerScripts").Parent = s; newInst("StarterCharacterScripts").Parent = s end
	return s
end
local RS = game:GetService("RunService"); rawset(RS, "IsRunning", function() return false end); rawset(RS, "IsStudio", function() return true end)
local CHS = game:GetService("ChangeHistoryService"); rawset(CHS, "SetWaypoint", function() end)
local bp = newInst("Part", "Baseplate"); bp.Parent = workspace
game:GetService("Lighting")
task = { wait = function() if coroutine.isyieldable() then coroutine.yield() end end,
	spawn = function(f, ...) local co = coroutine.create(f); local ok, e = coroutine.resume(co, ...); if not ok then error(e) end end,
	delay = function() end, defer = function(f, ...) f(...) end }
function methods:FireClient(j, ...) __notifs = __notifs or {}; table.insert(__notifs, { j, ... }) end
function methods:GetAttributeChangedSignal(n) return self[n .. "AttrChanged"] end
function methods:GetPlayers() return __joueurs or {} end
function methods:GetDataStore() return { GetAsync = function(_, k) return __ds and __ds[k] end, SetAsync = function(_, k, v) __ds = __ds or {}; __ds[k] = v end } end
function methods:BindToClose(f) __close = f end
function methods:FindFirstChildOfClass(cl) for _, c in ipairs(self._children) do if c._class == cl then return c end end end
require = function(ms) return assert(loadstring(ms.Source, ms.Name))() end

-- export JSON des pièces visibles
function __export(racine, fichier)
	local out = { '{"parts":[' }
	local first = true
	local labels = {}
	for _, o in ipairs(racine:GetDescendants()) do
		if BASEPARTS[o._class] and (o._props.Transparency or 0) < 0.98 then
			local cf, s, c = o._props.CFrame, o._props.Size, o._props.Color
			local shape = o._class == "WedgePart" and "W" or (o._props.Shape and o._props.Shape.Name or "Block")
			local mat = o._props.Material and o._props.Material.Name or "SmoothPlastic"
			local R = cf.R
			out[#out + 1] = (first and "" or ",") .. string.format('["%s",%.2f,%.2f,%.2f,%.2f,%.2f,%.2f,%.4f,%.4f,%.4f,%.4f,%.4f,%.4f,%.4f,%.4f,%.4f,%.3f,%.3f,%.3f,%.2f,"%s"]',
				shape, s.X, s.Y, s.Z, cf.px, cf.py, cf.pz, R[1], R[2], R[3], R[4], R[5], R[6], R[7], R[8], R[9], c.R, c.G, c.B, o._props.Transparency or 0, mat)
			first = false
		end
		if o._class == "TextLabel" then
			local g = o._props.Parent; local part = g and g._props.Parent
			if part and part._props.CFrame and (part._props.Name == "Enseigne" or part._props.Name == "Bandeau") then
				local p = part._props.CFrame
				labels[#labels + 1] = string.format('[%.1f,%.1f,%.1f,"%s"]', p.px, p.py, p.pz, (o._props.Text or ""):gsub('"', "'"))
			end
		end
	end
	out[#out + 1] = '],"labels":[' .. table.concat(labels, ",") .. "]}"
	return table.concat(out)
end
