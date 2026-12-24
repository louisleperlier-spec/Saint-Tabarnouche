#!/bin/zsh
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js n'est pas installé. Installe la version LTS depuis https://nodejs.org/ puis relance ce fichier."
  read -k 1 "?Appuie sur une touche pour fermer."
  exit 1
fi
if [ ! -d node_modules/tiktok-live-connector ]; then
  echo "Première installation du connecteur TikTok..."
  npm install
fi
open "http://localhost:4173/control.html"
echo "Démarrage du Guichet de Saint-Tabarnouche..."
echo "Écran LIVE : http://localhost:4173/"
echo "Contrôles  : http://localhost:4173/control.html"
node server.mjs saint.tabarnouche
