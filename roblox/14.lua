--[[ SAINT-TABARNOUCHE — PACK K : MAISONS 3D (MESH BLENDER)
  AVANT : importe UNE fois le fichier MaisonQC.glb (Accueil → Importer 3D / Import 3D → MaisonQC.glb → Importer).
  Le modèle « MaisonQC » apparaît dans Workspace (n'importe où, pas grave).
  ENSUITE : colle ce pack dans la barre de commande → Run (jeu ARRÊTÉ).
  • Chaque maison du village reçoit la maison 3D (déclin de bois, volets, galerie, lucarnes, cheminée, glaçons, lumières)
  • Couleurs différentes pour chaque maison, vitres qui brillent le soir, fumée à la cheminée
  • Les anciennes pièces des maisons sont rangées dans ServerStorage.AnciennesMaisonsK (rien n'est perdu)
  Re-coller = refait proprement. Ctrl+Z annule. ]]
if game:GetService("RunService"):IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
local V = workspace:FindFirstChild("SaintTabarnouche")
if not V then error("❌ Colle d'abord la ville v3.") end
local SS = game:GetService("ServerStorage")
local CHS = game:GetService("ChangeHistoryService"); CHS:SetWaypoint("Avant Pack K")
local MAT = Enum.Material
local function rgb(r, g, b) return Color3.fromRGB(r, g, b) end

-- 1. trouver le modèle importé
local modele = SS:FindFirstChild("MaisonQC_Modele")
for _, o in ipairs(workspace:GetDescendants()) do
	if o:IsA("Model") and o.Name:lower():find("maisonqc") and not o:FindFirstAncestor("SaintTabarnouche") then modele = o; break end
end
if not modele then -- import nommé « Scene » : on cherche un modèle qui contient Murs + Porte + Pierre
	for _, o in ipairs(workspace:GetChildren()) do
		if o:IsA("Model") and o.Name ~= "SaintTabarnouche" and o:FindFirstChild("Murs_Node", true) and o:FindFirstChild("Porte_Node", true) then modele = o; break end
	end
end
if not modele then error("❌ Importe d'abord MaisonQC.glb : Accueil → Importer 3D → choisis MaisonQC.glb → Importer. Puis recolle ce pack.") end
if modele.Parent ~= SS then modele.Parent = SS; modele.Name = "MaisonQC_Modele" end

local function trouve(m, cle)
	for _, o in ipairs(m:GetDescendants()) do
		if o:IsA("BasePart") and o.Name:lower():find(cle:lower()) then return o end
	end
end
if not trouve(modele, "Murs") or not trouve(modele, "Porte") or not trouve(modele, "Pierre") then
	error("❌ Le modèle importé n'a pas ses morceaux séparés. Réimporte MaisonQC.glb en DÉCOCHANT « Merge Meshes / Fusionner ».")
end

-- 2. palettes
local VOLETS = { rgb(30, 60, 120), rgb(28, 70, 45), rgb(25, 25, 30), rgb(140, 30, 30), rgb(245, 245, 240) }
local TOITS = { rgb(150, 35, 35), rgb(45, 50, 60), rgb(30, 70, 50), rgb(35, 55, 110) }
local LUMS = { rgb(255, 215, 140), rgb(255, 80, 80), rgb(120, 200, 255), rgb(130, 255, 140) }
local function style(p, nom, i, murCoul)
	nom = nom:lower()
	for _, sa in ipairs(p:GetChildren()) do if sa:IsA("SurfaceAppearance") then sa:Destroy() end end
	p.Anchored = true; p.CanCollide = false; p.CastShadow = true; p.Transparency = 0
	if nom:find("murs") then p.Color = murCoul; p.Material = MAT.WoodPlanks
	elseif nom:find("boiseries") then p.Color = rgb(244, 242, 235); p.Material = MAT.SmoothPlastic
	elseif nom:find("vitres") then p.Color = rgb(255, 214, 150); p.Material = MAT.Neon; p.CastShadow = false
	elseif nom:find("volets") then p.Color = VOLETS[i % #VOLETS + 1]; p.Material = MAT.Wood
	elseif nom:find("porte") then p.Color = rgb(95, 52, 28); p.Material = MAT.Wood
	elseif nom:find("toit") then p.Color = TOITS[i % #TOITS + 1]; p.Material = MAT.Metal
	elseif nom:find("neige") then p.Color = rgb(245, 248, 255); p.Material = MAT.Snow
	elseif nom:find("pierre") then p.Color = rgb(150, 146, 140); p.Material = MAT.Slate
	elseif nom:find("plancher") then p.Color = rgb(140, 95, 55); p.Material = MAT.WoodPlanks; p.CanCollide = true
	elseif nom:find("glacons") then p.Color = rgb(200, 230, 255); p.Material = MAT.Glass; p.Transparency = 0.35; p.CastShadow = false
	elseif nom:find("lumieres") then p.Color = LUMS[i % #LUMS + 1]; p.Material = MAT.Neon; p.CastShadow = false
	elseif nom:find("couronne") then p.Color = rgb(30, 105, 50); p.Material = MAT.Grass
	end
end

-- 3. mesure du modèle (fonctionne peu importe l'échelle / l'orientation de l'import)
local murs, porte, pierre = trouve(modele, "Murs"), trouve(modele, "Porte"), trouve(modele, "Pierre")
local devant = (porte.Position - murs.Position) * Vector3.new(1, 0, 1)
devant = devant.Magnitude > 0.01 and devant.Unit or Vector3.new(0, 0, -1)
local droite = devant:Cross(Vector3.yAxis)
local largeur = math.abs(droite.X) * murs.Size.X + math.abs(droite.Z) * murs.Size.Z -- ≈ 20 dans Blender
local sol = pierre.Position.Y - pierre.Size.Y / 2
local hautMurs = (murs.Position.Y - murs.Size.Y / 2) - sol -- dessus de la fondation
modele.WorldPivot = CFrame.lookAt(Vector3.new(murs.Position.X, sol, murs.Position.Z), Vector3.new(murs.Position.X, sol, murs.Position.Z) + devant)
local U = largeur / 20 -- 1 unité Blender

-- 4. poser sur chaque maison
local RANGE = SS:FindFirstChild("AnciennesMaisonsK") or Instance.new("Folder")
RANGE.Name = "AnciennesMaisonsK"; RANGE.Parent = SS
local GARDER = { Corps = true, MaisonMesh = true }
local DM = V:FindFirstChild("Maisons", true)
local n = 0
if DM then
	for i, m in ipairs(DM:GetChildren()) do
		local corps = m:FindFirstChild("Corps")
		if corps and corps:IsA("BasePart") then
			local vieux = m:FindFirstChild("MaisonMesh"); if vieux then vieux:Destroy() end
			-- couleur d'origine (avant qu'on cache le corps)
			local murCoul = corps:GetAttribute("CouleurK") or corps.Color
			corps:SetAttribute("CouleurK", murCoul)
			if murCoul.R + murCoul.G + murCoul.B < 0.35 or (murCoul.R > 0.55 and murCoul.G > 0.55 and murCoul.B > 0.5 and math.abs(murCoul.R - murCoul.B) < 0.05) then
				murCoul = ({ rgb(150, 45, 40), rgb(60, 95, 150), rgb(225, 205, 160), rgb(120, 80, 50) })[i % 4 + 1]
			end
			-- ranger les anciennes pièces
			local box = RANGE:FindFirstChild(m.Name) or Instance.new("Folder"); box.Name = m.Name; box.Parent = RANGE
			for _, c in ipairs(m:GetChildren()) do if not GARDER[c.Name] then c.Parent = box end end
			-- base (corps : le devant est -Z)
			local w = corps:GetAttribute("LargeurK") or corps.Size.X
			corps:SetAttribute("LargeurK", w)
			local base = corps.CFrame * CFrame.new(0, -corps.Size.Y / 2, 0)
			local s = math.min(w / 20, 1.1)
			-- copie du modèle
			local c = modele:Clone(); c.Name = "MaisonMesh"
			c:ScaleTo(c:GetScale() * s / U)
			c:PivotTo(base)
			for _, p in ipairs(c:GetDescendants()) do
				if p:IsA("BasePart") then style(p, p.Name, i, murCoul) end
			end
			-- vitres qui éclairent un peu, fumée à la cheminée
			local vit = trouve(c, "Vitres")
			if vit then local l = Instance.new("PointLight"); l.Color = rgb(255, 200, 130); l.Range = 14; l.Brightness = 0.6; l.Shadows = false; l.Parent = vit end
			local pi = trouve(c, "Pierre")
			if pi then
				local hautChem = pi.Position.Y + pi.Size.Y / 2
				local a = Instance.new("Part"); a.Name = "FumeeCheminee"; a.Size = Vector3.new(1, 1, 1); a.Transparency = 1; a.Anchored = true; a.CanCollide = false; a.CanQuery = false
				a.CFrame = CFrame.new((base * CFrame.new(-5 * s, 0, 4 * s)).Position.X, hautChem + 0.5, (base * CFrame.new(-5 * s, 0, 4 * s)).Position.Z); a.Parent = c
				local f = Instance.new("Smoke"); f.Size = 2; f.RiseVelocity = 3; f.Opacity = 0.12; f.Parent = a
			end
			c.Parent = m
			-- le corps devient la boîte de collision invisible, à la taille du mesh
			local hc = (hautMurs / U + 12) * s
			local dc = 16 * s
			corps.Size = Vector3.new(20 * s, hc, dc)
			corps.CFrame = base * CFrame.new(0, hc / 2, 0)
			corps.Transparency = 1; corps.CanCollide = true
			for _, d in ipairs(corps:GetChildren()) do if d:IsA("Decal") or d:IsA("Texture") or d:IsA("SurfaceGui") then d.Parent = box end end
			n += 1
		end
	end
end
CHS:SetWaypoint("Pack K")
print(string.format("✅ PACK K TERMINÉ : %d maisons 3D posées (anciennes pièces dans ServerStorage.AnciennesMaisonsK)", n))
