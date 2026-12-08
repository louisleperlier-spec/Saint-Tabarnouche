--[[ ================================================================
  SAINT-TABARNOUCHE v3 — PARTIE 3 : LE LOBBY CHALET EN BOIS
  À coller APRÈS les Parties 1 et 2, jeu ARRÊTÉ, ⌘+Entrée.
  Grand chalet en bois rond (dans le ciel, au-dessus de la ville) :
  Accueil/Spawn, équipes BLEUS ❄️ / ROUGES 🔥, foyer en pierre avec feu,
  sapin, sofas, tableau Meilleurs joueurs, coin Boutique & Pulls avec
  mannequins, grande porte « VERS LA VILLE ».
=================================================================== ]]
local RunService = game:GetService("RunService")
if RunService:IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
if not game:GetService("ReplicatedStorage"):FindFirstChild("STRemotes") then error("⚠️ Colle d'abord les Parties 1 et 2.") end
print("🏔️ Partie 3 : lobby chalet...")

local CHS = game:GetService("ChangeHistoryService")
local RS = game:GetService("ReplicatedStorage")
local SSS = game:GetService("ServerScriptService")
local Teams = game:GetService("Teams")
local SP = game:GetService("StarterPlayer")
CHS:SetWaypoint("Avant Partie 3")
for _, p in ipairs({ { workspace, "LobbyChalet" }, { SSS, "STLobby" } }) do local o = p[1]:FindFirstChild(p[2]); if o then o:Destroy() end end

local function rgb(r, g, b) return Color3.fromRGB(r, g, b) end
local MAT = Enum.Material
local BOIS, BOIS2, BOIS3 = rgb(140, 90, 52), rgb(110, 68, 38), rgb(170, 115, 70)
local PIERRE, BLANC, OR, BLEU, ROUGE = rgb(140, 136, 130), rgb(250, 250, 252), rgb(255, 196, 64), rgb(0, 62, 165), rgb(200, 40, 45)
local Y = 600
local LOB = Instance.new("Model"); LOB.Name = "LobbyChalet"

local function P(nom, taille, cf, couleur, mat, forme, parent)
	local p = Instance.new("Part")
	p.Name = nom; p.Size = taille; p.CFrame = cf; p.Color = couleur; p.Material = mat or MAT.SmoothPlastic
	p.Anchored = true; p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
	if forme then p.Shape = forme end
	p.Parent = parent or LOB
	return p
end
local function deco(p) p.CanCollide = false; p.CastShadow = false; return p end
local function L(x, y, z) return CFrame.new(x, Y + y, z) end
local function ecrire(part, texte, fond, couleur, face)
	local g = Instance.new("SurfaceGui"); g.Face = face or Enum.NormalId.Front; g.LightInfluence = 0
	g.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud; g.PixelsPerStud = 30
	local l = Instance.new("TextLabel"); l.Size = UDim2.fromScale(1, 1); l.BackgroundColor3 = fond; l.BackgroundTransparency = fond and 0 or 1
	l.Text = texte; l.TextColor3 = couleur or BLANC; l.Font = Enum.Font.FredokaOne; l.TextScaled = true
	local pad = Instance.new("UIPadding"); pad.PaddingLeft = UDim.new(0.04, 0); pad.PaddingRight = UDim.new(0.04, 0); pad.PaddingTop = UDim.new(0.1, 0); pad.PaddingBottom = UDim.new(0.1, 0); pad.Parent = l
	l.Parent = g; g.Parent = part
	return l
end
local function lum(p, c, r, b) local l = Instance.new("PointLight"); l.Color = c; l.Range = r; l.Brightness = b; l.Parent = p; return l end

