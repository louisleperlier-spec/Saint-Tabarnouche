// Tout ce que le grizzly dit. Chaque réplique a son fichier dans ../grizzly/voix/<id>.mp3.
// _o : il épargne ; _n : il mange. La durée du son (en secondes) est écrite par voix.py.
import DUREES from './durees.json' with { type: 'json' };
const R = {
  miel_o: "Du miel ? T'aurais dû commencer par ça, mon ami.", miel_n: "Merci pour le miel. J'vas te tremper dedans.",
  bouffe_o: "Une poutine ? Garde tes mollets, j'prends la poutine.", bouffe_n: "Parfait. Ça va faire un bon accompagnement.",
  gout_o: "Ouache, c'est vrai que tu sens le bas mouillé. Bye.", gout_n: "J'ai déjà mangé une poubelle au complet. J'fais pas le difficile.",
  maigre_o: "T'as raison, y'a rien à manger là-dessus. Engraisse un peu.", maigre_n: "Maigre ? Ça se mange comme des chips.",
  parent_o: "On est parents ? Ben voyons, viens pas brailler. J't'épargne.", parent_n: "Toé, d'la famille ? Chez nous, on mange en famille.",
  bagarre_o: "T'as du front tout le tour de la tête. J'aime ça.", bagarre_n: "Tu veux te battre ? J'me bats la bouche ouverte.",
  ami_o: "Mes amis, j'les mange pas. Ça fait juste un.", ami_n: "J'les ai tous mangés, tes chums. Va les rejoindre.",
  voisin_o: "Ton voisin est plus dodu ? Merci du tuyau.", voisin_n: "Ton voisin m'a dit exactement la même chose de toé.",
  amour_o: "Arrête, j'rougis sous mon poil. Va-t'en.", amour_n: "Moé aussi, j't'aime. Avec du ketchup.",
  argent_o: "J'ai pas de poches, mais l'effort est beau.", argent_n: "L'argent, ça goûte le carton. Toé, non.",
  ecole_o: "Des devoirs ? T'es déjà assez puni de même.", ecole_n: "Ben là, t'as plus besoin de faire tes devoirs.",
  hockey_o: "Un joueur de hockey ? J'attends la fin d'la saison.", hockey_n: "Passe sur le palais ! Pis c'est le but !",
  danse_o: "Ha ! Ça, c'est du spectacle. Encore demain soir ?", danse_n: "Arrête de bouger, tu vas me donner le hoquet.",
  jeu_o: "Un gamer ? Tu goûtes le fromage en poudre. Non merci.", jeu_n: "Il te reste zéro vie, mon champion.",
  froid_o: "T'es congelé raide. J'me casserai pas une dent.", froid_n: "T'as frette ? Y fait ben chaud dans ma bedaine.",
  malade_o: "La gastro ? Recule ! Recule, j't'ai dit !", malade_n: "Malade ? J'vas te faire cuire plus longtemps.",
  caca_o: "Franchement ! Tu m'as coupé l'appétit.", caca_n: "J'suis un ours. Tu penses que ça me dérange ?",
  dodo_o: "J'suis fatigué moé aussi. C'est l'hiver. Bonne nuit.", dodo_n: "Dors, dors. Tu sentiras rien.",
  poli_o: "Enfin du monde bien élevé. Bonne soirée à vous.", poli_n: "Merci d'être poli. J'vas dire bon appétit.",
  animal_o: "Un animal, toé ? OK, on se mange pas entre nous.", animal_n: "Dans la chaîne alimentaire, t'es en dessous, mon ami.",
  seul_o: "Tout seul ? Moé aussi. On jasera demain.", seul_n: "Tout seul ? Y'a du monde en masse dans ma bedaine.",
  an_o: "Bonne année ! J'ai pris la résolution d'être fin.", an_n: "Ma résolution, c'était de manger local.",
  tabar_o: "T'as dit tabarnouche ? T'es de la place. J'touche pas à ça.", tabar_n: "Tabarnouche, que tu vas être bon !",
  jeune_o: "T'es trop p'tit. J'vas encore avoir faim après.", jeune_n: "P'tit ? Ça fait une bonne entrée.",
  mechant_o: "T'es bête, toé. J'aime ça, du monde bête.", mechant_n: "Ma mère me disait de pas parler la bouche pleine. Attends.",
  question_o: "Là, tu me fais réfléchir. J'haïs ça. Bye.", question_n: "J'vas y penser en te mâchant.",
  gen_o1: "Pas pire. J'vas aller voir à côté.", gen_o2: "J'ai rien compris, mais t'as du cœur. Salut.", gen_o3: "Bon, bon, bon. J'te laisse une chance.", gen_o4: "Ha ! Est bonne. J'mange pas les comiques.", gen_o5: "J'ai plus faim. C'est de ta faute.", gen_o6: "Barre ta porte la prochaine fois.",
  gen_n1: "Mauvaise réponse.", gen_n2: "C'est ça, tes derniers mots ? Ayoye.", gen_n3: "Blablabla. À table !", gen_n4: "J't'écoutais pas. J'pensais au dessert.", gen_n5: "Belle phrase. Bon appétit, moé.", gen_n6: "J'ai connu des saumons plus convaincants.",
  garde: "Un pot de miel juste pour moé ? T'es intouchable.", cadeau1: "Oh, un cadeau ! J'te garde pour plus tard.", cadeau2: "T'es fin, toé. T'avances.", porte: "Change de plan. J'm'en vas chez toé.",
  plein: "Oh non. J'ai trop mangé. Tassez-vous !", libre: "Excusez. Bon, vous pouvez rentrer chez vous.", geant: "Attends, attends, attends. Pourquoi t'es gros de même ?", retour: "J'suis revenu. Pis là, j'ai faim.",
  attente1: "Y'a-tu quelqu'un ? J'ai le ventre qui gargouille.", attente2: "Ça sent le monde icitte. Écris-moé quelque chose."
};
export const REPLIQUES = Object.fromEntries(Object.entries(R).map(([id, texte]) => [id, { texte, d: DUREES[id] || 2.6 }]));
export const IDS = Object.keys(R);
