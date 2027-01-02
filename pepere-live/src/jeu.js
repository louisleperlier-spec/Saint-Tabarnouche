(async()=>{
await document.fonts.load('900 60px NN');
const T=THREE,$=i=>document.getElementById(i),Q=new URLSearchParams(location.search),VITE=Number(Q.get('vite')||1);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),pick=a=>a[Math.random()*a.length|0],nf=n=>Math.round(n).toLocaleString('fr-CA'),dors=ms=>new Promise(r=>setTimeout(r,ms/VITE));
const lire=(k,d)=>{try{return Object.assign(d,JSON.parse(localStorage.getItem(k)||'{}'))}catch{return d}},ecrire=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const R=lire('pepere-reglages',{son:true,musique:true,voix:true,tour:0,bloques:[],appel:true,t1:'TU VEUX LE MÊME LIVE ?',t2:'Checklist gratuite, lien en bio 👆'}),garderR=()=>ecrire('pepere-reglages',R);
const CFG=lire('stfolie-conn',{user:'saint.tabarnouche',key:''}); // la même connexion que les autres lives
// Un cellulaire montre tout ; un écran 9:16 (LIVE Studio) coupe un peu le haut et le bas, où il n'y a rien d'important.
const fit=()=>{const w=innerWidth,h=innerHeight,a=matchMedia('(pointer: coarse)').matches&&w>h?(window.orientation??screen.orientation?.angle??90):0,q=(((R.tour||0)-a)%360+360)%360,c=q%180!==0,W=c?h:w,H=c?w:h;$('stage').style.transform=`translate(-50%,-50%) rotate(${q}deg) scale(${Math.min(W/1080,H/1900)})`};addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,250));fit();

// ---- état ----
let essai=false;const jour=()=>new Date().toLocaleDateString('fr-CA'),neuf=()=>({jour:jour(),niv:1,rec:1,seau:0,pts:{}}),BUT=50;
const S=Q.has('demo')?neuf():lire('pepere-partie',neuf());if(S.jour!==jour()){S.jour=jour();S.pts={}}const sauve=()=>{if(!essai)ecrire('pepere-partie',S)};
let d=null,phase='',reste=0,total=30,vues=new Set(),savent=[],mult=1,orPar=null,orAtt=[],doubleAtt=0,pause=false,saute=false,likes=0,pasLikes=0,danse=0,sac=[],seul=0;
const bloques=new Set(R.bloques),bloque=u=>bloques.has(norme(u).replace(/ /g,''));

// ---- scène ----
const rd=new T.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'});rd.setPixelRatio(1);
const ech=Number(Q.get('res')||Math.min(1,Math.max(.5,innerWidth/1080*devicePixelRatio)));rd.setSize(1080*ech|0,2340*ech|0,false);rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;rd.setScissorTest(true);
const sc=new T.Scene(),ex=new T.Scene();sc.background=new T.Color('#4a2a14');const cam=new T.PerspectiveCamera(30,1080/1560,.1,60),cax=new T.PerspectiveCamera(34,1080/780,.1,60);
sc.add(new T.HemisphereLight('#fff4e2','#a06a48',1.75));const sun=new T.DirectionalLight('#ffe9c8',2.1);sun.position.set(-4,9,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-6,right:6,top:8,bottom:-3,far:30});sun.shadow.bias=-.0008;sun.shadow.normalBias=.03;sc.add(sun);
const K=CABANE.dedans(sc),P0=K.pep,bouge=CABANE.dehors(ex);

// ---- particules ----
const fx=$('fx').getContext('2d');let P=[];const COUL=['#ffe14d','#c4262e','#1f5fb8','#1f9d55','#ff7ab0','#fff'];
function pluie(l,n=36){for(let i=0;i<n;i++)P.push({x:Math.random()*1080,y:760-Math.random()*300,vx:(Math.random()-.5)*60,vy:380+Math.random()*320,r:Math.random()*6,vr:(Math.random()-.5)*5,e:pick(l),s:52+Math.random()*46,l:5})}
function confettis(n=110,x=540,y=1350){for(let i=0;i<n;i++)P.push({x,y,vx:(Math.random()-.5)*1500,vy:-Math.random()*1200-200,g:1500,r:Math.random()*6,vr:(Math.random()-.5)*14,c:pick(COUL),s:14+Math.random()*16,l:3})}
const coeurs=n=>{for(let i=0;i<Math.min(8,n);i++)P.push({x:60+Math.random()*960,y:1700,vx:(Math.random()-.5)*120,vy:-320-Math.random()*260,r:Math.random()*6,vr:2,e:'❤️',s:44+Math.random()*26,l:2})};

