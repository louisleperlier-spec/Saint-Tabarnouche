// La forme de la voie et les mondes : partagés par les règles (serveur) et l'écran 3D.
export const LONGUEUR_MONDE = 600;
export const LONGUEUR_FOURCHE = 70;   // les deux voies se séparent puis se rejoignent
export const MONDES = [
  { id: 'village', nom: 'Le village' },
  { id: 'sucre', nom: 'La cabane à sucre' },
  { id: 'poutine', nom: 'La vallée de la poutine' },
  { id: 'volcan', nom: 'Le volcan' },
  { id: 'aurore', nom: 'La nuit boréale' },
  { id: 'mars', nom: 'La colonie sur Mars' },
  { id: 'mer', nom: 'La ville sous-marine' },
  { id: 'macaroni', nom: 'Le château de macaroni' }
];
export const noMonde = s => Math.max(0, Math.floor(s / LONGUEUR_MONDE));
export const mondeA = s => MONDES[noMonde(s) % MONDES.length];
export const pisteX = s => 14 * Math.sin(s / 70) + 6 * Math.sin(s / 31 + 1);
export const pisteY = s => 5 * Math.sin(s / 55) + 2.5 * Math.sin(s / 23);
export const pente = s => 5 / 55 * Math.cos(s / 55) + 2.5 / 23 * Math.cos(s / 23);
// écart sur le côté pendant une fourche ; voie = 1 (gauche) ou 2 (droite)
export function ecart(s, debut, voie) {
  const t = (s - debut) / LONGUEUR_FOURCHE;
  if (!voie || t <= 0 || t >= 1) return 0;
  return (voie === 1 ? -1 : 1) * 9 * Math.sin(Math.PI * t) ** 2;
}
