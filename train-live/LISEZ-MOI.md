# Le train en tabarnouche (live de Saint-Tabarnouche)

Mémé conduit un train-orignal sur un pont de bois qui n'est pas fini. C'est le chat qui pose les rails.

## Sur le téléphone, sans Mac
1. Ouvre `saint-tabarnouche.vercel.app/train.html` dans Safari. Mets ton pseudo et ta clé Euler Stream (la même que Mémé tricote), puis « En voiture ! ».
2. Dans TikTok : LIVE, Jeux mobiles, **Portrait**, puis partage l'écran et reviens sur la page.
3. ⚙️ en bas à droite : cacher les cadeaux, pause, son, tourner l'image, vitesse, enlever ou bloquer un nom.
Le record, les mondes et la partie en cours restent dans le téléphone. Ferme Mémé tricote avant : la clé sert à un live à la fois.

## Partir le jeu sur le Mac
1. Double-clique `DEMARRER-MAC.command` (la première fois, l'installation prend environ 1 minute). Si le Mac bloque le fichier : clic droit, Ouvrir.
2. Deux fenêtres s'ouvrent : le jeu en vertical, et la page Contrôle.
3. Dans LIVE Studio, ajoute une Capture de fenêtre du jeu. Ajoute aussi le son de l'ordinateur si tu veux les sons du train.
4. Ouvre ton live. La page Contrôle dit « Connecté » dès que le premier message arrive. Sinon, clique « Reconnecter TikTok ».

## Ce que le monde peut faire
| Dans le live | Dans le jeu |
|---|---|
| Tapoter l'écran | + 1 m de rails par j'aime |
| TCHOU TCHOU | Le train siffle, + 3 m (une fois par personne aux 10 s) |
| SWING | Mémé danse, avec un reel |
| 1 ou 2 | Vote à l'aiguillage. Une voie est piégée (− 60 % des rails, 80 m au plus), l'autre donne + 40 m |
| OUSTE | Chasse le raton qui vient voler 30 m de rails |
| S'abonner | Wagon à son nom, + 15 m. Gros party aux 20 abonnés |
| Partager | + 20 m |
| Revenir un autre jour | Wagon d'argent, puis d'or à partir du 3e jour |

| Cadeau (valeur d'un seul) | Effet |
|---|---|
| 1 à 4 pièces | Sabotage : le train accélère |
| 5 à 9 | Sauvetage : Mémé freine, + 10 m |
| 10 à 29 | Bonhomme de neige à son nom sur le toit, + 15 m |
| 30 à 99 | Rails de sirop : incassable 20 s |
| 100 à 999 | Gros pont : + 150 m et plus |
| 1000 et plus | Les outardes tirent le train 45 s, + 200 m, wagon d'or |

Plus de rails : le train tombe dans le banc de neige, puis un nouveau part 11 secondes plus tard avec les mêmes wagons.
Si personne ne joue, Mémé pose ses rails elle-même : le train ne tombe jamais tout seul.
Il y a 8 mondes, un nouveau aux 600 m. Les mondes trouvés, le record et les visiteurs sont gardés dans `carnet.json`.

## Touches (clique dans le jeu d'abord)
C = calme (cache les cartes de cadeaux et coupe leurs effets), L = son, P = caméra, R = raton, espace = pause.

## Régler
Vitesse : curseur de la page Contrôle. Le reste est en haut de `src/train.mjs` (REGLAGES et PALIERS), puis relance le jeu.
Pour essayer sans live : `node server.mjs saint.tabarnouche --sans-tiktok`, avec les boutons Essais de la page Contrôle.
Pour changer l'écran (`src/*`) : `npm install`, puis `npm run build` (bâtit la page du Mac et celle du téléphone, `../train.html`).
