/* Poste du collègue : commandes du chat, cartons au clavier, et le mini Paint à la souris. */
const $ = i => document.getElementById(i), O = PEINTURE, el = (t, p = {}, ...e) => { const x = Object.assign(document.createElement(t), p); x.append(...e); return x; };
let ws, I = null, E = null, nTest = 0; const envoie = o => { if (ws?.readyState === 1) ws.send(JSON.stringify(o)); };
const peint = new Peinture(); let dessin = 0;
function connecte() {
  ws = new WebSocket(`ws://${location.host}/${location.search ? location.search + '&' : '?'}role=collegue`);
  ws.onclose = e => { $('tk').textContent = e.code === 4001 ? 'Adresse incomplète : recopie-la au complet, avec la clé.' : 'Le jeu est arrêté : relance DEMARRER-MAC.command'; $('tk').className = 'non'; setTimeout(connecte, 1500); };
  ws.onmessage = m => { const e = JSON.parse(m.data);
    if (e.type === 'infos') infos(e); else if (e.type === 'mur') mur(e); else if (e.type === 'chat') chat(e); else if (e.type === 'mercis') mercis(e.liste); else if (e.type === 'bloques') bloques(e.liste); else if (e.type === 'dessin') { if (e.id >= dessin) { dessin = e.id; peint.tout(e.ops, e.couleur); peint.finition(e.fini, e.mains); } } else if (e.type === 'fini') { if (e.id === dessin) peint.finition(e.fini, e.mains); } else if (e.type === 'retour') retour(e); else if (e.type === 'op') { if (e.id === dessin) peint.ajoute(e.op); } else if (e.type === 'etat') { E = e; if (e.evts.some(v => v.k === 'rate')) { $('poste').className = ''; void $('poste').offsetWidth; $('poste').className = 'rate'; } poste(e); outils(); } };
}
connecte();
document.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => envoie(JSON.parse(b.dataset.m)); }); document.querySelectorAll('[data-e]').forEach(b => { b.onclick = () => envoie({ type: 'ecran', action: b.dataset.e }); });

// ---------------------------------------------------------------- l'écran du live en petit
let retourT = 0; const cle = new URLSearchParams(location.search).get('cle'); $('direct').src = '/ecran.html?apercu&muet' + (cle ? '&cle=' + encodeURIComponent(cle) : '');
function retour(e) { retourT = Date.now(); $('etatcam').textContent = e.camera !== 'image' ? 'Caméra éteinte' : e.direct ? 'Caméra allumée' : e.camtexte; $('etatcam').className = e.direct ? 'oui' : e.camera === 'image' ? 'non' : ''; }
setInterval(() => { if (Date.now() - retourT > 4000) { $('etatcam').textContent = 'La fenêtre de l’écran du live est fermée ou cachée derrière une autre.'; $('etatcam').className = 'non'; } }, 2000);
new ResizeObserver(() => { const c = $('cadre'); $('direct').style.transform = `scale(${c.clientWidth / 540})`; }).observe($('cadre'));

