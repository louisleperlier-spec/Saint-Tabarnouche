(async()=>{
await document.fonts.load('900 60px NN');
const {CAST,DECOR,visiteur}=PP,T=THREE,$=i=>document.getElementById(i),Q=new URLSearchParams(location.search),VITE=Number(Q.get('vite')||1);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=(s='')=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const pick=a=>a[Math.random()*a.length|0],nf=n=>Math.round(n).toLocaleString('fr-CA'),dors=ms=>new Promise(r=>setTimeout(r,ms/VITE));
// ---- mémoire du téléphone et sens de l'image (TikTok tourne parfois l'écran partagé)
const lire=(k,d)=>{try{return Object.assign(d,JSON.parse(localStorage.getItem(k)||'{}'))}catch{return d}},ecrire=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const R=lire('bye-reglages',{son:true,musique:true,voix:true,lecture:true,tour:0,bloques:[]}),garderR=()=>ecrire('bye-reglages',R);
const CFG=lire('stfolie-conn',{user:'saint.tabarnouche',key:''}); // la même connexion que le doorman, la course et le train
const fit=()=>{const w=innerWidth,h=innerHeight,a=matchMedia('(pointer: coarse)').matches&&w>h?(window.orientation??screen.orientation?.angle??90):0,q=(((R.tour||0)-a)%360+360)%360,c=q%180!==0;$('stage').style.transform=`translate(-50%,-50%) rotate(${q}deg) scale(${Math.min((c?h:w)/1080,(c?w:h)/1920)})`};addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,250));fit();
const MOTS_INTERDITS=['nez gros','nezgros','nez gro','negros','pedo','pedophile','pédophile','pedovan','nigger','nigga','negro','nègre','fag','tapette','pédé','pede','salope','pute','putain','tabarnak','tabarnac','tabarnaque','criss','câlisse','calisse','câliss','calice','osti','esti','hostie','ciboire','fuck','shit','bitch','connard','conne','enculé','encule','suicide','tuer','kill','nazi','hitler','sexe','sex','porn','cul','bite','pénis','penis','viol','drogue','weed','coke','goon','gooning','fourre','fourrer','branle','branler','masturb','jouir','orgasme','sperme','ejacul','éjacul'];
const bloques=new Set(R.bloques.concat(['gab','ad.laurent','adlaurent','ad_laurent']));
const bloque=u=>{const c=clean(u);for(const b of bloques)if(b==='gab'?c==='gab':c.includes(b))return true;return false};
const sale=t=>{const n=' '+clean(t).replace(/[^a-z0-9']+/g,' ')+' ';return MOTS_INTERDITS.some(w=>{w=clean(w);return w.length<=5?n.includes(' '+w+' ')||n.includes(' '+w+'s '):n.includes(w)})};
const lisible=n=>String(n||'').replace(/[_.\-]+/g,' ').replace(/[^\p{L}\p{N} ']/gu,'').replace(/\s+/g,' ').trim().slice(0,20)||'mon ami';

// ---- état (gardé si la page recharge) ----
let essai=false;const essaiPrevu=Q.has('demo');
const S=Object.assign({bye:0,garde:0,no:0,likes:0,but:2000,dons:{}},essaiPrevu?{}:lire('bye-partie',{}));
const sauve=()=>{if(!essai)ecrire('bye-partie',S)};
let file=[],cur=null,sk=0,faits=0,tSk=Date.now(),votes={},votants={},voix=R.voix,pause=false,verdictForce=null,anim=null,choix=null,demandeSk=null,occupe=false,fin=false;
const credit={},vip=new Set(),chœur=[];

// ---- scène ----
const rd=new T.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'});rd.setPixelRatio(1);
const ech=Number(Q.get('res')||Math.min(1,Math.max(.5,Math.min(innerWidth/1080,innerHeight/1920)*devicePixelRatio)));rd.setSize(1080*ech|0,1920*ech|0,false);rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;
const sc=new T.Scene();sc.background=new T.Color('#3a1218');const cam=new T.PerspectiveCamera(30,1080/1920,.1,80);cam.position.set(0,2.45,21.5);
sc.add(new T.HemisphereLight('#ffffff','#c9b6a8',2.1));const sun=new T.DirectionalLight('#fff3dd',2.3);sun.position.set(-4,9,9);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-6,right:6,top:8,bottom:-3,far:30});sun.shadow.bias=-.0008;sun.shadow.normalBias=.03;sc.add(sun);
const decors={};const decor=k=>{if(!decors[k]){const g=decors[k]=new T.Group();DECOR[k](g);sc.add(g)}for(const d in decors)decors[d].visible=d===k;return decors[k]};
const troupe={};const acteur=k=>{if(!troupe[k]){troupe[k]=k==='pois2'?CAST.pois(-1):CAST[k]();troupe[k].cle=k;sc.add(troupe[k].g)}return troupe[k]};
const vus=new Set();let hote,second,dec3;
const place=(a,x,y,z,r=0,s=1)=>{a.g.position.set(x,y,z);a.g.rotation.set(0,r,0);a.g.scale.setScalar(s);a.g.visible=true;a.saute=0;vus.add(a)};
const cache=a=>{if(a){a.g.visible=false;vus.delete(a)}};
const trappe=new T.Mesh(new T.CircleGeometry(.95,30),new T.MeshBasicMaterial({color:'#120a10'}));trappe.rotation.x=-Math.PI/2;trappe.position.set(-1.25,.03,.6);trappe.scale.setScalar(.001);sc.add(trappe);
let trOuv=0;
const anims=[];const anime=(d,f)=>new Promise(r=>anims.push({t:0,d:d/1000/VITE,f,r}));
const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const detruis=a=>{cache(a);sc.remove(a.g);a.g.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(m=>{if(m.map&&o.userData.tmp)m.map.dispose()})})};

// ---- étiquettes ----
const tags=[];const tag=(a,t,c='')=>{const e=document.createElement('div');e.className='tag '+c;e.textContent=t;$('tags').append(e);const o={a,e};tags.push(o);a.tag=o;return o};
const otTag=a=>{if(a&&a.tag){a.tag.e.remove();tags.splice(tags.indexOf(a.tag),1);a.tag=null}};
const v3=new T.Vector3();

// ---- particules ----
const fx=$('fx').getContext('2d');let P=[];const COUL=['#ffe14d','#e2303a','#2a6fe0','#1f9d55','#ff7ab0','#fff'];
function pluie(l,n=36,h=1){for(let i=0;i<n;i++)P.push({x:Math.random()*1080,y:-60-Math.random()*700,vx:(Math.random()-.5)*60,vy:380+Math.random()*320,r:Math.random()*6,vr:(Math.random()-.5)*5,e:pick(l),s:(44+Math.random()*40)*h,l:5})}
function confettis(n=120,x=540,y=760){for(let i=0;i<n;i++)P.push({x,y,vx:(Math.random()-.5)*1500,vy:-Math.random()*1300-200,g:1500,r:Math.random()*6,vr:(Math.random()-.5)*14,c:pick(COUL),s:14+Math.random()*16,l:3.2})}
function feu(){const x=150+Math.random()*780,y=480+Math.random()*420,c=pick(COUL);for(let i=0;i<46;i++){const a=i/46*6.283,v=260+Math.random()*240;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:260,c,s:13,l:1.5,r:0,vr:0,ro:1})}}

