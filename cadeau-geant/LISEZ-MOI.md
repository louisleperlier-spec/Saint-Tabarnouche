# 🎁 Le Cadeau géant de Saint-Tabarnouche — live relié aux cadeaux

Un cadeau géant emballé de 1 000 couches. Les cadeaux TikTok coupent les couches (ou en rajoutent 😈).
À 0, le cadeau s'ouvre (confettis + surprise) et un nouveau arrive.

## Lancer (Mac)
1. Décompresse le dossier sur le Bureau.
2. Double-clic sur **DEMARRER-MAC.command** (la 1re fois : clic droit > Ouvrir si macOS bloque).
   - Ça installe le connecteur TikTok la 1re fois, puis ouvre l'écran du jeu (fenêtre 9:16) et la page de contrôle.
3. Clique une fois dans la fenêtre du jeu pour activer le son.
4. Dans TikTok LIVE Studio : source **Capture de fenêtre** → la fenêtre Chrome « Le Cadeau géant ».
5. Quand tu es EN DIRECT : si le voyant reste rouge, bouton **🔄 Reconnecter TikTok** dans la page de contrôle (une fois).

Adresses : écran `http://localhost:4180/` · contrôles `http://localhost:4180/control.html`
Départ à 5 000 couches : `http://localhost:4180/?couches=5000` · sans voyant : `?propre`

## Ce que font les cadeaux (prix d'un cadeau)
| Pièces | Effet |
|---|---|
| 1 (Rose…) | ✂️ −1 couche (×le nombre envoyé) |
| 5 | 😈 +20 couches |
| 10 à 98 | ✂️ −20 couches |
| 99 | 🪚 Outil au hasard (scie, hache, tronçonneuse…) qui coupe tout seul 20-25 s |
| 199 | ❄️ Gèle le cadeau 20 s (les coupes attendent la fin du gel) |
| 299 à 998 | 💥 −150 couches |
| 999 | 💀 RESET complet |
| 4 999 et + | 🎉 Ouvre le cadeau direct |
| Gratuit | ❤️ 100 likes = −1 · abonnement −5 · partage −3 (1 fois/min/personne) |

Pour changer un effet : tableau `EFFETS` au début de `jeu.js`.

## Touches (dans la fenêtre du jeu)
1 à 8 = tester chaque cadeau · L = +100 likes · A = abonnement · D = démo auto on/off · O = ouvrir · N = nouvelle partie · S = son

L'état (compteur, tops) est gardé si la page se recharge. « Nouvelle partie » remet tout à zéro.

## Clé Euler (facultatif)
Si la connexion TikTok échoue, colle ta clé Euler Stream dans un fichier `cle-euler.txt` à côté de server.mjs, puis relance.