// ---------------------------------------------------------------- chat à lire, cadeaux à remercier, messages à Louis
const dire = t => { envoie({ type: 'dire', texte: t }); $('recu').textContent = I?.casques ? 'Affiché dans le casque : ' + t : 'Le casque n’est pas branché : Louis n’a pas reçu le message.'; $('recu').className = I?.casques ? 'oui' : 'non'; };
let colle = true; const bas = () => { $('chat').scrollTop = 1e9; };
$('chat').onscroll = () => { const c = $('chat'); colle = c.scrollHeight - c.scrollTop - c.clientHeight < 60; $('bas').hidden = colle; }; $('bas').onclick = bas;
function chat(e) {
  const C = $('chat'), ligne = m => {
    if (m.don) { const s = m.don > 1 ? 's' : ''; return el('div', { className: 'don' }, el('div', {}, el('b', { textContent: '🎁 ' + m.nom }), el('p', { textContent: `${m.texte} · ${m.don} pièce${s}` })), el('div', { className: 'b' }, el('button', { textContent: 'À Louis', onclick: () => dire(`${m.nom} a donné ${m.don} pièce${s} !`) }))); }
    const p = el('p', { textContent: m.gros ? 'Message grossier, clique pour le lire' : m.texte }); if (m.gros) p.onclick = () => { p.textContent = m.texte; };
    return el('div', { className: (m.texte.includes('?') ? 'q ' : '') + (m.idee || m.pris ? 'idee ' : '') + (m.gros ? 'gros' : '') }, el('div', {}, el('b', { textContent: m.nom }), p), el('div', { className: 'b' },
      ...(m.gros ? [] : [el('button', { textContent: m.pris ? 'Ajouté' : 'T-shirt', disabled: !!m.pris, title: 'En faire une commande de t-shirt', onclick: () => envoie({ type: 'idee', i: m.i }) }), el('button', { textContent: 'À Louis', title: 'Montrer ce message dans le casque', onclick: () => dire(`${m.nom} : ${m.texte}`) })]),
      el('button', { className: 'r', textContent: 'Bloquer', title: 'Ses messages et ses commandes disparaissent du jeu', onclick: () => envoie({ type: 'bloque', i: m.i }) })));
  };
  const y = C.scrollTop; if (e.tout) C.replaceChildren(); else C.querySelector('.vide')?.remove(); C.append(...e.liste.map(ligne)); let h = 0; while (C.children.length > 150) { h += C.firstChild.offsetHeight; C.firstChild.remove(); }
  if (!C.children.length) C.append(el('p', { className: 'vide', textContent: 'Les messages du live apparaissent ici.' })); if (colle) bas(); else C.scrollTop = y - h;
}
function mercis(l) {
  const reste = l.filter(m => !m.fait); $('nm').textContent = reste.length ? `(${reste.length})` : '';
  const quoi = m => Object.entries(m.cadeaux).map(([c, n]) => `${c} ×${n}`).join(', ') + ` · ${m.pieces} pièce${m.pieces > 1 ? 's' : ''}`;
  $('mercis').replaceChildren(...(reste.length ? reste.map(m => el('div', { className: 'm' }, el('div', {}, el('b', { textContent: m.nom }), quoi(m)), el('div', { className: 'g' }, el('button', { textContent: 'À Louis', onclick: () => dire(`Dis merci à ${m.nom} ! (${m.pieces} pièce${m.pieces > 1 ? 's' : ''})`) }), el('button', { className: 'v', textContent: 'Merci dit', onclick: () => envoie({ type: 'merci', i: m.i, on: true }) })))) : [el('p', { textContent: 'Chaque cadeau reçu apparaît ici, et se range tout seul après 2 minutes.' })]),
    ...l.filter(m => m.fait).slice(0, 5).map(m => el('div', { className: 'm fait' }, el('span', {}, el('b', { textContent: m.nom }), ' ' + quoi(m)), m.auto ? 'Merci affiché' : 'Merci dit')));
}
function bloques(l) { $('blo').hidden = !l.length; $('blo').firstElementChild.textContent = `Personnes bloquées (${l.length})`; $('bloques').replaceChildren(...l.map(b => el('div', { className: 'g' }, b.nom, el('button', { textContent: 'Débloquer', onclick: () => envoie({ type: 'debloque', i: b.i }) })))); }
$('dire').onsubmit = e => { e.preventDefault(); if ($('dt').value.trim()) dire($('dt').value.trim()); $('dt').value = ''; }; document.querySelectorAll('[data-d]').forEach(b => { b.onclick = () => dire(b.dataset.d); });

// ---------------------------------------------------------------- cartons
let posteCle = '';
function poste(e) {
  const p = e.poste, cle = JSON.stringify(p && [p.id, p.etape, p.tape, p.lettres, p.papier]) + e.chemises.length; if (cle === posteCle) return; posteCle = cle; const T = (t, c = '') => el('div', { className: 't ' + c, textContent: t });
  if (!p) { $('ordre').textContent = e.chemises.length ? 'Un t-shirt arrive sur le tapis…' : 'Aucun t-shirt à emballer.'; $('touches').replaceChildren(); return; }
  $('ordre').textContent = `${p.nom}, taille ${p.taille} : ` + ({ 0: 'choisis le carton', 1: 'mets 3 bandes de ruban', 1.5: 'choisis le papier cadeau', 2: 'tape l’étiquette', 3: 'envoie le camion' })[p.etape];
  $('touches').replaceChildren(...(p.etape === 0 ? ['S', 'M', 'L'].map((t, i) => T(`${i + 1} = ${t}`)) : p.etape === 1 ? [0, 1, 2].map(i => T('Espace', i < p.tape ? 'ok' : i === p.tape ? 'la' : '')) : p.etape === 1.5 ? ['Rouge à pois', 'Carreaux', 'Flocons', 'Or'].slice(0, p.real).map((t, i) => T(`${i + 1} = ${t}`, i === p.real - 1 ? 'la' : '')) : p.etape === 2 ? [...p.code].map((c, i) => T(c, i < p.lettres ? 'ok' : i === p.lettres ? 'la' : '')) : [T('Entrée', 'la')]));
}
addEventListener('keydown', e => {
  if (e.target.matches('input[type=text]') || e.repeat || e.metaKey || e.ctrlKey || e.altKey || !E?.poste) return;
  const k = e.code === 'Space' ? 'espace' : e.key === 'Enter' ? 'entree' : /^Digit[1-4]$|^Numpad[1-4]$/.test(e.code) ? e.code.slice(-1) : /^[a-z]$/i.test(e.key) ? e.key : null; if (!k) return; e.preventDefault(); envoie({ type: 'touche', k });
});
document.addEventListener('click', e => { if (e.target.tagName === 'BUTTON') e.target.blur(); });