-- dimensions : x -45..45, z -35..35, murs 22 de haut, toit en A jusqu'à 46
local WX, WZ, H = 90, 70, 22
P("Plancher", Vector3.new(WX, 1, WZ), L(0, -0.5, 0), BOIS3, MAT.WoodPlanks)
P("Tapis", Vector3.new(26, 0.1, 20), L(0, 0.05, 2), rgb(170, 30, 35), MAT.Fabric)
P("TapisEntree", Vector3.new(14, 0.1, 30), L(0, 0.05, 20), rgb(170, 30, 35), MAT.Fabric)
-- murs en rondins (bandes horizontales)
for y = 0, H - 2, 2 do
	local c = (y / 2) % 2 == 0 and BOIS or BOIS2
	P("RondinG", Vector3.new(2, 2, WZ), L(-WX / 2, y + 1, 0), c, MAT.Wood, nil)
	P("RondinD", Vector3.new(2, 2, WZ), L(WX / 2, y + 1, 0), c, MAT.Wood, nil)
	P("RondinAvant", Vector3.new(WX, 2, 2), L(0, y + 1, WZ / 2), c, MAT.Wood, nil)
end
-- mur du fond (nord) : grandes fenêtres en triangle autour du foyer
P("FondBas", Vector3.new(WX, 4, 2), L(0, 2, -WZ / 2), BOIS2, MAT.Wood)
for _, x in ipairs({ -42, -27, -14, 14, 27, 42 }) do P("Montant", Vector3.new(2, 40, 2), L(x, 22, -WZ / 2), BOIS2, MAT.Wood) end
for _, sx in ipairs({ -1, 1 }) do
	for _, xc in ipairs({ 20.5, 34.5 }) do
		local v = P("Vitre", Vector3.new(11, 34, 0.4), L(sx * xc, 21, -WZ / 2), rgb(30, 50, 90), MAT.Glass)
		v.Transparency = 0.55
		P("Traverse", Vector3.new(12, 1, 1.4), L(sx * xc, 16, -WZ / 2), BOIS2, MAT.Wood)
	end
end
-- toit en A (deux pans) + poutres
local demi, haut = WX / 2 + 3, 24
local long = math.sqrt(demi * demi + haut * haut)
local ang = math.atan2(haut, demi)
for _, s in ipairs({ -1, 1 }) do
	P("PanToit", Vector3.new(long, 1.2, WZ + 6), L(s * demi / 2, H + haut / 2, 0) * CFrame.Angles(0, 0, -s * ang), BOIS2, MAT.WoodPlanks)
	deco(P("NeigeToit", Vector3.new(long, 0.6, WZ + 6), L(s * demi / 2, H + haut / 2 + 0.9, 0) * CFrame.Angles(0, 0, -s * ang), BLANC, MAT.Snow))
end
for z = -30, 30, 12 do
	for _, s in ipairs({ -1, 1 }) do
		P("Chevron", Vector3.new(long, 1.6, 1.6), L(s * demi / 2, H + haut / 2 - 1.4, z) * CFrame.Angles(0, 0, -s * ang), rgb(90, 55, 30), MAT.Wood)
	end
	P("Entrait", Vector3.new(WX, 1.8, 1.8), L(0, H + 1, z), rgb(90, 55, 30), MAT.Wood)
end
-- pignon de façade (avant, sud) plein en bois
for _, s in ipairs({ -1, 1 }) do
	local w = Instance.new("WedgePart"); w.Name = "Pignon"; w.Anchored = true; w.Color = BOIS; w.Material = MAT.Wood
	w.Size = Vector3.new(2, haut, WX / 2); w.CFrame = L(s * WX / 4, H + haut / 2, WZ / 2) * CFrame.Angles(0, s < 0 and math.pi / 2 or -math.pi / 2, 0); w.Parent = LOB
	local w2 = w:Clone(); w2.CFrame = L(s * WX / 4, H + haut / 2, -WZ / 2) * CFrame.Angles(0, s < 0 and math.pi / 2 or -math.pi / 2, 0); w2.Transparency = 0.6; w2.Material = MAT.Glass; w2.Color = rgb(30, 50, 90); w2.Parent = LOB
end

