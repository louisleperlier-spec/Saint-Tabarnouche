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
export const LIGNES = [...Object.entries(GENERAL), ...VILLES.flatMap(e => Object.entries(e.dit).map(([k, t]) => [`${e.id}-${k}`, t])), ...PAYS.flatMap(e => Object.entries(e.dit).map(([k, t]) => [`${e.id}-${k}`, t]))];
export const TEXTE = Object.fromEntries(LIGNES);