const NOTES=['♪','♫','♩'];function notes(c,n){for(let i=0;i<n;i++)P.push({x:60+Math.random()*960,y:1140,vx:(Math.random()-.5)*120,vy:-300-Math.random()*260,r:Math.random()*6,vr:2,e:c==='♪'?pick(NOTES):c,s:c==='♪'?70:58,l:2.4,co:pick(COUL)})}
// la scène danse quand l'orchestre est fort
const cases=[...document.querySelectorAll('#score .o span')];setInterval(()=>{if(!orch)return;ajusteMusique();const v=orch.niveaux();['v','c','a','f'].forEach((k,i)=>{cases[i].classList.toggle('on',v[k]>0);cases[i].firstChild.style.transform=`scaleX(${v[k]})`});
 if(v.v+v.c+v.a+v.f>1.6||v.f>0){chœur.forEach(a=>a.geste_('danse',.7));file.slice(0,3).forEach(p=>p.perso&&p.perso.geste_('danse',.7));if(second&&!cur)second.geste_('danse',.7);if(hote&&!cur&&!occupe)hote.geste_('danse',.7)}},250);

// ---- sons et voix, joués par le téléphone ----
let AC=null,orch=null,bV=null,bS=null,bM=null,perso=null,piste=null;
// La musique choisie par l'animateur remplace l'orchestre (le même fichier que la course et le doorman). Plus le chat bouge, plus elle monte.
const MA={maMusique:async o=>{if(piste){try{piste.stop()}catch{}piste=null}perso=null;if(o)perso=await prepare(AC,o);ajusteMusique();hud();return true},aMaMusique:()=>!!perso};
function ajusteMusique(){if(!AC)return;const on=R.musique&&AC.state==='running',bas=enAtt>0||donJoue(AC);orch.volume(on&&!perso?(bas?.25:.8):0);if(perso&&on&&!piste)piste=enBoucle(AC,perso,bM);const v=orch.niveaux();bM.gain.setTargetAtTime(perso&&on?(bas?.09:.15+.05*(v.v+v.c+v.a+v.f)):0,AC.currentTime,.15)}
const tampons={},charge=f=>tampons[f]||(tampons[f]=fetch('bye/'+f+'.mp3').then(r=>{if(!r.ok)throw Error(f);return r.arrayBuffer()}).then(b=>AC.decodeAudioData(b)).catch(e=>{delete tampons[f];throw e}));
const joue=(b,vers)=>new Promise(ok=>{const s=AC.createBufferSource();s.buffer=b;s.connect(vers);s.onended=ok;s.start()});
function regle(){voix=R.voix;if(!AC)return;const t=AC.currentTime;bV.gain.setTargetAtTime(R.voix?1.15:0,t,.05);bS.gain.setTargetAtTime(R.son?.5:0,t,.05);if(!R.voix)try{speechSynthesis.cancel()}catch{}}
function reveille(){if(!AC){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch{}
  AC=new(window.AudioContext||window.webkitAudioContext)();const k=AC.createDynamicsCompressor();k.connect(AC.destination);bV=AC.createGain();bS=AC.createGain();bV.connect(k);bS.connect(k);bM=AC.createGain();bM.gain.value=0;bM.connect(k);orch=new Orchestre(AC,k);regle();
  const f=['roulement','tada','boing','applaudir','cloche','clochette','finale'].map(x=>'sons/'+x).concat(Object.values(VOIX).map(x=>'voix/'+x)),suite=()=>{const x=f.shift();if(x)charge(x).catch(()=>{}).then(suite)};for(let i=0;i<6;i++)suite()}
 if(AC.state!=='running')AC.resume().catch(()=>{})}
