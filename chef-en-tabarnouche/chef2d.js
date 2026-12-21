/**
 * chef2d.js — Chef Ti-Guy « peint » (les 6 expressions de la planche) + fond du marché de Noël.
 * Se branche sur l'API C3 de chef3d.js : expr, colere, parle, amplitude, foule, toque.
 * La 3D garde la table, l'assiette, la cloche et les plats lancés.
 * ?style=3d = ancien chef 3D (ce fichier ne fait rien).
 */
(function (global) {
  'use strict';
  if (!global.MODE_2D || typeof C3 === 'undefined') return;
  document.body.classList.add('peint');

  var EXPRS = ['neutre', 'goute', 'content', 'fache', 'furax', 'tel'];
  // Centre du mot TI-GUY sur la toque (fraction de l'image), pour coller le nom du chef invité
  var TOQUE = { neutre: [0.50, 0.275], goute: [0.55, 0.27], content: [0.50, 0.27], fache: [0.56, 0.29], furax: [0.50, 0.285], tel: [0.53, 0.265] };
  // Quand il parle : image bouche fermée → image bouche ouverte
  var BOUCHE = { neutre: 'content', content: 'content', fache: 'furax', furax: 'furax', goute: 'goute', tel: 'tel' };

  var scene = document.getElementById('scene');
  var canvas = document.getElementById('gl');
  var fond = document.getElementById('fondPeint');

  var wrap = document.createElement('div'); wrap.id = 'chef2d';
  var imgs = {}, rouges = {};
  EXPRS.forEach(function (e) {
    var box = document.createElement('div'); box.className = 'tete'; box.dataset.e = e;
    var im = document.createElement('img'); im.src = 'img/chef-' + e + '.png'; im.alt = ''; im.draggable = false;
    var r = document.createElement('div'); r.className = 'rouge';
    r.style.webkitMaskImage = r.style.maskImage = 'url(img/chef-' + e + '.png)';
    box.appendChild(im); box.appendChild(r); wrap.appendChild(box);
    imgs[e] = box; rouges[e] = r;
  });
  var etiquette = document.createElement('div'); etiquette.id = 'toqueNom'; wrap.appendChild(etiquette);
  scene.insertBefore(wrap, canvas);

  var st = { expr: 'neutre', montre: '', colere: 0, parleFin: 0, force: 1, amp: null, ouvert: false,
             foule: 'normal', fouleFin: 0, pop: 0, nom: 'TI-GUY', t: 0 };

  function montrer(e) {
    if (st.montre === e) return;
    if (st.montre) imgs[st.montre].classList.remove('on');
    imgs[e].classList.add('on'); st.montre = e;
    placerNom();
  }
  function placerNom() {
    if (st.nom === 'TI-GUY' || !st.montre) { etiquette.style.display = 'none'; return; }
    var im = imgs[st.montre].firstChild, p = TOQUE[st.montre];
    var w = im.offsetWidth || 540, h = im.offsetHeight || 770;
    etiquette.style.display = 'block';
    etiquette.style.left = (w * (p[0] - 0.5)) + 'px';
    etiquette.style.top = (h * p[1]) + 'px';
  }

  // ---- Branchement sur C3 (chef.js appelle C3.*) ----
  var o = { expr: C3.expr, colere: C3.colere, parle: C3.parle, amplitude: C3.amplitude, foule: C3.foule, toque: C3.toque };
  C3.expr = function (e) { o.expr(e); e = imgs[e] ? e : 'neutre'; if (e !== st.expr) st.pop = 1; st.expr = e; };
  C3.colere = function (v) { o.colere(v); st.colere = Math.max(0, Math.min(1, (Number(v) || 0) / 100)); };
  C3.parle = function (ms, force) { o.parle(ms, force); st.parleFin = performance.now() + (Number(ms) || 0); st.force = force || 1; };
  C3.amplitude = function (fn) { o.amplitude(fn); st.amp = typeof fn === 'function' ? fn : null; };
  C3.foule = function (h, ms) { o.foule(h, ms); st.foule = h || 'normal'; st.fouleFin = performance.now() + (ms || 3000); };
  C3.toque = function (n) { o.toque(n); st.nom = String(n || 'TI-GUY').slice(0, 16); etiquette.textContent = st.nom; placerNom(); };

  montrer('neutre');

  var dernier = 0;
  function boucle(now) {
    global.requestAnimationFrame(boucle);
    if (now - dernier < 31) return;
    var dt = Math.min(0.08, (now - (dernier || now)) / 1000); dernier = now;
    st.t += dt; var t = st.t;

    var parle = performance.now() < st.parleFin, vol = 0;
    if (parle) {
      vol = st.amp ? Math.min(1, st.amp() * 3.2) : 0.35 + 0.65 * Math.abs(Math.sin(t * 17)) * Math.abs(Math.sin(t * 5.3));
      vol = Math.min(1, Math.max(vol, 0.05) * st.force);
      if (!st.ouvert && vol > 0.38) st.ouvert = true; else if (st.ouvert && vol < 0.2) st.ouvert = false;
    } else st.ouvert = false;

    var e = st.expr, fache = e === 'fache' || e === 'furax';
    montrer(st.ouvert ? BOUCHE[e] : e);

    var x = 0, y = 0, rot = 0, sx = 1, sy = 1 + Math.sin(t * 2.3) * 0.008;
    if (parle) { sy += vol * 0.045; sx -= vol * 0.015; y -= vol * 14; rot += Math.sin(t * 9) * 1.2 * vol; }
    if (e === 'furax' || (parle && fache)) { x += (Math.random() - 0.5) * (e === 'furax' ? 16 : 8); y += (Math.random() - 0.5) * 8; rot += (Math.random() - 0.5) * (e === 'furax' ? 4 : 2); }
    else if (e === 'content') { y -= Math.abs(Math.sin(t * 7.5)) * 26; rot += Math.sin(t * 7.5) * 2; }
    else if (e === 'goute') { y += Math.sin(t * 11) * 5; rot += Math.sin(t * 2) * 1.5; }
    else if (e === 'tel') { x += 10; rot += -2 + Math.sin(t * 1.5) * 1; }
    else if (e === 'neutre') { rot += Math.sin(t * 0.85) * 1.6; }
    if (st.pop > 0) { st.pop = Math.max(0, st.pop - dt * 4); var p = Math.sin(st.pop * Math.PI) * 0.06; sx += p; sy += p; }
    wrap.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + rot.toFixed(2) + 'deg) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')';

    // visage qui rougit avec la colère (l'image furax est déjà rouge)
    var rouge = st.montre === 'furax' ? 0 : (e === 'fache' ? Math.max(0.3, st.colere) : st.colere * 0.8);
    rouges[st.montre].style.opacity = (rouge * 0.75).toFixed(2);

    // la foule du fond réagit
    if (fond) {
      var mood = performance.now() < st.fouleFin ? st.foule : 'normal', fx = 0, fy = 0, fs = 1;
      if (mood === 'joie') { fy = -Math.abs(Math.sin(t * 7.2)) * 12; fs = 1.02; }
      else if (mood === 'peur') { fx = Math.sin(t * 42) * 6; fs = 1.01; }
      if (e === 'furax') { fx += (Math.random() - 0.5) * 6; fy += (Math.random() - 0.5) * 6; }
      fond.style.transform = 'translate(' + fx.toFixed(1) + 'px,' + fy.toFixed(1) + 'px) scale(' + fs + ')';
    }
  }
  global.requestAnimationFrame(boucle);
  global.addEventListener('resize', placerNom);
})(window);
