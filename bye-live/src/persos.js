// Persos en blocs + décors du Bye bye version Saint-Tabarnouche
(function(){
const T=THREE,C=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
const mats={};const mat=(c,o)=>{const k=c+(o?JSON.stringify(o):'');return mats[k]||(mats[k]=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.62},o)))};
const geos={};
function rgeo(w,h,d,r=.08){const k=[w,h,d,r].join();if(geos[k])return geos[k];const s=4,g=new T.BoxGeometry(w,h,d,s,s,s),p=g.attributes.position,n=g.attributes.normal,v=new T.Vector3(),q=new T.Vector3(),u=g.attributes.uv;
 r=Math.min(r,w/2,h/2,d/2);const snap=(x,l)=>{const t=x/l*2;return Math.abs(t)<.01?0:Math.abs(t)>.99?x:Math.sign(t)*(l/2-r)};
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.set(snap(v.x,w),snap(v.y,h),snap(v.z,d));q.set(Math.max(-w/2+r,Math.min(w/2-r,v.x)),Math.max(-h/2+r,Math.min(h/2-r,v.y)),Math.max(-d/2+r,Math.min(d/2-r,v.z)));
  const e=v.clone().sub(q);const a=n.getX(i),b=n.getY(i),c=n.getZ(i);
  const U=Math.abs(a)>.5?-Math.sign(a)*v.z/d:v.x/w*(Math.abs(c)>.5?Math.sign(c):1),V=Math.abs(b)>.5?-Math.sign(b)*v.z/d:v.y/h;u.setXY(i,U+.5,V+.5);
  if(e.lengthSq()<1e-9)e.set(a,b,c);e.normalize();p.setXYZ(i,q.x+e.x*r,q.y+e.y*r,q.z+e.z*r);n.setXYZ(i,e.x,e.y,e.z)}
 return geos[k]=g}
