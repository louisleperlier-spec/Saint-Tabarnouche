# Saint-Tabarnouche v6 : LA GROSSE AVALANCHE (course de Noël)

Un mode **course** ajouté à la ville v5 : tout le monde part du village, **l'avalanche déboule derrière vous**, et le dernier debout gagne. Même genre que ton inspiration (course, roue, calendrier, boutique, missions, 2e chance, spectateur), mais avec l'identité de Saint-T : neige, chocolat chaud, poutine, fleur de lys, DY28, textes en québécois.

## Installer (10 minutes)
1. Ouvre **ta place v5** dans Roblox Studio (celle avec la ville style Sims). Le jeu doit être **arrêté** (pas en Play).
2. **Affichage (View) > Barre de commande (Command Bar)**.
3. Colle **toute** la Partie 1 → **Entrée**. Attends « ✅ PARTIE 1 TERMINÉE » dans la fenêtre **Output**.
4. Pareil avec la **Partie 2**, puis la **Partie 3**, puis la **Partie 4**, dans cet ordre.
5. **Accueil > Play** pour tester. Puis **Fichier > Publier sur Roblox**.
6. Pour la sauvegarde : **Accueil > Paramètres du jeu > Sécurité > Enable Studio Access to API Services** → Save.

**Plus rapide (sans copier les gros fichiers)** : colle ces lignes, une à la fois, dans la barre de commande, après chaque « TERMINÉE » :

```
game:GetService("HttpService").HttpEnabled = true; loadstring(game:GetService("HttpService"):GetAsync("https://raw.githubusercontent.com/louisleperlier-spec/saint-tabarnouche/claude/project-thread-aju9c7/roblox/v6/partie1.lua"))()
```
```
loadstring(game:GetService("HttpService"):GetAsync("https://raw.githubusercontent.com/louisleperlier-spec/saint-tabarnouche/claude/project-thread-aju9c7/roblox/v6/partie2.lua"))()
```
```
loadstring(game:GetService("HttpService"):GetAsync("https://raw.githubusercontent.com/louisleperlier-spec/saint-tabarnouche/claude/project-thread-aju9c7/roblox/v6/partie3.lua"))()
```
```
loadstring(game:GetService("HttpService"):GetAsync("https://raw.githubusercontent.com/louisleperlier-spec/saint-tabarnouche/claude/project-thread-aju9c7/roblox/v6/partie4.lua"))()
```

Si Studio affiche « Dangerous Command », clique **Continue**. Recoller une partie la refait proprement. **Ctrl+Z** annule.
Ça marche aussi sur une Baseplate vide (la course est complète toute seule), mais c'est fait pour aller **au nord de la ville v5**.

## Où c'est dans la map
- Depuis le centre-ville, prends le **Chemin de la Course** vers le nord (grande arche « 🏔️ LA GROSSE AVALANCHE »).
- **Place de la Course** (le lobby) : sapin géant, grand écran avec le décompte, tableaux des victoires et des niveaux, 4 kiosques (appuie **E**) : 🎡 Roue du jour, 🎄 Calendrier de l'Avent, 🛒 Boutique, 🎯 Arène de pratique.
- **La piste** (2 km) : Rue Principale → Forêt du Mont → Érablière (tire sur la neige qui ralentit) → Lac gelé (ça glisse) → Château de glace → Usine du Père Noël → Sprint final et arche d'ARRIVÉE avec podium.

## Comment on joue
- Une course part **toutes les 60 secondes** s'il y a quelqu'un dans le lobby. Le bouton **AFK** te garde hors des courses.
- Avant le départ : **« QUI EST LE PLUS RECHERCHÉ? »** montre le joueur avec le plus de victoires. Le dépasser rapporte +100 pièces.
- Décompte 3-2-1, puis **« L'AVALANCHE ARRIVE! »**. Plus tu cours sans te cogner, plus tu vas vite (compteur de vitesse en bas).
- **DASH** = Shift (ou bouton) · **GLISSE** = C ou Ctrl (passe sous les barres) · **OBJET** = F (pelle, café, boule de neige, raquettes, dans les 🎁 mystère sur la piste) · saute par-dessus les petits obstacles.
- Rattrapé? **DEUXIÈME CHANCE?** : bois un ☕ chocolat chaud et tu repars en avant. Sinon : **ENSEVELI!**, tu regardes les autres (flèches < >) ou tu vas au lobby / à l'arène.
- Récompenses : pièces (les mêmes que la ville v5), XP et niveaux (+1 chocolat par niveau), clochettes 🔔.

## Les menus
- **Missions** (en bas) : 8 missions de départ (bonus 5 caisses + 1 000 pièces), puis 3 missions du jour qui changent à minuit.
- **Roue du jour** : 1 tour gratuit par jour, roue Premium, passe Double tour.
- **Calendrier « Noël à Saint-T »** : 25 cases, une de plus chaque jour de décembre (case 6 Poutine, 24 Petit lutin, 25 Aurore boréale; le 19 = 5 caisses pour la sortie). Onglet **Boutique des clochettes** pour les traînées.
- **Boutique** : offre du jour, pack de traînées, méga offre, boosts 2X pièces / 2X XP (pour toi ou tout le serveur), pièces, chocolats, passes (2X pièces, Double tour, VIP), **codes** : `SAINTT`, `DY28`, `NOEL2026`, `AVALANCHE`.
- **Mon sac** : ouvrir les caisses, équiper les 9 traînées, tes stats.
- Premier lancement : **écran de chargement**, **Bienvenue** (2X pièces et XP 15 min) et un **tutoriel** de 5 étapes.

## Les achats Robux (à faire avant de publier)
Tant que les numéros sont à 0, les achats sont **gratuits dans Studio** et affichent « Bientôt disponible » en ligne.
1. Va sur **create.roblox.com > ton jeu > Monétisation > Produits de développeur** : crée un produit par ligne de `PRODUITS` (même prix en Robux).
2. **Monétisation > Passes** : crée les 3 passes de `PASSES`.
3. Dans Studio : **ReplicatedStorage > STCourseConfig** (double-clic), remplace chaque `id = 0` par le numéro du produit.

## Changer des réglages
Tout est dans **ReplicatedStorage > STCourseConfig** : temps d'attente (`ATTENTE = 60`), vitesse de l'avalanche, récompenses, chances de la roue et des caisses, calendrier, missions, codes, prix.

## Bon à savoir
- Sauvegarde dans son propre DataStore `SaintTabarnouche_Course_v1` (ne touche pas à la v5, sauf les pièces qu'on partage).
- Testé hors de Studio avec un faux Roblox : 2 courses complètes à 2 joueurs, roue, calendrier, caisses, codes, boosts, missions, sauvegarde. **Pas encore essayé dans Roblox Studio lui-même** : envoie une capture de la fenêtre Output s'il y a du rouge.
- Les aperçus sont dans `apercu/` (images rendues hors Roblox : dans le jeu, le « G » des prix est l'icône Robux).