// ---- son ----
let AC=null,orch=null,bV,bS,bM,perso=null,piste=null,enAtt=0,chaine=Promise.resolve();
const MA={maMusique:async o=>{if(piste){try{piste.stop()}catch{}piste=null}perso=null;if(o)perso=await prepare(AC,o);musique();return true},aMaMusique:()=>!!perso};
function musique(){if(!AC)return;const on=R.musique&&AC.state==='running',bas=enAtt>0||donJoue(AC);orch.volume(on&&!perso?(bas?.16:.5):0);if(perso&&on&&!piste)piste=enBoucle(AC,perso,bM);bM.gain.setTargetAtTime(perso&&on?(bas?.07:.18):0,AC.currentTime,.15)}setInterval(musique,300);
const tampons={},charge=f=>tampons[f]||(tampons[f]=fetch(f+'.mp3').then(r=>{if(!r.ok)throw Error(f);return r.arrayBuffer()}).then(b=>AC.decodeAudioData(b)).catch(e=>{delete tampons[f];throw e}));
const joue=(b,vers)=>new Promise(ok=>{const s=AC.createBufferSource();s.buffer=b;s.connect(vers);s.onended=ok;s.start()}),son=f=>{if(AC&&R.son)charge('bye/sons/'+f).then(b=>joue(b,bS)).catch(()=>{})};
function regle(){if(!AC)return;const t=AC.currentTime;bV.gain.setTargetAtTime(R.voix?1.15:0,t,.05);bS.gain.setTargetAtTime(R.son?.45:0,t,.05)}
function reveille(){if(!AC){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}AC=new(window.AudioContext||window.webkitAudioContext)();const k=AC.createDynamicsCompressor();k.connect(AC.destination);[bV,bS,bM]=[0,0,0].map(()=>{const g=AC.createGain();g.connect(k);return g});bM.gain.value=0;orch=new Orchestre(AC,k);regle();
  const f=['roulement','tada','boing','applaudir','cloche','clochette','finale'].map(x=>'bye/sons/'+x).concat([...Object.keys(DIRE),...DICTONS.map((_,i)=>'d'+i)].map(x=>'pepere/voix/'+x)),suite=()=>{const x=f.shift();if(x)charge(x).catch(()=>{}).then(suite)};for(let i=0;i<4;i++)suite()}if(AC.state!=='running')AC.resume().catch(()=>{})}
// Une phrase à la fois ; s'il y en a déjà une qui attend, on laisse faire.
const telephone=t=>new Promise(ok=>{if(!('speechSynthesis'in window))return ok();const u=new SpeechSynthesisUtterance(t);u.lang='fr-CA';u.onend=u.onerror=ok;speechSynthesis.speak(u);setTimeout(ok,6000)});
function dire(id,texte){P0.parle=Math.max(P0.parle,2);if(!R.voix||!AC||AC.state!=='running'||enAtt>1)return Promise.resolve();enAtt++;return chaine=chaine.then(async()=>{const b=await Promise.race([charge('pepere/voix/'+id),new Promise((_,x)=>setTimeout(x,2500))]);P0.parle=b.duration;await Promise.race([joue(b,bV),new Promise(k=>setTimeout(k,(b.duration+.5)*1000))])}).catch(()=>texte&&telephone(texte)).then(()=>{enAtt--})}
function big(h,ms=2400){const e=$('big');e.innerHTML=h;e.classList.add('on');clearTimeout(big.t);big.t=setTimeout(()=>e.classList.remove('on'),ms/VITE)}