// ---------------------------------------------------------------- commandes, réglages
let cmdCle = '';
function commandes() {
  const cle = JSON.stringify([I.commandes, E?.actuelle?.id, E?.actuelle?.real, E?.actuelle?.pieces]); if (cle === cmdCle) return; cmdCle = cle;
  const real = (id, n) => { const s = el('select', { onchange: () => envoie({ type: 'realisme', id, n: Number(s.value) }) }, ...O.NIVEAUX.map((v, i) => el('option', { value: i, textContent: v.nom, selected: i === n }))); s.title = 'Niveau de réalisme'; return s; };
  const l = I.commandes.map(c => el('div', { className: 'c' + (c.ok ? ' ok' : '') }, c.avatar ? el('img', { src: c.avatar, alt: '' }) : el('i', { textContent: [...c.nom][0] }), el('span', {}, el('b', { textContent: c.nom + (c.pieces ? ` · ${c.pieces} pièces` : '') }), c.texte, el('small', {}, real(c.id, c.real))), el('div', { className: 'g' }, c.ok ? el('button', { textContent: 'Dessiner', onclick: () => envoie({ type: 'prend', id: c.id }) }) : el('button', { className: 'v', textContent: 'Accepter', onclick: () => envoie({ type: 'accepte', id: c.id }) }), el('button', { textContent: 'Refuser', onclick: () => envoie({ type: 'refuse', id: c.id }) }))));
  const a = E?.actuelle; if (a) l.unshift(el('div', { className: 'c ok' }, a.avatar ? el('img', { src: a.avatar, alt: '' }) : el('i', { textContent: [...a.nom][0] }), el('span', {}, el('b', { textContent: a.nom + ' (en cours)' + (a.pieces ? ` · ${a.pieces} pièces` : '') }), a.texte, el('small', {}, real(a.id, a.real))), el('button', { textContent: 'Enlever', onclick: () => envoie({ type: 'annuleCommande' }) })));
  $('cmds').replaceChildren(...(l.length ? l : [el('p', { textContent: 'Aucune commande. Dans le chat : « t-shirt avec un castor » ou « photo de profil ».' })]));
}
function infos(e) {
  I = e; if (!document.activeElement?.matches('select')) commandes(); $('tk').textContent = e.tiktok.message + (e.tiktok.ok && e.spectateurs ? ` · ${e.spectateurs} spectateurs` : ''); $('tk').className = e.tiktok.ok ? 'oui' : 'non'; $('tk2').textContent = e.tiktok.ok ? (e.spectateurs ? `· ${e.spectateurs} spectateurs` : '') : '· pas connecté';
  if (document.activeElement !== $('ncompte')) $('ncompte').value = e.compte; $('chatc').textContent = e.chatVisible ? 'Cacher le chat dans son casque' : 'Montrer le chat dans son casque'; $('cad').textContent = e.branches ? 'Cadeaux automatiques : EN MARCHE (clique pour couper)' : 'Cadeaux coupés (clique pour remettre)'; $('cad').className = e.branches ? 'v' : 'r'; $('cq').textContent = e.casques ? 'Casque branché' : 'Casque pas branché'; $('cq').className = e.casques ? 'oui' : 'non';
  $('aq').textContent = e.casque[0] || 'Pas de Wi-Fi trouvé'; $('ap').textContent = e.pc[0] || ''; $('autre').hidden = !!location.search; $('rob').checked = e.robot; $('log').replaceChildren(...e.journal.map(j => el('div', { textContent: j.h + '  ' + j.texte })));
}
$('misb').onclick = () => envoie({ type: 'mission', on: !E?.mission });
// la file de la douane : tout le texte est lisible ici avant d'arriver au guichet
let douCle = ''; function majDouane() {
  const D = E?.douane, F = I?.douane || [], v = D?.v, on = v?.e === 'attend', autre = !!(E?.sport || E?.mission); $('douo').hidden = !!D; $('douo').disabled = autre; $('douf').hidden = !D; $('douy').hidden = $('doun').hidden = !D; $('douy').disabled = $('doun').disabled = !on;
  $('dou').textContent = D ? (v ? `Au guichet : ${v.nom}, « ${v.texte} ». Avis du chat : ${D.avis[0]} oui, ${D.avis[1]} non.` : 'Le guichet attend la prochaine personne.') : 'Le chat écrit sa demande, Louis tamponne avec ses mains : droite pour autorisé, gauche pour refusé. Il peut aussi partir de son casque.';
  const c = JSON.stringify([F, v?.id, v?.e]); if (c === douCle) return; douCle = c; const L = [...(v && !v.maire && v.e !== 'oui' && v.e !== 'non' ? [v] : []), ...(D ? F : [])]; $('douq').replaceChildren(...L.map(f => { const x = document.createElement('div'), s = document.createElement('span'), b = document.createElement('button'); x.className = 'g'; s.textContent = `${f.nom} : ${f.texte}`; s.style.flex = '1'; b.textContent = 'Enlever'; b.onclick = () => envoie({ type: 'sortFile', id: f.id }); x.append(s, b); return x; }));
}
setInterval(() => { majDouane(); const S = E?.sport; $('spa').hidden = !S; document.querySelectorAll('.spb').forEach(b => { b.hidden = !!S; }); $('misb').disabled = !!S || !!E?.douane; document.querySelectorAll('.spb').forEach(b => { b.disabled = !!E?.douane; }); $('spo').textContent = S ? `En jeu : ${S.sport}, ${S.points} points, il reste ${S.reste} s. Manche ${S.manche} sur ${S.manches}.` : 'Trois sports de 75 secondes avec les vrais gestes de Louis. Choisis le premier, le chat vote pour les suivants. Il peut aussi partir de son casque.'; const M = E?.mission; $('misb').textContent = M ? 'Arrêter la mission' : 'Départ !'; $('misb').className = M ? 'r' : 'v'; $('mis').textContent = M ? `En route : ${M.livres} livraisons sur ${M.but}, il reste ${M.reste} s.` : `Louis livre les colis en moto pendant 2 minutes. Il peut aussi partir de son casque. ${E?.partages || 0} partage${E?.partages > 1 ? 's' : ''} sur 5.`; }, 500);
$('cad').onclick = () => envoie({ type: 'cadeaux', on: !I?.branches }); $('rob').onchange = () => envoie({ type: 'robot', on: $('rob').checked }); $('zero').onclick = () => { if (confirm('Effacer les commandes, les t-shirts à l’écran et la jauge ? Les images déjà gardées restent.')) envoie({ type: 'zero' }); };
$('fcompte').onsubmit = e => { e.preventDefault(); envoie({ type: 'compte', nom: $('ncompte').value }); $('ncompte').blur(); };
$('ajout').onsubmit = e => { e.preventDefault(); envoie({ type: 'ajoute', nom: $('an').value, texte: $('at').value }); $('at').value = ''; $('at').blur(); };

