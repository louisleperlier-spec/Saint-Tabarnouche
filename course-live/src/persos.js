// Les persos du Bye bye 2026, empruntés à ../../bye-live : on leur prête three.js, et on les bâtit une seule fois.
import './persos-three.js'; import '../../bye-live/src/persos.js';
const bati = new Map(); export function persoBye(id) { if (!bati.has(id)) { const p = window.PP.CAST[id](); p.marche = true; p.g.scale.setScalar(0.66); bati.set(id, p); } return bati.get(id); }