// ---- affichage ----
const DONS=[['🌹',1,'UNE LETTRE',''],['🫰',5,'+10 SECONDES',''],['🍩',30,'DE LA TIRE','points x2'],['🕊️',99,'MOT EN OR','points x5'],['💸',500,'PÉPÈRE DANSE','pour toi']];
$('dons').innerHTML=DONS.map(x=>`<div><i>${x[0]}</i><span>${x[2]}<small>${x[3]}</small></span></div>`).join('');
const flash=c=>{let i=0;DONS.forEach((x,k)=>{if(c>=x[1])i=k});const e=$('dons').children[i];e.classList.add('ok');setTimeout(()=>e.classList.remove('ok'),1500)};
const photo=(e,p)=>{if(/^https:\/\//.test(p.a||''))e.style.backgroundImage=`url("${p.a.replace(/["\\\n]/g,'')}")`;else e.textContent=[...p.n][0]||'🙂'};
function hud(){$('niv').innerHTML=`NIVEAU ${S.niv}<small>record ${S.rec}</small>`;$('seau').children[0].style.width=S.seau/BUT*100+'%';$('seau').children[1].textContent=`🪣 LA CHAUDIÈRE ${S.seau}/${BUT}`;K.niveau(S.seau/BUT);
 const l=Object.values(S.pts).sort((a,b)=>b.p-a.p).slice(0,3);$('top').replaceChildren(...l.map(p=>{const e=document.createElement('div'),i=document.createElement('i'),s=document.createElement('span'),b=document.createElement('b');photo(i,p);s.textContent=p.n;b.textContent=nf(p.p);e.append(i,s,b);return e}));
 $('appel').hidden=!R.appel;$('appel').children[0].textContent=R.t1;$('appel').children[1].textContent=R.t2}
function cases(fini){$('cases').replaceChildren(...[...d[1]].map((c,i)=>{const e=document.createElement('i'),v=vues.has(i);e.textContent=fini||v?c:'';e.className=fini?'ok':v?'v':'';e.style.animationDelay=fini?i*.07+'s':'';return e}))}
function aide(){const e=$('aide'),n=savent.length;e.className=n?'bon':'';e.textContent=n?`${n} le ${n>1?'savent':'sait'}. Vite !`:'Écris le mot qui manque';}
// Les têtes de ceux qui savent, autour de Pépère ; au dévoilement, les trois premiers passent en avant.
const AUTOUR=[[90,1330],[80,1470],[220,1400],[240,1545],[90,1620],[690,1560],[590,1330],[360,1330]],PODIUM=[[432,1650,216],[200,1560,168],[716,1490,168]];
function tete(p){const i=savent.length-1;if(i>=AUTOUR.length)return;const e=p.e=document.createElement('div');e.className='tete cache';photo(e,p);const n=document.createElement('em');n.textContent=p.n;e.append(n);[e.style.left,e.style.top]=AUTOUR[i].map(x=>x+'px');$('savent').append(e)}

// ---- une expression ----
function pige(){if(!sac.length){sac=DICTONS.map((_,i)=>i);for(let i=sac.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[sac[i],sac[j]]=[sac[j],sac[i]]}if(d&&DICTONS[sac.at(-1)]===d)sac.unshift(sac.pop())}return sac.pop()}
async function manche(){
 const i=Q.has('no')?+Q.get('no'):pige();d=DICTONS[i];vues=new Set();savent=[];pasLikes=0;saute=false;mult=doubleAtt>0?(doubleAtt--,2):1;orPar=orAtt.shift()||null;if(orPar)mult*=5;$('savent').replaceChildren();
 const b=$('bulle');b.classList.add('pop');b.classList.toggle('or',mult>1);$('deb').textContent=d[0]+(d[0].endsWith("'")?'':'…');$('deb').className=d[0].length>27?'long':'';cases();aide();total=reste=duree(S.niv);requestAnimationFrame(()=>b.classList.remove('pop'));
 if(orPar){big(`EXPRESSION EN OR<small>offerte par ${esc(orPar)} · points x${mult}</small>`,2600);dire('or')}P0.geste_('pense',2.4);phase='jeu';$('dons').style.opacity=1;let avant=performance.now(),dit=false;
 while(reste>0&&!saute){await new Promise(r=>setTimeout(r,100));const t=performance.now();if(!pause)reste-=(t-avant)/1000*VITE;avant=t;const n=Math.max(0,Math.ceil(reste));$('temps').textContent=pause?'☕':n;$('temps').classList.toggle('vite',n<=5);if(n<=5&&n!==manche.n){manche.n=n;if(n)son('cloche')}
  if(!dit&&n<=10&&!savent.length){dit=true;if(donneLettre(d[1],vues))cases();dire(Math.random()<.5?'vite1':'vite2');P0.geste_('non',1)}}
 phase='fin';$('dons').style.opacity=0;$('temps').classList.remove('vite');$('temps').textContent=savent.length?'👏':'😬';cases(true);$('aide').className='bon';$('aide').textContent=d[3];const n=savent.length;
 dire('d'+i,d[0]+' '+d[1].toLowerCase());
 if(n){son('tada');confettis();P0.geste_('fete',2.6);S.niv++;S.seau=Math.min(BUT,S.seau+n);const rec=S.niv>S.rec;if(rec)S.rec=S.niv;
  [...$('savent').children].slice(3).forEach(e=>e.style.opacity=.9);savent.slice(0,3).forEach((p,k)=>{if(!p.e)return;const[x,y,w]=PODIUM[k];Object.assign(p.e.style,{left:x+'px',top:y+'px',width:w+'px',height:w+'px',zIndex:5});p.e.className='tete p'+(k+1);p.e.lastChild.textContent=`${p.n} +${p.g}`});
  if(rec&&S.rec>5&&S.rec%5===0){big(`RECORD<small>niveau ${S.rec}</small>`);dire('record')}else if(Math.random()<.4)dire(pick(['bravo1','bravo2','bravo3']))}
 else{son('boing');P0.humeur=P0.F.x;P0.geste_('non',2);S.niv=1;seul++;dire(seul%3===2?pick(['inv1','inv2']):pick(['rate1','rate2']))}
 if(n)seul=0;hud();sauve();await dors(5200);P0.humeur=null;if(S.seau>=BUT)await fete();while(danse)await bal()}
async function fete(){big('LA CHAUDIÈRE EST PLEINE!<small>crêpes pour tout le monde · points x2</small>',5500);dire('chaud');son('finale');pluie(['🥞','🍁','🥞'],70);confettis(200);P0.geste_('danse',6);S.seau=0;doubleAtt+=2;await dors(6000);hud();sauve()}
async function bal(){const nom=danse;danse=0;$('disco').classList.add('on');big(`PÉPÈRE DANSE<small>pour ${esc(nom)}</small>`,4000);dire('danse');son('finale');orch?.cadeau(500);P0.geste_('danse',11);for(let i=0;i<5;i++){confettis(70,Math.random()*1080,1500);await dors(2200)}$('disco').classList.remove('on')}

// ---- événements TikTok ----
const LAID=/(n[i1]gg|n[eè]gre|p[eé]d[eé]|tapette|salope|pute|encul|nazi|hitler|fuck|bitch|porn|p[eé]nis|connard|suicid|tabarnak|tabarnac|criss|c[aâ]liss|osti\b|ciboire|sexe|goon|branl|sperm)/i,nomDe=e=>{const n=String(e.nickname||e.user||'').slice(0,18);return !n||LAID.test(n)||LAID.test(e.user||'')?'Un villageois':n};
function message(e){if(phase!=='jeu'||pause||savent.some(p=>p.u===e.user)||!trouve(e.comment,d))return;const g=points(savent.length,mult),p={u:e.user,n:nomDe(e),a:e.avatar,g};savent.push(p);const s=S.pts[p.u]||(S.pts[p.u]={p:0});s.n=p.n;s.a=p.a;s.p+=g;tete(p);aide();son('clochette');hud();if(reste>12)reste=12;if(savent.length===1)P0.geste_('fete',.9)}
function plus(s){if(phase==='jeu'&&!savent.length)reste=Math.min(45,reste+s)}
function cadeau(e){const n=Math.max(1,e.nouveaux||1),c=Math.max(1,Number(e.coins)||1),nom=nomDe(e);flash(c);if(AC&&R.son)sonDeDon(AC,bS);P0.geste_('bye',1.6);
 if(c>=500){danse=nom;big(`MERCI ${esc(nom)}!<small>Pépère danse après celle-là</small>`,3000);confettis(180)}
 else if(c>=99){for(let i=0;i<Math.min(n,5);i++)orAtt.push(nom);big(`MERCI ${esc(nom)}!<small>la prochaine vaut de l'or</small>`,3000);confettis(130)}
 else if(c>=30){if(mult<2&&phase==='jeu')mult=2;else doubleAtt+=n;$('bulle').classList.add('or');big(`DE LA TIRE!<small>${esc(nom)} double les points</small>`);pluie(['🍁','🍭','🍯'],46);dire('tire')}
 else if(c>=5){plus(10*n);big(`+10 SECONDES<small>merci ${esc(nom)}</small>`,1700);dire('temps')}
 else{let k=0;for(let i=0;i<n;i++)if(phase==='jeu'&&donneLettre(d[1],vues))k++;if(k)cases();else plus(3);big(`🌹 ${k?'UNE LETTRE':'+3 SECONDES'}<small>merci ${esc(nom)}</small>`,1700);if(k&&!enAtt)dire('rose')}}
function jaimes(e){const n=Number(e.likeCount)||1;likes+=n;pasLikes+=n;coeurs(n);while(pasLikes>=100){pasLikes-=100;plus(5);if(phase==='jeu'&&!savent.length)big("❤️ +5 SECONDES",1300)}}
function recoit(e){if(bloque(e.user||'')||bloque(e.nickname||''))return;if(e.type==='chat'){orch?.chat();message(e)}else if(e.type==='gift'){orch?.cadeau(Number(e.coins)||1);cadeau(e)}else if(e.type==='like'){orch?.like(Number(e.likeCount)||1);jaimes(e)}else if(e.type==='follow'||e.type==='share'){orch?.suivi();plus(5);if(e.type==='follow'){big(`BIENVENUE!<small>${esc(nomDe(e))} · +5 secondes</small>`,1700);confettis(50);son('clochette')}}}

// ---- rendu ----
let tP=performance.now();const tr=()=>!$('cam').hidden;
function image(now){const dt=Math.min(.05,(now-tP)/1000),t=now/1000;tP=now;P0.maj(t,dt);K.ch.rotation.x=Math.sin(t*1.5)*.045;K.lum.intensity=13+Math.sin(t*13)*2+Math.sin(t*7.3)*2;
 cam.position.set(Math.sin(t*.3)*.25,3.9,15.6);cam.lookAt(0,3.75,0);rd.setViewport(0,0,1080*ech,1560*ech);rd.setScissor(0,0,1080*ech,1560*ech);rd.render(sc,cam);
 if(!tr()){bouge(t,dt);cax.position.set(-.3+Math.sin(t*.12)*1.1,2.3,11.5);cax.lookAt(0,2.35,0);rd.setViewport(0,1560*ech,1080*ech,780*ech);rd.setScissor(0,1560*ech,1080*ech,780*ech);rd.render(ex,cax)}
 fx.clearRect(0,0,1080,2340);P=P.filter(p=>(p.l-=dt)>0&&p.y<2400);if(P.length>600)P.splice(0,P.length-600);fx.textAlign='center';fx.textBaseline='middle';for(const p of P){p.vy+=(p.g||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;fx.save();fx.globalAlpha=Math.min(1,p.l*2);fx.translate(p.x,p.y);fx.rotate(p.e?Math.sin(p.r)*.4:p.r);if(p.e){fx.font=`900 ${p.s}px NN,sans-serif`;fx.fillText(p.e,0,0)}else{fx.fillStyle=p.c;fx.fillRect(-p.s/2,-p.s/4,p.s,p.s/2)}fx.restore()}
 requestAnimationFrame(image)}requestAnimationFrame(image);
d=DICTONS[0];$('deb').textContent=d[0]+'…';cases();aide();$('temps').textContent=30;hud();window.PEP={S,recoit,get d(){return d},get phase(){return phase},get savent(){return savent},get reste(){return reste},get mult(){return mult},get AC(){return AC}};

// ---- ma vidéo du haut, gardée dans le téléphone ----
const coffre=(mode,f)=>new Promise((ok,non)=>{const r=indexedDB.open('pepere',1);r.onupgradeneeded=()=>r.result.createObjectStore('m');r.onerror=()=>non(r.error);r.onsuccess=()=>{const b=r.result,q=f(b.transaction('m',mode).objectStore('m'));q.onsuccess=()=>{ok(q.result);b.close()};q.onerror=()=>{non(q.error);b.close()}}});
let url=null;const met=b=>{const v=$('cam');if(url)URL.revokeObjectURL(url);url=b?URL.createObjectURL(b):null;v.hidden=!b;$('bCam').hidden=!b;$('lCam').textContent=b?'Changer ma vidéo':'Mettre ma vidéo';if(b){v.src=url;v.play().catch(()=>{})}else{v.pause();v.removeAttribute('src')}};$('cam').onerror=()=>{if(!url)return;met(null);$('cam-note').textContent='Cette vidéo ne joue pas ici. Essaie un fichier .mp4 ou .mov.'};
$('fCam').onchange=async()=>{const f=$('fCam').files[0];$('fCam').value='';if(!f)return;met(f);$('cam-note').textContent='Ta vidéo joue en boucle, sans le son.';try{const o=await f.arrayBuffer();await coffre('readwrite',s=>s.put({o,type:f.type},'video'))}catch{$('cam-note').textContent="Ton téléphone n'a pas pu la garder : remets-la la prochaine fois."}};$('bCam').onclick=()=>{met(null);coffre('readwrite',s=>s.delete('video')).catch(()=>{})};
coffre('readonly',s=>s.get('video')).then(v=>{if(v&&!url)met(new Blob([v.o],{type:v.type}))}).catch(()=>{});

// ---- départ, réglages et live ----
let parti=false,veille=null,sur=0;const live=new Live(recoit,(c,t)=>{$('dot').className=c;$('etat-tk').textContent=t}),brancher=()=>live.branche(CFG);
async function allume(){try{if(navigator.wakeLock&&!veille){veille=await navigator.wakeLock.request('screen');veille.addEventListener('release',()=>{veille=null})}}catch{}}
document.addEventListener('visibilitychange',()=>{if(!parti)return;if(document.hidden)return sauve();allume();reveille();if(url)$('cam').play().catch(()=>{});if(!essai&&CFG.key&&live.coupe)brancher()});addEventListener('pagehide',sauve);$('stage').addEventListener('pointerdown',()=>{if(parti){reveille();allume();if(url)$('cam').play().catch(()=>{})}});
const compte=v=>v.trim().replace(/^@/,'').replace(/^.*tiktok\.com\/@/,'').split(/[/?]/)[0],ouvrir=o=>{$('panneau').hidden=!o;if(o)boutons()};$('gear').onclick=()=>ouvrir($('panneau').hidden);$('bFermer').onclick=()=>ouvrir(false);
function boutons(){const t=(id,n,v)=>{$(id).textContent=n+(v?' : oui':' : non');$(id).classList.toggle('actif',!!v)};t('bVoix','Voix',R.voix);t('bMusique','Musique',R.musique);t('bSon','Bruits',R.son);t('bAppel','Montrer l’annonce',R.appel);$('bPause').textContent=pause?'Repartir':'Pause';$('pUser').value=CFG.user;$('pCle').value=CFG.key;$('pT1').value=R.t1;$('pT2').value=R.t2;
 const l=$('liste'),g=Object.entries(S.pts).sort((a,b)=>b[1].p-a[1].p).slice(0,15);l.textContent=g.length?'':'Personne en ce moment.';g.forEach(([u,p])=>{const li=document.createElement('li'),s=document.createElement('span'),b=document.createElement('button');s.textContent=`${p.n} : ${p.p}`;b.textContent='Bloquer';b.onclick=()=>{const k=norme(u).replace(/ /g,'');bloques.add(k);R.bloques=[...bloques];garderR();delete S.pts[u];savent=savent.filter(x=>{if(x.u!==u)return true;x.e?.remove()});hud();sauve();boutons()};li.append(s,b);l.append(li)})}
for(const[id,k]of[['bVoix','voix'],['bMusique','musique'],['bSon','son'],['bAppel','appel']])$(id).onclick=()=>{R[k]=!R[k];garderR();regle();hud();boutons()};
$('bAnn').onclick=()=>{R.t1=$('pT1').value.trim();R.t2=$('pT2').value.trim();garderR();hud();ouvrir(false)};$('bTour').onclick=()=>{R.tour=((R.tour||0)+90)%360;garderR();fit()};$('bPause').onclick=()=>{pause=!pause;boutons()};$('bSuiv').onclick=()=>{saute=true;ouvrir(false)};
$('bNeuf').onclick=()=>{if(Date.now()-sur<4000){Object.assign(S,neuf());sauve();hud();$('bNeuf').textContent='Remettre à zéro';sur=0;return boutons()}sur=Date.now();$('bNeuf').textContent='Touche encore pour effacer'};
$('bReco').onclick=()=>{CFG.user=compte($('pUser').value)||CFG.user;CFG.key=$('pCle').value.trim();ecrire('stfolie-conn',CFG);if(essai)return location.assign(location.pathname);brancher();ouvrir(false)};
const NOMS=['Mimi','Kev','LéaTremblay','jo_hockey','TiGuy','Zoé','MaudeB','Sam','Noah','Alexe'],qui=()=>{const i=Math.random()*10|0;return{user:'test'+i,nickname:NOMS[i]+' TEST'}},bon=()=>recoit({type:'chat',...qui(),comment:d[1].toLowerCase()});
for(const[n,f]of[['💬 Bonne réponse',bon],['💬 Mauvaise',()=>recoit({type:'chat',...qui(),comment:'allo'})],["❤️ 100 j'aime",()=>recoit({type:'like',likeCount:100})],['⭐ Abonné',()=>recoit({type:'follow',...qui()})],...DONS.map(x=>[`${x[0]} ${x[1]}`,()=>recoit({type:'gift',coins:x[1],...qui()})])]){const b=document.createElement('button');b.textContent=n;b.onclick=f;$('essais').append(b)}
const SONS=brancheSons({contexte:()=>{reveille();return AC},essaie:i=>{reveille();sonDeDon(AC,bS,i)}}),MUS=brancheMusique({SON:MA,reveille,choisie:()=>{R.musique=true;garderR();if(parti)boutons()},revenue:"L'orchestre du chat est revenu."});
$('dUser').value=CFG.user;if(CFG.key){$('dCle').value=CFG.key;$('cle-note').textContent='Ta clé est déjà là.'}if(navigator.standalone||matchMedia('(display-mode: standalone)').matches)$('installer').remove();
await new Promise(ok=>{const go=x=>{parti=true;essai=x;reveille();MUS.reprend();SONS.reprend();allume();if(url)$('cam').play().catch(()=>{});$('depart').remove();ok()};
 $('dGo').onclick=()=>{CFG.user=compte($('dUser').value)||CFG.user;CFG.key=$('dCle').value.trim();ecrire('stfolie-conn',CFG);go(false);brancher();if(!CFG.key)ouvrir(true)};
 $('dDemo').onclick=()=>{go(true);Object.assign(S,neuf());$('etat-tk').textContent="Essai : du faux monde, rien n'est branché.";if(!Q.has('calme'))setInterval(()=>{recoit({type:'like',likeCount:6+Math.random()*14|0});if(phase==='jeu'&&reste<total-6&&Math.random()<.5)bon();if(Math.random()<.07)recoit({type:'gift',coins:pick([1,1,1,5,30,99]),...qui()})},1100)}});
hud();P0.geste_('bye',3);await dire('bienvenue');for(;;){try{await manche()}catch(e){console.error(e);await dors(1000)}}
})();
