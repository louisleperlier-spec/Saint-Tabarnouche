#!/bin/zsh
# Double-clic pour lancer Le Géant de Saint-Tabarnouche
cd "$(dirname "$0")"
export PATH="$HOME/.local/node/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js n'est pas installé. Installe la version LTS depuis https://nodejs.org/ puis relance ce fichier."
  read -k 1 "?Appuie sur une touche pour fermer."
  exit 1
fi
if [ ! -d node_modules/ws ] || [ ! -d node_modules/tiktok-live-connector ]; then
  echo "Première installation (1 minute)…"
  npm install --no-audit --no-fund || { read -k 1 "?L'installation a échoué. Vérifie Internet, puis relance."; exit 1; }
fi
# ferme une ancienne partie de CE jeu qui tournerait encore
for p in $(lsof -ti tcp:4190 -sTCP:LISTEN 2>/dev/null); do
  ps -o command= -p $p | grep -q "server.mjs" && kill $p && sleep 1
done
( sleep 2
  open -na "Google Chrome" --args --user-data-dir="$HOME/.saint-t-live-chrome" --no-first-run --autoplay-policy=no-user-gesture-required --disable-backgrounding-occluded-windows --disable-renderer-backgrounding --app="http://localhost:4190/" --window-size=475,844 2>/dev/null || open "http://localhost:4190/"
  open "http://localhost:4190/control.html" ) &
caffeinate -i node server.mjs saint.tabarnouche
read -k 1 "?Le jeu est arrêté. Appuie sur une touche pour fermer."
