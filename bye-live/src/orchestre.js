// L'ORCHESTRE DU CHAT : un reel original, joué par le live.
// J'aime = violon (1 j'aime, 1 note) · commentaires = cuillères · cadeaux = accordéon · gros cadeaux (99+) = fanfare · abonnement = cymbale
// Toutes les notes tombent sur le temps et dans l'accord : peu importe ce que le chat fait, ça sonne juste.
class Orchestre{
 constructor(ac,sortie){this.ac=ac;this.pas=.142;this.n=0;this.notes=0;this.fin={c:0,a:0,f:0};this.actif=true;this.jouees=0;this.t=this.h()+.1;
  if(ac){this.bus=ac.createGain();this.bus.gain.value=.8;const k=ac.createDynamicsCompressor();this.bus.connect(k);k.connect(sortie||ac.destination);const b=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.bruit=b}
  this.minuterie=setInterval(()=>this.avance(),40)}
 h(){return this.ac?this.ac.currentTime:performance.now()/1000}
 prolonge(k,s,max){const t=this.h();this.fin[k]=Math.min(t+max,Math.max(t,this.fin[k])+s)}
 like(n){this.notes=Math.min(160,this.notes+Math.max(1,Math.min(30,n||1)))}
 chat(){this.prolonge('c',5,25)}
 suivi(){this.cymb=true;this.prolonge('c',6,25);this.like(8)}
 cadeau(p){p=Math.max(1,p||1);this.prolonge('a',Math.min(40,8+p*.5),60);if(p>=99){this.prolonge('f',Math.min(60,20+p*.05),90);this.cymb=true;this.like(40)}}
 niveaux(){const t=this.h(),q=(k,m)=>Math.max(0,Math.min(1,(this.fin[k]-t)/m));return{v:Math.min(1,this.notes/40),c:q('c',20),a:q('a',40),f:q('f',40)}}
 volume(v){if(this.bus)this.bus.gain.setTargetAtTime(v,this.ac.currentTime,.12)}
 avance(){const t=this.h();if(this.t<t-.3){const s=Math.ceil((t-this.t)/this.pas);this.n+=s;this.t+=s*this.pas}
  while(this.t<t+.2){if(this.actif)this.temps(this.n,this.t);this.n++;this.t+=this.pas}}
 temps(n,t){const O=Orchestre,m=(n>>3)%16,s=n&7,ac=O.ACC[m],joue=k=>this.fin[k]>t,note=this.notes>0;
  if(this.cymb&&s===0){this.cymb=false;this.choc(t,.3,1.1,6500,'highpass')}
  if(note){const x=O.AIR[m][s];if(x){this.violon(t,x,this.notes>24?.3:.24);if(this.notes>60)this.violon(t,x-O.TIERCE[(x-62)%12],.15)}this.notes=Math.max(0,this.notes-(this.notes>80?2:1));this.jouees++}
  if(!this.ac)return;
  // le pied qui tape et la basse : toujours là, tout doucement
  if(s%4===0){this.pied(t,.34);this.basse(t,ac[0]-(s===4&&m%2?5:0),.3)}if(s===3||s===7)this.pied(t,.12);
  if(joue('c')){const v=[.3,.1,.2,.16][s&3];this.choc(t,v,.045,2900,'bandpass');this.choc(t+.012,v*.6,.03,4300,'bandpass');if(s===7)this.choc(t+this.pas/2,.16,.03,3600,'bandpass')}
  if(joue('a')&&(s===2||s===6||s===3))for(const x of ac)this.accordeon(t,x+12,s===3?.06:.1);
  if(joue('f')){if(s===0||s===3||s===6)for(const x of ac)this.cuivre(t,x+12,s===6?this.pas*1.7:this.pas*1.2,.075);if(s===4)this.choc(t,.3,.14,1900,'highpass')}}
 env(t,v,a,d){const g=this.ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0006,t+d);g.connect(this.bus);return g}
 osc(type,m,t,d,g,det=0){const o=this.ac.createOscillator();o.type=type;o.frequency.value=440*2**((m-69)/12);o.detune.value=det;o.connect(g);o.start(t);o.stop(t+d+.02);return o}
 filtre(type,f,q,g){const k=this.ac.createBiquadFilter();k.type=type;k.frequency.value=f;k.Q.value=q;k.connect(g);return k}
 violon(t,m,v){const d=this.pas*1.5,g=this.env(t,v,.018,d),k=this.filtre('lowpass',3400,1.2,g),c=this.filtre('peaking',1100,1,k);c.gain.value=5;const o=this.osc('sawtooth',m,t,d,c);o.detune.setValueAtTime(-35,t);o.detune.linearRampToValueAtTime(0,t+.03);this.osc('sawtooth',m,t,d,c,7)}
 accordeon(t,m,v){const d=this.pas*1.1,g=this.env(t,v,.02,d),k=this.filtre('lowpass',2600,.7,g);this.osc('square',m,t,d,k,-9);this.osc('sawtooth',m,t,d,k,10)}
 cuivre(t,m,d,v){const g=this.env(t,v,.025,d+.06),k=this.filtre('lowpass',700,1,g);k.frequency.setValueAtTime(700,t);k.frequency.linearRampToValueAtTime(2900,t+.06);this.osc('sawtooth',m,t,d+.06,k);this.osc('sawtooth',m,t,d+.06,k,6)}
 basse(t,m,v){const d=this.pas*2.6;this.osc('triangle',m-12,t,d,this.env(t,v,.01,d))}
 pied(t,v){const g=this.env(t,v,.003,.13),o=this.osc('sine',50,t,.13,g);o.frequency.setValueAtTime(190,t);o.frequency.exponentialRampToValueAtTime(70,t+.09);this.choc(t,v*.3,.03,1200,'bandpass')}
 choc(t,v,d,f,type){const s=this.ac.createBufferSource();s.buffer=this.bruit;s.connect(this.filtre(type,f,type==='bandpass'?3:.7,this.env(t,v,.002,d)));s.start(t,Math.random()*.1,d+.02);if(d>.4)s.loop=true}
}
{const D=[50,54,57],G=[43,47,50],A=[45,49,52],B=[47,50,54];
Orchestre.ACC=[D,D,G,A,D,G,A,D,B,G,D,A,B,G,A,D];
Orchestre.TIERCE=[5,4,3,3,4,3,3,5,4,4,3,4];
Orchestre.AIR=[[74,78,81,78,86,81,78,76],[74,78,81,83,81,78,76,74],[79,83,86,83,88,86,83,79],[81,85,88,85,83,81,79,76],[78,81,86,81,90,86,81,78],[79,83,81,79,78,79,83,86],[85,81,83,85,88,85,83,81],[86,81,78,76,74,74,74,0],
[83,86,90,86,83,86,85,83],[79,83,86,83,79,83,86,88],[90,86,81,86,90,91,90,86],[88,85,81,85,88,86,85,83],[83,86,90,86,95,90,86,83],[91,90,88,86,83,86,83,79],[81,83,85,86,88,90,91,88],[86,90,86,81,74,78,74,0]]}