function mur(m) { $('mur').replaceChildren(...m.liste.map(x => el('div', {}, el('img', { src: '/mur/' + x.f, alt: '', loading: 'lazy' }), x.nom + (x.note !== null ? ` · ${x.note}/10` : ''), el('br'), el('button', { textContent: 'Retirer', onclick: () => envoie({ type: 'murCache', f: x.f, on: true }) })))); }

// ---------------------------------------------------------------- mini Paint à la souris
const etat = { outil: 'cire', couleur: '#111318', taille: 1, etampe: 0, pochoir: 0, avant: 'trait' }; let outCle = '';
function outils() {
  const a = E?.actuelle, n = O.NIVEAUX[a ? a.real : 4]; if (!n.outils.includes(etat.outil)) etat.outil = n.outils[0]; const cle = JSON.stringify([etat, a?.id, a?.real, a?.pieces, !!peint.poch]); if (cle === outCle) return; outCle = cle; if (I && !document.activeElement?.matches('select')) commandes();
  const b = (t, on, f, x = {}) => el('button', { textContent: t, className: (x.k ? 'k ' : '') + (on ? 'on' : ''), disabled: !!x.non, onclick: () => { f(); outils(); } }), coul = (c, on, f) => { const q = b('', on, f, { k: 1 }); q.style.background = c; q.title = c; return q; };
  $('encours').textContent = a ? `pour ${a.nom} · ${n.nom}` : '· dessin libre'; $('outils').replaceChildren(...Object.keys(O.NOMS).map(o => b(O.NOMS[o], etat.outil === o, () => { if (o === 'pochoir' && etat.outil !== o) etat.avant = etat.outil; etat.outil = o; }, { non: !n.outils.includes(o) }))); if (peint.poch) $('pochoirs').replaceChildren(el('button', { className: 'r', textContent: 'Enlever le pochoir', onclick: () => { vide(); op({ t: 'pochoir', i: -1 }); outils(); } }));
  else $('pochoirs').replaceChildren(...(etat.outil === 'pochoir' ? [...O.POCHOIRS.map((p, i) => { const q = b('', etat.pochoir === i, () => { etat.pochoir = i; }, { non: !O.pochoirPermis(i, a ? a.real : 4) }); q.title = p.nom; q.innerHTML = `<svg viewBox="0 0 100 100"><path fill-rule="evenodd" fill="#1b2347" d="${p.d}"/></svg>`; return q; }), ...(a?.avatar && a.real >= 2 ? [b('Son visage', etat.pochoir === 'u', () => { etat.pochoir = 'u'; })] : [])] : []));
  $('coul').replaceChildren(...O.PALETTE.map(c => coul(c, etat.couleur === c, () => { etat.couleur = c; })));
  $('etampes').replaceChildren(...(etat.outil === 'etampe' ? O.ETAMPES.map((s, i) => b(s, etat.etampe === i, () => { etat.etampe = i; })) : [])); $('tail').replaceChildren(...['Petit', 'Moyen', 'Gros'].map((s, i) => b(s, etat.taille === i, () => { etat.taille = i; }))); $('tissu').replaceChildren(el('span', { textContent: 'T-shirt :' }), ...O.TISSUS.map(c => coul(c, false, () => envoie({ type: 'couleur', c }))));
}
const C = $('toile'), g = C.getContext('2d'); let trait = false, file = [];
const pt = e => { const r = C.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height].map(v => Math.round(v * 1e4) / 1e4); }, op = o => { peint.ajoute(o); envoie({ type: 'op', op: o }); };
C.onpointerdown = e => {
  if (!E || E.enMain) return; C.setPointerCapture(e.pointerId); const [x, y] = pt(e), { outil: t, couleur: c } = etat, gros = [0.16, 0.3, 0.52][etat.taille];
  if (t === 'remplir') op({ t, c, x, y }); else if (t === 'etampe') op({ t, i: etat.etampe, x, y, e: gros }); else if (t === 'texte') op({ t, c, x, y, e: gros * 0.7, s: $('mot').value.trim() || E.actuelle?.nom || 'SAINT-T' }); else if (t === 'pochoir') { op(etat.pochoir === 'u' ? { t, u: E.actuelle?.avatar, x, y, e: [0.3, 0.42, 0.56][etat.taille] } : { t, i: etat.pochoir, x, y, e: [0.3, 0.42, 0.56][etat.taille] }); etat.outil = ['gomme', 'pochoir'].includes(etat.avant) ? 'trait' : etat.avant; outils(); } else { trait = true; op({ t, c, e: O.TAILLES[etat.taille], p: [x, y] }); }
};
C.onpointermove = e => { if (!trait) return; for (const q of e.getCoalescedEvents?.() || [e]) { const p = pt(q); peint.ajoute({ t: 'suite', p }); file.push(...p); } };
const vide = () => { while (file.length) envoie({ type: 'op', op: { t: 'suite', p: file.splice(0, 200) } }); }; setInterval(vide, 40); C.onpointerup = C.onpointercancel = () => { vide(); trait = false; };
$('an1').onclick = () => envoie({ type: 'annule' }); $('ef').onclick = () => envoie({ type: 'vide' }); $('go').onclick = () => { vide(); envoie({ type: 'pose' }); };
(function boucle() { requestAnimationFrame(boucle); if (peint.compose()) { g.clearRect(0, 0, 768, 768); g.drawImage(peint.rendu, 0, 0); } })();
