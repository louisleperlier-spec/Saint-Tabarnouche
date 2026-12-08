--[[ SAINT-TABARNOUCHE — PACK M : INTÉRIEUR DES MAISONS
  À coller APRÈS le Pack K (maisons 3D). Barre de commande → Run (jeu ARRÊTÉ).
  • Chaque maison : porte « Entrer » (E) sur la galerie, et « Sortir » à l'intérieur
  • Salon : foyer qui brûle, télé, sofa, fauteuil, table basse, tapis, bibliothèque, lampe, sapin avec cadeaux
  • Cuisine : frigo, comptoirs avec portes et poignées, évier, cuisinière (ronds + four), hotte, armoires du haut,
    table avec 4 chaises, bol de fruits
  • Chambre : lit (tête de lit, matelas, oreillers, couette), table de nuit + lampe, garde-robe, tapis
  • Salle de bain : bain, toilette, lavabo avec miroir
  • Plancher de bois, carrelage cuisine/bain, papier peint de couleur différente par maison, fenêtres avec rideaux, plafonniers
  Re-coller = refait proprement. Ctrl+Z annule. ]]
if game:GetService("RunService"):IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
local V = workspace:FindFirstChild("SaintTabarnouche")
if not V then error("❌ Colle d'abord la ville v3.") end
local CHS = game:GetService("ChangeHistoryService"); CHS:SetWaypoint("Avant Pack M")
local SSS = game:GetService("ServerScriptService")
local MAT = Enum.Material
local CYL, BALL = Enum.PartType.Cylinder, Enum.PartType.Ball
local function rgb(r, g, b) return Color3.fromRGB(r, g, b) end
local BLANC, NOIR, CHAUD = rgb(245, 244, 238), rgb(30, 30, 34), rgb(255, 214, 160)
local BOIS, BOISP, INOX = rgb(130, 88, 52), rgb(196, 150, 100), rgb(190, 194, 200)
local nP = 0

local function bati(parent, B)
	-- B(x, y, z, ry) -> CFrame local à la maison
	local function P(nom, t, x, y, z, coul, mat, forme, ry, col)
		local p = Instance.new("Part"); p.Name = nom; p.Size = t; p.CFrame = B(x, y, z, ry or 0); p.Color = coul
		p.Material = mat or MAT.SmoothPlastic; p.Anchored = true; p.CanCollide = col == true; p.CastShadow = false
		p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
		if forme then p.Shape = forme end; p.Parent = parent; nP += 1; return p
	end
	local function lum(p, c, r, b) local l = Instance.new("PointLight"); l.Color = c or CHAUD; l.Range = r or 14; l.Brightness = b or 0.9; l.Shadows = false; l.Parent = p; return l end
	return P, lum
end

local PAPIERS = { rgb(232, 220, 196), rgb(196, 214, 226), rgb(214, 226, 200), rgb(236, 206, 200), rgb(226, 214, 236), rgb(240, 232, 210) }
local COUETTES = { rgb(170, 40, 45), rgb(40, 80, 150), rgb(60, 120, 80), rgb(230, 200, 120), rgb(150, 80, 140) }
local SOFAS = { rgb(120, 40, 40), rgb(60, 70, 90), rgb(150, 130, 100), rgb(40, 90, 70) }

