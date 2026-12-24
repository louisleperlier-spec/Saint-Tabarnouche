# Le Guichet de Saint-Tabarnouche

Jeu interactif vertical 1080 × 1920 pour TikTok LIVE.

## Ce que le jeu fait

- Les commentaires contenant « Dans cette ville… » entrent automatiquement dans la file.
- Les abonnements, partages, likes et cadeaux sont détectés pendant le LIVE.
- Louis donne le verdict depuis la page de contrôle : APPROUVÉ, REFUSÉ ou EN PRISON.
- Approuvé = passeport + métier + compteur d’habitants.
- Rose = avance dans la file; grue en papier = coupe-file; 500 pièces et + = avance 5 + bus; 1 000 pièces et + = tsunami; Galaxie = devient l’officier.
- Les likes remplissent la barre jusqu’au NUKE DU CHAT.

## Nouveau (9 déc) : la Douane de Noël en 3D

- `index.html` = scène 3D d'hiver (arche JOYEUX NOËL · SAINT-TABARNOUCHE, barrière qui lève, guichet lumineux, file de persos avec pseudo, phrase écrite au-dessus du perso, bus, tsunami, NUKE, prison).
- Compteurs HABITANTS / REFUSÉS / EN PRISON, « +N EN ATTENTE », douanier actuel, merci des cadeaux, objectif likes.
- Filtre familial : les messages avec des sacres/insultes sont refusés automatiquement et jamais lus à voix haute.
- Une seule demande à la fois par personne dans la file.
- Plan B sans 3D : `http://localhost:4173/index-simple.html` (l'ancienne version).

## Installation sur Mac

1. Installer Node.js LTS depuis https://nodejs.org/ si ce n’est pas déjà fait.
2. Décompresser le dossier.
3. Double-cliquer `DEMARRER-MAC.command`.
4. La première fois, le script installe le connecteur TikTok.
5. Ouvrir l’écran du jeu : http://localhost:4173/
6. Ouvrir les contrôles dans un autre onglet : http://localhost:4173/control.html

Le serveur essaie de se connecter au LIVE de `@saint.tabarnouche` toutes les 15 secondes. Il faut donc le démarrer avant ou pendant le LIVE.

## Mettre le jeu dans TikTok LIVE Studio

1. Installer TikTok LIVE Studio depuis la page officielle de TikTok.
2. Se connecter avec `@saint.tabarnouche`.
3. Choisir le format vertical.
4. Ajouter une source **Lien**.
5. Coller `http://localhost:4173/`.
6. Résolution personnalisée : **1080 × 1920**.
7. Ajuster la source pour remplir tout l’écran.
8. Garder `control.html` ouvert dans Chrome pour donner les verdicts.

Alternative : OBS Studio, source **Navigateur**, même adresse, 1080 × 1920.

## Test avant le LIVE

Dans `control.html`, cliquer « Envoyer 5 candidats démo », puis tester APPROUVÉ, REFUSÉ et EN PRISON. Tester aussi la rose et les likes.

## Limite importante

La connexion aux événements TikTok utilise `tiktok-live-connector`, un connecteur non officiel. Il peut cesser de fonctionner si TikTok modifie son système. Toujours faire un test avant le LIVE et garder le live mobile classique comme plan B.

## Nouveau (10 déc) : habillage « Douane » comme le live de référence

Deux fichiers ajoutés : `hud-douane.css` et `hud-douane.js` (module autonome, `window.HUD`).

- Cadre caméra en haut à droite (EN DIRECT · DOUANIER EN CHEF). `?cam=0` l'enlève.
- Bandeau rouge « LA DOUANE DE SAINT-TABARNOUCHE ».
- Carte LAISSEZ-PASSER mauve : CANDIDAT N°, photo de profil TikTok, @pseudo, raison de la visite, métier demandé.
- Gros tampon ACCEPTÉ / REFUSÉ / EN PRISON en travers.
- Menu des cadeaux à droite avec les prix : douanier 4 999, tsunami 1 999, coupe-file 999, avance 5 299, Toc toc 30, Allô doudou 1.
- Barre rose OBJECTIF LIKES (nuke aux 10 000).
- Panneau MEILLEUR DOUANIER (le plus gros donateur du live, avec son total).
- File en pastilles @pseudo + « +N EN ATTENTE ».
- Enseigne DOUANIER @pseudo au-dessus de la guérite (Félix par défaut).
- Gros mot d'action au centre : GELÉ SUR PLACE !, AU SUIVANT !, BIENVENUE !, ALLÔ DOUDOU ! (rose), TOC TOC !, TSUNAMI !…
- Sous-titre de la réplique du douanier.
- Compteurs HABITANTS (vert) et REFUSÉS (rouge), + EN PRISON quand il y en a.
- Bandeau jaune ÉCRIS TA RAISON DANS LE CHAT.
- Écran plein NOUVEAU DOUANIER ! @pseudo prend les commandes, avec rayons, fanions et confettis.

### Brancher le module dans une autre version de la page

1. Ajouter `<link rel="stylesheet" href="hud-douane.css">` dans le `<head>`.
2. Ajouter `<script src="hud-douane.js"></script>` après `<div id="stage">` (avant le script principal).
3. Appeler `HUD.candidat()`, `HUD.tampon()`, `HUD.action()`, `HUD.sousTitre()`, `HUD.file()`, `HUD.likes()`,
   `HUD.compteurs()`, `HUD.meilleur()`, `HUD.nouveauDouanier()` aux bons endroits (voir le haut de `hud-douane.js`).
   Les anciens éléments (#lp, #tampon, #legende, #bulles…) sont cachés automatiquement.

Aperçus : `apercus/`.