-- FOYER EN PIERRE (centre du mur du fond) avec feu
P("Cheminee", Vector3.new(18, 46, 6), L(0, 23, -WZ / 2 + 2), PIERRE, MAT.Cobblestone)
P("Atre", Vector3.new(10, 7, 2), L(0, 4.5, -WZ / 2 + 5.2), rgb(30, 25, 25), MAT.Slate)
P("Manteau", Vector3.new(16, 1.4, 3), L(0, 10, -WZ / 2 + 5.4), rgb(90, 55, 30), MAT.Wood)
local buche = P("Buches", Vector3.new(6, 1.4, 1.4), L(0, 1.4, -WZ / 2 + 5.4) * CFrame.Angles(0, 0, 0), rgb(80, 50, 25), MAT.Wood)
local feu = Instance.new("Fire"); feu.Size = 7; feu.Heat = 8; feu.Color = rgb(255, 150, 40); feu.SecondaryColor = rgb(255, 60, 20); feu.Parent = buche
lum(buche, rgb(255, 150, 70), 40, 2.5)
for _, sx in ipairs({ -5, 5 }) do
	local b = deco(P("Bougie", Vector3.new(0.6, 1.6, 0.6), L(sx, 11.5, -WZ / 2 + 5.4), BLANC))
	local f = Instance.new("Fire"); f.Size = 1; f.Heat = 2; f.Parent = b
end
local guirl = deco(P("GuirlandeManteau", Vector3.new(16, 1, 1), L(0, 9.2, -WZ / 2 + 6.4), rgb(30, 110, 55), MAT.Grass))
-- foyer extérieur central (rond) + sofas
P("FoyerRond", Vector3.new(2, 10, 10), L(0, 1, 2) * CFrame.Angles(0, 0, math.rad(90)), PIERRE, MAT.Cobblestone, Enum.PartType.Cylinder)
local f2 = deco(P("Braise", Vector3.new(3, 0.6, 3), L(0, 2.2, 2), rgb(255, 120, 30), MAT.Neon))
local feu2 = Instance.new("Fire"); feu2.Size = 5; feu2.Heat = 6; feu2.Parent = f2
lum(f2, rgb(255, 150, 70), 30, 2)
for _, c in ipairs({ { -11, 2, 90 }, { 11, 2, -90 }, { 0, 12, 180 } }) do
	local base = L(c[1], 0, c[2]) * CFrame.Angles(0, math.rad(c[3]), 0)
	P("Sofa", Vector3.new(12, 2.4, 4), base * CFrame.new(0, 1.2, 0), rgb(120, 60, 35), MAT.Fabric)
	P("Dossier", Vector3.new(12, 3, 1.2), base * CFrame.new(0, 3, 1.6), rgb(120, 60, 35), MAT.Fabric)
	local siege = Instance.new("Seat"); siege.Size = Vector3.new(4, 0.5, 3); siege.CFrame = base * CFrame.new(0, 2.6, -0.2); siege.Transparency = 1; siege.Anchored = true; siege.Parent = LOB
end
P("TableBasse", Vector3.new(5, 1.6, 3), L(-14, 0.8, 12), rgb(90, 55, 30), MAT.Wood)

-- SAPIN (à gauche du foyer)
do
	local x, z = -22, -22
	P("Tronc", Vector3.new(1.6, 4, 1.6), L(x, 2, z), rgb(90, 60, 35), MAT.Wood)
	for i = 0, 4 do
		local s = 14 - i * 2.6
		P("Etage", Vector3.new(s, 4.2, s), L(x, 5 + i * 3.6, z) * CFrame.Angles(0, math.rad(i * 25), 0), rgb(28, 88, 52), MAT.Grass)
		for k = 0, 7 do
			local a = k / 8 * math.pi * 2 + i
			deco(P("Boule", Vector3.new(0.8, 0.8, 0.8), L(x + math.cos(a) * s * 0.52, 4 + i * 3.6, z + math.sin(a) * s * 0.52), ({ rgb(255, 70, 70), OR, rgb(60, 220, 255), rgb(255, 80, 200) })[k % 4 + 1], MAT.Neon, Enum.PartType.Ball))
		end
	end
	local e = deco(P("Etoile", Vector3.new(1.8, 1.8, 1.8), L(x, 23.5, z), OR, MAT.Neon, Enum.PartType.Ball)); lum(e, OR, 20, 2)
	for k = 0, 5 do P("Cadeau", Vector3.new(2.4, 2, 2.4), L(x - 6 + k * 2.6, 1, z + 7) * CFrame.Angles(0, k, 0), ({ ROUGE, rgb(40, 140, 80), BLEU, OR })[k % 4 + 1]) end
