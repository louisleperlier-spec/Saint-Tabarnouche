/* =====================================================================
   Habillage « Douane de Saint-Tabarnouche » (10 déc)
   Module autonome : il crée ses propres éléments dans #stage et
   expose window.HUD. La page du guichet appelle ces fonctions.

   HUD.candidat({user, avatar, rule, job, no, bad})   carte LAISSEZ-PASSER
   HUD.cacherCandidat()
   HUD.tampon('approved'|'refused'|'prison')
   HUD.action(texte, style, ms)   style: '' (rouge), 'ok', 'gold', 'blue', 'purple', 'pill' (rose)
   HUD.sousTitre(html, ms)
   HUD.file(queue)                [{user, vip}] → pastilles + « +N EN ATTENTE »
   HUD.likes(n, objectif)
   HUD.compteurs(habitants, refuses, prison)
   HUD.douanier(user, avatar)     enseigne au-dessus de la guérite
   HUD.meilleur(user, avatar, total)
   HUD.nouveauDouanier(user, avatar)   écran plein 5 s
   HUD.merci(html)
   HUD.menu([{ic, label, prix, promo}])
   HUD.direct(texte)
   ===================================================================== */
(function () {
  const stage = document.getElementById('stage') || document.body;
  const qs = new URLSearchParams(location.search);
  document.body.classList.add('hud-on'); if (window.EMBAUCHE) document.body.classList.add('emb');
  if (qs.get('cam') === '0') document.body.classList.add('hud-nocam');

  const E = !!window.EMBAUCHE;
  const TX = E ? {
    cam: '● EN DIRECT · RECRUTEUR EN CHEF', direct: 'BUREAU D\'EMBAUCHE DE SAINT-TABARNOUCHE', carte: 'MINI CV', num: 'CANDIDAT N°',
    raison: 'POURQUOI JE VEUX TRAVAILLER ICI', metier: 'POSTE VISÉ', best: '★ EMPLOYÉ DU MOIS ★', role: '💼 RECRUTEUR', chef: 'dy28',
    nouveau: '💼 NOUVEAU RECRUTEUR !', prend: 'prend les commandes de l\'embauche ! 💼', hab: 'EMBAUCHÉS', ecris: '✍️ ÉCRIS « JE VEUX TRAVAILLER ICI CAR… » 👇',
    tampon: { approved: 'EMBAUCHÉ', refused: 'REFUSÉ', prison: 'EN PRISON' }, devenir: 'Devenir le recruteur'
  } : {
    cam: '● EN DIRECT · DOUANIER EN CHEF', direct: 'LA DOUANE DE SAINT-TABARNOUCHE', carte: 'LAISSEZ-PASSER', num: 'CANDIDAT N°',
    raison: 'RAISON DE LA VISITE', metier: 'MÉTIER DEMANDÉ', best: '★ MEILLEUR DOUANIER ★', role: '👮 DOUANIER', chef: 'Félix',
    nouveau: '👮 NOUVEAU DOUANIER !', prend: 'prend les commandes de la douane ! 🛂', hab: 'HABITANTS', ecris: '✍️ ÉCRIS TA RAISON DANS LE CHAT 👇',
    tampon: { approved: 'ACCEPTÉ', refused: 'REFUSÉ', prison: 'EN PRISON' }, devenir: 'Devenir le douanier'
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => Number(n || 0).toLocaleString('fr-CA');
  const el = (id, cls, html) => { const d = document.createElement('div'); d.id = id; d.className = 'hud ' + (cls || ''); d.innerHTML = html || ''; stage.appendChild(d); return d; };
  const $ = id => document.getElementById(id);
  const av = (node, url, fallback) => {
    if (url) { node.style.backgroundImage = `url("${String(url).replace(/"/g, '%22')}")`; node.textContent = ''; }
    else { node.style.backgroundImage = 'none'; node.textContent = fallback || '🙂'; }
  };

  el('hudCam', '', `<div class="tag">${TX.cam}</div>`);
  el('hudDirect', '', `<i>🎄</i><span class="pt"></span><span id="hudDirectTxt">${TX.direct}</span><i>🎄</i>`);
  el('hudLp', '', `<div class="hd"><b>${TX.carte}</b><span id="hudLpNo">${TX.num} 00001</span></div>
    <div class="bd"><div id="hudLpAv">🙂</div><div style="min-width:0">
      <div id="hudLpNom">@—</div><div class="k">${TX.raison}</div><div id="hudLpRaison">—</div>
      <div class="k">${TX.metier}</div><div id="hudLpMet">—</div></div></div>`);
  el('hudCad');
  el('hudLikes', '', '<div id="hudLikesFill"></div><span id="hudLikesTxt">❤️ OBJECTIF LIKES : 0 / 10 000</span>');
  el('hudBest', '', `<div class="t">${TX.best}</div><div class="felix">${E ? '🏆' : '👮'}</div><div id="hudBestAv">⭐</div><div class="s" id="hudBestS"></div><div class="n" id="hudBestN">@saint.tabarnouche</div>`);
  el('hudFile');
  el('hudAttente', '', '+0 EN ATTENTE');
  el('hudSign', '', `<div id="hudSignAv">${E ? '💼' : '👮'}</div><div><small>${TX.role}</small><span id="hudSignN">@${TX.chef}</span></div>`);
  el('hudSous');
  el('hudAction', '', '<span></span>');
  el('hudMerci');
  el('hudPri', 'hudCpt', '🔒 <span id="hudPriN">0</span> EN PRISON');
  el('hudHab', 'hudCpt', `✅ <span id="hudHabN">0</span> ${TX.hab}`);
  el('hudRef', 'hudCpt', '⛔ <span id="hudRefN">0</span> REFUSÉS');
  el('hudEcris', '', TX.ecris);
  el('hudTampon');
  const flags = ['#ff3b30', '#ffcc00', '#34c759', '#0a84ff', '#ff6fb5', '#bf5af2'];
  let f = ''; for (let i = 0; i < 18; i++) f += `<i style="left:${i * 64}px;border-top-color:${flags[i % flags.length]};transform:rotate(${(i % 3 - 1) * 6}deg)"></i>`;
  el('hudNouveau', '', `<div class="rays"></div><div class="halo"></div><div class="ti">${TX.nouveau}</div>
    <div id="hudNouveauAv">👮</div><div id="hudNouveauNom">@—</div><div class="sub">${TX.prend}</div>
    <div class="corde"></div><div class="fanions">${f}</div>`);

  const timers = {};
  const later = (k, ms, fn) => { clearTimeout(timers[k]); timers[k] = setTimeout(fn, ms); };
  const colors = ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#0a84ff', '#bf5af2', '#ff6482', '#64d2ff'];
  function confetti(n) { for (let i = 0; i < (n || 120); i++) { const e = document.createElement('i'); e.className = 'hudConf'; e.style.left = Math.random() * 1080 + 'px'; e.style.background = colors[i % colors.length]; e.style.animationDelay = Math.random() * .8 + 's'; stage.appendChild(e); setTimeout(() => e.remove(), 4400); } }

  const HUD = {
    confetti,
    direct(t) { $('hudDirectTxt').textContent = t; },
    candidat(p) {
      $('hudLpNom').textContent = '@' + p.user;
      $('hudLpRaison').textContent = p.bad ? '« (message censuré par le douanier) »' : '« ' + (p.rule || '') + ' »';
      $('hudLpMet').textContent = p.job || '—';
      $('hudLpNo').textContent = TX.num + ' ' + String(p.no || 1).padStart(5, '0');
      av($('hudLpAv'), p.avatar, '🙂');
      $('hudTampon').className = 'hud';
      $('hudLp').classList.add('show');
    },
    cacherCandidat() { $('hudLp').classList.remove('show'); $('hudTampon').className = 'hud'; },
    tampon(kind) {
      const t = $('hudTampon');
      t.textContent = TX.tampon[kind] || kind;
      t.className = 'hud show ' + kind;
    },
    action(text, style, ms) {
      const a = $('hudAction'); a.className = 'hud ' + (style || '');
      const sp = a.firstChild; sp.textContent = text; sp.style.fontSize = '';
      const w = sp.offsetWidth; if (w > 1040) sp.style.fontSize = Math.floor(parseFloat(getComputedStyle(sp).fontSize) * 1040 / w) + 'px';
      void a.offsetWidth; a.classList.add('show');
      later('action', ms || 2600, () => a.classList.remove('show'));
    },
    sousTitre(html, ms) { const s = $('hudSous'); s.innerHTML = html; s.classList.add('show'); later('sous', ms || 4600, () => s.classList.remove('show')); },
    file(queue) {
      queue = queue || [];
      $('hudFile').innerHTML = queue.slice(0, 4).map(p => `<div class="${p.vip ? 'vip' : ''}">${p.vip ? '⭐ ' : ''}@${esc(String(p.user).slice(0, 14))}</div>`).join('');
      $('hudAttente').textContent = '+' + fmt(queue.length) + ' EN ATTENTE';
    },
    likes(n, goal) {
      $('hudLikesFill').style.width = Math.min(100, n / Math.max(1, goal) * 100) + '%';
      $('hudLikesTxt').textContent = `❤️ OBJECTIF LIKES : ${fmt(n)} / ${fmt(goal)}`;
    },
    compteurs(h, r, p) {
      $('hudHabN').textContent = fmt(h); $('hudRefN').textContent = fmt(r);
      $('hudPriN').textContent = fmt(p || 0); $('hudPri').classList.toggle('on', (p || 0) > 0);
    },
    douanier(user, avatar) { $('hudSignN').textContent = '@' + user; av($('hudSignAv'), avatar, '👮'); },
    meilleur(user, avatar, total) {
      $('hudBestN').textContent = '@' + user; av($('hudBestAv'), avatar, '⭐');
      $('hudBestS').innerHTML = total ? '🪙<br>' + fmt(total) : '';
    },
    nouveauDouanier(user, avatar) {
      $('hudNouveauNom').textContent = '@' + user; av($('hudNouveauAv'), avatar, '👮');
      const n = $('hudNouveau'); n.classList.add('show'); confetti(160);
      HUD.douanier(user, avatar);
      later('nouveau', 5200, () => n.classList.remove('show'));
    },
    merci(html) { const m = $('hudMerci'); m.innerHTML = html; m.classList.add('show'); later('merci', 3800, () => m.classList.remove('show')); },
    menu(items) {
      $('hudCad').innerHTML = items.map(i => `<div class="g ${i.promo ? 'promo' : ''}"><div class="ic">${i.ic}<b>${esc(i.prix)}</b></div><div class="lb">${esc(i.label)}</div></div>`).join('');
    }
  };
  HUD.menu([
    { ic: '🌌', label: TX.devenir, prix: '4 999' },
    { ic: '🌊', label: 'Tsunami', prix: '1 999' },
    { ic: '⚡', label: 'Coupe-file', prix: '999' },
    { ic: '🚌', label: 'Avance 5 file', prix: '299' },
    { ic: '🚪', label: 'Toc toc · avance 2', prix: '30' },
    { ic: '🌹', label: 'Allô doudou · avance 1', prix: '1' }
  ]);
  HUD.TX = TX;
  window.HUD = HUD;
})();