const son=f=>{if(AC&&R.son)charge('sons/'+f).then(b=>joue(b,bS)).catch(()=>{})};
// La voix du téléphone lit ce que les gens écrivent
const lit=t=>new Promise(ok=>{const net=t.replace(/\p{Extended_Pictographic}|\uFE0F/gu,'').trim();if(!net||!R.lecture||document.hidden||!('speechSynthesis'in window))return ok();const u=new SpeechSynthesisUtterance(net),v=speechSynthesis.getVoices(),c=v.find(x=>/^fr[-_]CA/i.test(x.lang))||v.find(x=>/^fr/i.test(x.lang));u.lang='fr-CA';if(c)u.voice=c;u.rate=1.12;u.pitch=1.15;u.onend=u.onerror=ok;speechSynthesis.cancel();speechSynthesis.speak(u);setTimeout(()=>{if(speechSynthesis.speaking)speechSynthesis.cancel();ok()},8000)});
let chaine=Promise.resolve(),enAtt=0;
function dire(a,txt){sousTitre(txt);if(a)a.parle=Math.min(5,.9+txt.length*.055)/VITE;const mini=dors(900+txt.length*40);if(!voix||!AC||AC.state!=='running'||enAtt>1)return mini;enAtt++;
 const p=chaine.then(async()=>{const id=VOIX[txt];if(id){const b=await Promise.race([charge('voix/'+id),new Promise((_,x)=>setTimeout(x,2500))]);if(a)a.parle=b.duration;await Promise.race([joue(b,bV),new Promise(k=>setTimeout(k,(b.duration+.5)*1000))])}else await lit(txt)}).catch(()=>{}).then(()=>{enAtt--});chaine=p;
 return Promise.all([mini,Promise.race([p,dors(9000)])])}
function sousTitre(t){$('sub').firstChild.innerHTML=esc(t).replace(/(bye bye|dehors|on garde)/gi,'<b>$1</b>');clearTimeout(sousTitre.t);sousTitre.t=setTimeout(()=>$('sub').firstChild.innerHTML='',6500/VITE)}
function big(h,ms=2600){const e=$('big');e.innerHTML=h;e.classList.add('on');clearTimeout(big.t);big.t=setTimeout(()=>e.classList.remove('on'),ms/VITE)}

// ---- HUD ----
const DONS=[['🌹',1,'AVANCE\n+1 place'],['🫰',5,'BRAVO\n+3 places'],['🍩',30,'PLUIE\n+10 places'],['🕊️',99,'COUPE-FILE\nau micro'],['💸',500,'DÉCOMPTE\nde minuit'],['🌌',1000,'TU ANIMES\n3 minutes']];
$('dons').innerHTML=DONS.map(([e,c,t])=>`<div><i>${e}<b>${nf(c)}</b></i>${t.replace('\n','<br>')}</div>`).join('');
const flashDon=c=>{let i=0;DONS.forEach((d,k)=>{if(c>=d[1])i=k});const e=$('dons').children[i];e.classList.add('ok');setTimeout(()=>e.classList.remove('ok'),1400)};
let pan=0;setInterval(()=>{pan++;hud()},6000);
function hud(){
 const base=S.but-(S.pas||2000);$('likes').children[0].style.width=Math.max(0,Math.min(100,(S.likes-base)/(S.but-base)*100))+'%';$('likes').children[1].textContent=perso?`❤️ DÉCOMPTE DE MINUIT : ${nf(S.likes)} / ${nf(S.but)}`:`❤️ 1 J'AIME = 1 NOTE 🎻 · MINUIT À ${nf(S.likes)} / ${nf(S.but)}`;
 const top=Object.entries(S.dons).sort((a,b)=>b[1]-a[1]).slice(0,4);
 if(pan%2&&top.length){$('file').querySelector('.h').innerHTML='<span>⭐ TÊTES D\'AFFICHE</span>';$('file').querySelector('.l').innerHTML=top.map(([n,c],i)=>`<div><em>${nf(c)}</em><span>${i+1}</span>${esc(n.slice(0,13))}</div>`).join('')}
 else{$('file').querySelector('.h').innerHTML=`<span>À SUIVRE</span><span>+${file.length}</span>`;$('file').querySelector('.l').innerHTML=file.length?file.slice(0,4).map((p,i)=>`<div><span>${i+1}</span>${esc(p.nom)}</div>`).join(''):'<div>La scène est libre!</div><div>Écris dans le chat,</div><div>c\'est ton tour.</div>'}
 $('score').children[0].textContent=`👋 ${nf(S.bye)}`;$('score').children[1].textContent=`💛 ${nf(S.garde)}`;
 $('sk').children[0].textContent=sk+1;$('sk').children[1].textContent=SKETCHS[sk].t;
 const v=Object.entries(votes).sort((a,b)=>b[1]-a[1])[0];
 $('anim').textContent=anim?`🎤 @${anim.nom} ANIME · écris BYE ou GARDE`:v?`PROCHAIN : ${v[0]} · ${SKETCHS[v[0]-1].t} (${v[1]})`:'VOTE LE PROCHAIN : 1 À 15';
 $('cta').textContent=['✍️ ÉCRIS CE QUE TU LAISSES EN 2026 · GRATUIT',perso?'❤️ TAPOTE L\'ÉCRAN : LA MUSIQUE MONTE!':'🎻 TAPOTE L\'ÉCRAN : TU JOUES DU VIOLON!','✍️ ÉCRIS CE QUE TU LAISSES EN 2026 · GRATUIT','🎭 TAPE 1 À 15 POUR CHOISIR LE SKETCH'][pan%4]}
