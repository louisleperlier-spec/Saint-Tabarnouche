// Tout ce que le présentateur crie. Un fichier par réplique : ../course/voix/<id>.mp3 (découpées par voix.py).
import { VILLES, PAYS } from './equipes.mjs';
export const GENERAL = {
  depart1: "C'est parti ! Les coureurs s'élancent !", depart2: 'Nouvelle étape ! Tout le monde repart à zéro !', depart3: 'Et on repart ! Oh là là, quel départ !',
  sprint1: "C'est le sprint final ! Tapez l'écran ! Tapez, tapez, tapez !", sprint2: 'Vingt secondes ! Tout compte en double ! Allez !',
  c5: 'Cinq !', c4: 'Quatre !', c3: 'Trois !', c2: 'Deux !', c1: 'Un !',
  cadeau1: 'Oh ! Quel cadeau ! Ça donne des ailes !', cadeau2: 'Un cadeau tombe du ciel ! Regardez-moi cette accélération !', cadeau3: 'Merci ! Et ça repart de plus belle !', grosc: "INCROYABLE ! Le stade est debout ! Quel cadeau ! C'est historique !",
  turbo: 'Le turbo est allumé ! Rien ne peut les arrêter !', attaque1: 'Attention, ça remonte par la gauche !', attaque2: "Oh ! Quelle remontée ! Je n'en crois pas mes yeux !",
  serre1: "C'est serré ! Ils sont au coude à coude !", serre2: "Quelques mètres ! Il y a seulement quelques mètres entre les deux !", loin1: 'Quelle avance ! Qui va les rattraper ?',
  invite1: "Écris le nom de ta place, et ton coureur part tout de suite !", invite2: "Tu viens d'où ? Écris-le dans le chat !", tape1: "Tape l'écran ! Chaque cœur, c'est un mètre !", tape2: "Allez, les pouces ! On tape, on tape, on tape !", partage1: 'Partage le live, va chercher tes chums, il manque du monde !',
  amb1: "Quelle ambiance ce soir dans le stade de Saint-Tabarnouche !", amb2: "Il fait frette, mais la foule est bouillante !", amb3: "Oh là là, attention à la plaque de glace !", amb4: "Quelle foulée ! C'est de la poésie, mesdames et messieurs !", amb5: "Mon Dieu, il a perdu une mitaine ! Mais il continue !", amb6: "Je n'ai plus de voix, et la soirée est encore jeune !", amb7: "Mémé est debout dans les estrades ! Elle a lancé son tricot !", amb8: "Ça sent la sueur, la neige, et la victoire !",
  fin1: "Quelle étape, mesdames et messieurs ! Quelle étape !", minuit: "BONNE ANNÉE ! Bonne année, tout le monde !", grand: "Voici le grand vainqueur de la soirée ! Le stade explose !"
};
// Les mini-activités : une annonce au départ (e-), puis des phrases pendant l'épreuve.
export const ACTIVITES = {
  'micro-1': "Oh là là ! On change de présentateur ! Le micro est à toi !", 'micro-2': "Deux mille pièces, et c'est toi, le présentateur !", 'micro-3': "Merci pour le micro ! Ti-Guy Gueulard est de retour !",
  'e-course': "Prochaine épreuve : la course à pied ! Attachez vos bottes !", 'e-skidoo': "Prochaine épreuve : le skidoo ! Démarrez les moteurs !", 'e-foot': "Prochaine épreuve : le soccer ! Ballon au pied, tout le monde !", 'e-snow': "Prochaine épreuve : le snowboard ! Ça va voler haut !", 'e-surf': "Prochaine épreuve : le surf ! Oui, oui, du surf, au Québec, en plein hiver !", 'e-ski': "Prochaine épreuve : le ski ! Tout schuss jusqu'en bas !", 'e-tob': "Prochaine épreuve : le toboggan ! Accrochez votre tuque !",
  'skidoo-1': "Ça sent le gaz, ça lève la neige ! Quelle machine !", 'skidoo-2': "Oh ! Le saut ! Il a décollé avec son skidoo !", 'foot-1': "Quel dribble ! Le ballon est collé à sa botte !", 'foot-2': "Il passe un défenseur, il en passe deux !", 'tir-1': "Le tir ! Et c'est dedans ! Quel but magnifique !", 'tir-2': "Dans la lucarne ! Le gardien n'a rien vu !",
  'snow-1': "Regardez-moi cette planche ! C'est du grand style !", 'snow-2': "Un saut immense ! Il touche presque aux étoiles !", 'surf-1': "Il est debout sur la vague ! Quel équilibre !", 'surf-2': "L'eau est à deux degrés, et il sourit quand même !", 'ski-1': "Quel virage ! Les genoux fléchis, comme un champion !", 'ski-2': "Il descend comme une fusée ! Freinez pas !", 'tob-1': "Pas de freins, pas de volant, pas de problème !", 'tob-2': "Le toboggan file, et la tuque est partie !",
  'don-1': "Une rose, et ton équipe avance de cinq cents mètres !", 'don-2': "Les cadeaux donnent le turbo ! Regarde la liste, à gauche !", 'don-3': "Quelle générosité ! La foule scande ton nom !"
};
// La course des pays : un cœur vaut dix mètres, les pays montent de niveau, et le pays du jour est couronné à minuit.
export const MONDE = {
  tape3: "Tape l'écran ! Chaque cœur, c'est dix mètres !", 'don-4': "Une rose, et ton pays avance de cinq kilomètres !", niveau1: "Ton pays monte de niveau ! Regardez-moi ça !", ailes: "Oh ! Il lui pousse des ailes dorées !", panache: "Un panache doré ! C'est un orignal de course !", jour1: "Le pays du jour sera couronné ce soir, à minuit !", perso1: "Tu montes de niveau ! Lâche pas, continue de taper !"
};
export const LIGNES = [...Object.entries(MONDE), ...Object.entries(GENERAL), ...Object.entries(ACTIVITES), ...VILLES.flatMap(e => Object.entries(e.dit).map(([k, t]) => [`${e.id}-${k}`, t])), ...PAYS.flatMap(e => Object.entries(e.dit).map(([k, t]) => [`${e.id}-${k}`, t]))];
export const TEXTE = Object.fromEntries(LIGNES);
