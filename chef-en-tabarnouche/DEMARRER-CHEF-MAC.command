#!/bin/zsh
# Double-clic pour lancer Le Chef en tabarnouche
cd "$(dirname "$0")"
export PATH="$HOME/.local/node/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js n'est pas installé. Installe la version LTS depuis https://nodejs.org/ puis relance ce fichier."
  read -k 1 "?Appuie sur une touche pour fermer."
  exit 1
fi
if [ ! -d node_modules/tiktok-live-connector ]; then
  echo "Première installation du connecteur TikTok (1 minute)…"
  npm install --no-audit --no-fund
fi
# libère le port si une ancienne fenêtre tourne encore
lsof -ti tcp:4181 | xargs kill 2>/dev/null
( sleep 2; open -na "Google Chrome" --args --app="http://localhost:4181/" --window-size=475,844 2>/dev/null || open "http://localhost:4181/"; open "http://localhost:4181/control.html" ) &
node server.mjs saint.tabarnouche