end

-- MUR GAUCHE : ACCUEIL / SPAWN + équipes
local acc = deco(P("Accueil", Vector3.new(0.4, 5, 30), L(-WX / 2 + 1.3, 17, 10), rgb(170, 30, 40)))
ecrire(acc, "⚜ ACCUEIL / SPAWN ⚜", rgb(170, 30, 40), rgb(255, 235, 190), Enum.NormalId.Right)
local bleus = deco(P("PanneauBleus", Vector3.new(0.4, 4, 13), L(-WX / 2 + 1.3, 11, 2), BLEU))
ecrire(bleus, "BLEUS ❄️", BLEU, BLANC, Enum.NormalId.Right)
local rouges = deco(P("PanneauRouges", Vector3.new(0.4, 4, 13), L(-WX / 2 + 1.3, 11, 18), ROUGE))
ecrire(rouges, "ROUGES 🔥", ROUGE, BLANC, Enum.NormalId.Right)
for _, t in ipairs({ { "Bleus", BLEU, 2 }, { "Rouges", ROUGE, 18 } }) do
	local pad = P("Equipe" .. t[1], Vector3.new(10, 0.6, 10), L(-WX / 2 + 8, 0.3, t[3]), t[2], MAT.Neon)
	pad:SetAttribute("Equipe", t[1])
end
-- comptoir d'accueil
P("ComptoirAccueil", Vector3.new(6, 4, 26), L(-WX / 2 + 16, 2, 10), BOIS2, MAT.Wood)
deco(P("PoutineComptoir", Vector3.new(2, 1, 2), L(-WX / 2 + 16, 4.5, 4), rgb(240, 190, 90)))
-- tableau Meilleurs joueurs
local tab = P("TableauScores", Vector3.new(0.4, 12, 12), L(-WX / 2 + 1.3, 9, -16), rgb(20, 20, 26))
local scores = ecrire(tab, "MEILLEURS JOUEURS\n…", rgb(20, 20, 26), rgb(255, 235, 190), Enum.NormalId.Right)
scores.Name = "Scores"; scores.TextXAlignment = Enum.TextXAlignment.Left
-- drapeaux du Québec au mur
for _, z in ipairs({ -4, 28 }) do
	local d = deco(P("DrapeauQC", Vector3.new(0.3, 5, 7.5), L(-WX / 2 + 1.4, 17, z), BLEU))
	ecrire(d, "⚜ ✚ ⚜", BLEU, BLANC, Enum.NormalId.Right)
end

-- MUR DROIT : BOUTIQUE & PULLS (vitrine avec mannequins)
local bp = deco(P("BoutiquePulls", Vector3.new(0.4, 6, 34), L(WX / 2 - 1.3, 17, 6), rgb(30, 100, 60)))
ecrire(bp, "BOUTIQUE & PULLS", rgb(30, 100, 60), BLANC, Enum.NormalId.Left)
local vitre = P("VitrineBoutique", Vector3.new(0.4, 12, 34), L(WX / 2 - 12, 6, 6), rgb(200, 230, 255), MAT.Glass)
vitre.Transparency = 0.7; vitre.CanCollide = false
local PULLS = { rgb(90, 200, 245), rgb(255, 130, 200), rgb(90, 200, 245), rgb(255, 130, 200), rgb(30, 60, 160) }
for i, c in ipairs(PULLS) do
	local z = -8 + (i - 1) * 7
	P("Socle", Vector3.new(4, 1, 4), L(WX / 2 - 6, 0.5, z), rgb(220, 220, 225))
	P("Jambes", Vector3.new(2, 4, 1.2), L(WX / 2 - 6, 3, z), rgb(235, 235, 240))
	P("Pull", Vector3.new(2.4, 2.8, 1.4), L(WX / 2 - 6, 6.4, z), c, MAT.Fabric)
	P("Tete", Vector3.new(1.4, 1.4, 1.4), L(WX / 2 - 6, 8.6, z), rgb(240, 240, 245))
	local spot = deco(P("Spot", Vector3.new(0.6, 0.6, 0.6), L(WX / 2 - 6, 14, z), BLANC, MAT.Neon)); lum(spot, BLANC, 10, 1)
