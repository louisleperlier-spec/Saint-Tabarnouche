// La cabane à sucre de Pépère : dedans (le jeu) et dehors (la fenêtre du haut, quand Louis n'a pas mis sa vidéo).
const CABANE=(()=>{const{T,C,perso,mat,bx,sph,cyl,tor}=PP;
const chemise=C(256,256,g=>{g.fillStyle='#c4262e';g.fillRect(0,0,256,256);g.fillStyle='#1a1216aa';for(let i=0;i<4;i++){g.fillRect(i*64+16,0,30,256);g.fillRect(0,i*64+16,256,30)}});
const mc=new T.MeshStandardMaterial({map:chemise,roughness:.8});
function pepere(){
 const a=perso({peau:'#f0bd94',haut:'#c4262e',robe:1,coupe:'rien',moustache:'#f6f3ee',devant:new T.MeshStandardMaterial({roughness:.8,map:C(256,256,g=>{g.drawImage(chemise.image,0,0);g.fillStyle='#3b2a20';g.fillRect(44,0,26,256);g.fillRect(186,0,26,256);g.fillStyle='#ffc62e';g.fillRect(40,150,34,20);g.fillRect(182,150,34,20);g.fillStyle='#f4ead6';for(const y of[50,120,190]){g.beginPath();g.arc(128,y,9,0,7);g.fill()}})}),
 plus(a,T0,P){ // tuque, sourcils, barbe, lunettes
  bx(T0,1.38,.5,1.22,0,1.34,0,'#1f5fb8',.2);bx(T0,1.46,.28,1.3,0,1.08,0,'#f6f3ee',.12);sph(T0,.27,0,1.74,0,'#f6f3ee');
  for(const s of[-1,1]){const b=bx(T0,.4,.13,.14,s*.25,.98,.62,'#f6f3ee',.06);b.rotation.z=-s*.12;tor(T0,.21,.028,s*.25,.66,.6,mat('#d9a441',{roughness:.3,metalness:.4}));bx(T0,.14,.62,.72,s*.64,.34,.05,'#f6f3ee',.07)}
  bx(T0,.1,.03,.03,0,.68,.62,'#d9a441',.01);sph(T0,.13,0,.47,.63,'#e89a78');bx(T0,1.22,.26,.26,0,-.02,.5,'#f6f3ee',.12);bx(T0,.84,.3,.24,0,-.2,.5,'#f6f3ee',.12);
  // jambes assises
  for(const s of[-1,1]){bx(P,.56,.54,1.15,s*.34,1.28,.62,'#2f4668',.14);bx(P,.5,1.1,.5,s*.34,.72,1.06,'#2f4668',.12);bx(P,.54,.3,.84,s*.34,.14,1.2,'#7a4a24',.1);bx(P,.58,.16,.56,s*.34,.42,1.06,'#f4ead6',.06)}
  // la canne de sirop, dans sa main
  const k=new T.Group();k.position.set(-.2,-1.42,.42);a.B[0].add(k);cyl(k,.25,.25,.56,0,0,0,'#f5efe0',20);cyl(k,.255,.255,.3,0,0,0,'#c4262e',20);cyl(k,.23,.23,.04,0,.29,0,'#c9ccd2',20)}});
 a.J.forEach(j=>j.visible=false);a.B.forEach(b=>b.children.slice(0,2).forEach(m=>m.material=mc));a.corps.children.filter(m=>m.isMesh&&Array.isArray(m.material))[0].material=[mc,mc,mc,mc,a.o.devant,mc];return a}
function dedans(s){
 const bois=['#8a5630','#7d4c2a','#935d35'];for(let i=0;i<13;i++){const l=cyl(s,.36,.36,15,0,.2+i*.66,-3.6,bois[i%3],14);l.rotation.z=Math.PI/2}
 const sol=new T.Mesh(new T.PlaneGeometry(18,12),new T.MeshStandardMaterial({map:C(512,512,g=>{for(let i=0;i<8;i++){g.fillStyle=['#b27a48','#a56f40','#ba8350'][i%3];g.fillRect(i*64,0,62,512);g.fillStyle='#7d4f2b';g.fillRect(i*64+62,0,2,512)}}),roughness:.9}));sol.rotation.x=-Math.PI/2;sol.position.z=1;sol.receiveShadow=true;s.add(sol);
 const tapis=cyl(s,2.7,2.7,.06,0,.03,.9,'#c4262e',48);cyl(s,2.2,2.2,.07,0,.035,.9,'#f4ead6',48);cyl(s,1.8,1.8,.08,0,.04,.9,'#1f5fb8',48);tapis.receiveShadow=true;
 // fenêtre avec la neige dehors
 const f=new T.Group();f.position.set(-2.35,4.35,-3.15);s.add(f);bx(f,1.9,1.9,.14,0,0,0,'#5d371c',.05);bx(f,1.6,1.6,.16,0,0,.02,mat('#8fc3ee',{emissive:'#4c86c4',emissiveIntensity:.5}),.02);bx(f,1.6,.1,.22,0,0,.03,'#5d371c',.02);bx(f,.1,1.6,.22,0,0,.03,'#5d371c',.02);bx(f,1.66,.2,.24,0,-.74,.05,'#fff',.08);for(const q of[-1,1])bx(f,.46,2,.16,q*.92,0,.12,'#c4262e',.08);bx(f,2.5,.24,.2,0,1.06,.14,'#c4262e',.08);
 // poêle à bois
 const p=new T.Group();p.position.set(2.75,0,-1.5);s.add(p);bx(p,1.7,1.9,1.3,0,1.25,0,'#2a2c33',.14);bx(p,1.9,.16,1.5,0,2.26,0,'#3a3d46',.05);for(const q of[-1,1])bx(p,.16,.5,.9,q*.66,.24,0,'#2a2c33',.04);cyl(p,.24,.24,6,0,5,-.3,'#3a3d46',16);
 const feu=mat('#ff9a2e',{emissive:'#ff7a1a',emissiveIntensity:1.4});const porte=bx(p,1.05,.8,.1,0,1.35,.64,feu,.06);for(const q of[-.3,0,.3])bx(p,.06,.84,.06,q,1.35,.72,'#2a2c33',.02);const lum=new T.PointLight('#ff9a4a',14,9);lum.position.set(2.5,1.6,.3);s.add(lum);
 // chaudron sur le poêle
 cyl(p,.55,.45,.5,0,2.6,.1,'#c9ccd2',22);cyl(p,.5,.5,.03,0,2.84,.1,'#b5651d',22);
 // tablette et cannes de sirop
 bx(s,2.5,.14,.5,2.5,5.15,-3.05,'#5d371c',.04);for(let i=0;i<4;i++){const x=1.65+i*.57;cyl(s,.2,.2,.48,x,5.46,-3.02,'#f5efe0',18);cyl(s,.205,.205,.26,x,5.46,-3.02,i%2?'#1f5fb8':'#c4262e',18)}
 // la chaudière du public : elle se remplit
 const c=new T.Group();c.position.set(-2.55,0,.4);s.add(c);cyl(c,.5,.5,.14,0,1.02,0,'#7d4c2a',20);for(let i=0;i<3;i++){const a=i*2.1;cyl(c,.06,.06,1,Math.cos(a)*.32,.5,Math.sin(a)*.32,'#5d371c',8)}
 const seau=new T.Mesh(new T.CylinderGeometry(.48,.38,.78,24,1,true),mat('#c9ccd2',{side:2,roughness:.35,metalness:.3}));seau.position.set(0,1.48,0);seau.castShadow=true;c.add(seau);cyl(c,.38,.38,.04,0,1.12,0,'#a8abb3',24);tor(c,.48,.035,0,1.87,0,'#e6e8ec').rotation.x=Math.PI/2;tor(c,.47,.025,0,1.87,0,'#8b8e98',Math.PI);const sirop=cyl(c,.45,.38,.05,0,1.16,0,mat('#c8741d',{roughness:.15}),24);
 // chaise berçante + Pépère
 const ch=new T.Group();ch.position.set(0,0,.1);s.add(ch);const b='#6b3f1f';bx(ch,1.95,.2,1.6,0,.98,.15,b,.06);for(const q of[-1,1]){cyl(ch,.11,.13,3.3,q*.92,2.55,-.62,b,12);sph(ch,.18,q*.92,4.24,-.62,b);bx(ch,.26,.14,1.6,q*1.08,2.02,.15,b,.06);cyl(ch,.08,.08,1.05,q*1.08,1.5,.82,b,10);cyl(ch,.09,.09,.95,q*.86,.52,.75,b,10);cyl(ch,.09,.09,.95,q*.86,.52,-.45,b,10);const r=tor(ch,4,.09,q*.86,4.07,.1,b,.95);r.rotation.set(0,Math.PI/2,0);r.geometry.rotateZ(-Math.PI/2-.475)}
 for(let i=0;i<4;i++)bx(ch,1.8,.3,.12,0,1.75+i*.66,-.62,b,.05);const pep=pepere();pep.g.position.set(0,.02,.05);ch.add(pep.g);
 return{pep,ch,feu,lum,sirop,porte,niveau:k=>{sirop.position.y=1.16+.62*k;sirop.scale.set(1+.18*k,1,1+.18*k)}}}
function dehors(s){
 s.background=C(8,256,g=>{const d=g.createLinearGradient(0,0,0,256);d.addColorStop(0,'#0c1a44');d.addColorStop(.6,'#2b4f93');d.addColorStop(1,'#e79a6a');g.fillStyle=d;g.fillRect(0,0,8,256)});s.add(new T.HemisphereLight('#bcd2ff','#6f7fa8',1.7));const l=new T.DirectionalLight('#ffd9ae',1.6);l.position.set(6,5,6);s.add(l);
 const n=mat('#eef4ff');const so=bx(s,40,1,20,0,-.5,-2,n,.1);so.castShadow=false;for(const[x,z,r]of[[-7,-6,4],[2,-9,5],[9,-7,4]]){const m=sph(s,r,x,-r*.55,z,n);m.scale.y=.8}
 const k=new T.Group();k.position.set(1.7,0,-1);k.rotation.y=-.35;s.add(k);for(let i=0;i<5;i++)bx(k,3.4,.44,2.6,0,.25+i*.43,0,i%2?'#8a5630':'#7d4c2a',.16);for(const q of[-1,1]){const t=bx(k,2.3,.22,3.2,q*.95,2.85,0,'#c4262e',.06);t.rotation.z=-q*.62;const w=bx(k,2.3,.2,3.3,q*.95,3.02,0,'#fff',.09);w.rotation.z=-q*.62}
 bx(k,.8,1.35,.1,-.75,.72,1.33,'#4a2a14',.04);const v=mat('#ffd37a',{emissive:'#ffb43a',emissiveIntensity:1.1});bx(k,.85,.75,.1,.75,1.15,1.33,v,.03);bx(k,.07,.8,.14,.75,1.15,1.34,'#4a2a14',.02);bx(k,.5,1.2,.5,.9,3.5,-.4,'#8b8e98',.05);
 const arbre=(x,z,h)=>{cyl(s,.17,.26,h,x,h/2,z,'#6d5140',10);for(let i=0;i<5;i++){const b=cyl(s,.04,.09,1.5,x+(i%2?.5:-.5),h*.62+i*.42,z,'#6d5140',6);b.rotation.z=(i%2?-1:1)*.95}cyl(s,.2,.16,.36,x+.1,1.15,z+.3,'#c9ccd2',14);cyl(s,.22,.22,.05,x+.1,1.35,z+.3,'#c4262e',14)};arbre(-2.9,.4,4.6);arbre(-1.3,-2.4,5);arbre(-4.8,-2,5);arbre(4.6,.2,4.8);arbre(5.9,-3,5);
 const sap=(x,z,h)=>{for(let i=0;i<3;i++){const c=new T.Mesh(new T.ConeGeometry(h*.34-i*.22,h*.5,10),mat('#24603f'));c.position.set(x,h*.3+i*h*.24,z);s.add(c)}};sap(-6,-5,3.4);sap(-3.2,-6,3);sap(5.5,-6,3.6);
 const fum=[];for(let i=0;i<7;i++){const o=sph(s,.3,2.1,4,-1.5,mat('#e8ecf5',{transparent:true,opacity:.55}));o.castShadow=false;fum.push(o)}
 const N=240,p=new Float32Array(N*3);for(let i=0;i<N;i++){p[i*3]=Math.random()*16-8;p[i*3+1]=Math.random()*8;p[i*3+2]=Math.random()*9-4}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const nei=new T.Points(g,new T.PointsMaterial({color:'#fff',size:.09}));s.add(nei);
 return(t,dt)=>{fum.forEach((o,i)=>{const c=(t*.22+i/7)%1;o.position.set(2.55+Math.sin(t+i)*.12+c*1.1,4+c*2.3,-1.6);o.scale.setScalar(.6+c*1.7)});for(let i=0;i<N;i++){p[i*3+1]-=dt*(.7+(i%5)*.12);if(p[i*3+1]<0)p[i*3+1]=8}g.attributes.position.needsUpdate=true}}
return{dedans,dehors}})();