function bx(P,w,h,d,x,y,z,m,r){const o=new T.Mesh(rgeo(w,h,d,r),typeof m==='string'?mat(m):m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;P.add(o);return o}
function sph(P,r,x,y,z,m){const o=new T.Mesh(geos['s'+r]||(geos['s'+r]=new T.SphereGeometry(r,14,10)),typeof m==='string'?mat(m):m);o.position.set(x,y,z);o.castShadow=true;P.add(o);return o}
function cyl(P,a,b,h,x,y,z,m,n=18){const k='c'+[a,b,h,n];const o=new T.Mesh(geos[k]||(geos[k]=new T.CylinderGeometry(a,b,h,n)),typeof m==='string'?mat(m):m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;P.add(o);return o}
function tor(P,R,r,x,y,z,m,arc=Math.PI*2){const o=new T.Mesh(new T.TorusGeometry(R,r,10,30,arc),typeof m==='string'?mat(m):m);o.position.set(x,y,z);o.castShadow=true;P.add(o);return o}

// ---- visages ----
const faces={};
function face(skin,k,o={}){const key=[skin,k,o.cils,o.masque,o.oeil,o.fache].join();if(faces[key])return faces[key];
 return faces[key]=new T.MeshStandardMaterial({roughness:.62,map:C(256,256,(g)=>{g.fillStyle=skin;g.fillRect(0,0,256,256);
 if(o.masque){g.fillStyle='#22242b';g.beginPath();g.roundRect(34,78,188,76,34);g.fill()}
 for(const s of[-1,1]){const x=128+s*50,y=116;
  if(k==='ferme'||k==='rire'){g.strokeStyle=o.masque?'#fff':'#2a1a14';g.lineWidth=7;g.lineCap='round';g.beginPath();k==='rire'?g.arc(x,y+10,18,Math.PI*1.12,Math.PI*1.88):g.arc(x,y-6,18,Math.PI*.12,Math.PI*.88);g.stroke()}
  else{g.fillStyle='#fff';g.beginPath();g.ellipse(x,y,21,25,0,0,7);g.fill();g.fillStyle=o.oeil||'#6b3f1e';g.beginPath();g.arc(x,y+2,15,0,7);g.fill();g.fillStyle='#141013';g.beginPath();g.arc(x,y+2,8,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+6,y-5,5,0,7);g.fill();
   g.strokeStyle='#2a1a14';g.lineWidth=6;g.lineCap='round';g.beginPath();g.ellipse(x,y,22,26,0,Math.PI*1.05,Math.PI*1.95);g.stroke();
   if(o.cils)for(let i=0;i<3;i++){g.lineWidth=4;g.beginPath();g.moveTo(x+s*(12+i*5),y-22+i*6);g.lineTo(x+s*(20+i*7),y-34+i*9);g.stroke()}}
  if(!o.masque){g.strokeStyle='#4a2d1c';g.lineWidth=8;g.lineCap='round';g.beginPath();const f=o.fache||k==='fache';g.moveTo(x-s*20,y-(f?26:42));g.lineTo(x+s*20,y-(f?46:40));g.stroke()}}
 g.fillStyle='#7c2230';g.strokeStyle='#5d1c26';g.lineWidth=7;g.lineCap='round';
 if(k==='parle'){g.beginPath();g.ellipse(128,202,24,22,0,0,7);g.fill();g.fillStyle='#ff8d8d';g.beginPath();g.ellipse(128,213,13,8,0,0,7);g.fill()}
 else if(k==='rire'){g.beginPath();g.arc(128,186,32,0,Math.PI);g.fill();g.fillStyle='#fff';g.fillRect(104,186,48,9)}
 else if(k==='fache'){g.beginPath();g.moveTo(104,206);g.lineTo(152,206);g.stroke()}
 else{g.beginPath();g.arc(128,178,24,.18*Math.PI,.82*Math.PI);g.stroke()}})})}

const or=()=>mat('#ffc62e',{roughness:.3,metalness:.35});
const torse=f=>new T.MeshStandardMaterial({roughness:.65,map:C(256,256,f)});
const ecrit=(g,t,x,y,s,c,w=230)=>{g.fillStyle=c;g.font=`900 ${s}px NN`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y,w)};
function complet(base,cravate,plus){return torse(g=>{g.fillStyle=base;g.fillRect(0,0,256,256);g.fillStyle='#fff';g.beginPath();g.moveTo(84,0);g.lineTo(172,0);g.lineTo(128,150);g.fill();g.fillStyle=cravate;g.beginPath();g.moveTo(114,0);g.lineTo(142,0);g.lineTo(138,30);g.lineTo(148,112);g.lineTo(128,140);g.lineTo(108,112);g.lineTo(118,30);g.fill();g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=5;g.beginPath();g.moveTo(84,0);g.lineTo(128,150);g.lineTo(172,0);g.moveTo(128,150);g.lineTo(128,256);g.stroke();plus&&plus(g)})}

// ---- perso ----
function perso(o){
 const g=new T.Group(),corps=new T.Group(),skin=o.peau||'#f1c49b',sm=mat(skin),top=mat(o.haut||'#2f6fe0'),bas=mat(o.bas||'#2b2f45');g.add(corps);
 const J=[-1,1].map(s=>{const j=new T.Group();j.position.set(s*.33,1.25,0);corps.add(j);if(!o.robe){bx(j,.56,1.15,.58,0,-.52,0,bas);bx(j,.58,.24,.74,0,-1.13,.07,o.souliers||'#1d1d24')}return j});
 const torso=bx(corps,1.3,1.42,.78,0,1.92,0,top,.12);if(o.devant)torso.material=[top,top,top,top,o.devant,top];
 const B=[-1,1].map(s=>{const b=new T.Group();b.position.set(s*.68,2.48,0);corps.add(b);bx(b,.5,.78,.54,s*.2,-.3,0,o.manches?mat(o.manches):top,.12);bx(b,.5,.62,.54,s*.2,-.88,0,o.bras?sm:(o.manches?mat(o.manches):top),.12);bx(b,.54,.4,.58,s*.2,-1.3,0,o.gants?mat(o.gants):sm,.14);b.rotation.z=s*.1;return b});
 const T0=new T.Group();T0.position.set(0,2.66,0);corps.add(T0);
 const fo={cils:o.cils,masque:o.masque,oeil:o.oeil,fache:o.fache};
 const F={n:face(skin,'content',fo),p:face(skin,'parle',fo),f:face(skin,'ferme',fo),r:face(skin,'rire',fo),x:face(skin,'fache',fo)};
 const tete=bx(T0,1.28,1.2,1.12,0,.62,0,[sm,sm,sm,sm,F.n,sm],.16);
 const H=o.cheveux;if(H&&o.coupe!=='rien'){bx(T0,1.36,.34,1.2,0,1.2,-.02,H,.14);bx(T0,1.36,.9,.3,0,.82,-.5,H,.12);for(const s of[-1,1])bx(T0,.16,o.coupe==='long'?1.25:.42,.75,s*.64,o.coupe==='long'?.62:1,-.18,H,.07);bx(T0,1.1,.2,.2,-.1,1.12,.54,H,.09)}
 if(o.coupe==='frise')for(let i=0;i<12;i++)sph(T0,.23,Math.cos(i*2.4)*.5,1.3+(i%3)*.07,Math.sin(i*2.4)*.42,H);
 if(o.moustache){for(const s of[-1,1]){const m=bx(T0,.34,.15,.14,s*.15,.37,.6,o.moustache,.06);m.rotation.z=-s*.18}}
 if(o.barbe){bx(T0,1.3,.24,.2,0,.06,.5,o.barbe,.09);for(const s of[-1,1])bx(T0,.14,.5,.7,s*.62,.2,.14,o.barbe,.06)}
 const api={g,corps,J,B,T0,tete,F,o,t0:Math.random()*9,parle:0,geste:null,gT:0,saute:0,
  geste_(k,d=1.6){this.geste=k;this.gT=d}};
 o.plus&&o.plus(api,T0,corps);
 api.maj=(t,dt)=>{const s=t+api.t0;api.gT-=dt;if(api.gT<=0)api.geste=null;api.parle=Math.max(0,api.parle-dt);
  const k=api.geste,m=Math.sin;corps.position.y=Math.abs(m(s*2.2))*.03+(k==='fete'?Math.abs(m(s*8))*.45:0)+(k==='saut'?Math.abs(m(s*7))*.25:0);corps.rotation.z=m(s*1.3)*.015+(k==='danse'?m(s*7)*.12:0);
  let a=[-.12+m(s*1.7)*.05,.12-m(s*1.7)*.05],x=[0,0];
  if(k==='fete'){a=[-2.6+m(s*9)*.2,2.6-m(s*9)*.2]}else if(k==='bye'){a=[-.2,2.55+m(s*11)*.35]}else if(k==='danse'){a=[-1.1+m(s*7)*.7,1.1+m(s*7)*.7]}else if(k==='pense'){x=[0,-1.9];a=[-.15,-.25]}else if(k==='non'){x=[-1.4,-1.4];a=[.35+m(s*9)*.2,-.35-m(s*9)*.2]}else if(k==='saut'){a=[-2.2,2.2]}
  else if(api.parle>0){x=[-.5-m(s*6)*.3,-.7+m(s*5)*.35];a=[-.3,.35]}
  for(let i=0;i<2;i++){B[i].rotation.z+=(a[i]-B[i].rotation.z)*Math.min(1,dt*9);B[i].rotation.x+=(x[i]-B[i].rotation.x)*Math.min(1,dt*9)}
  T0.rotation.z=(k==='non'?0:m(s*1.9)*.04)+(api.parle>0?m(s*8)*.04:0);T0.rotation.y=(k==='non'?m(s*10)*.35:m(s*.7)*.1);T0.rotation.x=k==='pense'?.12:0;
  const marche=api.marche?m(s*11)*.6:0;J[0].rotation.x=marche;J[1].rotation.x=-marche;if(api.marche){B[0].rotation.x=-marche;B[1].rotation.x=marche}
  const f=api.humeur||(api.parle>0?(m(s*19)>0?F.p:F.n):k==='fete'||k==='bye'||k==='danse'?F.r:(s%4.1)<.13?F.f:F.n);if(tete.material[4]!==f)tete.material[4]=f;api.anim&&api.anim(s,dt)};
 g.traverse(x=>{if(x.isMesh)x.frustumCulled=false});return api}
// accessoires
const acc={
 chaine(P,t){const c=tor(P,.42,.07,0,2.42,.3,or());c.rotation.x=-.25;c.scale.y=1.15;if(t){const m=cyl(P,.24,.24,.08,0,1.88,.47,new T.MeshStandardMaterial({color:'#ffc62e',roughness:.3}));m.rotation.x=Math.PI/2}},
 lunettes(T0){for(const s of[-1,1])tor(T0,.2,.03,s*.25,.68,.6,or())},
 echarpe(P,txt='MAIRE'){const m=new T.Mesh(new T.PlaneGeometry(1.75,.3),new T.MeshStandardMaterial({map:C(512,88,g=>{g.fillStyle='#d3232f';g.fillRect(0,0,512,88);g.fillStyle='#fff';g.fillRect(0,5,512,6);g.fillRect(0,77,512,6);ecrit(g,txt,300,46,54,'#fff')}),side:2}));m.position.set(0,1.93,.41);m.rotation.z=-.78;P.add(m)},
 noeud(P){for(const s of[-1,1])bx(P,.22,.2,.1,s*.14,2.46,.44,'#14141a',.04);bx(P,.1,.12,.12,0,2.46,.46,'#14141a',.03)},
 tuque(T0,c,p='#fff'){bx(T0,1.36,.5,1.2,0,1.34,0,c,.18);bx(T0,1.42,.26,1.26,0,1.1,0,p,.1);sph(T0,.24,0,1.72,0,p)},
 aureole(T0){const a=tor(T0,.5,.06,0,1.75,0,mat('#ffe27a',{emissive:'#ffcf3a',emissiveIntensity:.8}));a.rotation.x=Math.PI/2;return a},
 perles(P){for(let i=0;i<9;i++){const a=Math.PI*(1.1+i*.1);sph(P,.09,Math.cos(a)*.5,2.55+Math.sin(a)*.25,.42,'#fff')}},
 jupe(P,c){cyl(P,.62,1.02,1.35,0,.72,0,c,20)}
};
const mairePlus=(a,T0,P)=>{acc.echarpe(P);acc.noeud(P)};
const tux=torse(g=>{g.fillStyle='#c41f2c';g.fillRect(0,0,256,256);g.fillStyle='#fff';g.beginPath();g.moveTo(76,0);g.lineTo(180,0);g.lineTo(128,130);g.fill()});
const CAST={
 maire:()=>perso({cheveux:'#5d3420',moustache:'#5d3420',haut:'#c41f2c',devant:tux,bas:'#16161c',oeil:'#3d8a4f',plus:mairePlus}),
 meme:()=>perso({peau:'#f4d0ae',cheveux:'#f4f4f4',cils:1,haut:'#8a2fd0',bras:1,bas:'#37284f',souliers:'#eee',devant:torse(g=>{g.fillStyle='#8a2fd0';g.fillRect(0,0,256,256);ecrit(g,'GYM',128,92,70,'#fff');ecrit(g,'MÉMÉ',128,164,74,'#ffd23f')}),plus(a,T0){sph(T0,.42,0,1.7,-.1,'#f4f4f4');bx(T0,1.42,.18,1.26,0,1.02,0,'#ff6fb0',.08);acc.lunettes(T0);for(const b of a.B){const s=b.position.x<0?-1:1;const h=cyl(b,.06,.06,1,s*.2,-1.32,.3,'#999');h.rotation.z=Math.PI/2;for(const k of[-1,1]){const p=cyl(b,.24,.24,.18,s*.2+k*.45,-1.32,.3,'#2b2b35');p.rotation.z=Math.PI/2}}}}),
 bad:()=>perso({peau:'#cf9a6b',cheveux:'#1c1513',moustache:'#1c1513',barbe:'#1c1513',haut:'#fafafa',bas:'#f4f4f4',souliers:'#fff',devant:torse(g=>{g.fillStyle='#fafafa';g.fillRect(0,0,256,256);ecrit(g,'26',128,160,130,'#1c2f6b')}),plus(a,T0,P){acc.chaine(P,1);cyl(T0,1.25,1.25,.1,0,1.3,0,'#e3c16a',30);cyl(T0,.62,.7,.45,0,1.55,0,'#e9ca78',24);cyl(T0,.71,.71,.14,0,1.42,0,'#1c1513',24)}}),
 celine:()=>perso({peau:'#f7d9bd',cheveux:'#d8943c',coupe:'long',cils:1,robe:1,haut:'#fffaf0',gants:'#f7d9bd',devant:torse(g=>{g.fillStyle='#fffaf0';g.fillRect(0,0,256,256);g.fillStyle='#ffd23f';for(let i=0;i<26;i++){g.beginPath();g.arc((i*67)%256,(i*43)%256,8,0,7);g.fill()}}),plus(a,T0,P){acc.jupe(P,'#fffaf0');for(let i=0;i<30;i++){const t=i*2.4;sph(P,.2+(i%3)*.05,Math.cos(t)*(.78+(i%4)*.07),2.42+((i*7)%5)*.09,Math.sin(t)*.52+.05,i%3?'#fffdf6':'#f5e7c4')}}}),
 pspp:()=>perso({cheveux:'#241a17',haut:'#2447b8',bas:'#1f3a96',devant:complet('#2447b8','#6cb8f2',g=>ecrit(g,'⚜',206,60,46,'#ffd23f')),plus(a){const p=new T.Group();p.position.set(.2,-1.3,.3);a.B[1].add(p);cyl(p,.05,.05,1.5,0,.55,0,'#8a5a32');pancarte(p,'OUI',0,1.5,0,1.25,.75,'#2557d6','#fff')}}),
 tijust:()=>perso({cheveux:'#33221a',coupe:'frise',haut:'#26305c',bas:'#1f284d',souliers:'#ff5d8f',devant:complet('#26305c','#d3232f',g=>ecrit(g,'🍁',206,62,40,'#d3232f'))}),
 doc:()=>perso({cheveux:'#5d3420',barbe:'#5d3420',haut:'#fbfbfb',bas:'#2f9fb5',devant:torse(g=>{g.fillStyle='#fbfbfb';g.fillRect(0,0,256,256);g.fillStyle='#57c3d4';g.beginPath();g.moveTo(80,0);g.lineTo(176,0);g.lineTo(128,110);g.fill();g.strokeStyle='#333';g.lineWidth=9;g.beginPath();g.arc(128,40,58,.1*Math.PI,.9*Math.PI);g.stroke();ecrit(g,'❤️',200,150,46,'#e33')})}),
 patiente:()=>perso({cheveux:'#7b452a',cils:1,haut:'#bfe5d8',bas:'#bfe5d8',devant:torse(g=>{g.fillStyle='#bfe5d8';g.fillRect(0,0,256,256);g.fillStyle='#57a892';for(let i=0;i<30;i++){g.beginPath();g.arc((i*53)%256,(i*71)%256,5,0,7);g.fill()}})}),
 enqueteur:()=>perso({peau:'#e0ae84',cheveux:'#8c6a4d',moustache:'#6d4a32',barbe:'#6d4a32',fache:1,haut:'#1d1e25',bas:'#16171d',devant:torse(g=>{g.fillStyle='#1d1e25';g.fillRect(0,0,256,256);g.fillStyle='#9a9ca6';g.beginPath();g.moveTo(80,0);g.lineTo(176,0);g.lineTo(150,256);g.lineTo(106,256);g.fill();ecrit(g,'🛡️',206,90,46,'#fff')})}),
 police:()=>perso({cheveux:'#3a2418',moustache:'#3a2418',haut:'#2757c9',bas:'#1b2550',devant:torse(g=>{g.fillStyle='#2757c9';g.fillRect(0,0,256,256);ecrit(g,'POLICE',128,110,56,'#fff')}),plus(a,T0){bx(T0,1.44,.34,1.26,0,1.36,0,'#161d3a',.12);bx(T0,1.3,.08,.5,0,1.2,.72,'#0e1226',.03);sph(T0,.1,0,1.4,.66,or())}}),
 bruno:()=>perso({cheveux:'#54301e',barbe:'#54301e',moustache:'#54301e',haut:'#1f5f7d',bas:'#1b1c24',devant:complet('#1f5f7d','#1f5f7d'),plus(a,T0,P){acc.chaine(P,1);micro(a.B[1])}}),
 eric:()=>perso({peau:'#e5b48a',cheveux:'#9a8672',fache:1,haut:'#1c3d9c',bas:'#16234f',devant:complet('#1c3d9c','#1c3d9c'),plus(a,T0,P){acc.chaine(P,1);micro(a.B[0],-1)}}),
 cheffe:()=>perso({peau:'#f6cfae',cheveux:'#d98a3a',cils:1,haut:'#2aa9dc',bas:'#232a4a',devant:torse(g=>{g.fillStyle='#2aa9dc';g.fillRect(0,0,256,256);g.fillStyle='#fff';g.beginPath();g.moveTo(70,0);g.lineTo(186,0);g.lineTo(128,190);g.fill()})}),
 raton:()=>perso({peau:'#9a9da6',haut:'#8b8e98',bras:0,gants:'#5c5f69',bas:'#8b8e98',souliers:'#4a4c55',masque:1,coupe:'rien',oeil:'#d0242f',devant:torse(g=>{g.fillStyle='#8b8e98';g.fillRect(0,0,256,256);g.fillStyle='#e6e7ec';g.beginPath();g.ellipse(128,140,78,104,0,0,7);g.fill()}),plus(a,T0,P){for(const s of[-1,1]){bx(T0,.36,.4,.24,s*.44,1.35,0,'#8b8e98',.1);bx(T0,.2,.22,.1,s*.44,1.34,.12,'#3a3c45',.04)}sph(T0,.1,0,.44,.62,'#17181d');const q=new T.Group();q.position.set(.7,.9,-.5);P.add(q);for(let i=0;i<5;i++)sph(q,.27,i*.17,i*.27,0,i%2?'#3a3c45':'#9a9da6');const f=new T.Mesh(new T.PlaneGeometry(.95,1.2),new T.MeshStandardMaterial({side:2,map:C(256,320,g=>{g.fillStyle='#fff';g.fillRect(0,0,256,320);ecrit(g,'TAXES',128,60,58,'#222');ecrit(g,'2027',128,120,44,'#555');ecrit(g,'+++ %',128,210,74,'#d3232f')})}));f.position.set(-.3,-1.3,.5);a.B[0].add(f)}}),
 robot:()=>{const a=CAST.maire();a.anim=s=>{const k=Math.sin(s*3.1)>.86;a.g.scale.x=k?1+Math.sin(s*90)*.07:1;a.T0.position.x=k?Math.sin(s*70)*.08:0};return a},
 jeanluc:()=>perso({peau:'#f3cba6',cheveux:'#f0f0f0',moustache:'#e9e9e9',haut:'#2a3350',bas:'#222a44',devant:complet('#2a3350','#c8323c'),plus(a,T0){acc.aureole(T0)}}),
 reine:()=>perso({peau:'#dfa97c',cheveux:'#2c1a14',coupe:'long',cils:1,robe:1,haut:'#f0a51e',devant:torse(g=>{g.fillStyle='#f0a51e';g.fillRect(0,0,256,256);g.fillStyle='#fff3c9';g.fillRect(104,0,48,256);ecrit(g,'KD',128,140,54,'#2557d6')}),plus(a,T0,P){acc.jupe(P,'#f0a51e');acc.perles(P);const c=new T.Mesh(new T.ConeGeometry(.5,1.15,22),mat('#ff7a1a'));c.position.y=1.9;T0.add(c);bx(T0,1.2,.1,1.1,0,1.36,0,'#ff7a1a',.04);cyl(T0,.3,.38,.2,0,1.85,0,'#fff')}}),
 pois:(n=1)=>perso({peau:n>0?'#fbfbfb':'#15151a',haut:n>0?'#15151a':'#fbfbfb',bas:n>0?'#fbfbfb':'#15151a',gants:n>0?'#15151a':'#fbfbfb',coupe:'rien',devant:torse(g=>{const a=n>0;g.fillStyle=a?'#15151a':'#fbfbfb';g.fillRect(0,0,256,256);g.fillStyle=a?'#fbfbfb':'#15151a';for(let y=0;y<5;y++)for(let x=0;x<5;x++){g.beginPath();g.arc(28+x*50+(y%2)*25,28+y*50,15,0,7);g.fill()}}),plus(a,T0){const A=n>0?'#15151a':'#fbfbfb';for(let i=0;i<11;i++)sph(T0,.13,Math.cos(i*2.4)*.6,1.1+(i%3)*.12,Math.sin(i*2.4)*.5,A);const z=new T.Mesh(new T.ConeGeometry(.17,1,14),mat(n>0?'#fbfbfb':'#15151a'));z.rotation.x=Math.PI/2;z.position.set(0,.55,1);T0.add(z);sph(T0,.12,0,.55,1.5,A);for(const s of[-1,1])sph(T0,.17,s*.3,1.38,0,A)}}),
 tarif:()=>perso({peau:'#f0a564',cheveux:'#f5cf5a',fache:1,haut:'#1f2c57',bas:'#1a2447',oeil:'#3c78c8',devant:complet('#1f2c57','#d3232f'),plus(a,T0){const m=bx(T0,1.3,.3,.7,.05,1.35,.38,'#f5cf5a',.14);m.rotation.z=.1;const p=new T.Group();p.position.set(.2,-1.35,.3);a.B[1].add(p);pancarte(p,'TARIF +25 %',0,.55,.05,1.4,.55,'#d3232f','#fff')}})
};
function micro(b,s=1){cyl(b,.07,.05,.55,s*.2,-1.3,.42,'#22232a').rotation.x=1.2;sph(b,.15,s*.2,-1.18,.72,'#8f939e')}
function pancarte(P,t,x,y,z,w,h,f='#c41f2c',c='#fff',bord='#fff'){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({side:2,toneMapped:false,map:C(Math.round(200*w),Math.round(200*h),(g,W,H)=>{g.fillStyle=bord;g.fillRect(0,0,W,H);g.fillStyle=f;g.fillRect(9,9,W-18,H-18);const L=t.split('\n');L.forEach((l,i)=>ecrit(g,l,W/2,H*(i+.54)/L.length,Math.min(H/L.length*.72,150),Array.isArray(c)?c[i]:c,W-40))})}));m.position.set(x,y,z);P.add(m);bx(P,w+.14,h+.14,.1,x,y,z-.07,'#7a3a12',.04);return m}
const PX=['#e2303a','#2a6fe0','#1f9d55','#f2a93b','#7b3fd0','#e85d9a','#18a3b8','#ff7a1a'];
function visiteur(nom){let h=7;for(const c of String(nom))h=(h*31+c.charCodeAt(0))>>>0;const p=(a,k)=>a[(h>>>k)%a.length];
 return perso({peau:p(['#f6d2b0','#eab98d','#cf9462','#9c6540','#6c4329'],2),cheveux:p(['#2a1b15','#5d3420','#a5662f','#e0b04c','#b9411f','#8c8f99'],5),coupe:p(['court','long','frise','court'],8),cils:(h>>>3)%2,haut:p(PX,11),bas:p(['#2b2f45','#3a2d55','#26423a','#4a3526'],14),plus(a,T0,P){const k=(h>>>17)%5;if(k===0)acc.tuque(T0,p(PX,20));if(k===1)acc.lunettes(T0);if(k===2){bx(T0,1.4,.36,1.24,0,1.3,0,p(PX,21),.16);bx(T0,1.1,.08,.55,0,1.16,.78,p(PX,21),.03)}if(k===3){bx(P,1.36,.28,.9,0,2.56,0,p(PX,19),.12)}}})}