end
local caisse = P("CaisseBoutique", Vector3.new(4, 4, 8), L(WX / 2 - 16, 2, 22), BOIS2, MAT.Wood)
local ppB = Instance.new("ProximityPrompt"); ppB.Name = "OuvrirBoutique"; ppB.ActionText = "Ouvrir la boutique"; ppB.ObjectText = "Boutique & Pulls"; ppB.KeyboardKeyCode = Enum.KeyCode.E; ppB.Parent = caisse

-- PORTE « VERS LA VILLE » (façade sud)
P("CadrePorte", Vector3.new(16, 14, 2.4), L(0, 7, WZ / 2), BOIS2, MAT.Wood).Transparency = 0
local ouverture = P("PorteVille", Vector3.new(12, 11, 1), L(0, 5.5, WZ / 2 - 0.8), rgb(180, 220, 255), MAT.Neon)
ouverture.Transparency = 0.35; ouverture.CanCollide = false
local enV = deco(P("VersLaVille", Vector3.new(18, 3, 0.4), L(0, 15.5, WZ / 2 - 1.4), rgb(30, 100, 60)))
ecrire(enV, "❄ VERS LA VILLE ❄", rgb(30, 100, 60), BLANC, Enum.NormalId.Back)
-- (le cadre plein bloque : on ouvre le milieu)
for _, o in ipairs(LOB:GetChildren()) do
	if o.Name == "CadrePorte" then o:Destroy() end
	if o.Name == "RondinAvant" and o.Position.Y < Y + 12 then
		-- coupe les rondins avant à l'endroit de la porte
		local y = o.Position.Y - Y
		o:Destroy()
		for _, s in ipairs({ -1, 1 }) do P("RondinAvant", Vector3.new(WX / 2 - 7, 2, 2), L(s * (WX / 4 + 3.5), y, WZ / 2), BOIS, MAT.Wood) end
	end
end
for _, s in ipairs({ -1, 1 }) do P("Montant", Vector3.new(2, 12, 2.6), L(s * 7, 6, WZ / 2), rgb(90, 55, 30), MAT.Wood) end
P("Linteau", Vector3.new(16, 1.4, 2.6), L(0, 12, WZ / 2), rgb(90, 55, 30), MAT.Wood)
local declencheur = P("ZoneVersVille", Vector3.new(12, 10, 3), L(0, 5, WZ / 2 + 1), BLANC)
declencheur.Transparency = 1; declencheur.CanCollide = false

-- plafonniers chauds
for _, x in ipairs({ -24, 0, 24 }) do
	for _, z in ipairs({ -12, 14 }) do
		local l = deco(P("Lustre", Vector3.new(3, 1, 3), L(x, H - 1, z), rgb(255, 220, 160), MAT.Neon)); lum(l, rgb(255, 200, 130), 30, 1.2)
	end
end

-- SPAWN du lobby
local spawn = Instance.new("SpawnLocation"); spawn.Name = "ApparitionLobby"; spawn.Size = Vector3.new(10, 0.6, 8)
spawn.CFrame = L(-WX / 2 + 26, 0.3, 10); spawn.Anchored = true; spawn.Transparency = 1; spawn.CanCollide = false; spawn.Duration = 0
spawn.Parent = LOB
local sv = workspace:FindFirstChild("SaintTabarnouche") and workspace.SaintTabarnouche:FindFirstChild("ApparitionVille")
if sv then sv.Enabled = false end
LOB.Parent = workspace

-- destination « Lobby » dans le menu Téléport
local dest = RS:FindFirstChild("STDestinations")
if dest and not dest:FindFirstChild("Lobby") then
	local v = Instance.new("Vector3Value"); v.Name = "Lobby"; v.Value = Vector3.new(-WX / 2 + 26, Y + 3, 10); v:SetAttribute("Ordre", 0); v:SetAttribute("Icone", "🏔️"); v.Parent = dest
