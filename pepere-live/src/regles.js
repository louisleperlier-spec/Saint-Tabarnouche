// Les règles, sans affichage : qui a la bonne réponse, combien de points, combien de temps.
const norme=s=>String(s||'').toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
// Une seule faute de frappe est pardonnée dans un mot de 5 lettres et plus.
function presque(a,b){if(a===b)return true;if(b.length<5||Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;let x=a.length,y=b.length;while(x>i&&y>i&&a[x-1]===b[y-1]){x--;y--}
 if(x-i<=1&&y-i<=1)return true;return x-i===2&&y-i===2&&a[i]===b[i+1]&&a[i+1]===b[i]}
function trouve(texte,d){const bons=[norme(d[1]),...(d[4]||[]).map(norme)],mots=norme(texte).split(' '),deja=norme(d[0]).split(' ');return mots.some(m=>bons.includes(m)||!deja.includes(m)&&presque(m,bons[0]))||bons.includes(mots.join(''))}
const points=(rang,mult=1)=>([10,8,6][rang]||4)*mult;
const duree=niveau=>Math.max(18,30-Math.floor((niveau-1)/4)*2);
// Les lettres données par les roses : jamais la dernière, pour qu'il reste une devinette.
function donneLettre(mot,vues,hasard=Math.random){const l=[...mot].map((_,i)=>i).filter(i=>!vues.has(i));if(l.length<2)return false;vues.add(l[hasard()*l.length|0]);return true}
