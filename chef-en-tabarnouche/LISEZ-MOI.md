# 👨‍🍳 Le Chef en tabarnouche — 2e jeu du live (Saint-Tabarnouche)

Le chat écrit un plat. Chef Ti-Guy (en 3D) le goûte devant tout le monde et donne une note sur 10 (VALIDÉ, REFUSÉ ou TOQUE D'OR).
Chaque refus le rend plus fâché. À 100 % de colère : FURAX (il lance la bouffe). 3 FURAX = le resto ferme 15 s.

## Lancer (Mac)
1. Le dossier est sur le Bureau : `Chef-en-tabarnouche`.
2. Double-clic sur **DEMARRER-CHEF-MAC.command** (1re fois : clic droit > Ouvrir). Ça installe le connecteur TikTok la 1re fois.
3. Clique une fois dans la fenêtre du jeu pour activer le son et la voix.
4. TikTok LIVE Studio : **Capture de fenêtre** → Chrome « Le Chef en tabarnouche ».
5. En direct : si le voyant reste rouge, bouton **🔄 Reconnecter TikTok** dans les contrôles (une fois).

Il tourne sur le port 4181 : tu peux le lancer EN MÊME TEMPS que le Cadeau géant (port 4180) et changer de scène dans LIVE Studio.

## Le chat
- N'importe quel message qui ressemble à un plat entre dans la file (1 plat à la fois par personne).
- « salut », « lol », juste des émojis… sont ignorés. Les gros mots / sujets interdits deviennent « 🤐 plat censuré » (refusé).
- Un plat ≈ 10 s. Les plats québécois (poutine, pâté chinois, tourtière…) ont plus de chances d'être bons. Caca, roches, ananas sur pizza = refusé.

## Cadeaux (prix d'un cadeau)
| Pièces | Effet |
|---|---|
| 1 à 9 (Rose…) | 🌹 Ton plat passe en premier |
| 10 à 98 | ☎️ Mémé appelle le chef : colère −30 % |
| 99 à 298 | 🏆 Ton plat a 10/10 garanti (et passe 1er) |
| 299 à 999 | 🌶️ Piment fort : colère +50 % (FURAX plus vite) |
| 1000 et + | 👨‍🍳 Deviens le chef 3 min (ton nom sur la toque) |
| Gratuit | ❤️ 1 000 likes = Saint-T s'illumine (colère −10 %) · top 3 likes affiché · partage −3 % colère |

## Touches (fenêtre du jeu)
1-5 tester les cadeaux · L +100 likes · P plat de test · ESPACE pause · S sauter le plat · F furax · V voix · M son · D démo · N nouvelle partie

## Contrôles
`http://localhost:4181/control.html` : forcer VALIDÉ/REFUSÉ/10 sur le plat en cours, sauter, pause, vider la file, ajouter un plat, tester les cadeaux, voix on/off.

## La voix du chef (il HURLE)
- Voix ElevenLabs « Alex » (accent québécois), modèle v3 avec le ton : il hurle quand c'est refusé, il crie de joie au 10/10, il pète sa coche au FURAX.
- La clé ElevenLabs est reprise toute seule des anciens outils du live (Live-Guerre dans Téléchargements, guichet sur le Bureau). Sinon, colle-la dans un fichier `cle-elevenlabs.txt` à côté de server.mjs.
- La fenêtre noire du serveur dit « Voix du chef : ElevenLabs ✅ » quand c'est bon. Sans clé, c'est la voix du Mac (moins drôle).
- Chaque phrase est gardée dans `cache-voix/` : une phrase déjà dite ne coûte plus rien. Le nom du plat est lu avec le modèle rapide (pas cher).
- Sans voix : `http://localhost:4181/?voix=0` ou touche V. Si le Mac rame : `http://localhost:4181/?qualite=basse`.
- Look « peint » (Ti-Guy dessiné + marché de Noël) par défaut. Pour revenir au chef 3D : `http://localhost:4181/?style=3d`.
