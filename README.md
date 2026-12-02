# Visite Saint-Tabarnouche

Ville 3D à visiter dans le navigateur (cellulaire et ordi), bâtie à partir du même monde three.js que les vidéos TikTok @saint.tabarnouche.

- `index.html` : la page publiée (aucune étape de build pour Vercel, c'est un site statique).
- `source/` : les morceaux qui génèrent la page (`python3 source/build.py`, lit les données de la ville dans `site-ville/index.html` du projet).
- `jeu-live.html` : jeu « Bâtisseurs contre Grinch » à capturer dans TikTok LIVE Studio (barre de cadeaux, touches 1-3 / 7-9 / L / F / Z).
- `source/argile.js` : le look « pâte à modeler » (formes arrondies, neige qui tombe des sapins, fumée des cheminées, bonhomme de neige, traces, ciel avec coucher de soleil et fenêtres qui s'allument, caméra cinéma). Collé après le monde, avant `explore.js`. Pour une vidéo : coller `argile.js` à la fin de `main.js` et appeler `clayUpdate(t, { sky: false })` juste avant `renderer.render` dans `renderAt`.
- Bâtir : `python3 source/build.py` réécrit `index.html` (page complète) et `source/index.html` (version Artifact).
- Options d'URL : `?heure=jour|dore|soir|nuit` fige l'heure, `?cine=1` part en mode cinéma 🎬.
- `jeu-neige.html` : bataille de balles de neige en pâte à modeler qui joue toute seule (2 équipes, forts, boule géante, catapulte, traîneaux, chien voleur de tuque, assaut, nouvelle manche à l'infini). `?vitesse=4` accélère.
- `source/live25.js` : ce que le live du 25 novembre a débloqué (trottoir des gifts avec les 40 noms qui mène à la Grande Tour + nom de Jaypvvv12 + statue de Dylan, Chez Dylan, monument de Paquin, roteux à CaseOh, SlimClim, Garage Gab, ferme laitière P-Y, maison champignon de Royal, Raph Sports Motorisés + statue, piste de ski de Cora, NASTA de Seb + la Lune, commandants Legacy et Xav à la caserne, Jeux olympiques, place de l'Indépendance, rivalité de hockey de MLTT). Collé entre `story10.js` et `argile.js`.
- `source/espace.js` : la Lune de Saint-Tabarnouche qu'on peut visiter (surface, drapeau ST-T, base lunaire NASTA, rover, astronautes, la Terre dans le ciel) et la station spatiale de Seb (on marche dessus, passerelle depuis la Lune, et une petite copie tourne en orbite au-dessus de la NASTA). La zone est loin à l'est (x ≈ 420) ; le ciel noir n'apparaît que quand la caméra y est.
- `calendrier.html` : calendrier de l'Avent (1er au 24 déc., heure du Québec). Chaque case ouvre un mini-jeu (attrape, mémoire, tape le Grinch, mots mêlés, boules du sapin, bonneteau du sapin, flocons, quiz) qui donne un cadeau + un rôle de citoyen gardés dans le navigateur (« Mon sac » + carte de citoyen). Case 19 = sortie du jeu Roblox. En haut : le cadeau géant du centre-ville qui s'ouvre chaque jour.
  - **Mettre tes designs** : dans le `<script>`, `CONFIG.imageCadeauGeant` et `image:` sur chaque case de `CASES` (ex. `'calendrier/case-01.png'`, fichiers dans un dossier `calendrier/`). Les couleurs provisoires sont en haut du `<style>`.
  - **Après chaque live** : ajoute le jour dans `CADEAU_GEANT` (`cadeaux` et `roles: [['pseudo', 'rôle']]`).
  - Tester : `?jour=19` fait semblant d'être le 19 déc., `?tout=1` ouvre toutes les cases.