end
-- remote pour ouvrir la boutique depuis la caisse
local rem = RS.STRemotes
if not rem:FindFirstChild("OuvrirPage") then local e = Instance.new("RemoteEvent"); e.Name = "OuvrirPage"; e.Parent = rem end
local hud = SP.StarterPlayerScripts:FindFirstChild("STHud")
if hud and not hud.Source:find("OuvrirPage") then
	hud.Source = hud.Source:gsub("gui%.Parent = joueur:WaitForChild%(\"PlayerGui\"%)", "R:WaitForChild(\"OuvrirPage\").OnClientEvent:Connect(function(p, a) ouvrir(p, a) end)\ngui.Parent = joueur:WaitForChild(\"PlayerGui\")")
end

-- équipes
for _, t in ipairs({ { "Bleus", BrickColor.new("Bright blue") }, { "Rouges", BrickColor.new("Bright red") } }) do
	if not Teams:FindFirstChild(t[1]) then local tm = Instance.new("Team"); tm.Name = t[1]; tm.TeamColor = t[2]; tm.AutoAssignable = false; tm.Parent = Teams end
end

-- SERVEUR DU LOBBY
local s = Instance.new("Script"); s.Name = "STLobby"
s.Source = [==[
local Players = game:GetService("Players")
local Teams = game:GetService("Teams")
local RS = game:GetService("ReplicatedStorage")
local LOB = workspace:WaitForChild("LobbyChalet")
local R = RS:WaitForChild("STRemotes")
local DEST = RS:WaitForChild("STDestinations")
local function joueurDe(hit) local m = hit:FindFirstAncestorOfClass("Model"); return m and Players:GetPlayerFromCharacter(m) end
local attente = {}
-- équipes
for _, nom in ipairs({ "Bleus", "Rouges" }) do
	LOB:WaitForChild("Equipe" .. nom).Touched:Connect(function(hit)
		local j = joueurDe(hit)
		if j and j.Team ~= Teams[nom] then j.Team = Teams[nom]; R.Notif:FireClient(j, nom == "Bleus" and "❄️ Tu es dans l'équipe BLEUS!" or "🔥 Tu es dans l'équipe ROUGES!") end
	end)
end
-- porte vers la ville
LOB:WaitForChild("ZoneVersVille").Touched:Connect(function(hit)
	local j = joueurDe(hit)
	if not j or attente[j] then return end
	attente[j] = true
	local v = DEST:FindFirstChild("Place centrale")
	if v and j.Character then j.Character:PivotTo(CFrame.new(v.Value + Vector3.new(0, 3, 0))) end
	task.delay(1, function() attente[j] = nil end)
end)
-- caisse de la boutique
LOB:WaitForChild("CaisseBoutique"):WaitForChild("OuvrirBoutique").Triggered:Connect(function(j) R.OuvrirPage:FireClient(j, "Boutique", "Vêtements") end)
-- tableau des meilleurs joueurs
local label = LOB:WaitForChild("TableauScores"):FindFirstChildOfClass("SurfaceGui"):FindFirstChild("Scores", true)
while true do
	local t = {}
	for _, j in ipairs(Players:GetPlayers()) do table.insert(t, { j.DisplayName, j:GetAttribute("Pieces") or 0 }) end
	table.sort(t, function(a, b) return a[2] > b[2] end)
	local lignes = { "🏆 MEILLEURS JOUEURS" }
	for i = 1, math.min(8, #t) do table.insert(lignes, i .. ". " .. t[i][1] .. " — " .. t[i][2] .. " 🪙") end
	if label then label.Text = table.concat(lignes, "\n") end
	task.wait(5)
end
]==]
s.Parent = SSS

CHS:SetWaypoint("Partie 3 lobby")
print("✅ PARTIE 3 TERMINÉE! Le lobby chalet est installé. Fais Play : tu apparais dans le chalet.")