local DM = V:FindFirstChild("Maisons", true)
local nM = 0
if DM then
	for i, m in ipairs(DM:GetChildren()) do
		local corps = m:FindFirstChild("Corps")
		if corps and corps:IsA("BasePart") and m:FindFirstChild("MaisonMesh") then
			local vieux = m:FindFirstChild("InterieurL"); if vieux then vieux:Destroy() end
			local I = Instance.new("Model"); I.Name = "InterieurL"; I.Parent = m
			corps.CanCollide = false; corps.CanQuery = false
			local s = corps.Size.X / 20
			local base = corps.CFrame * CFrame.new(0, -corps.Size.Y / 2, 0)
			local y0 = 1.6 * s + 0.1 -- dessus du plancher
			local function B(x, y, z, ry) return base * CFrame.new(x, y0 + y, z) * CFrame.Angles(0, ry, 0) end
			local P, lum = bati(I, B)
			local hx, hz, ch = 10 * s - 0.55, 8 * s - 0.55, 12 * s - 0.4
			local papier = PAPIERS[i % #PAPIERS + 1]
			local T = 0.3 -- épaisseur des murs

			-- ===== enveloppe : plancher, plafond, murs (collision) =====
			P("Plancher", Vector3.new(2 * hx, 0.2, 2 * hz), 0, -0.1, 0, BOISP, MAT.WoodPlanks, nil, 0, true)
			P("Plafond", Vector3.new(2 * hx, 0.2, 2 * hz), 0, ch + 0.1, 0, BLANC, MAT.SmoothPlastic, nil, 0, true)
			-- mur avant avec ouverture de porte (x = 0, largeur 3.6, hauteur 7.6)
			local function murZ(z, x1, x2, trous, coul) -- mur parallèle à X
				local pts = { x1 }
				for _, t in ipairs(trous or {}) do table.insert(pts, t[1] - t[2] / 2); table.insert(pts, t[1] + t[2] / 2) end
				table.insert(pts, x2)
				for k = 1, #pts, 2 do
					local a, b = pts[k], pts[k + 1]
					if b - a > 0.05 then P("Mur", Vector3.new(b - a, ch, T), (a + b) / 2, ch / 2, z, coul or papier, MAT.SmoothPlastic, nil, 0, true) end
				end
				for _, t in ipairs(trous or {}) do
					P("Linteau", Vector3.new(t[2], ch - 7.6, T), t[1], 7.6 + (ch - 7.6) / 2, z, coul or papier, MAT.SmoothPlastic, nil, 0, true)
					P("Cadre", Vector3.new(t[2] + 0.6, 0.4, T + 0.2), t[1], 7.7, z, BLANC)
					for sx = -1, 1, 2 do P("Cadre", Vector3.new(0.3, 7.6, T + 0.2), t[1] + sx * (t[2] / 2 + 0.15), 3.8, z, BLANC) end
				end
			end
			local function murX(x, z1, z2, trous, coul) -- mur parallèle à Z
				local pts = { z1 }
				for _, t in ipairs(trous or {}) do table.insert(pts, t[1] - t[2] / 2); table.insert(pts, t[1] + t[2] / 2) end
				table.insert(pts, z2)
				for k = 1, #pts, 2 do
					local a, b = pts[k], pts[k + 1]
					if b - a > 0.05 then P("Mur", Vector3.new(T, ch, b - a), x, ch / 2, (a + b) / 2, coul or papier, MAT.SmoothPlastic, nil, 0, true) end
				end
				for _, t in ipairs(trous or {}) do
					P("Linteau", Vector3.new(T, ch - 7.6, t[2]), x, 7.6 + (ch - 7.6) / 2, t[1], coul or papier, MAT.SmoothPlastic, nil, 0, true)
					P("Cadre", Vector3.new(T + 0.2, 0.4, t[2] + 0.6), x, 7.7, t[1], BLANC)
					for sz = -1, 1, 2 do P("Cadre", Vector3.new(T + 0.2, 7.6, 0.3), x, 3.8, t[1] + sz * (t[2] / 2 + 0.15), BLANC) end
				end
			end
			murZ(-hz - T / 2, -hx - T, hx + T, { { 0, 3.6 } })
			murZ(hz + T / 2, -hx - T, hx + T)
			murX(-hx - T / 2, -hz, hz); murX(hx + T / 2, -hz, hz)
			-- plinthes
			for _, z in ipairs({ -hz + 0.08, hz - 0.08 }) do P("Plinthe", Vector3.new(2 * hx, 0.5, 0.12), 0, 0.25, z, BLANC) end
			for _, x in ipairs({ -hx + 0.08, hx - 0.08 }) do P("Plinthe", Vector3.new(0.12, 0.5, 2 * hz), x, 0.25, 0, BLANC) end

			-- fenêtres intérieures (aux mêmes places que dehors) avec rideaux
			local function fen(x, y, z, ry)
				local w, h = 2.6 * s, 3.4 * s
				P("VitreNuit", Vector3.new(w, h, 0.1), x, y, z, rgb(30, 50, 95), MAT.Glass, nil, ry).Transparency = 0.15
				P("CadreFen", Vector3.new(w + 0.5, 0.3, 0.25), x, y + h / 2, z, BLANC, nil, nil, ry)
				P("CadreFen", Vector3.new(w + 0.5, 0.3, 0.5), x, y - h / 2, z, BLANC, nil, nil, ry)
				P("Croisillon", Vector3.new(0.12, h, 0.15), x, y, z, BLANC, nil, nil, ry)
				P("Tringle", Vector3.new(w + 1.6, 0.12, 0.12), x, y + h / 2 + 0.5, z, rgb(160, 130, 60), MAT.Metal, nil, ry)
				local cf = B(x, y, z, ry)
				for sx = -1, 1, 2 do
					local r = Instance.new("Part"); r.Name = "Rideau"; r.Anchored = true; r.CanCollide = false; r.CastShadow = false
					r.Size = Vector3.new(0.7, h + 0.9, 0.15); r.Material = MAT.Fabric; r.Color = rgb(170, 40, 45)
					r.CFrame = cf * CFrame.new(sx * (w / 2 + 0.3), -0.2, 0.25); r.Parent = I; nP += 1
				end
			end
			for _, x in ipairs({ -6 * s, 6 * s }) do for _, yy in ipairs({ 4.2 * s - 1.6 * s, 9 * s - 1.6 * s }) do fen(x, yy, -hz + 0.1, 0) end end
			for _, zz in ipairs({ -3.5 * s, 3.5 * s }) do for _, yy in ipairs({ 2.6 * s, 7.4 * s }) do
				fen(-hx + 0.1, yy, zz, math.pi / 2); fen(hx - 0.1, yy, zz, -math.pi / 2)
			end end

			-- ===== cloisons : chambre (arrière droite), salle de bain (avant droite) =====
			local xq = 1.0
			murX(xq, 0, hz) -- entre cuisine et chambre
			murZ(0, xq, hx, { { xq + 1.9, 3.0 } }) -- porte de la chambre
			local xb, zb = hx - 4.2, -hz + 4.2
			murX(xb, -hz, zb)
			murZ(zb, xb, hx, { { xb + 1.1, 2.2 } }) -- porte de la salle de bain
			-- carrelage cuisine et bain
			P("Carrelage", Vector3.new(hx + xq, 0.05, hz), (-hx + xq) / 2, 0.03, hz / 2, rgb(225, 225, 228), MAT.Marble)
			P("Carrelage", Vector3.new(hx - xb, 0.05, zb + hz), (xb + hx) / 2, 0.03, (-hz + zb) / 2, rgb(200, 220, 235), MAT.Marble)
			-- plafonniers
			for _, p in ipairs({ { -hx / 2, -hz / 2 }, { (-hx + xq) / 2, hz / 2 }, { (xq + hx) / 2, hz / 2 }, { (xb + hx) / 2, (-hz + zb) / 2 } }) do
				P("Plafonnier", Vector3.new(0.3, 1.6, 1.6), p[1], ch - 0.15, p[2], rgb(250, 245, 235), MAT.SmoothPlastic, CYL, 0).CFrame = B(p[1], ch - 0.15, p[2], 0) * CFrame.Angles(0, 0, math.pi / 2)
				lum(P("Ampoule", Vector3.new(0.4, 0.4, 0.4), p[1], ch - 0.5, p[2], rgb(255, 240, 220), MAT.SmoothPlastic, BALL), rgb(255, 236, 210), 13, 0.45)
			end

			-- ===== SALON (avant gauche) =====
			local zf = -hz * 0.55
			-- foyer en pierre avec feu
			P("Foyer", Vector3.new(1.4, 5, 4), -hx + 0.7, 2.5, zf, rgb(140, 132, 125), MAT.Cobblestone, nil, 0, true)
			P("Manteau", Vector3.new(1.9, 0.4, 4.6), -hx + 0.9, 5.1, zf, BOIS, MAT.Wood)
			P("Atre", Vector3.new(0.3, 2, 2.4), -hx + 1.3, 1.3, zf, NOIR)
			local feu = P("Braise", Vector3.new(0.5, 0.4, 1.6), -hx + 1.2, 0.6, zf, rgb(200, 80, 30), MAT.SmoothPlastic)
			local f = Instance.new("Fire"); f.Size = 2.2; f.Heat = 3; f.Parent = feu; lum(feu, rgb(255, 140, 60), 10, 0.6)
			P("Tele", Vector3.new(0.25, 2.6, 4.4), -hx + 0.2, 7.2, zf, NOIR, MAT.Glass)
			P("Ecran", Vector3.new(0.05, 2.3, 4.1), -hx + 0.35, 7.2, zf, rgb(40, 80, 140), MAT.SmoothPlastic)
			for k = -1, 1, 2 do P("Bas", Vector3.new(0.3, 1, 0.6), -hx + 1.7, 4.4, zf + k * 1.2, rgb(190, 30, 40), MAT.Fabric) end
			-- tapis, table basse, sofa face au foyer
			P("Tapis", Vector3.new(5.5, 0.06, 5), -hx + 4.4, 0.04, zf, rgb(150, 50, 50), MAT.Fabric)
			P("TableBasse", Vector3.new(2, 0.3, 3), -hx + 3.6, 1.4, zf, BOIS, MAT.Wood)
			for _, d in ipairs({ { -0.8, -1.3 }, { 0.8, -1.3 }, { -0.8, 1.3 }, { 0.8, 1.3 } }) do P("Patte", Vector3.new(0.2, 1.3, 0.2), -hx + 3.6 + d[1], 0.65, zf + d[2], BOIS, MAT.Wood) end
			P("Livre", Vector3.new(0.8, 0.15, 0.6), -hx + 3.5, 1.62, zf - 0.6, rgb(40, 80, 150))
			P("Tasse", Vector3.new(0.3, 0.35, 0.3), -hx + 3.8, 1.72, zf + 0.5, BLANC, nil, CYL, 0).CFrame = B(-hx + 3.8, 1.72, zf + 0.5, 0) * CFrame.Angles(0, 0, math.pi / 2)
			local sofa = SOFAS[i % #SOFAS + 1]
			local xs = -hx + 6.3
			P("SofaBase", Vector3.new(2.2, 1.4, 5.4), xs, 0.9, zf, sofa, MAT.Fabric, nil, 0, true)
			P("SofaDos", Vector3.new(0.7, 2.2, 5.4), xs + 1.0, 2, zf, sofa, MAT.Fabric)
			for k = -1, 1, 2 do P("SofaBras", Vector3.new(2.2, 2, 0.6), xs, 1.4, zf + k * 2.7, sofa, MAT.Fabric) end
			for k = -1, 1 do P("Coussin", Vector3.new(1.6, 0.5, 1.6), xs - 0.2, 1.85, zf + k * 1.65, sofa:Lerp(BLANC, 0.15), MAT.Fabric) end
			P("Coussin", Vector3.new(0.4, 1.1, 1.1), xs + 0.5, 2.4, zf - 1.6, rgb(230, 200, 120), MAT.Fabric)
			local seat = Instance.new("Seat"); seat.Name = "Siege"; seat.Size = Vector3.new(1.6, 0.2, 1.6); seat.Transparency = 1; seat.Anchored = true; seat.CanCollide = false
			seat.CFrame = B(xs - 0.2, 1.7, zf, -math.pi / 2); seat.Parent = I
			-- bibliothèque sur le mur avant
			local xbib = -hx * 0.55
			P("Bibliotheque", Vector3.new(3.2, 6.5, 1), xbib, 3.25, -hz + 0.5, BOIS, MAT.Wood, nil, 0, true)
			for r = 0, 3 do
				P("Tablette", Vector3.new(3, 0.15, 0.9), xbib, 0.9 + r * 1.5, -hz + 0.6, BOISP, MAT.Wood)
				for k = 0, 6 do
					local hl = 0.9 + (k * 37 % 5) * 0.08
					P("Livre", Vector3.new(0.3, hl, 0.7), xbib - 1.25 + k * 0.38, 0.98 + r * 1.5 + hl / 2, -hz + 0.65, ({ rgb(150, 30, 35), rgb(30, 70, 140), rgb(40, 110, 60), rgb(220, 190, 110), rgb(80, 50, 30) })[(k + r) % 5 + 1])
				end
			end
			-- lampe sur pied
			P("PiedLampe", Vector3.new(0.2, 5, 0.2), xs + 1.2, 2.5, zf + 3.4, rgb(60, 60, 64), MAT.Metal)
			lum(P("AbatJour", Vector3.new(1.3, 1, 1.3), xs + 1.2, 5.3, zf + 3.4, rgb(250, 235, 200), MAT.Fabric, CYL), CHAUD, 9, 0.4).Parent.CFrame = B(xs + 1.2, 5.3, zf + 3.4, 0) * CFrame.Angles(0, 0, math.pi / 2)
			-- sapin avec cadeaux (devant la chambre)
			local xt, zt = hx - 1.5, -1.3
			P("Pot", Vector3.new(1.2, 1, 1.2), xt, 0.5, zt, rgb(170, 40, 40), MAT.SmoothPlastic, CYL).CFrame = B(xt, 0.5, zt, 0) * CFrame.Angles(0, 0, math.pi / 2)
			for k = 0, 3 do
				local r = 2.4 - k * 0.55
				local c = P("Etage", Vector3.new(r, 1.6, r), xt, 1.6 + k * 1.15, zt, rgb(30, 100, 50), MAT.Grass, nil, k * 0.4)
				local mesh = Instance.new("SpecialMesh"); mesh.MeshType = Enum.MeshType.FileMesh; mesh.MeshId = "rbxassetid://1033714"; mesh.Scale = Vector3.new(r * 0.55, 1.3, r * 0.55); mesh.Parent = c
				for b = 0, 4 do
					local a = b * 1.256 + k
					P("Boule", Vector3.new(0.3, 0.3, 0.3), xt + math.cos(a) * r * 0.42, 1.3 + k * 1.15, zt + math.sin(a) * r * 0.42, ({ rgb(220, 40, 40), rgb(240, 200, 60), rgb(60, 140, 230) })[b % 3 + 1], MAT.SmoothPlastic, BALL)
				end
			end
			lum(P("Etoile", Vector3.new(0.5, 0.5, 0.5), xt, 6.4, zt, rgb(255, 210, 60), MAT.SmoothPlastic, BALL), rgb(255, 220, 120), 6, 0.4)
			for k, d in ipairs({ { -1.2, -0.4 }, { 0.2, -1.3 }, { -0.9, 1.0 } }) do
				local c = ({ rgb(200, 40, 50), rgb(40, 90, 170), rgb(40, 140, 70) })[k]
				P("Cadeau", Vector3.new(0.9, 0.8, 0.9), xt + d[1], 0.4, zt + d[2], c)
				P("Ruban", Vector3.new(0.95, 0.85, 0.2), xt + d[1], 0.41, zt + d[2], rgb(250, 220, 90))
			end
			-- fauteuil
			P("Fauteuil", Vector3.new(2, 1.4, 2), -hx + 3.8, 0.9, -0.9, sofa:Lerp(NOIR, 0.2), MAT.Fabric, nil, 0, true)
			P("FauteuilDos", Vector3.new(2, 2, 0.5), -hx + 3.8, 2, -0.1, sofa:Lerp(NOIR, 0.2), MAT.Fabric)
			-- cadre au mur + horloge
			P("Tableau", Vector3.new(2.6, 1.8, 0.1), -hx * 0.55, 8.2, -hz + 0.08, rgb(90, 140, 200), MAT.SmoothPlastic)
			P("CadreTableau", Vector3.new(3, 2.2, 0.06), -hx * 0.55, 8.2, -hz + 0.04, rgb(170, 130, 60), MAT.Wood)

			-- ===== CUISINE (arrière gauche) =====
			local zc = hz - 1.1 -- comptoirs le long du mur du fond
			P("Frigo", Vector3.new(2.4, 7, 2.2), -hx + 1.3, 3.5, hz - 1.15, INOX, MAT.Metal, nil, 0, true)
			P("PorteFrigo", Vector3.new(2.3, 0.05, 0.1), -hx + 1.3, 4.6, hz - 2.27, rgb(150, 154, 160), MAT.Metal)
			for _, yy in ipairs({ 2.4, 5.6 }) do P("Poignee", Vector3.new(0.12, 1.2, 0.12), -hx + 2.2, yy, hz - 2.35, rgb(80, 80, 86), MAT.Metal) end
			local x1, x2 = -hx + 2.6, xq - 0.3
			local lc = x2 - x1
			P("Comptoir", Vector3.new(lc, 3, 2), (x1 + x2) / 2, 1.5, zc, BLANC, MAT.SmoothPlastic, nil, 0, true)
			P("DessusComptoir", Vector3.new(lc + 0.1, 0.25, 2.2), (x1 + x2) / 2, 3.12, zc - 0.05, rgb(70, 70, 76), MAT.Granite)
			local nPortes = math.max(2, math.floor(lc / 1.6))
			for k = 0, nPortes - 1 do
				local xx = x1 + (k + 0.5) * lc / nPortes
				P("PorteArmoire", Vector3.new(lc / nPortes - 0.15, 2.3, 0.08), xx, 1.4, zc - 1.04, rgb(236, 234, 226))
				P("Poignee", Vector3.new(0.6, 0.1, 0.1), xx, 2.3, zc - 1.12, rgb(80, 80, 86), MAT.Metal)
				P("ArmoireHaut", Vector3.new(lc / nPortes - 0.1, 2.4, 1.2), xx, 7.6, hz - 0.6, rgb(236, 234, 226))
				P("PoigneeHaut", Vector3.new(0.1, 0.6, 0.1), xx, 6.8, hz - 1.25, rgb(80, 80, 86), MAT.Metal)
			end
			-- cuisinière
			local xcu = x1 + lc * 0.3
			P("Cuisiniere", Vector3.new(2.2, 3.05, 2.05), xcu, 1.53, zc, INOX, MAT.Metal, nil, 0, true)
			P("PorteFour", Vector3.new(1.8, 1.5, 0.08), xcu, 1.3, zc - 1.06, NOIR, MAT.Glass)
			lum(P("LumiereFour", Vector3.new(1.4, 0.9, 0.05), xcu, 1.3, zc - 1.0, rgb(200, 110, 50), MAT.SmoothPlastic), rgb(255, 150, 60), 3, 0.3)
			for _, d in ipairs({ { -0.5, -0.45 }, { 0.5, -0.45 }, { -0.5, 0.45 }, { 0.5, 0.45 } }) do
				P("Rond", Vector3.new(0.08, 0.75, 0.75), xcu + d[1], 3.1, zc + d[2], rgb(40, 40, 44), MAT.Metal, CYL).CFrame = B(xcu + d[1], 3.1, zc + d[2], 0) * CFrame.Angles(0, 0, math.pi / 2)
			end
			P("Rond", Vector3.new(0.09, 0.5, 0.5), xcu - 0.5, 3.12, zc - 0.45, rgb(200, 60, 40), MAT.SmoothPlastic, CYL).CFrame = B(xcu - 0.5, 3.12, zc - 0.45, 0) * CFrame.Angles(0, 0, math.pi / 2)
			P("Chaudron", Vector3.new(0.7, 0.9, 0.9), xcu + 0.5, 3.5, zc + 0.45, rgb(160, 40, 40), MAT.Metal, CYL).CFrame = B(xcu + 0.5, 3.5, zc + 0.45, 0) * CFrame.Angles(0, 0, math.pi / 2)
			P("Hotte", Vector3.new(2.4, 1, 1.6), xcu, 6.3, hz - 0.8, INOX, MAT.Metal)
			-- évier + robinet + fenêtre déjà au mur
			local xev = x1 + lc * 0.72
			P("Evier", Vector3.new(1.8, 0.3, 1.2), xev, 3.15, zc, rgb(170, 175, 180), MAT.Metal)
			P("Robinet", Vector3.new(0.15, 1, 0.15), xev, 3.7, zc + 0.6, INOX, MAT.Metal)
			P("Bec", Vector3.new(0.15, 0.15, 0.6), xev, 4.15, zc + 0.35, INOX, MAT.Metal)
			P("Vaisselle", Vector3.new(0.5, 0.6, 0.15), xev + 1.4, 3.55, zc + 0.3, BLANC)
			P("Grillepain", Vector3.new(0.9, 0.7, 0.6), x1 + 0.5, 3.6, zc + 0.2, rgb(200, 40, 40), MAT.Metal)
			P("Cafetiere", Vector3.new(0.6, 1, 0.6), x2 - 0.5, 3.75, zc + 0.3, NOIR)
			-- table + 4 chaises + bol de fruits
			local xt2, zt2 = (-hx + xq) / 2 + 0.6, hz * 0.32
			P("TableCuisine", Vector3.new(3.6, 0.25, 2.4), xt2, 2.6, zt2, BOIS, MAT.Wood, nil, 0, true)
			for _, d in ipairs({ { -1.6, -1 }, { 1.6, -1 }, { -1.6, 1 }, { 1.6, 1 } }) do P("Patte", Vector3.new(0.2, 2.5, 0.2), xt2 + d[1], 1.25, zt2 + d[2], BOIS, MAT.Wood) end
			for _, d in ipairs({ { -0.9, -1.7, 0 }, { 0.9, -1.7, 0 }, { -0.9, 1.7, math.pi }, { 0.9, 1.7, math.pi } }) do
				P("Chaise", Vector3.new(1.2, 0.2, 1.2), xt2 + d[1], 1.6, zt2 + d[2], BOISP, MAT.Wood)
				local dz = d[2] > 0 and 0.55 or -0.55
				P("DosChaise", Vector3.new(1.2, 1.8, 0.15), xt2 + d[1], 2.6, zt2 + d[2] + dz, BOISP, MAT.Wood)
				for _, e in ipairs({ { -0.5, -0.5 }, { 0.5, -0.5 }, { -0.5, 0.5 }, { 0.5, 0.5 } }) do P("Patte", Vector3.new(0.12, 1.6, 0.12), xt2 + d[1] + e[1], 0.8, zt2 + d[2] + e[2], BOISP, MAT.Wood) end
			end
			P("Bol", Vector3.new(0.4, 1.2, 1.2), xt2, 2.9, zt2, BLANC, nil, CYL).CFrame = B(xt2, 2.9, zt2, 0) * CFrame.Angles(0, 0, math.pi / 2)
			for k, c in ipairs({ rgb(220, 40, 40), rgb(250, 200, 40), rgb(240, 140, 30), rgb(120, 190, 60) }) do
				P("Fruit", Vector3.new(0.4, 0.4, 0.4), xt2 + math.cos(k * 1.6) * 0.3, 3.2, zt2 + math.sin(k * 1.6) * 0.3, c, MAT.SmoothPlastic, BALL)
			end

			-- ===== CHAMBRE (arrière droite) =====
			local couette = COUETTES[i % #COUETTES + 1]
			local xl, zl = hx - 2.8, hz - 2.7
			P("Lit", Vector3.new(4.8, 1.2, 5.2), xl, 0.8, zl, BOIS, MAT.Wood, nil, 0, true)
			P("TeteLit", Vector3.new(5, 3.6, 0.35), xl, 1.8, hz - 0.15, BOIS, MAT.Wood)
			P("Matelas", Vector3.new(4.6, 0.7, 5), xl, 1.75, zl, BLANC, MAT.Fabric)
			P("Couette", Vector3.new(4.8, 0.35, 3.6), xl, 2.2, zl - 0.75, couette, MAT.Fabric)
			P("RevolCouette", Vector3.new(4.8, 0.4, 0.5), xl, 2.3, zl + 1.0, BLANC, MAT.Fabric)
			for k = -1, 1, 2 do P("Oreiller", Vector3.new(1.8, 0.5, 1.1), xl + k * 1.15, 2.3, hz - 1, BLANC, MAT.Fabric) end
			P("Peluche", Vector3.new(0.7, 0.7, 0.7), xl + 1.4, 2.6, zl - 0.8, rgb(150, 100, 60), MAT.Fabric, BALL)
			P("Tapis", Vector3.new(4, 0.06, 2.4), xl, 0.04, zl - 3, rgb(230, 225, 210), MAT.Fabric)
			local xn = xl - 3.2
			P("TableNuit", Vector3.new(1.3, 1.8, 1.3), xn, 0.9, hz - 0.8, BOIS, MAT.Wood, nil, 0, true)
			P("Tiroir", Vector3.new(1.1, 0.6, 0.05), xn, 1.2, hz - 1.47, BOISP, MAT.Wood)
			lum(P("Lampe", Vector3.new(0.7, 0.7, 0.7), xn, 2.3, hz - 0.8, rgb(250, 230, 190), MAT.SmoothPlastic, BALL), CHAUD, 8, 0.4)
			P("GardeRobe", Vector3.new(1.4, 7, 2.6), xq + 0.85, 3.5, hz * 0.5, BOIS, MAT.Wood, nil, 0, true)
			P("PortesGR", Vector3.new(0.05, 6.4, 2.4), xq + 1.58, 3.5, hz * 0.5, BOISP, MAT.Wood)
			P("Miroir", Vector3.new(0.06, 3, 0.8), xq + 1.62, 4, hz * 0.5 - 0.6, rgb(200, 220, 235), MAT.Glass)

			-- ===== SALLE DE BAIN (avant droite) =====
			P("Bain", Vector3.new(1.9, 1.8, 3.8), hx - 1.0, 0.9, -hz + 2.1, BLANC, MAT.SmoothPlastic, nil, 0, true)
			P("Eau", Vector3.new(1.5, 0.05, 3.4), hx - 1.0, 1.7, -hz + 2.1, rgb(120, 190, 230), MAT.Glass).Transparency = 0.3
			P("Douche", Vector3.new(0.4, 0.2, 0.2), hx - 0.2, 6, -hz + 0.6, INOX, MAT.Metal)
			P("Toilette", Vector3.new(1.2, 1.2, 1.6), xb + 1.0, 0.6, -hz + 1.0, BLANC, nil, nil, 0, true)
			P("Reservoir", Vector3.new(1.3, 1.4, 0.6), xb + 1.0, 1.6, -hz + 0.35, BLANC)
			P("Lavabo", Vector3.new(1.1, 0.4, 1.6), xb + 0.6, 3, -hz + 2.6, BLANC)
			P("PiedLavabo", Vector3.new(0.4, 2.8, 0.4), xb + 0.55, 1.4, -hz + 2.6, BLANC)
			P("MiroirBain", Vector3.new(0.06, 1.9, 1.5), xb + 0.06, 5, -hz + 2.6, rgb(200, 220, 235), MAT.Glass)
			P("Serviette", Vector3.new(0.9, 1.4, 0.1), xb + 1.2, 4.2, -hz + 0.1, rgb(80, 150, 200), MAT.Fabric)

			-- ===== portes Entrer / Sortir =====
			local function porte(nom, action, pos, vers, regard)
				local p = Instance.new("Part"); p.Name = nom; p.Size = Vector3.new(3, 6, 0.5); p.Transparency = 1; p.Anchored = true; p.CanCollide = false; p.CanQuery = true
				p.CFrame = pos; p.Parent = I
				local pp = Instance.new("ProximityPrompt"); pp.Name = "PorteMaison"; pp.ActionText = action; pp.ObjectText = m.Name; pp.KeyboardKeyCode = Enum.KeyCode.E
				pp.MaxActivationDistance = 9; pp.RequiresLineOfSight = false; pp.Parent = p
				pp:SetAttribute("VersPos", vers); pp:SetAttribute("VersRegard", regard); pp:SetAttribute("Dedans", nom == "Entree")
			end
			porte("Entree", "Entrer 🏠", B(0, 3, -8 * s - 0.9, 0), B(0, 3, -hz + 2.5, 0).Position, B(0, 3, 0, 0).Position)
			porte("Sortie", "Sortir 🚪", B(0, 3, -hz + 0.6, 0), B(0, 3, -8 * s - 4, 0).Position, B(0, 3, -8 * s - 20, 0).Position)
			P("Paillasson", Vector3.new(3, 0.05, 1.6), 0, 0.03, -hz + 1, rgb(140, 30, 35), MAT.Fabric)
			nM += 1
		end
	end
end

-- serveur : téléporte quand on appuie sur E
local old = SSS:FindFirstChild("STMaisonsPortes"); if old then old:Destroy() end
local sc = Instance.new("Script"); sc.Name = "STMaisonsPortes"
sc.Source = [==[
local V = workspace:WaitForChild("SaintTabarnouche")
local function brancher(pp)
	if not pp:IsA("ProximityPrompt") or pp.Name ~= "PorteMaison" then return end
	pp.Triggered:Connect(function(plr)
		local ch = plr.Character; local pos, reg = pp:GetAttribute("VersPos"), pp:GetAttribute("VersRegard")
		if ch and pos and reg then ch:PivotTo(CFrame.lookAt(pos, Vector3.new(reg.X, pos.Y, reg.Z))); plr:SetAttribute("DansMaison", pp:GetAttribute("Dedans") == true) end
	end)
end
for _, o in ipairs(V:GetDescendants()) do brancher(o) end
V.DescendantAdded:Connect(brancher)
]==]
sc.Parent = SSS

-- client : lumière douce à l'intérieur (enlève brouillard, éblouissement, bloom), remet tout en sortant
local SPS = game:GetService("StarterPlayer"):WaitForChild("StarterPlayerScripts")
local oldc = SPS:FindFirstChild("STMaisonAmbiance"); if oldc then oldc:Destroy() end
local ls = Instance.new("LocalScript"); ls.Name = "STMaisonAmbiance"
ls.Source = [==[
local Lighting = game:GetService("Lighting")
local TS = game:GetService("TweenService")
local plr = game:GetService("Players").LocalPlayer
local sauve = {}
local function regle(o, props)
	sauve[o] = sauve[o] or {}
	for k, v in pairs(props) do if sauve[o][k] == nil then sauve[o][k] = o[k] end end
	TS:Create(o, TweenInfo.new(0.6), props):Play()
end
local function maj()
	local dedans = plr:GetAttribute("DansMaison") == true
	if dedans then
		regle(Lighting, { ExposureCompensation = -0.35, Brightness = 1 })
		for _, o in ipairs(Lighting:GetChildren()) do
			if o:IsA("Atmosphere") then regle(o, { Density = 0, Haze = 0, Glare = 0 })
			elseif o:IsA("BloomEffect") then regle(o, { Intensity = 0.15, Threshold = 2.5 })
			elseif o:IsA("SunRaysEffect") then regle(o, { Intensity = 0 })
			elseif o:IsA("DepthOfFieldEffect") then regle(o, { FarIntensity = 0 }) end
		end
		plr.CameraMaxZoomDistance = 12
	else
		for o, props in pairs(sauve) do if o.Parent then TS:Create(o, TweenInfo.new(0.6), props):Play() end end
		sauve = {}
		plr.CameraMaxZoomDistance = 400
	end
end
plr:GetAttributeChangedSignal("DansMaison"):Connect(maj)
plr.CharacterAdded:Connect(function() plr:SetAttribute("DansMaison", false) end)
]==]
ls.Parent = SPS

CHS:SetWaypoint("Pack M")
print(string.format("✅ PACK M TERMINÉ : intérieur dans %d maisons (%d pièces). Va sur une galerie et appuie sur E pour entrer!", nM, nP))
