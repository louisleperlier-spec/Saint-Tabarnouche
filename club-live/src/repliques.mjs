// Tout ce que le doorman dit. Chaque réplique a son fichier dans ../club/voix/<id>.mp3 (voix enregistrée).
// theme : ce que la personne a écrit ; oui : verdict ; d : durée du son en secondes (écrite par voix.py).
import DUREES from './durees.json' with { type: 'json' };
const R = {
  bouffe_o: "T'as-tu dit de la bouffe ? Rentre, mais tu partages avec moé.", bouffe_n: "Arriver icitte sans m'en garder une bouchée ? Non.",
  argent_o: "L'argent, ça m'intéresse pas. Mais t'es drôle. Rentre.", argent_n: "Tu penses m'acheter, moé ? Un orignal, ça s'achète pas.",
  an_o: 'Bonne année, mon chum ! Rentre te réchauffer.', an_n: "La nouvelle année va commencer dans l'banc de neige.",
  seul_o: 'Tout seul ? Pas icitte. Rentre, on est une famille.', seul_n: 'Tout seul ? Le banc de neige va te tenir compagnie.',
  danse_o: 'Montre-moé ton swing. Ouais, ça passe.', danse_n: "J'ai vu des souches danser mieux que ça.",
  amour_o: "C'est beau, l'amour. J'ai comme une poussière dans l'œil. Rentre.", amour_n: 'Garde tes becs pour le banc de neige.',
  hockey_o: 'Un amateur de hockey ? Rentre, la game est commencée.', hockey_n: 'Deux minutes de punition. Dehors !',
  poli_o: "Enfin quelqu'un de poli ! Rentre.", poli_n: "T'es poli, mais t'as pas de bottes. Non.",
  froid_o: "T'as les oreilles bleues. Rentre vite.", froid_n: "Frette, ça ? C'est l'été pour un orignal.",
  ami_o: 'Tes chums sont déjà en dedans. Envoye, rentre.', ami_n: "Tes chums m'ont dit de pas te laisser rentrer.",
  jeu_o: 'Un vrai joueur ! Rentre, garde-moé une manette.', jeu_n: 'Partie terminée, mon chum.',
  mechant_n1: 'Tu parles de même à ta mère, toé ?', mechant_n2: 'Ouin. Ça va brasser.',
  gen_o1: 'Correct. Rentre, mais essuie tes bottes.', gen_o2: "Bon, t'as l'air fin. Envoye en dedans.", gen_o3: "J'devrais pas, mais j't'aime la face.", gen_o4: "C'est la meilleure raison de la soirée. Rentre.", gen_o5: 'OK, OK. Mais tu touches pas à mon panache.',
  gen_n1: 'Nooon. Non, non, non.', gen_n2: "C'est non, pis mets ta tuque.", gen_n3: "J'ai entendu mieux d'un raton laveur.", gen_n4: "T'es pas sur la liste. Y'a pas de liste, mais t'es pas dessus.", gen_n5: 'Essaye encore. Avec une meilleure raison.', gen_n6: 'Attention à ton manteau, ça va voler.',
  cadeau1: "Un cadeau ? T'es mon préféré.", cadeau2: 'Merci ben ! Passe en avant.', garantie: 'Entrée garantie. Le tapis est à toé.', mois: "Client du mois ! On va t'encadrer.", boss: "Bonsoir, boss. C'est toé qui décides.",
  colere: "Là, vous m'énervez ! Plus personne rentre !", calme: "Bon. J'me suis calmé.", portes: "Portes ouvertes ! Tout l'monde en dedans !", minuit: "Bonne année tout l'monde !",
  attente1: "Y'a personne ? Écris pourquoi tu rentrerais.", attente2: "J'ai frette aux sabots. Viens donc jaser."
};
export const REPLIQUES = Object.fromEntries(Object.entries(R).map(([id, texte]) => [id, { texte, d: DUREES[id] || 2.4 }]));
export const IDS = Object.keys(R);