// ---- décors ----
const mur=(P,c,z=-6)=>{const m=new T.Mesh(new T.PlaneGeometry(16,18),mat(c,{roughness:.9}));m.position.set(0,4,z);m.receiveShadow=true;P.add(m)};
const sol=(P,c,o)=>{const m=new T.Mesh(new T.PlaneGeometry(20,24),o||mat(c,{roughness:.85}));m.rotation.x=-Math.PI/2;m.position.set(0,0,0);m.receiveShadow=true;P.add(m)};
const ampoules=(P,x,y,z,w,h,n=34)=>{for(let i=0;i<n;i++){const t=i/n*2*(w+h);let X,Y;if(t<w){X=t-w/2;Y=h/2}else if(t<w+h){X=w/2;Y=h/2-(t-w)}else if(t<2*w+h){X=w/2-(t-w-h);Y=-h/2}else{X=-w/2;Y=-h/2+(t-2*w-h)}const b=sph(P,.09,x+X,y+Y,z,new T.MeshBasicMaterial({color:i%2?'#ffe27a':'#ff8fb5'}));b.castShadow=false}};
const rideau=(P,c='#c01f24',z=-6)=>{for(let i=0;i<22;i++)cyl(P,.42,.42,16,-8+i*.76,5,z,i%2?c:'#a3171d',12)};
const bois=()=>new T.MeshStandardMaterial({roughness:.7,map:(()=>{const t=C(512,512,g=>{for(let i=0;i<8;i++){g.fillStyle=['#a8693c','#b57443','#9d6036','#ad6e40'][i%4];g.fillRect(i*64,0,64,512);g.fillStyle='rgba(60,30,10,.5)';g.fillRect(i*64,0,3,512)}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,2);return t})()});
const canne=(P,x,z,h=3.6)=>{const g=new T.Group();g.position.set(x,0,z);P.add(g);for(let i=0;i<h*3;i++)cyl(g,.15,.15,.335,0,.17+i*.333,0,i%2?'#fff':'#e02b35',10);for(let i=0;i<9;i++){const a=Math.PI*i/8;const s=sph(g,.17,-.5+Math.cos(a)*.5,h+Math.sin(a)*.5,0,i%2?'#fff':'#e02b35')}};
const neige=(P)=>{for(let i=0;i<9;i++){const s=sph(P,1,-5+i*1.3,-.35,-4.6+(i%2)*.5,'#f5f9ff');s.scale.set(1.2,.9,1)}};
const nuage=(P,x,y,z,s=1)=>{for(let i=0;i<5;i++){const b=sph(P,.6,x+(i-2)*.55*s,y+Math.sin(i*1.7)*.2*s,z,mat('#ffffff',{roughness:1}));b.scale.setScalar(s*(1-Math.abs(i-2)*.16));b.castShadow=false}};
const DECOR={
 theatre(P){sol(P,0,bois());rideau(P);pancarte(P,'BYE BYE\nSAINT-T 2026',0,5.35,-5.3,4.8,1.9,'#1d2044',['#ffd23f','#fff']);ampoules(P,0,5.35,-5.2,5.1,2.2)},
 gym(P){mur(P,'#f7c12c');sol(P,'#3f7fc4');pancarte(P,'POUTINE PROTÉINÉE',0,5.5,-5.6,6,.95,'#1d2044','#ffd23f','#ff7ab0');for(const s of[-1,1])for(let k=0;k<2;k++){const x=s*(1.5+k*1.35),y=3.9;cyl(P,.55,.4,.55,x,y,-5.1,'#fff');for(let i=0;i<9;i++)bx(P,.13,.13,.6,x+Math.cos(i*2.3)*.3,y+.36+(i%3)*.1,-5.1+Math.sin(i*2.3)*.25,i%4?'#f0b53c':'#7a3f1a',.03).rotation.y=i}bx(P,6.4,.08,.08,0,3.6,-5.1,'#c8ccd6',.03)},
 cannes(P){mur(P,'#9cc8ee');sol(P,'#eef5ff');nuage(P,-2.4,6,-5.6);nuage(P,2.2,5.4,-5.7,.9);bx(P,5.4,3.6,.5,0,1.9,-5.5,'#6fa4dc',.1);pancarte(P,'SAINT-TABARNOUCHE',0,3.75,-5.1,4.4,.65,'#2557d6','#fff','#ffd23f');for(let i=0;i<7;i++)canne(P,-3+i*1.05,-4.4-(i%2)*.5,3.1+(i%3)*.5);neige(P)},
 motel(P){mur(P,'#8cc9f0');sol(P,'#73819a');bx(P,9,4.6,.5,0,2.3,-5.7,'#f4b79c',.05);bx(P,9.4,.25,1,0,4.65,-5.4,'#2aa79b',.06);for(let i=0;i<5;i++)for(const y of[.95,3.15]){bx(P,.62,1.35,.1,-3+i*1.5,y,-5.4,['#2a6fe0','#ffd23f','#e2303a','#2a6fe0','#ffd23f'][(i+(y>2?2:0))%5],.03);bx(P,.6,.6,.1,-2.25+i*1.5,y+.2,-5.4,'#eaf2c9',.03)}bx(P,9,.1,.1,0,2.75,-5,'#fff',.03);for(let i=0;i<19;i++)bx(P,.06,.6,.06,-4.3+i*.48,2.45,-5,'#fff',.02);pancarte(P,'MOTEL ST-T ⭐ et demie',0,5.6,-5.2,5.2,.85,'#c8281f','#ffe27a','#ffd23f');bx(P,1,1.9,.8,3,.95,-3.6,'#e9f1fb',.08);pancarte(P,'GLACE',3,1.5,-3.1,.85,.35,'#2a6fe0','#fff')},
 horloge(P){mur(P,'#1c2b5e');sol(P,'#5b6790');bx(P,4.6,9,.6,0,4,-5.6,'#d9bd94',.05);for(let i=0;i<40;i++)bx(P,.8,.32,.1,-1.8+(i%5)*.9+((i/5|0)%2)*.2,.4+(i/5|0)*.62,-5.28,'#c7a87c',.04);const c=cyl(P,1.15,1.15,.2,0,5.45,-5.1,or(),40);c.rotation.x=Math.PI/2;const f=cyl(P,.95,.95,.22,0,5.45,-5.06,'#fff3c4',40);f.rotation.x=Math.PI/2;for(let i=0;i<12;i++){const a=i/12*6.283;bx(P,.06,.17,.05,Math.sin(a)*.8,5.45+Math.cos(a)*.8,-4.92,'#3a2a14',.01).rotation.z=-a}bx(P,.09,.6,.05,-.06,5.72,-4.88,'#1b1420',.02).rotation.z=.15;bx(P,.07,.78,.05,0,5.82,-4.86,'#1b1420',.02);for(let i=0;i<9;i++){const p=new T.Group();p.position.set(-3.6+i*.9,2.3+(i%3)*.75,-4.2-(i%2)*.4);p.rotation.z=(i%3-1)*.12;P.add(p);pancarte(p,'OUI',0,0,0,1.15,.7,i%3?'#2557d6':'#fff',i%3?'#fff':'#2557d6','#fff');cyl(p,.05,.05,3,0,-1.7,-.1,'#8a5a32')}for(let i=0;i<20;i++)sph(P,.1,-5+i*.52,6.5-Math.sin(i*.33)*.5,-4.6,new T.MeshBasicMaterial({color:['#ffe27a','#8fe0c0','#ff9fb0'][i%3]})).castShadow=false},
 mode(P){mur(P,'#9a35e0');sol(P,'#eee6f7');pancarte(P,'MÉCHANT CHANGEMENT\nEN TABARNOUCHE',0,5.35,-5.5,5.7,1.5,'#f0569b','#fff','#ffd23f');for(const s of[-1,1]){bx(P,1.7,3.4,.2,s*2.9,1.9,-5,'#ffd23f',.06);bx(P,1.4,3,.22,s*2.9,1.9,-4.95,'#d6ecff',.05);for(let i=0;i<5;i++)for(const k of[-1,1])sph(P,.1,s*2.9+k*.78,.7+i*.62,-4.8,new T.MeshBasicMaterial({color:'#fff6cf'})).castShadow=false}},
 hopital(P){mur(P,'#cfe9e2');sol(P,'#eef4f6');pancarte(P,'BELLE-POUTINE',0,5.5,-5.5,5.2,1.05,'#f6b8c8','#fff','#fff');for(let i=0;i<14;i++){const s=new T.Group();s.position.set(-3.4+(i%7)*1.13,3+((i*5)%4)*.55,-5.7);P.add(s);coeur(s,.24)}bx(P,5.4,.7,1.9,0,.5,-3.4,'#dfe9ef',.15);bx(P,5.2,.35,1.8,0,1,-3.4,'#fff',.15)},
 police(P){mur(P,'#34363f');sol(P,'#44506e');pancarte(P,'ANTIGAGNE',0,5.4,-5.5,5.2,1.1,'#d9362b','#fff','#ff9a6b');bx(P,7.4,.16,1.4,0,1.5,-3.3,'#3f4b6b',.05);for(const s of[-1,1]){const l=sph(P,.25,s*2.9,4.2,-5,new T.MeshBasicMaterial({color:s>0?'#ff3540':'#3a7bff'}));l.userData.gyro=s;const h=bx(P,1.5,1.9,.08,s*2.5,3,-5.8,'#e8dfc6',.03);for(let i=0;i<4;i++)bx(P,.5,.55,.05,s*2.5+(i%2-.5)*.7,3+((i/2|0)-.5)*.8,-5.72,['#ff8a8a','#8ab8ff','#ffe27a','#a5e3a0'][i],.02)}},
 rap(P){mur(P,'#15204c');sol(P,'#1c2450');for(const s of[-1,1]){const m=new T.Mesh(new T.PlaneGeometry(4.2,13),mat(s<0?'#1da06d':'#2456d8',{roughness:.9}));m.position.set(s*2.1,4,-5.9);P.add(m);for(let i=0;i<5;i++)bx(P,.55,1.2+(i*7%5)*.45,.2,s*(.5+i*.75),.9+(i*7%5)*.2,-5.6,s<0?'#48c795':'#4b7bf0',.04);bx(P,1,2.2,.8,s*3,1.1,-3.8,'#16171d',.08);for(const y of[.65,1.55]){const c=cyl(P,.34,.34,.1,s*3,y,-3.36,'#4b4e5a',24);c.rotation.x=Math.PI/2}}pancarte(P,'BRUNO vs ÉRIC',0,5.4,-5.4,5,1.1,'#ff5a1f','#fff','#ffd23f')},
 sieges(P){mur(P,'#e9dcc3');sol(P,'#a98a66');pancarte(P,'0 SIÈGE',0,5.45,-5.5,3.8,1.15,'#1d2044','#ff8a66','#fff');P.userData.vol=[];for(let i=0;i<16;i++){const s=new T.Group();s.position.set(-3.5+(i%6)*1.4,.8+(i/6|0)*1.45,-4.5-(i%2)*.5);bx(s,.6,.14,.55,0,0,0,'#2456d8',.05);bx(s,.6,.7,.14,0,.38,-.25,'#2456d8',.05);bx(s,.5,.3,.45,0,-.2,0,'#6b3f22',.04);P.add(s);P.userData.vol.push(s)}},
 jardin(P){mur(P,'#9fd8f5');sol(P,'#7fcf6a');pancarte(P,'LE JARDIN DES TI-POUTS',0,5.75,-5.3,5.9,.8,'#ff9ac0','#fff6a8','#ffe27a');['#f0404a','#ff9a2e','#ffe14d','#4fc46a','#3d8df0','#8a55d8'].forEach((c,i)=>{tor(P,3.6-i*.3,.16,0,1.3,-5.6,c,Math.PI)});for(const s of[-1,1]){const g=new T.Group();g.position.set(s*3,2.5,-4.8);P.add(g);for(let i=0;i<7;i++)sph(g,.3,Math.cos(i*.9)*.5,Math.sin(i*.9)*.5,0,'#ffd23f');sph(g,.32,0,0,.1,'#a8571c');cyl(g,.07,.07,2.6,0,-1.5,-.1,'#2f9d4a')}},
 discours(P){DECOR.theatre(P);bx(P,1.9,1.35,.7,1.25,.67,1.05,'#a8602f',.06)},
 paradis(P){mur(P,'#fbeccb');sol(P,'#ffffff');pancarte(P,'PARADIS · attente : 3 h',0,5.5,-5.4,4.9,.8,'#fff6dc','#d79a1e','#ffcf4a');for(let i=0;i<15;i++){const x=-2.8+i*.4,h=2.7+Math.cos(x*.55)*1.1;cyl(P,.06,.06,h,x,h/2,-5,or(),8);sph(P,.12,x,h,-5,or())}bx(P,5.9,.1,.1,0,1.2,-5,or(),.03);bx(P,5.9,.1,.1,0,2.4,-5,or(),.03);for(const s of[-1,1]){cyl(P,.42,.42,4.6,s*3.25,2.3,-5,'#fff');sph(P,.5,s*3.25,4.9,-5,or())}for(let i=0;i<8;i++)nuage(P,-4+i*1.15,.15,-4.2+(i%2)*.5,.9)},
 royaume(P){mur(P,'#f6b24a');sol(P,'#565b66');bx(P,5.6,3.4,.6,0,1.7,-5.6,'#e8d9b8',.06);for(const s of[-1,1]){cyl(P,.8,.8,4.6,s*2.7,2.3,-5.4,'#eee0c2');const c=new T.Mesh(new T.ConeGeometry(1.05,1.5,24),mat('#ff7a1a'));c.position.set(s*2.7,5.3,-5.4);P.add(c)}pancarte(P,'ROYAUME DU KD',0,5.1,-4.9,3.9,.85,'#2557d6','#ffd23f','#ffd23f');for(let i=0;i<6;i++){const g=new T.Group();g.position.set(-3+i*1.2,0,-3.7-(i%2)*.5);P.add(g);const c=new T.Mesh(new T.ConeGeometry(.34,1.15,18),mat('#ff6a10'));c.position.y=.62;c.castShadow=true;g.add(c);cyl(g,.19,.24,.18,0,.66,0,'#fff');bx(g,.85,.08,.85,0,.05,0,'#ff6a10',.03)}for(const s of[-1,1]){const t=new T.Mesh(new T.CircleGeometry(.55,20),mat('#24262c'));t.rotation.x=-Math.PI/2;t.scale.x=1.5;t.position.set(s*1.4,.02,-2.4);P.add(t)}},
 pois(P){const m=new T.Mesh(new T.PlaneGeometry(16,18),new T.MeshStandardMaterial({map:(()=>{const t=C(128,128,g=>{g.fillStyle='#fff';g.fillRect(0,0,128,128);g.fillStyle='#15151a';for(const[x,y]of[[32,32],[96,96]]){g.beginPath();g.arc(x,y,21,0,7);g.fill()}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(9,10);return t})()}));m.position.set(0,4,-6);P.add(m);sol(P,'#e2303a');pancarte(P,'ANGINE DE POUTINE',0,5.45,-5.5,5.5,1,'#e2303a','#fff','#15151a');for(let i=0;i<3;i++){const t=cyl(P,.55,.55,.7,-1.1+i*1.1,.9+(i===1?.5:0),-3.8,i===1?'#15151a':'#e2303a',24);cyl(P,.57,.57,.06,-1.1+i*1.1,1.28+(i===1?.5:0),-3.8,'#fff',24)}},
 tarif(P){mur(P,'#a9cdf0');sol(P,'#8e97a8');pancarte(P,'DOUANE · TARIFS',0,5.45,-5.5,5,1,'#26305c','#fff','#d3232f');for(const s of[-1,1]){bx(P,1.9,2.9,1.2,s*2.9,1.45,-4.9,'#fff',.06);for(let i=0;i<3;i++)bx(P,1.94,.34,1.24,s*2.9,.5+i*.95,-4.9,'#d3232f',.04)}for(let i=0;i<8;i++)bx(P,.72,.26,.2,-2.6+i*.74,2.2,-4,i%2?'#fff':'#e2303a',.04)}
};
function coeur(P,s){const m=mat('#ff5d8f');for(const k of[-1,1]){const c=bx(P,s*1.1,s*1.9,s*.6,k*s*.38,0,0,m,s*.3);c.rotation.z=k*.78}}
window.PP={T,perso,visiteur,CAST,DECOR,C,ecrit,mat,bx,sph,cyl,tor};
})();
