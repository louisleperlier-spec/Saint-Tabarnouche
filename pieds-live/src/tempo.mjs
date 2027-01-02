// Trouve les temps d'une chanson (où taper du pied). Le même code sert à bâtir la liste du jeu et à lire tes chansons dans le téléphone.
const HZ = 100; // images d'analyse par seconde
export function attaques(d, sr) { // énergie des graves, des mediums et des aigus, puis ce qui monte d'un coup
  const pas = sr / HZ, n = Math.floor(d.length / pas), out = new Float32Array(n), bas = new Float32Array(n), kb = 1 - Math.exp(-2 * Math.PI * 130 / sr), km = 1 - Math.exp(-2 * Math.PI * 2200 / sr);
  let a = 0, a2 = 0, m = 0, p = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    let eb = 0, em = 0, eh = 0; const z = Math.floor((i + 1) * pas); for (let j = Math.floor(i * pas); j < z; j++) { const x = d[j]; a += kb * (x - a); a2 += kb * (a - a2); m += km * (x - m); const mi = m - a, h = x - m; eb += a2 * a2; em += mi * mi; eh += h * h; }
    const l = [eb, em, eh].map(e => Math.log(1 + 2000 * e / pas)); out[i] = 1.6 * Math.max(0, l[0] - p[0]) + 0.6 * Math.max(0, l[1] - p[1]) + 0.5 * Math.max(0, l[2] - p[2]); bas[i] = l[0]; p = l;
  }
  // moyenne locale enlevée, pour que les passages doux comptent autant
  const r = new Float32Array(n), w = 40; let s = 0, e = 0; for (let i = 0; i < n + w; i++) { if (i < n) s += out[i]; if (i > 2 * w) s -= out[i - 2 * w - 1]; if (i >= w) r[i - w] = Math.max(0, out[i - w] - s / (2 * w + 1)); } for (const x of r) e += x * x; e = Math.sqrt(e / n) || 1; for (let i = 0; i < n; i++) r[i] /= e; return { o: r, bas };
}
function periode(o) { // en images, avec une préférence douce autour de 122 par minute
  const n = o.length, ac = l => { let s = 0; const a = Math.floor(l), f = l - a; for (let i = 0; i < n - a - 1; i++) s += o[i] * (o[i + a] * (1 - f) + o[i + a + 1] * f); return s / (n - a); };
  let top = 0, best = 50; for (let bpm = 70; bpm <= 190; bpm += 0.5) { const l = 6000 / bpm, q = Math.log2(bpm / 122) / 0.55, v = (ac(l) + 0.6 * ac(2 * l) + 0.4 * ac(4 * l)) * Math.exp(-0.5 * q * q); if (v > top) { top = v; best = l; } } return best;
}
export function temps(d, sr) {
  const { o, bas } = attaques(d, sr), n = o.length, P = periode(o), D = new Float32Array(n), R = new Int32Array(n).fill(-1), a = Math.round(P * 0.6), b = Math.round(P * 1.6), pen = []; for (let l = a; l <= b; l++) pen[l] = 120 * Math.log(l / P) ** 2;
  for (let i = 0; i < n; i++) { let m = 0, k = -1; for (let l = a; l <= b && l <= i; l++) { const v = D[i - l] - pen[l]; if (v > m) { m = v; k = i - l; } } D[i] = o[i] + m; R[i] = k; }
  let f = n - 1; for (let i = n - 1; i > n - 1.2 * P && i > 0; i--) if (D[i] > D[f]) f = i; const l = []; for (let i = f; i >= 0; i = R[i]) l.push(i); l.reverse();
  // place exacte, puis lissage : chaque temps suit la droite de ses voisins
  const x = l.map(i => { const g = o[i - 1] || 0, c = o[i], h = o[i + 1] || 0, q = g - 2 * c + h; return i + (q < 0 ? Math.max(-0.5, Math.min(0.5, 0.5 * (g - h) / q)) : 0); });
  const y = x.map((_, i) => { const u = Math.max(0, i - 8), v = Math.min(x.length - 1, i + 8), N = v - u + 1; let sx = 0, sy = 0, xx = 0, xy = 0; for (let j = u; j <= v; j++) { sx += j; sy += x[j]; xx += j * j; xy += j * x[j]; } const g = (N * xy - sx * sy) / (N * xx - sx * sx || 1); return (sy - g * sx) / N + g * i; });
  const t = y.map(v => +(v / HZ).toFixed(3)).filter(v => v >= 0), dur = d.length / sr, pas = (t.at(-1) - t[0]) / (t.length - 1); while (t[0] - pas > 0.05) t.unshift(+(t[0] - pas).toFixed(3)); while (t.at(-1) + pas < dur - 0.3) t.push(+(t.at(-1) + pas).toFixed(3));
  // force du passage, de 0 à 1 : sert à mettre plus de DEUX PIEDS dans les bouts forts
  const e = t.map(v => { let s = 0, k = 0; for (let i = Math.max(0, Math.floor((v - pas) * HZ)); i < Math.min(n, (v + pas) * HZ); i++) { s += bas[i]; k++; } return s / (k || 1); }), M = Math.max(...e) || 1;
  return { bpm: Math.round(600 / pas) / 10, t, f: e.map(v => +(v / M).toFixed(2)) };
}