function carte(p){const c=$('carte');c.querySelector('.h span').textContent=p?'N° '+p.no:'SCÈNE LIBRE';const a=c.querySelector('.av');a.style.backgroundImage=p&&/^https:\/\//.test(p.avatar)?`url("${p.avatar.replace(/["\\]/g,'')}")`:'';a.textContent=p?(a.style.backgroundImage?'':'🙂'):'🎤';c.querySelector('.no').textContent=p?'@'+p.nom:'À qui le tour?';c.querySelector('.tx').textContent=p?'« '+p.txt+' »':'Écris ce que tu laisses en 2026, pis tu montes sur la scène!'}

// ---- sketchs ----
async function joueSketch(i,par){
 occupe=true;const s=SKETCHS[i];$('titre').querySelector('.n').textContent=i+1;$('titre').querySelector('.t').textContent=s.t;$('titre').querySelector('.p').textContent=par?'choisi par @'+par:'Le Bye bye de Saint-Tabarnouche';
 $('stage').classList.add('ferme');son('roulement');await dors(1000);
 otTag(hote);cache(hote);if(second)cache(second);sk=i;dec3=decor(s.d);hote=acteur(s.h);hote.geste=null;hote.humeur=null;place(hote,1.4,0,.9,-.22);tag(hote,s.nom,'h');
 second=s.x?acteur(s.x):null;if(second){const duo=s.h==='bruno'||s.h==='pois';place(second,duo?2.15:s.h==='doc'?.1:2.3,s.h==='doc'?.35:0,duo?-1.7:-2.6,-.3,duo?1:.95)}
 rangeFile();hud();await dors(1500);$('stage').classList.remove('ferme');son('tada');confettis(70);hote.geste_('fete',1.4);tSk=Date.now();faits=0;votes={};votants={};
 await dors(700);await dire(hote,pick(s.intro),s.v);occupe=false;hud()}
function prochainSketch(){if(demandeSk){const d=demandeSk;demandeSk=null;return d}const v=Object.entries(votes).sort((a,b)=>b[1]-a[1])[0];return{i:v?v[0]-1:(sk+1)%SKETCHS.length,par:null}}

// ---- file visible ----
function rangeFile(){file.forEach((p,i)=>{if(i<3){if(!p.perso){p.perso=visiteur(p.user);sc.add(p.perso.g);place(p.perso,-5,0,-2.5,.5,.92);tag(p.perso,p.nom)}if(p.perso.tag)p.perso.tag.e.style.visibility=i?'hidden':'';p.cible=[-2.35+(i===1?.9:i===2?-.15:0),-1.9-i*1.05]}else if(p.perso){otTag(p.perso);detruis(p.perso);p.perso=null}});hud()}
function ajoute(ev,txt){
 const user=ev.user||'visiteur',nom=String(ev.nickname||user).slice(0,22);if(cur&&cur.user===user||file.some(p=>p.user===user))return false;
 if(sale(txt)||sale(nom)||sale(user))return false;if(file.length>=150&&!vip.has(user)&&!credit[user])return false;
 const p={user,nom,txt,avatar:ev.avatar||'',no:++S.no};if(vip.has(user)){vip.delete(user);file.unshift(p)}else{const c=credit[user]||0;delete credit[user];file.splice(Math.max(0,file.length-c),0,p)}rangeFile();sauve();return true}
function avance(user,n){const i=file.findIndex(p=>p.user===user);if(i<0){credit[user]=(credit[user]||0)+n;return false}const[p]=file.splice(i,1);file.splice(Math.max(0,i-n),0,p);rangeFile();return true}
function coupe(user){const i=file.findIndex(p=>p.user===user);if(i<0){vip.add(user);return false}file.unshift(file.splice(i,1)[0]);rangeFile();return true}

// ---- numéro d'un spectateur ----
function propre(t){return String(t||'').replace(/https?:\S+/g,'').replace(/\s+/g,' ').trim().slice(0,110)}
function replique(p,k){const c=clean(p.txt);if(DOUX.test(c))return DIVERS.doux;if(Math.random()<.6)for(const[r,b,g]of THEMES)if(r.test(c))return k==='bye'?b:g;let l=SKETCHS[sk][k].filter(x=>x!==replique.d);return replique.d=pick(l)}
async function numero(){
 occupe=true;const p=cur=file.shift();if(!p.perso){p.perso=visiteur(p.user);sc.add(p.perso.g);place(p.perso,-4,0,-1,.5);tag(p.perso,p.nom)}const a=p.perso,s=SKETCHS[sk];rangeFile();
 p.perso.tag.e.style.visibility='';p.perso.tag.e.className='tag v';carte(p);verdictForce=null;a.marche=true;const x0=a.g.position.x,z0=a.g.position.z,s0=a.g.scale.x;
 await anime(1100,k=>{const e=ease(k);a.g.position.set(x0+(-1.25-x0)*e,0,z0+(.6-z0)*e);a.g.scale.setScalar(s0+(1-s0)*e);a.g.rotation.y=.9-.65*e});a.marche=false;
 a.parle=2.2;const t=propre(p.txt);await dire(a,t,V.jeune);hote.geste_('pense',1.6);if(file.length<15)await dors(900);
 const c=clean(t);let k;if(anim&&!verdictForce){big(`🎤 @${esc(anim.nom)}<br>BYE ou GARDE?`,4200);for(let i=0;i<22&&!verdictForce;i++)await dors(200);$('big').classList.remove('on')}
 if(DOUX.test(c))k='garde';else if(verdictForce)k=verdictForce;else if(/\b(je garde|on garde|j'?amene|garder)\b/.test(c))k=Math.random()<.8?'garde':'bye';else if(/bye|laisse|adieu|fini|plus jamais/.test(c))k=Math.random()<.82?'bye':'garde';else k=Math.random()<.62?'bye':'garde';
 if(verdictForce==='saute'){await sortie(a);cur=null;carte(null);occupe=false;return}
 const e=$('stamp');e.innerHTML=(k==='bye'?'BYE BYE!':'ON GARDE!')+`<small>${DOUX.test(c)?'💛 on est avec toi':k==='bye'?'ça reste en 2026':'ça vient en 2027'}</small>`;e.style.color=k==='bye'?'#ff4b4b':'#5fe38a';e.classList.add('on');S[k]++;sauve();hud();
 hote.geste_(k==='bye'?'bye':'fete',2.6);if(second)second.geste_(k==='bye'?'bye':'danse',2.4);const parle=dire(hote,replique(p,k),s.v);
 if(k==='bye'){son('boing');a.humeur=a.F.p;pluie(s.p,16);trOuv=1;await dors(420);a.geste_('saut',2);otTag(a);await anime(1150,q=>{a.g.position.y=q<.25?Math.sin(q*12.6)*.5:-Math.pow((q-.25)/.75,2)*7;a.g.rotation.y=.25+q*7});trOuv=0;detruis(a)}
 else{son('applaudir');confettis(130,330,900);a.geste_('fete',2.2);await dors(1500);a.tag.e.className='tag';const n=chœur.length%5,tx=[2.35,-.35,1.0,1.75,.3][n],tz=[-3.1,-3.3,-3.5,-4,-4][n],x=a.g.position.x,z=a.g.position.z;a.marche=true;await anime(900,q=>{const u=ease(q);a.g.position.set(x+(tx-x)*u,0,z+(tz-z)*u);a.g.rotation.y=-.1});a.marche=false;chœur.push(a);if(chœur.length>5){const v=chœur.shift();otTag(v);detruis(v)}}
 await parle;e.classList.remove('on');await dors(file.length>12?150:500);cur=null;carte(null);faits++;occupe=false}
async function sortie(a){otTag(a);a.marche=true;const x=a.g.position.x;await anime(700,q=>a.g.position.x=x-5*q);detruis(a)}

// ---- décompte de minuit + finale avec toute la troupe ----
let decAtt=0;
async function decompte(par){
 occupe=true;otTag(hote);cache(hote);if(second)cache(second);$('stage').classList.add('ferme');$('titre').querySelector('.n').textContent='🕛';$('titre').querySelector('.t').textContent='LE DÉCOMPTE';$('titre').querySelector('.p').textContent=par?'offert par @'+par:'merci pour les J\'aime!';son('roulement');await dors(1500);
 chœur.forEach(a=>a.g.visible=false);tags.forEach(t=>t.e.style.visibility='hidden');file.forEach(p=>p.perso&&(p.perso.g.visible=false));$('stage').classList.add('gala');decor('theatre');const L=['maire',...SKETCHS.map(s=>s.h).filter(h=>h!=='robot'),'patiente','police','eric','pois2'];const R=[[0],[-1.35,1.35],[-2.1,-.7,.7,2.1],[-2.5,-1.25,0,1.25,2.5],[-2.9,-1.75,-.58,.58,1.75,2.9]];const gens=[];let i=0;
 R.forEach((r,q)=>r.forEach(x=>{const a=L[i++]&&acteur(L[i-1]);if(a){a.geste=null;a.humeur=null;place(a,x,q*.5,1.6-q*1.15,-x*.06,.82);gens.push(a)}}));
 await dors(700);$('stage').classList.remove('ferme');await dors(900);dire(null,DIVERS.compte);const d=$('dec');d.classList.add('on');
 for(let n=10;n>0;n--){d.innerHTML=`<b>${n}</b>`;son('cloche');gens[n%gens.length].geste_('saut',.8);await dors(1000)}
 d.innerHTML='<b class="mot">BONNE<br>ANNÉE<br>2027!</b>';son('finale');dire(null,DIVERS.annee);gens.forEach((a,k)=>a.geste_(['fete','danse','bye'][k%3],8.5));confettis(260);for(let n=0;n<14;n++){feu();if(n%4===0)confettis(90,Math.random()*1080,900);if(n===5)d.classList.remove('on');await dors(600)}
 d.innerHTML='';$('stage').classList.add('ferme');await dors(1000);gens.forEach(cache);$('stage').classList.remove('gala');chœur.forEach(a=>a.g.visible=true);file.forEach(p=>p.perso&&(p.perso.g.visible=true));tags.forEach(t=>t.e.style.visibility='');await joueSketch(sk,null)}

// ---- boucle du spectacle ----
let dernInv=Date.now();
async function regie(){for(;;){try{
 if(anim&&Date.now()>anim.fin){big(`Merci @${esc(anim.nom)}!`);anim=null;hud()}
 if(pause){await dors(300);continue}
 if(decAtt){const d=decAtt;decAtt=0;await decompte(d.par);continue}
 if(demandeSk||faits>=6||(Date.now()-tSk>150000/VITE)){const n=prochainSketch();await joueSketch(n.i,n.par);continue}
 if(file.length){await numero();dernInv=Date.now();continue}
 if(Date.now()-dernInv>11000/VITE){dernInv=Date.now();const s=SKETCHS[sk];hote.geste_(pick(['danse','fete','bye']),2);await dire(hote,pick(Math.random()<.5?s.intro:perso?INVITES.slice(0,4):INVITES),s.v)}
 await dors(200)}catch(e){console.error(e);occupe=false;if(cur&&cur.perso){otTag(cur.perso);detruis(cur.perso)}cur=null;$('stamp').classList.remove('on');$('stage').classList.remove('ferme');$('dec').classList.remove('on');await dors(500)}}}

// ---- événements TikTok ----
function cadeau(e){const n=Math.max(1,e.nouveaux||1);const c=Math.max(1,Number(e.coins)||1),tot=c*n,nom=String(e.nickname||e.user||'ami').slice(0,22),ok=!sale(nom);const aff=ok?esc(nom):'un ami';
 if(ok)S.dons[nom]=(S.dons[nom]||0)+tot;sauve();flashDon(c);
 const s=SKETCHS[sk];let m;
 if(c>=1000){anim={user:e.user,nom:ok?nom:'un ami',fin:Date.now()+180000};m=`🌌 @${aff}<br>ANIME LE BYE BYE!`;confettis(220);pluie(['⭐','🌌','🎤'],50);son('finale')}
 else if(c>=500){decAtt={par:ok?nom:'un ami'};m=`💸 @${aff}<br>OFFRE LE DÉCOMPTE!`;confettis(160);son('tada')}
 else if(c>=99){const la=coupe(e.user);m=`🕊️ COUPE-FILE!<br>@${aff}`+(la?'':'<br><span style="font-size:48px;color:#fff">écris ton message, tu passes tout de suite</span>');confettis(120);son('tada')}
 else if(c>=30){avance(e.user,10*n);pluie(s.p,60,1.3);m=`🍩 PLUIE DE ${esc(s.p[0])}${esc(s.p[1])}<br>@${aff} +${10*n}`;son('applaudir')}
 else if(c>=5){avance(e.user,3*n);pluie(['👏','🎉'],26);m=`👏 BRAVO @${aff}!<br>+${3*n} places`;son('applaudir')}
 else{avance(e.user,n);pluie(['🌹'],Math.min(40,6+n*2));m=`🌹 MERCI @${aff}!<br>+${n} place${n>1?'s':''}`;son('clochette')}
 if(AC&&R.son)sonDeDon(AC,bS);big(m,c>=99?3600:2000);if(c>=1000)dire(null,DIVERS.anime);else if(c>=99&&c<500)dire(null,perso?DIVERS.cadeau2:DIVERS.fanfare);else if(c>=5&&!enAtt)dire(null,!perso&&Math.random()<.5?DIVERS.cadeau1:DIVERS.cadeau2);if(hote)hote.geste_('fete',1.4);hud()}
function jaimes(e){const t=Number(e.totalLikeCount)||0;if(t>S.likes)S.likes=t;else if(!t)S.likes+=Number(e.likeCount)||1;if(S.likes>=S.but){const pas=S.but<10000?2000:5000;S.but=(Math.floor(S.likes/pas)+1)*pas;S.pas=pas;decAtt=decAtt||{par:null}}hud();sauve()}
function message(e){const t=propre(e.comment),c=clean(t),u=e.user||'visiteur';if(!t)return;
 if(anim&&u===anim.user&&/\b(bye|garde|jette|dehors|oui|non)\b/.test(c)){verdictForce=/garde|oui/.test(c)?'garde':'bye';return}
 const m=c.match(/^(?:sketch\s*)?(\d{1,2})\s*[!.]*$/);if(m){const i=+m[1];if(i>=1&&i<=SKETCHS.length){if(votants[u])votes[votants[u]]--;if(!votes[votants[u]])delete votes[votants[u]];votants[u]=i;votes[i]=(votes[i]||0)+1;hud()}return}
 if(c.replace(/[^a-z0-9]/g,'').length<3||/^(allo|salut|bonjour|hey|yo|lol|mdr|haha+|wow|ok|oui|non|bonne annee)[ !.]*$/.test(c))return;ajoute(e,t)}
function recoit(e){if(e.user&&(bloque(e.user)||bloque(e.nickname||'')))return;
 if(e.type==='chat'){orch.chat();notes('🥄',2);message(e)}else if(e.type==='gift'){orch.cadeau(Number(e.coins)||1);notes(e.coins>=99?'🎺':'🪗',5);cadeau(e)}else if(e.type==='like'){orch.like(Number(e.likeCount)||1);notes('♪',Math.min(8,Number(e.likeCount)||1));jaimes(e)}
 else if(e.type==='follow'){orch.suivi();const n=String(e.nickname||e.user||'');avance(e.user,2);big(`⭐ @${sale(n)?'un ami':esc(n.slice(0,20))}<br>DANS LA TROUPE!`,1800);confettis(50);son('clochette')}
 else if(e.type==='share')avance(e.user,2)}
function commande(e){const k=e.command,v=e.value;
 if(k==='verdict')verdictForce=v;else if(k==='sketch')demandeSk={i:v==='suivant'?(sk+1)%SKETCHS.length:Math.max(0,Math.min(SKETCHS.length-1,v-1)),par:null};
 else if(k==='decompte')decAtt={par:null};else if(k==='pause'){pause=!pause;big(pause?'☕ PAUSE':'ON REPART!')}else if(k==='rien'){}
 else if(k==='but'){S.pas=Math.max(100,Number(v)||2000);S.but=S.likes+S.pas;hud();sauve()}
 else if(k==='bloquer'){const b=clean(String(v||'').replace(/^@/,'').trim());if(b.length>1){bloques.add(b);R.bloques=[...new Set([...R.bloques,b])];garderR();file=file.filter(p=>{const x=bloque(p.user)||bloque(p.nom);if(x&&p.perso){otTag(p.perso);detruis(p.perso)}return!x});if(cur&&(bloque(cur.user)||bloque(cur.nom)))verdictForce='saute';rangeFile()}}
 else if(k==='reset'){essai=true;localStorage.removeItem('bye-partie');location.reload()}}
// ---- rendu ----
let tP=performance.now();
function image(now){const reel=Math.min(.5,(now-tP)/1000),dt=Math.min(.05,reel),t=now/1000;tP=now;
 for(let i=anims.length-1;i>=0;i--){const a=anims[i];a.t+=reel/a.d;const k=Math.min(1,a.t);a.f(k);if(k>=1){anims.splice(i,1);a.r()}}
 file.slice(0,3).forEach(p=>{if(p.perso&&p.cible){const g=p.perso.g.position,dx=p.cible[0]-g.x,dz=p.cible[1]-g.z,d=Math.hypot(dx,dz);p.perso.marche=d>.08;if(d>.02){const q=Math.min(1,dt*3.2/Math.max(d,.01));g.x+=dx*q;g.z+=dz*q}}});
 const y=1.05*trOuv;trappe.scale.setScalar(Math.max(.001,trappe.scale.x+(y-trappe.scale.x)*Math.min(1,dt*12)));
 vus.forEach(a=>a.maj(t,dt));if(dec3&&dec3.visible){const V=dec3.userData.vol;if(V)V.forEach((s,i)=>{const c=(t*.35+i*.37)%5;s.position.y=.8+(i/6|0)*1.45+(c>3.6?(c-3.6)*5:0);s.rotation.z=c>3.6?(c-3.6)*3:0});dec3.traverse(o=>{if(o.userData.gyro)o.visible=Math.sin(t*7)*o.userData.gyro>-.2})}
 cam.position.x=Math.sin(t*.35)*.22;cam.position.y=2.45+Math.sin(t*.27)*.06;cam.lookAt(0,2.4,0);rd.render(sc,cam);
 for(const o of tags){o.a.g.getWorldPosition(v3);v3.y+=(o.a===hote||o.a===(cur&&cur.perso)?4.75:4.35)*o.a.g.scale.y;v3.project(cam);o.e.style.left=Math.max(110,Math.min(970,(v3.x+1)*540))+'px';o.e.style.top=Math.max(575,(1-v3.y)*960)+'px';o.e.style.display=o.a.g.visible?'':'none'}
 fx.clearRect(0,0,1080,1920);P=P.filter(p=>(p.l-=dt)>0&&p.y<1500);if(P.length>700)P.splice(0,P.length-700);fx.textAlign='center';fx.textBaseline='middle';
 for(const p of P){p.vy+=(p.g||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;fx.save();fx.globalAlpha=Math.min(1,p.l*2);fx.translate(p.x,p.y);fx.rotate(p.e?Math.sin(p.r)*.4:p.r);if(p.e){fx.font=`900 ${p.s}px NN,sans-serif`;if(p.e==='OUI'){fx.lineWidth=10;fx.strokeStyle='#fff';fx.strokeText('OUI',0,0);fx.fillStyle='#2557d6'}else{fx.fillStyle=p.co||'#fff';if(p.co){fx.lineWidth=10;fx.strokeStyle='#17101c';fx.strokeText(p.e,0,0)}}fx.fillText(p.e,0,0)}else{fx.fillStyle=p.c;if(p.ro){fx.beginPath();fx.arc(0,0,p.s/2,0,7);fx.fill()}else fx.fillRect(-p.s/2,-p.s/4,p.s,p.s/2)}fx.restore()}
 requestAnimationFrame(image)}
window.BB={S,get orch(){return orch},get AC(){return AC},recoit,get file(){return file},get cur(){return cur},get sk(){return sk},get occupe(){return occupe},get nbPersos(){return vus.size},rd};
carte(null);hud();decor('theatre');hote=acteur('maire');place(hote,0,0,1,0);requestAnimationFrame(image);
SKETCHS.forEach((s,i)=>setTimeout(()=>{acteur(s.h);if(!vus.has(troupe[s.h]))troupe[s.h].g.visible=false},200+i*60));
for(const k of['patiente','police','eric','pois2'])setTimeout(()=>{acteur(k);if(!vus.has(troupe[k]))troupe[k].g.visible=false},1300);

// ---- départ, réglages et live ----
let parti=false,live=new Live(recoit,(c,t)=>{$('dot').className=c;$('etat-tk').textContent=t}),veille=null;const brancher=()=>live.branche(CFG);
async function allume(){try{if(navigator.wakeLock&&!veille){veille=await navigator.wakeLock.request('screen');veille.addEventListener('release',()=>{veille=null})}}catch{}}
document.addEventListener('visibilitychange',()=>{if(!parti)return;if(document.hidden){sauve();try{speechSynthesis.cancel()}catch{}return}allume();reveille();if(!essai&&CFG.key&&live.coupe)brancher()});
addEventListener('pagehide',sauve);$('stage').addEventListener('pointerdown',()=>{if(parti){reveille();allume()}});
const compte=v=>v.trim().replace(/^@/,'').replace(/^.*tiktok\.com\/@/,'').split(/[/?]/)[0];
const ouvrir=o=>{$('panneau').hidden=!o;if(o)boutons()};$('gear').onclick=()=>ouvrir($('panneau').hidden);$('bFermer').onclick=()=>ouvrir(false);
function boutons(){const t=(id,n,v)=>{$(id).textContent=n+(v?' : oui':' : non');$(id).classList.toggle('actif',!!v)};t('bVoix','Voix',R.voix);t('bLit','Lire le chat',R.lecture);t('bMusique','Musique',R.musique);t('bSon','Bruits',R.son);$('bPause').textContent=pause?'Repartir':'Pause';$('pUser').value=CFG.user;$('pCle').value=CFG.key;$('pBut').value=S.pas||2000;
 const g=[cur,...file].filter(Boolean).slice(0,15),l=$('liste');l.textContent='';if(!g.length)l.textContent='Personne en ce moment.';g.forEach(p=>{const li=document.createElement('li'),s=document.createElement('span'),b=document.createElement('button');s.textContent='@'+p.nom+' : '+p.txt;b.textContent='Bloquer';b.onclick=()=>{commande({command:'bloquer',value:p.user});boutons()};li.append(s,b);l.append(li)})}
for(const[id,k]of[['bVoix','voix'],['bLit','lecture'],['bMusique','musique'],['bSon','son']])$(id).onclick=()=>{R[k]=!R[k];garderR();regle();ajusteMusique();boutons()};
$('bTour').onclick=()=>{R.tour=((R.tour||0)+90)%360;garderR();fit()};$('bPause').onclick=()=>{commande({command:'pause'});boutons()};
for(const[id,c,v]of[['bBye','verdict','bye'],['bGarde','verdict','garde'],['bSaute','verdict','saute'],['bDec','decompte'],['bSuiv','sketch','suivant']])$(id).onclick=()=>{commande({command:c,value:v});ouvrir(false)};
SKETCHS.forEach((s,i)=>{const o=document.createElement('option');o.value=i+1;o.textContent=i+1+' · '+s.t;$('pSk').append(o)});$('pSk').onchange=()=>{if($('pSk').value)commande({command:'sketch',value:+$('pSk').value});$('pSk').value='';ouvrir(false)};
$('bBut').onclick=()=>{commande({command:'but',value:+$('pBut').value});ouvrir(false)};let sur=0;$('bNeuf').onclick=()=>{if(Date.now()-sur<4000)return commande({command:'reset'});sur=Date.now();$('bNeuf').textContent='Touche encore pour effacer';setTimeout(()=>$('bNeuf').textContent='Remettre à zéro',4000)};
const PHRASES=['mon ex','les cônes oranges','ma job de nuit','le prix de l\'épicerie','les lundis matin','je garde la poutine','mes bas pas pareils','l\'hiver de huit mois','les nids-de-poule','mon réveil de 6 h'],NOMS=['Mimi','Kev','LéaTremblay','jo_hockey','TiGuy','Zoé','MaudeB','Sam','Noah','Alexe'];let nf2=0;
const faux=()=>{const i=nf2++;recoit({type:'chat',user:'test-'+i,nickname:NOMS[i%10]+' TEST',comment:PHRASES[(i*3)%10]})},dernier=()=>({user:'test-'+Math.max(0,nf2-1),nickname:NOMS[Math.max(0,nf2-1)%10]+' TEST'});
for(const[n,f]of[['💬 Message',faux],['❤️ 15 j\'aime',()=>recoit({type:'like',likeCount:15,user:'t'})],['🌹 1',()=>recoit({type:'gift',coins:1,...dernier()})],['🍩 30',()=>recoit({type:'gift',coins:30,...dernier()})],['🕊️ 99',()=>recoit({type:'gift',coins:99,...dernier()})],['💸 500',()=>recoit({type:'gift',coins:500,...dernier()})],['🌌 1000',()=>recoit({type:'gift',coins:1000,...dernier()})]]){const b=document.createElement('button');b.textContent=n;b.onclick=()=>{f();boutons()};$('essais').append(b)}
$('bReco').onclick=()=>{CFG.user=compte($('pUser').value)||CFG.user;CFG.key=$('pCle').value.trim();ecrire('stfolie-conn',CFG);if(essai)return location.assign(location.pathname);brancher();ouvrir(false)};
const SONS=brancheSons({contexte:()=>{reveille();return AC},essaie:i=>{reveille();sonDeDon(AC,bS,i)}}),MUS=brancheMusique({SON:MA,reveille,choisie:()=>{R.musique=true;garderR();if(parti)boutons()},revenue:"L'orchestre du chat est revenu."});
$('dUser').value=CFG.user;if(CFG.key){$('dCle').value=CFG.key;$('cle-note').textContent='Ta clé est déjà là.'}if(navigator.standalone||matchMedia('(display-mode: standalone)').matches)$('installer').remove();
await new Promise(ok=>{const go=d=>{parti=true;essai=d;reveille();MUS.reprend();SONS.reprend();allume();$('depart').remove();ok()};
 $('dGo').onclick=()=>{CFG.user=compte($('dUser').value)||CFG.user;CFG.key=$('dCle').value.trim();ecrire('stfolie-conn',CFG);go(false);brancher();if(!CFG.key)ouvrir(true)};
 $('dDemo').onclick=()=>{go(true);Object.assign(S,{bye:0,garde:0,no:0,likes:0,but:2000,pas:2000,dons:{}});$('etat-tk').textContent="Essai : du faux monde, rien n'est branché.";for(let i=0;i<4;i++)faux();setInterval(()=>{if(file.length<4)faux();recoit({type:'like',likeCount:8+Math.random()*14|0,user:'t'});if(Math.random()<.12)recoit({type:'gift',coins:pick([1,1,1,5,30,99]),...dernier()})},3200)}});
await dors(300);hote.geste_('bye',3);await dire(hote,DIVERS.bienvenue);await joueSketch(Number(Q.get('sketch')||1)-1,null);regie();
})();
