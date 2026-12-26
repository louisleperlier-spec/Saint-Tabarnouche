# Le Géant de Saint-Tabarnouche : jeu de live à deux, avec le Meta Quest

Le Père Noël a échappé des cadeaux. **Joueur 1** (Meta Quest) est un géant debout dans le village : il attrape les cadeaux qui tombent et les lance. **Joueur 2** (téléphone ou clavier) pilote le traîneau pour les recevoir et tire des boules de neige sur les ratons voleurs. Il faut rallumer les 12 maisons en 4 minutes. Le live voit le géant de face, qui bouge comme toi.

## Lancer
1. Double-clic sur **DEMARRER-MAC.command** (la 1re fois : clic droit, Ouvrir). Si le Mac demande d'accepter les connexions réseau pour « node », dis **Autoriser**, sinon le casque et le téléphone ne peuvent pas entrer.
2. Deux fenêtres s'ouvrent : l'écran du jeu (à montrer au live) et les **contrôles** (juste pour toi).
3. **Meta Quest** : mets-le sur le même Wi-Fi que le Mac. Dans le navigateur, tape l'adresse `https://…:4191` écrite dans les contrôles. La 1re fois, le casque avertit que le site n'est pas sûr, parce que c'est ton propre Mac : Paramètres avancés, puis Continuer. Clique « Entrer dans le jeu ».
4. **Joueur 2** : scanne le code QR des contrôles avec un téléphone, ou utilise les flèches et la barre d'espace dans la fenêtre du jeu.
5. TikTok LIVE Studio : source **Capture de fenêtre**, fenêtre « Le Géant de Saint-Tabarnouche ». Mets ta caméra en haut à droite (touche V pour voir la place).

## Dans le casque
- Gâchette ou poignée : attraper. Relâche en lançant vers le traîneau.
- **A** : commencer. **B** : te replacer au centre du village.
- Sans manettes : pince les doigts pour attraper, ouvre-les pour lancer.
- Donne des claques aux ratons, et tape sur leur roi quand il arrive.

## Les cadeaux du live
Ils sont **débranchés au départ**. Bouton « Brancher les cadeaux au jeu » dans les contrôles.

| Pièces | Ce qui tombe, avec le nom de la personne |
|---|---|
| 1 à 19 | un cadeau (vaut 1) |
| 20 à 99 | un cadeau en or (vaut 3) |
| 100 à 299 | deux en or et un normal |
| 300 à 999 | un géant (vaut 6) et trois normaux |
| 1000 et plus | un géant, huit normaux et un feu d'artifice |

C'est un bonus pour tout le monde, jamais un avantage pour celui qui donne. Gratuitement, le nom des gens qui écrivent dans le chat apparaît aussi sur les cadeaux.

## Si ça bloque
- Le casque ne trouve pas la page : même Wi-Fi que le Mac (pas le réseau « invité »), et `https://` au début.
- TikTok reste en rouge : bouton « Reconnecter TikTok » une fois que tu es en direct.
- Il manque un joueur : un robot joue à sa place (case à décocher dans les contrôles).
- Pas de casque : bouton « Jouer sans casque (souris) ».
- Ça rame : `http://localhost:4190/?qualite=basse`.

Touches de l'écran : N nouvelle partie, B roi des ratons, M musique, V place de la caméra. Les réglages (durée, vitesse, ratons) sont au début de `moteur.mjs`.
