/**
 * chef3d.js — Scène 3D du Chef en tabarnouche (three.js r160 global, sans fichiers externes)
 * Personnages et émotions : version Gemini (21 déc), branchée sur l'API du jeu :
 *   C3.expr('neutre'|'goute'|'content'|'fache'|'furax'|'tel'), C3.colere(0-100), C3.parle(ms, force)
 *   C3.amplitude(fn), C3.cloche(true=levée), C3.montrerBouffe(bool), C3.plat(['🌮','🍗'], sauce)
 *   C3.lancer(['🍝',…]), C3.foule('joie'|'peur'|'normal', ms), C3.toque('TI-GUY')
 * Options d'adresse : ?qualite=basse (si le Mac rame)
 */
const C3 = (function (global) {
  'use strict';
  var Q3 = new URLSearchParams(location.search);
  var basse = Q3.get('qualite') === 'basse';
  // Mode « peint » (défaut) : chef et foule = images peintes (chef2d.js), 3D = table, assiette, cloche, projectiles.
  // ?style=3d remet le chef et la foule en 3D.
  var MODE_2D = Q3.get('style') !== '3d';
  global.MODE_2D = MODE_2D;
  var canvas = document.getElementById('gl');

  // =========================================================================
  // 1. RENDERER, SCÈNE, CAMÉRA & LUMIÈRE CHAUDE + CONTOUR VIOLET
  // =========================================================================
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'low-power', preserveDrawingBuffer: Q3.has('film') });
  renderer.setPixelRatio(basse ? 0.75 : Math.min(global.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(30, 1080 / 1000, 0.1, 80);
  camera.position.set(0, 1.55, 7.6);
  camera.lookAt(0, 2.2, 0);

  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x3b235a, 0.92));
  var keyLight = new THREE.DirectionalLight(0xffdfb8, 1.35); keyLight.position.set(3.2, 5.4, 5.2); scene.add(keyLight);
  var warmFillLight = new THREE.PointLight(0xffb469, 1.2, 14); warmFillLight.position.set(-1.6, 1.8, 3.2); scene.add(warmFillLight);
  var violetRimLeft = new THREE.DirectionalLight(0xb65cff, 1.45); violetRimLeft.position.set(-5.2, 3.1, -2.6); scene.add(violetRimLeft);
  var violetRimRight = new THREE.DirectionalLight(0x9d4edd, 1.35); violetRimRight.position.set(5.2, 2.8, -2.9); scene.add(violetRimRight);
  var violetBackGlow = new THREE.PointLight(0xc06bff, 2.1, 15); violetBackGlow.position.set(0, 2.4, -3.4); scene.add(violetBackGlow);

  function resizeRenderer() {
    var w = canvas.clientWidth || 1080, h = canvas.clientHeight || 1000;
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resizeRenderer();
  global.addEventListener('resize', resizeRenderer);

  // =========================================================================
  // 2. MATÉRIAUX & TEXTURES
  // =========================================================================
  function createCheckeredTexture() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var ctx = c.getContext('2d'), size = 32;
    for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) {
      var isX = x % 2 === 0, isY = y % 2 === 0;
      ctx.fillStyle = isX && isY ? '#c92a3e' : (isX || isY ? '#f28482' : '#fff5ea');
      ctx.fillRect(x * size, y * size, size, size);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(5, 2); tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  function makeToonMat(color, opts) {
    opts = opts || {};
    return new THREE.MeshStandardMaterial({ color: color, roughness: opts.roughness !== undefined ? opts.roughness : 0.62, metalness: opts.metalness !== undefined ? opts.metalness : 0.04, emissive: opts.emissive || 0x000000, emissiveIntensity: opts.emissiveIntensity || 0 });
  }
  function addVioletContour(mesh, scaleFactor) {
    var outline = new THREE.Mesh(mesh.geometry, new THREE.MeshBasicMaterial({ color: 0x9b4dff, side: THREE.BackSide, transparent: true, opacity: 0.42 }));
    outline.scale.setScalar(scaleFactor || 1.07);
    mesh.add(outline);
    return outline;
  }
  // Émojis en texture (la bouffe écrite dans le chat)
  var cacheTex = {};
  function texEmoji(e) {
    if (cacheTex[e]) return cacheTex[e];
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '200px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    x.fillText(e, 128, 140);
    var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return (cacheTex[e] = t);
  }
  function sprite(e, s) { var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texEmoji(e), transparent: true, depthWrite: false })); sp.scale.set(s, s, s); return sp; }

  var matSkin = makeToonMat(0xffcfa8, { roughness: 0.58 });
  var matSkinBase = new THREE.Color(0xffcfa8);
  var matRedRage = new THREE.Color(0xff2b2b);
  var matBlush = makeToonMat(0xff7b8a, { roughness: 0.5 });
  var matCoat = makeToonMat(0xfaf8f5, { roughness: 0.72 });
  var matCoatDark = makeToonMat(0x282c38, { roughness: 0.68 });
  var matMustache = makeToonMat(0x3f2618, { roughness: 0.82 });
  var matBrow = makeToonMat(0x382114, { roughness: 0.85 });
  var matTeeth = makeToonMat(0xffffff, { roughness: 0.25 });
  var matTongue = makeToonMat(0xe85d75, { roughness: 0.4 });
  var matMouthCav = makeToonMat(0x3b0d14, { roughness: 0.9 });
  var matGold = makeToonMat(0xf4c44e, { roughness: 0.28, metalness: 0.65 });
  var matSteel = makeToonMat(0xdce3ec, { roughness: 0.22, metalness: 0.75 });
  var matPhone = makeToonMat(0x1f2430, { roughness: 0.35, metalness: 0.3 });
  var matScreen = makeToonMat(0x63d2ff, { emissive: 0x2c88d9, emissiveIntensity: 0.65 });
  var matVein = makeToonMat(0xb5174d, { emissive: 0x800f2f, emissiveIntensity: 0.4 });
  var matSteam = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 });

  // =========================================================================
  // 3. ÉTAT D'ANIMATION
  // =========================================================================
  var state = {
    expr: 'neutre', colere: 0, parleFin: 0, parleForce: 1, ampFn: null,
    clocheOpen: false, montrerBouffe: false, bouffeV: 0, clocheV: 0, dingTimer: 0,
    fouleMood: 'normal', fouleFin: 0,
    toqueOffsetY: 0, toqueVelY: 0, toqueSpin: 0, slamTimer: 0,
    time: 0, blinkTimer: 2.2, blinkAmount: 0, chewPhase: 0
  };

  // =========================================================================
  // 4. FOULE DE VILLAGEOIS EN TUQUES D'HIVER
  // =========================================================================
  var villagers = [];
  var crowdGroup = new THREE.Group();
  crowdGroup.position.set(0, 0.35, -2.35);
  scene.add(crowdGroup);
  var villagerConfigs = [
    { x: -3.2, z: -0.2, coat: 0x3b6ea5, toque: 0xe63946, scarf: 0xffb703, glasses: true, beard: false },
    { x: -2.15, z: 0.25, coat: 0x2a9d8f, toque: 0xf4a261, scarf: 0xe76f51, glasses: false, beard: true },
    { x: -1.1, z: -0.1, coat: 0x8d5b4c, toque: 0x4cc9f0, scarf: 0xffffff, glasses: false, beard: false },
    { x: 0.0, z: -0.35, coat: 0x5c4d7d, toque: 0xffbe0b, scarf: 0xfb5607, glasses: true, beard: true },
    { x: 1.15, z: -0.05, coat: 0x457b9d, toque: 0x9b5de5, scarf: 0xf15bb5, glasses: false, beard: false },
    { x: 2.2, z: 0.2, coat: 0x6a994e, toque: 0xff595e, scarf: 0xffca3a, glasses: true, beard: true },
    { x: 3.25, z: -0.25, coat: 0xb56576, toque: 0x3a86ff, scarf: 0x80ed99, glasses: false, beard: false }
  ];
  var peaux = [0xffcfa8, 0xe0a77a, 0xa86b45, 0x6b4229, 0xf2d2b6, 0xc88a5e, 0x8d5524];

  function createVillager(cfg, idx) {
    var root = new THREE.Group(); root.position.set(cfg.x, 0, cfg.z);
    var bodyGroup = new THREE.Group(); root.add(bodyGroup);
    var vCoatMat = makeToonMat(cfg.coat, { roughness: 0.78 });
    var vToqueMat = makeToonMat(cfg.toque, { roughness: 0.85 });
    var vScarfMat = makeToonMat(cfg.scarf, { roughness: 0.8 });
    var vSkin = makeToonMat(peaux[idx % peaux.length], { roughness: 0.58 });

    var torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.45, 8, 14), vCoatMat); torso.position.y = 0.65; bodyGroup.add(torso); addVioletContour(torso, 1.07);
    var scarf = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.095, 8, 18), vScarfMat); scarf.rotation.x = Math.PI * 0.5; scarf.position.y = 1.08; bodyGroup.add(scarf);

    var armGeo = new THREE.CapsuleGeometry(0.09, 0.34, 6, 10);
    function arm(sx) {
      var piv = new THREE.Group(); piv.position.set(sx * 0.38, 0.96, 0);
      var a = new THREE.Mesh(armGeo, vCoatMat); a.position.y = -0.18; piv.add(a);
      var m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), vScarfMat); m.position.y = -0.37; piv.add(m);
      bodyGroup.add(piv); return piv;
    }
    var leftArmPivot = arm(-1), rightArmPivot = arm(1);

    var headGroup = new THREE.Group(); headGroup.position.set(0, 1.44, 0); bodyGroup.add(headGroup);
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), vSkin); head.scale.set(1.04, 1.0, 0.98); headGroup.add(head); addVioletContour(head, 1.06);
    if (cfg.beard) { var beard = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), matMustache); beard.position.set(0, -0.17, 0.14); beard.scale.set(1.1, 0.72, 0.85); headGroup.add(beard); }

    var scleraGeo = new THREE.SphereGeometry(0.072, 10, 10), pupilGeo = new THREE.SphereGeometry(0.036, 8, 8), pupilMat = makeToonMat(0x14151c);
    function eye(sx) { var g = new THREE.Group(); g.position.set(sx * 0.125, 0.04, 0.31); var s = new THREE.Mesh(scleraGeo, matTeeth); var p = new THREE.Mesh(pupilGeo, pupilMat); p.position.z = 0.052; g.add(s, p); headGroup.add(g); return g; }
    var eyeLGroup = eye(-1), eyeRGroup = eye(1);
    if (cfg.glasses) {
      var rimGeo = new THREE.TorusGeometry(0.095, 0.02, 8, 16);
      var gL = new THREE.Mesh(rimGeo, matGold); gL.position.set(-0.125, 0.04, 0.36);
      var gR = new THREE.Mesh(rimGeo, matGold); gR.position.set(0.125, 0.04, 0.36);
      var bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.1, 6), matGold); bridge.rotation.z = Math.PI * 0.5; bridge.position.set(0, 0.04, 0.36);
      headGroup.add(gL, gR, bridge);
    }
    var mouthSmile = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.024, 8, 14, Math.PI), matMouthCav); mouthSmile.rotation.z = Math.PI; mouthSmile.position.set(0, -0.1, 0.33); headGroup.add(mouthSmile);
    var mouthO = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.032, 8, 14), matMouthCav); mouthO.position.set(0, -0.14, 0.34); mouthO.visible = false; headGroup.add(mouthO);

    var toque = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), vToqueMat); toque.position.set(0, 0.12, -0.02); toque.rotation.x = -0.15; headGroup.add(toque);
    var cuff = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.085, 8, 18), vToqueMat); cuff.rotation.x = Math.PI * 0.5; cuff.position.set(0, 0.16, -0.01); headGroup.add(cuff);
    var pompom = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 10), matTeeth); pompom.position.set(0, 0.56, -0.12); headGroup.add(pompom);

    crowdGroup.add(root);
    villagers.push({ root: root, bodyGroup: bodyGroup, headGroup: headGroup, leftArm: leftArmPivot, rightArm: rightArmPivot, eyeL: eyeLGroup, eyeR: eyeRGroup, mouthSmile: mouthSmile, mouthO: mouthO, baseX: cfg.x, baseZ: cfg.z, phase: idx * 0.85 });
  }
  for (var i = 0; i < villagerConfigs.length; i++) createVillager(villagerConfigs[i], i);

  // =========================================================================
  // 5. CHEF TI-GUY
  // =========================================================================
  var chefRoot = new THREE.Group(); chefRoot.position.set(0, 0.35, 0.15); scene.add(chefRoot);
  var bodyPivot = new THREE.Group(); chefRoot.add(bodyPivot);

  var coatBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.56, 0.52, 12, 18), matCoat); coatBody.position.set(0, 0.78, 0); coatBody.scale.set(1.16, 1.0, 0.96); bodyPivot.add(coatBody); addVioletContour(coatBody, 1.06);
  var collarL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.42, 0.12), matCoat); collarL.position.set(-0.14, 1.24, 0.46); collarL.rotation.set(-0.22, 0.25, -0.58);
  var collarR = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.42, 0.12), matCoat); collarR.position.set(0.14, 1.24, 0.46); collarR.rotation.set(-0.22, -0.25, 0.58);
  bodyPivot.add(collarL, collarR);
  var foulard = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.08, 10, 24), makeToonMat(0xd62828, { roughness: 0.6 })); foulard.rotation.x = Math.PI / 2; foulard.position.set(0, 1.33, 0.04); bodyPivot.add(foulard);
  for (var bRow = 0; bRow < 3; bRow++) {
    var yBtn = 0.52 + bRow * 0.21;
    var btnL = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.04, 10), matCoatDark); btnL.rotation.x = Math.PI * 0.5; btnL.position.set(-0.18, yBtn, 0.55);
    var btnR = btnL.clone(); btnR.position.x = 0.18; bodyPivot.add(btnL, btnR);
  }
  function createCartoonHand(isLeft) {
    var handGroup = new THREE.Group(), dir = isLeft ? 1 : -1;
    var palm = new THREE.Mesh(new THREE.SphereGeometry(0.155, 12, 12), matSkin); palm.scale.set(1.05, 0.92, 0.85); handGroup.add(palm);
    var thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.11, 5, 8), matSkin); thumb.position.set(dir * 0.14, 0.05, 0.07); thumb.rotation.z = -dir * 0.75; handGroup.add(thumb);
    var fingers = [];
    for (var f = 0; f < 4; f++) { var finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.12, 5, 8), matSkin); finger.position.set((f - 1.5) * 0.068, -0.15, 0.02); finger.rotation.x = 0.25; handGroup.add(finger); fingers.push(finger); }
    handGroup.userData.indexFinger = fingers[isLeft ? 3 : 0];
    return handGroup;
  }
  var leftArmPivot = new THREE.Group(); leftArmPivot.position.set(-0.68, 1.15, 0.05);
  var lSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.42, 8, 12), matCoat); lSleeve.position.set(-0.1, -0.26, 0.12); lSleeve.rotation.z = -0.35; leftArmPivot.add(lSleeve);
  var leftHand = createCartoonHand(true); leftHand.position.set(-0.22, -0.54, 0.28); leftArmPivot.add(leftHand);
  var spoonGroup = new THREE.Group(); spoonGroup.position.set(-0.04, -0.05, 0.25);
  var spoonHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.55, 8), matSteel); spoonHandle.rotation.x = Math.PI * 0.42;
  var spoonBowl = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), matSteel); spoonBowl.scale.set(1.0, 0.35, 1.35); spoonBowl.position.set(0, 0.02, 0.29);
  spoonGroup.add(spoonHandle, spoonBowl); spoonGroup.visible = false; leftHand.add(spoonGroup);
  bodyPivot.add(leftArmPivot);

  var rightArmPivot = new THREE.Group(); rightArmPivot.position.set(0.68, 1.15, 0.05);
  var rSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.42, 8, 12), matCoat); rSleeve.position.set(0.1, -0.26, 0.12); rSleeve.rotation.z = 0.35; rightArmPivot.add(rSleeve);
  var rightHand = createCartoonHand(false); rightHand.position.set(0.22, -0.54, 0.28); rightArmPivot.add(rightHand);
  var phoneGroup = new THREE.Group(); phoneGroup.position.set(0.02, 0.14, 0.12);
  var phoneBody = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.35, 0.035), matPhone);
  var phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.3), matScreen); phoneScreen.position.z = 0.019;
  phoneGroup.add(phoneBody, phoneScreen); phoneGroup.visible = false; rightHand.add(phoneGroup);
  bodyPivot.add(rightArmPivot);

  var chefHeadMat = matSkin.clone();
  var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.25, 14), chefHeadMat); neck.position.set(0, 1.4, 0.04); bodyPivot.add(neck);
  var doubleChin = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), chefHeadMat); doubleChin.position.set(0, 1.46, 0.25); doubleChin.scale.set(1.22, 0.56, 0.92); bodyPivot.add(doubleChin);

  var headPivot = new THREE.Group(); headPivot.position.set(0, 1.88, 0.08); bodyPivot.add(headPivot);
  var chefHead = new THREE.Mesh(new THREE.SphereGeometry(0.58, 20, 18), chefHeadMat); chefHead.scale.set(1.08, 1.02, 1.02); headPivot.add(chefHead); addVioletContour(chefHead, 1.05);
  [-1, 1].forEach(function (s) { var o = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), chefHeadMat); o.scale.set(0.6, 1, 0.8); o.position.set(s * 0.62, 0.02, 0); headPivot.add(o); });
  var cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 12), matBlush); cheekL.position.set(-0.34, -0.09, 0.42); cheekL.scale.set(1.1, 0.78, 0.65);
  var cheekR = cheekL.clone(); cheekR.position.x = 0.34; headPivot.add(cheekL, cheekR);
  var nose = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), chefHeadMat); nose.position.set(0, 0.02, 0.62); nose.scale.set(1.0, 0.85, 1.15); headPivot.add(nose);
  var nostrilL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), matBrow); nostrilL.position.set(-0.06, -0.03, 0.7);
  var nostrilR = nostrilL.clone(); nostrilR.position.x = 0.06; headPivot.add(nostrilL, nostrilR);

  function createChefEye(isLeft) {
    var s = isLeft ? -1 : 1, g = new THREE.Group(); g.position.set(s * 0.21, 0.14, 0.51);
    var sclera = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 14), matTeeth); sclera.scale.set(1.05, 1.0, 0.62); g.add(sclera);
    var iris = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 10), makeToonMat(0x2d6a4f)); iris.position.set(0, 0, 0.062);
    var pupil = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), makeToonMat(0x0d0e14)); pupil.position.set(0, 0, 0.072);
    g.add(iris, pupil);
    var lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.01, 0.02);
    var lid = new THREE.Mesh(new THREE.SphereGeometry(0.138, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), chefHeadMat); lid.scale.set(1.08, 1.02, 0.72); lidPivot.add(lid);
    g.add(lidPivot); g.userData.lidPivot = lidPivot;
    return g;
  }
  var chefEyeL = createChefEye(true), chefEyeR = createChefEye(false); headPivot.add(chefEyeL, chefEyeR);
  var browL = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.22, 6, 10), matBrow); browL.rotation.z = Math.PI * 0.5; browL.position.set(-0.22, 0.34, 0.55);
  var browR = browL.clone(); browR.position.x = 0.22; headPivot.add(browL, browR);
  var veinL = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 6, 12, Math.PI * 1.3), matVein); veinL.position.set(-0.26, 0.44, 0.53); veinL.rotation.z = 0.4; veinL.visible = false;
  var veinR = veinL.clone(); veinR.position.x = 0.26; veinR.rotation.z = -0.4; headPivot.add(veinL, veinR);

  var steamPuffs = [];
  function createEarSteam(side) {
    var group = new THREE.Group(); group.position.set(side * 0.65, 0.08, 0.02);
    for (var p = 0; p < 3; p++) { var puff = new THREE.Mesh(new THREE.SphereGeometry(0.09 + p * 0.025, 8, 8), matSteam); puff.position.set(side * (0.08 + p * 0.14), p * 0.12, 0); group.add(puff); steamPuffs.push({ mesh: puff, side: side, phase: p * 0.33 }); }
    group.visible = false; headPivot.add(group); return group;
  }
  var steamL = createEarSteam(-1), steamR = createEarSteam(1);

  var jawPivot = new THREE.Group(); jawPivot.position.set(0, -0.18, 0.45); headPivot.add(jawPivot);
  var mouthCav = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), matMouthCav); mouthCav.scale.set(1.15, 0.72, 0.55); mouthCav.position.set(0, -0.02, 0.03); jawPivot.add(mouthCav);
  var tongue = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), matTongue); tongue.scale.set(1.1, 0.45, 0.85); tongue.position.set(0, -0.07, 0.06); jawPivot.add(tongue);
  var teethTop = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.08), matTeeth); teethTop.position.set(0, -0.11, 0.53); headPivot.add(teethTop);

  var mustacheGroup = new THREE.Group(); mustacheGroup.position.set(0, -0.11, 0.58); headPivot.add(mustacheGroup);
  function buildMustacheSide(cote) {
    var g = new THREE.Group(), side = 1; if (cote < 0) g.scale.x = -1;
    var bar = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.24, 6, 10), matMustache); bar.rotation.z = Math.PI * 0.5 - side * 0.22; bar.position.set(side * 0.15, 0.02, 0.03);
    var curl = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.048, 8, 12, Math.PI * 1.25), matMustache); curl.position.set(side * 0.31, 0.09, 0.03); curl.rotation.z = side > 0 ? 0.2 : Math.PI - 0.8;
    g.add(bar, curl); return g;
  }
  var mustacheL = buildMustacheSide(-1), mustacheR = buildMustacheSide(1); mustacheGroup.add(mustacheL, mustacheR);

  // Toque haute et bouffante + nom brodé
  var toquePivot = new THREE.Group(); toquePivot.position.set(0, 0.52, -0.02); headPivot.add(toquePivot);
  var toqueBand = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.37, 0.34, 18), matCoat); toqueBand.position.y = 0.15; toquePivot.add(toqueBand); addVioletContour(toqueBand, 1.05);
  var toquePuffMain = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 14), matCoat); toquePuffMain.position.set(0, 0.56, 0); toquePuffMain.scale.set(1.12, 0.82, 1.08); toquePivot.add(toquePuffMain); addVioletContour(toquePuffMain, 1.05);
  [[-0.32, 0.5, 0.16], [0.32, 0.5, 0.16], [0, 0.62, -0.25], [-0.18, 0.72, -0.05], [0.2, 0.7, 0.05]].forEach(function (po) { var puff = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), matCoat); puff.position.set(po[0], po[1], po[2]); toquePivot.add(puff); });
  var nomCan = document.createElement('canvas'); nomCan.width = 512; nomCan.height = 96;
  var tNom = new THREE.CanvasTexture(nomCan); tNom.colorSpace = THREE.SRGBColorSpace;
  var nomPlan = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.13), new THREE.MeshBasicMaterial({ map: tNom, transparent: true }));
  nomPlan.position.set(0, 0.15, 0.395); toquePivot.add(nomPlan);
  function toqueNom(t) {
    var x = nomCan.getContext('2d'); x.clearRect(0, 0, 512, 96);
    var f = 74; x.font = '900 ' + f + 'px Nunito, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    while (x.measureText(t).width > 490 && f > 30) { f -= 4; x.font = '900 ' + f + 'px Nunito, system-ui, sans-serif'; }
    x.fillStyle = '#d62828'; x.fillText(t, 256, 52); tNom.needsUpdate = true;
  }
  toqueNom('TI-GUY');

  // =========================================================================
  // 6. TABLE, CLOCHE DE COMPTOIR, ASSIETTE AVEC CLOCHE, BOUFFE DU CHAT
  // =========================================================================
  var tableGroup = new THREE.Group(); tableGroup.position.set(0, 0.25, 1.48); scene.add(tableGroup);
  var tableMat = new THREE.MeshStandardMaterial({ map: createCheckeredTexture(), roughness: 0.75, metalness: 0.02 });
  var tableTop = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.18, 1.9), tableMat); tableTop.position.y = 0.45; tableGroup.add(tableTop); addVioletContour(tableTop, 1.02);
  var tableClothDrop = new THREE.Mesh(new THREE.BoxGeometry(5.62, 1.35, 1.92), tableMat); tableClothDrop.position.y = -0.24; tableGroup.add(tableClothDrop);

  var bellGroup = new THREE.Group(); bellGroup.position.set(-1.6, 0.54, 0.25);
  var bellBase = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.07, 16), matGold);
  var bellDome = new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), matGold); bellDome.position.y = 0.04;
  var bellKnob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), matGold); bellKnob.position.y = 0.29;
  bellGroup.add(bellBase, bellDome, bellKnob); tableGroup.add(bellGroup);

  var plateGroup = new THREE.Group(); plateGroup.position.set(0, 0.58, 0.3); tableGroup.add(plateGroup);
  var plateMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.5, 0.07, 28), matTeeth); plateGroup.add(plateMesh);
  var rebord = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.035, 8, 32), makeToonMat(0xe8e8f2, { roughness: 0.25 })); rebord.rotation.x = Math.PI / 2; rebord.position.y = 0.04; plateGroup.add(rebord);
  var sauce = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 10), makeToonMat(0x5c2c16, { roughness: 0.3 })); sauce.scale.set(1, 0.12, 0.85); sauce.position.y = 0.06; sauce.visible = false; plateGroup.add(sauce);
  var bouffe = new THREE.Group(); bouffe.position.y = 0.36; plateGroup.add(bouffe);
  var cloche = new THREE.Group(); plateGroup.add(cloche);
  var dome = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), makeToonMat(0xdfe3ee, { roughness: 0.18, metalness: 0.85 })); dome.scale.y = 0.85; dome.position.y = 0.03; cloche.add(dome);
  var poignee = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), matGold); poignee.position.y = 0.6; cloche.add(poignee);

  function plat(emojis, avecSauce) {
    while (bouffe.children.length) bouffe.remove(bouffe.children[0]);
    var pos = [[0, 0.05, 0.18, 0.85], [-0.32, -0.05, 0.08, 0.62], [0.32, -0.04, 0.04, 0.58]];
    (emojis || []).slice(0, 3).forEach(function (e, i) { var sp = sprite(e, pos[i][3]); sp.position.set(pos[i][0], pos[i][1], pos[i][2]); bouffe.add(sp); });
    sauce.visible = !!avecSauce;
  }

  var projectiles = [];
  function lancer(emojis) {
    emojis = emojis && emojis.length ? emojis : ['🍅'];
    for (var i = 0; i < 16; i++) {
      var sp = sprite(emojis[i % emojis.length], 0.55);
      sp.position.set((Math.random() - 0.5) * 0.8, 1.9, 1.6);
      scene.add(sp);
      projectiles.push({ sp: sp, v: new THREE.Vector3((Math.random() - 0.5) * 8, 4 + Math.random() * 4, 1.5 + Math.random() * 4), r: (Math.random() - 0.5) * 10, vie: 2.0 });
    }
    state.slamTimer = 1;
  }

  // =========================================================================
  // 7. ANIMATION (30 images/s)
  // =========================================================================
  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function updateChef(dt) {
    var t = state.time, anger = state.colere, expr = state.expr;
    var talking = performance.now() < state.parleFin;
    var vol = 0;
    if (talking) {
      vol = state.ampFn ? clamp01(state.ampFn() * 3.2) : 0.35 + 0.65 * Math.abs(Math.sin(t * 17)) * Math.abs(Math.sin(t * 5.3));
      vol = Math.max(vol, 0.08) * state.parleForce;
    }

    state.blinkTimer -= dt;
    if (state.blinkTimer <= 0) { state.blinkAmount = 1; state.blinkTimer = 2.4 + Math.random() * 2.8; }
    state.blinkAmount = Math.max(0, state.blinkAmount - dt * 6.5);

    var rageMix = expr === 'furax' ? Math.max(0.88, anger) : (expr === 'fache' ? Math.max(0.35, anger * 0.65) : anger * 0.45);
    chefHeadMat.color.copy(matSkinBase).lerp(matRedRage, clamp01(rageMix));

    var targetBodyY = Math.sin(t * 2.3) * 0.035, targetLeanX = 0, targetHeadPitch = 0, targetHeadYaw = 0, targetHeadRoll = 0, targetJawOpen = 0.04;
    var targetBrowPitchL = 0, targetBrowPitchR = 0, targetBrowY = 0, targetLidClose = state.blinkAmount;
    var targetLeftArmX = -0.35, targetLeftArmZ = 0.15, targetRightArmX = -0.35, targetRightArmZ = -0.15;
    var blush = 0.4;

    spoonGroup.visible = false; phoneGroup.visible = false;
    veinL.visible = veinR.visible = false; steamL.visible = steamR.visible = false;
    var idxFinger = leftHand.userData.indexFinger; if (idxFinger) idxFinger.rotation.x = 0.25;

    if (expr === 'goute') {
      targetLidClose = 0.96; targetHeadPitch = 0.22; targetBrowY = 0.04; targetBrowPitchL = 0.25; targetBrowPitchR = -0.25;
      spoonGroup.visible = true; targetLeftArmX = -1.55; targetLeftArmZ = 0.42;
      state.chewPhase += dt * 11; targetJawOpen = 0.18 + Math.abs(Math.sin(state.chewPhase)) * 0.34;
    } else if (expr === 'content') {
      targetLidClose = 0.62; targetBodyY += Math.abs(Math.sin(t * 7.5)) * 0.26; targetBrowY = 0.09;
      targetLeftArmX = -2.65; targetLeftArmZ = 0.52; targetRightArmX = -2.65; targetRightArmZ = -0.52; targetJawOpen = 0.38; blush = 1;
    } else if (expr === 'fache') {
      targetBrowPitchL = -0.52; targetBrowPitchR = 0.52; targetBrowY = -0.04; targetLeftArmX = -1.25; targetLeftArmZ = 0.35;
      if (idxFinger) idxFinger.rotation.x = -0.7;
      targetHeadYaw = Math.sin(t * 5) * 0.14; targetJawOpen = 0.16; blush = 0;
    } else if (expr === 'furax') {
      targetBrowPitchL = -0.68; targetBrowPitchR = 0.68; targetBrowY = -0.06;
      veinL.visible = veinR.visible = true; steamL.visible = steamR.visible = true;
      targetBodyY += Math.sin(t * 48) * 0.035; targetHeadRoll = Math.sin(t * 36) * 0.09;
      targetRightArmX = -1.35 + Math.sin(t * 14) * 0.55; targetLeftArmX = -1.2 + Math.cos(t * 14) * 0.45; targetJawOpen = 0.45; blush = 0;
    } else if (expr === 'tel') {
      phoneGroup.visible = true; targetBodyY -= 0.09; targetLeanX = 0.12; targetHeadRoll = -0.22; targetHeadPitch = 0.14;
      targetLidClose = Math.max(targetLidClose, 0.35); targetRightArmX = -2.15; targetRightArmZ = -0.22; targetJawOpen = 0.02;
    } else {
      targetHeadYaw = Math.sin(t * 0.85) * 0.22; targetLidClose = Math.max(targetLidClose, anger * 0.35);
      if (anger > 0.85) { steamL.visible = steamR.visible = true; }
    }
    var b = lerp(cheekL.userData.b || 0.4, blush, 0.15); cheekL.userData.b = b;
    cheekL.scale.set(1.1 * (0.5 + b * 0.5), 0.78 * (0.5 + b * 0.5), 0.65); cheekR.scale.copy(cheekL.scale);

    var isAngryYell = talking && (expr === 'fache' || expr === 'furax' || anger > 0.72);
    if (talking) {
      var talkOpen = clamp01(0.12 + vol * 0.85);
      targetJawOpen = Math.max(targetJawOpen, isAngryYell ? Math.max(0.55, talkOpen) : talkOpen);
      if (isAngryYell) {
        targetLeanX += 0.3; targetHeadPitch += 0.2 - vol * 0.15;
        targetHeadYaw += Math.sin(t * 34) * 0.18 * vol; targetHeadRoll += Math.cos(t * 28) * 0.1 * vol;
        veinL.visible = veinR.visible = true; steamL.visible = steamR.visible = true;
      } else targetHeadPitch += Math.sin(t * 9) * 0.05;
    }

    if (state.slamTimer > 0) {
      state.slamTimer = Math.max(0, state.slamTimer - dt * 3.2);
      var sWave = Math.sin(state.slamTimer * Math.PI);
      targetRightArmX = -0.4 - sWave * 1.4; targetBodyY -= sWave * 0.16;
    }

    var k = Math.min(1, dt * 11);
    bodyPivot.position.y = lerp(bodyPivot.position.y, targetBodyY, k);
    bodyPivot.rotation.x = lerp(bodyPivot.rotation.x, targetLeanX, k);
    headPivot.rotation.x = lerp(headPivot.rotation.x, targetHeadPitch, k);
    headPivot.rotation.y = lerp(headPivot.rotation.y, targetHeadYaw, k);
    headPivot.rotation.z = lerp(headPivot.rotation.z, targetHeadRoll, k);

    jawPivot.rotation.x = lerp(jawPivot.rotation.x, targetJawOpen * 0.75, k * 1.4);
    var jawScale = 1 + (isAngryYell ? 0.55 : 0.15) * targetJawOpen;
    mouthCav.scale.set(1.15 * jawScale, 0.25 + 0.95 * targetJawOpen * jawScale, 0.55);
    tongue.visible = targetJawOpen > 0.15;

    browL.position.y = lerp(browL.position.y, 0.34 + targetBrowY, k);
    browR.position.y = lerp(browR.position.y, 0.34 + targetBrowY, k);
    browL.rotation.z = lerp(browL.rotation.z, Math.PI * 0.5 + targetBrowPitchL, k);
    browR.rotation.z = lerp(browR.rotation.z, Math.PI * 0.5 + targetBrowPitchR, k);
    var lid = -1.7 + targetLidClose * 2.3;
    chefEyeL.userData.lidPivot.rotation.x = lerp(chefEyeL.userData.lidPivot.rotation.x, lid, k * 1.5);
    chefEyeR.userData.lidPivot.rotation.x = lerp(chefEyeR.userData.lidPivot.rotation.x, lid, k * 1.5);

    var stacheJitter = (expr === 'furax' || isAngryYell ? 0.14 : (expr === 'fache' ? 0.07 : 0.025)) * Math.sin(t * 38);
    mustacheL.rotation.z = stacheJitter; mustacheR.rotation.z = -stacheJitter;
    mustacheGroup.position.y = -0.11 + Math.sin(t * 22) * 0.012 + (talking ? vol * 0.03 : 0);

    leftArmPivot.rotation.x = lerp(leftArmPivot.rotation.x, targetLeftArmX, k);
    leftArmPivot.rotation.z = lerp(leftArmPivot.rotation.z, targetLeftArmZ, k);
    rightArmPivot.rotation.x = lerp(rightArmPivot.rotation.x, targetRightArmX, k);
    rightArmPivot.rotation.z = lerp(rightArmPivot.rotation.z, targetRightArmZ, k);

    if (steamL.visible) {
      for (var s = 0; s < steamPuffs.length; s++) {
        var sp = steamPuffs[s], prog = (t * 1.4 + sp.phase) % 1;
        sp.mesh.position.set(sp.side * (0.06 + prog * 0.42), prog * 0.46, Math.sin(prog * 6) * 0.05);
        sp.mesh.scale.setScalar(0.5 + prog * 0.9);
      }
    }
    state.toqueVelY += (-28 * state.toqueOffsetY - 6.5 * state.toqueVelY) * dt;
    state.toqueOffsetY += state.toqueVelY * dt;
    toquePivot.rotation.z = lerp(toquePivot.rotation.z, Math.sin(t * 16) * (expr === 'furax' ? 0.14 : 0.02), k);
    toquePivot.position.y = 0.52 + state.toqueOffsetY;
    toquePivot.rotation.y += state.toqueSpin * dt; state.toqueSpin *= Math.pow(0.15, dt);
  }

  var chefPos = new THREE.Vector3();
  function updateVillagers(dt) {
    var t = state.time;
    var mood = performance.now() < state.fouleFin ? state.fouleMood : 'normal';
    headPivot.getWorldPosition(chefPos);
    for (var i = 0; i < villagers.length; i++) {
      var v = villagers[i], targetX = v.baseX, targetZ = v.baseZ, targetY = 0, armAngle = 0.25, shakeX = 0;
      if (mood === 'joie') {
        targetY = Math.abs(Math.sin(t * 7.2 + v.phase)) * 0.48; armAngle = -2.45 + Math.sin(t * 11 + v.phase) * 0.22;
        v.mouthSmile.visible = true; v.mouthO.visible = false;
      } else if (mood === 'peur') {
        targetZ = v.baseZ - 0.55; targetY = -0.06; armAngle = -1.65; shakeX = Math.sin(t * 42 + v.phase) * 0.04;
        v.mouthSmile.visible = false; v.mouthO.visible = true;
      } else {
        targetY = Math.sin(t * 2.2 + v.phase) * 0.04; v.mouthSmile.visible = true; v.mouthO.visible = false;
      }
      var k = Math.min(1, dt * 8);
      v.root.position.x = lerp(v.root.position.x, targetX + shakeX, k);
      v.root.position.z = lerp(v.root.position.z, targetZ, k);
      v.bodyGroup.position.y = lerp(v.bodyGroup.position.y, targetY, k);
      v.leftArm.rotation.x = lerp(v.leftArm.rotation.x, armAngle, k);
      v.rightArm.rotation.x = lerp(v.rightArm.rotation.x, armAngle, k);
      var dx = clamp01((chefPos.x - v.root.position.x) * 0.25 + 0.5) * 2 - 1;
      v.eyeL.rotation.y = v.eyeR.rotation.y = dx * 0.55;
      v.headGroup.rotation.y = dx * 0.25;
    }
  }

  function updateProps(dt) {
    var k = Math.min(1, dt * 6);
    if (state.dingTimer > 0) { state.dingTimer = Math.max(0, state.dingTimer - dt); bellGroup.rotation.z = Math.sin(state.time * 42) * 0.26; }
    else bellGroup.rotation.z = lerp(bellGroup.rotation.z, 0, dt * 10);
    state.clocheV = lerp(state.clocheV, state.clocheOpen ? 1 : 0, k);
    cloche.position.y = state.clocheV * 2.6; cloche.position.x = state.clocheV * 1.4; cloche.rotation.z = -state.clocheV * 0.7;
    cloche.visible = state.clocheV < 0.97;
    state.bouffeV = lerp(state.bouffeV, state.montrerBouffe ? 1 : 0, k);
    bouffe.scale.setScalar(Math.max(0.001, state.bouffeV));
    bouffe.position.y = 0.36 + Math.sin(state.time * 2.5) * 0.02;
    for (var i = projectiles.length - 1; i >= 0; i--) {
      var p = projectiles[i]; p.vie -= dt;
      p.v.y -= 12 * dt; p.sp.position.addScaledVector(p.v, dt); p.sp.material.rotation += p.r * dt;
      if (p.vie <= 0) { scene.remove(p.sp); p.sp.material.dispose(); projectiles.splice(i, 1); }
    }
  }

  var FRAME_INTERVAL = 1000 / (basse ? 24 : 30), lastFrameTime = 0, lastTick = 0;
  if (MODE_2D) {
    chefRoot.visible = false; crowdGroup.visible = false;
    // caméra plus haute : la table et l'assiette montent devant le chef peint
    camera.position.set(0, 2.2, 7.8); camera.lookAt(0, 1.5, 0.3);
    plateGroup.scale.setScalar(0.78);
  }
  function animate(now) {
    global.requestAnimationFrame(animate);
    if (!lastFrameTime) lastFrameTime = now;
    if (now - lastFrameTime < FRAME_INTERVAL - 2) return;
    var dt = Math.min(0.08, (now - (lastTick || now)) / 1000);
    lastTick = now; lastFrameTime = now;
    state.time += dt;
    if (!MODE_2D) { updateChef(dt); updateVillagers(dt); }
    updateProps(dt);
    renderer.render(scene, camera);
  }
  global.requestAnimationFrame(animate);

  // =========================================================================
  // 8. API DU JEU (identique à l'ancienne version)
  // =========================================================================
  return {
    expr: function (e) {
      state.expr = e || 'neutre';
      if (e === 'furax') { state.toqueVelY = 7.5; state.slamTimer = 0.85; }
      else if (e === 'content') state.toqueVelY = 4.8;
    },
    colere: function (v) { state.colere = clamp01((Number(v) || 0) / 100); },
    parle: function (ms, force) { state.parleFin = performance.now() + (Number(ms) || 0); state.parleForce = force || 1; },
    amplitude: function (fn) { state.ampFn = typeof fn === 'function' ? fn : null; },
    cloche: function (leve) { state.clocheOpen = !!leve; if (leve) state.dingTimer = 0.5; },
    montrerBouffe: function (on) { state.montrerBouffe = !!on; },
    plat: plat,
    lancer: lancer,
    foule: function (h, ms) { state.fouleMood = h || 'normal'; state.fouleFin = performance.now() + (ms || 3000); },
    toque: toqueNom
  };
})(window);
