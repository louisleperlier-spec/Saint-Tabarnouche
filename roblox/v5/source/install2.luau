--[[ SAINT-TABARNOUCHE v5 — PARTIE 2 : CONSTRUIS TA MAISON (style Sims) + MÉTIERS
  À coller APRÈS la Partie 1, jeu ARRÊTÉ, dans « Execute a command » → Run.
  • 24 terrains à bâtir : va à la pancarte « À VENDRE » et appuie sur E pour le réclamer (gratuit)
  • Bouton « 🏠 Construire » : catalogue avec aperçu 3D de @@N@@ objets en 7 catégories
    (murs, fenêtres, portes, planchers, escalier, toits / salon / cuisine / chambre / salle de bain / dehors / spécial Saint-T)
  • Vise sur ton terrain : fantôme VERT = tu peux payer, ROUGE = pas assez de pièces. Clique (ou ✅ Poser) pour acheter.
    R = tourner · 🎨 = couleur · ⬆⬇ = étage (3 étages) · 🗑️ = revendre (100 % remboursé) · Q/E ou ⟲⟳ = caméra · molette ou +/− = zoom
  • Métiers : devant chaque entreprise, maintiens E sur « Travailler » = salaire. Aux 5 quarts : PROMOTION (+25 % de paye)
    Stagiaire → Employé → Expert → Chef → Patron
  • Quincaillerie Saint-T et Meubles Ti-Gus : « Magasiner » ouvre le catalogue
  • Tout est sauvegardé (maison, métiers, pièces). Si tu changes de terrain, ta maison déménage avec toi.
  Sauvegarde : publier le jeu, puis Paramètres du jeu > Sécurité > « Enable Studio Access to API Services ».
  Prix et objets : ReplicatedStorage > STMaisonCatalogue. Re-coller = refait proprement. ]]
if game:GetService("RunService"):IsRunning() then error("❌ Arrête le jeu (Stop) avant de coller!") end
local V = workspace:FindFirstChild("SaintTabarnoucheV5")
if not V then error("❌ Colle d'abord la Partie 1 (la ville v5).") end
local CHS = game:GetService("ChangeHistoryService"); CHS:SetWaypoint("Avant Partie 2 v5")
local RS = game:GetService("ReplicatedStorage")
local SSS = game:GetService("ServerScriptService")
local SPS = game:GetService("StarterPlayer"):WaitForChild("StarterPlayerScripts")
for _, paire in ipairs({ { RS, "STMaisonCatalogue" }, { RS, "STMaisonRemotes" }, { SSS, "STMaisonServeur" }, { SPS, "STMaisonClient" } }) do
	local o = paire[1]:FindFirstChild(paire[2]); if o then o:Destroy() end
end
local maisons = V:FindFirstChild("Maisons"); if maisons then maisons:ClearAllChildren() else maisons = Instance.new("Folder"); maisons.Name = "Maisons"; maisons.Parent = V end

local mod = Instance.new("ModuleScript"); mod.Name = "STMaisonCatalogue"
mod.Source = [====[
@@CATALOGUE@@
]====]
mod.Parent = RS

local rem = Instance.new("Folder"); rem.Name = "STMaisonRemotes"
local a = Instance.new("RemoteFunction"); a.Name = "Action"; a.Parent = rem
local n = Instance.new("RemoteEvent"); n.Name = "Notif"; n.Parent = rem
local ou = Instance.new("RemoteEvent"); ou.Name = "Ouvrir"; ou.Parent = rem
rem.Parent = RS

local srv = Instance.new("Script"); srv.Name = "STMaisonServeur"
srv.Source = [====[
@@SERVEUR@@
]====]
srv.Parent = SSS

local cli = Instance.new("LocalScript"); cli.Name = "STMaisonClient"
cli.Source = [====[
@@CLIENT@@
]====]
cli.Parent = SPS

CHS:SetWaypoint("Partie 2 v5 installée")
print("✅ PARTIE 2 TERMINÉE : terrains, construction de maison (@@N@@ objets) et métiers installés. Appuie sur Play!")
