// Les équipes. Chaque équipe : nom à l'écran, couleurs de la cape, dessin, mots du chat qui la choisissent, et ce que le présentateur crie.
// tete : prend la première place ; gagne : gagne l'étape ; attaque : remonte vite (les pays n'en ont pas).
const V = (id, nom, c, dessin, mots, tete, gagne, attaque) => ({ id, nom, c, dessin, mots, dit: { tete, gagne, attaque } });
export const VILLES = [
  V('mtl', 'Montréal', ['#d8262f', '#ffffff'], '🚧', 'montreal|montreale|mtl|verdun|rosemont|hochelaga|lachine|lasalle|anjou|514|st laurent', 'Montréal passe en tête, malgré les cônes orange !', "BUUUUUT ! Montréal gagne l'étape !", 'Attention, Montréal attaque !'),
  V('qc', 'Québec', ['#1f63c6', '#ffffff'], '🏰', 'quebec|qc|ville de quebec|beauport|charlesbourg|ste foy|limoilou|418|portneuf|charlevoix|capitale', 'Et voilà Québec ! Québec prend la tête !', "BUUUUUT ! Québec gagne l'étape !", 'Regardez Québec qui remonte !'),
  V('lav', 'Laval', ['#7a3fc4', '#ffd23d'], '🚀', 'laval|chomedey|ste rose|vimont|450', 'Laval décolle comme une fusée ! Laval en tête !', "BUUUUUT ! Laval gagne l'étape !", 'Laval allume les moteurs !'),
  V('gat', 'Gatineau', ['#e8508f', '#ffe9f2'], '🌷', 'gatineau|outaouais|hull|aylmer|maniwaki|ottawa|819', 'Oh ! Gatineau passe devant tout le monde !', "BUUUUUT ! Gatineau gagne l'étape !", 'Gatineau arrive à toute vitesse !'),
  V('lon', 'Longueuil', ['#0f9d8f', '#ffffff'], '🌉', 'longueuil|rive sud|brossard|monteregie|st jean|st hyacinthe|granby|chambly|chateauguay|valleyfield|boucherville|sorel|vaudreuil|st bruno', 'Longueuil a traversé le pont ! Longueuil en tête !', "BUUUUUT ! Longueuil gagne l'étape !", 'Longueuil sort du trafic et accélère !'),
  V('she', 'Sherbrooke', ['#1e7f4f', '#ffe169'], '🐉', 'sherbrooke|estrie|cantons|cantons de l est|magog|lac megantic|coaticook', 'Sherbrooke ! Sherbrooke prend les commandes !', "BUUUUUT ! Sherbrooke gagne l'étape !", 'Sherbrooke pousse, Sherbrooke pousse !'),
  V('sag', 'Saguenay', ['#3c3fb0', '#9fd3ff'], '🫐', 'saguenay|chicoutimi|jonquiere|alma|lac st jean|la baie|roberval|bleuet', 'Les bleuets passent en avant ! Saguenay en tête !', "BUUUUUT ! Saguenay gagne l'étape !", 'Saguenay met les gaz !'),
  V('lev', 'Lévis', ['#f07a1c', '#1c2b6b'], '⛴️', 'levis|chaudiere|bellechasse|montmagny|lotbiniere|st romuald', 'Incroyable ! Lévis est en première place !', "BUUUUUT ! Lévis gagne l'étape !", 'Lévis embarque dans la course !'),
  V('trv', 'Trois-Rivières', ['#0d86c9', '#ffffff'], '🌊', 'trois rivieres|3 rivieres|tr|mauricie|shawinigan|la tuque|cap de la madeleine|becancour', 'Trois-Rivières ! Trois-Rivières est en tête !', "BUUUUUT ! Trois-Rivières gagne l'étape !", 'Trois-Rivières déborde sur le côté !'),
  V('lan', 'Lanaudière', ['#b5392b', '#ffcf4d'], '🎻', 'lanaudiere|joliette|repentigny|terrebonne|mascouche|rawdon|l assomption|st michel', 'Lanaudière mène le bal !', "BUUUUUT ! Lanaudière gagne l'étape !", 'Lanaudière sort le violon et accélère !'),
  V('lau', 'Laurentides', ['#2558a8', '#e6f4ff'], '🎿', 'laurentides|st jerome|tremblant|mont tremblant|blainville|mirabel|st eustache|ste therese|mont laurier|boisbriand|st sauveur|ste agathe', 'Les Laurentides glissent en première place !', "BUUUUUT ! Les Laurentides gagnent l'étape !", 'Les Laurentides descendent la côte à fond !'),
  V('dru', 'Drummondville', ['#c9781a', '#fff3d6'], '🍟', 'drummondville|drummond|victoriaville|centre du quebec|nicolet|plessisville|warwick|poutine', 'Drummondville en tête ! La poutine, ça donne des jambes !', "BUUUUUT ! Drummondville gagne l'étape !", 'Drummondville sent la ligne d\'arrivée !'),
  V('rim', 'Rimouski', ['#157f9e', '#ffe08a'], '🌅', 'rimouski|bas st laurent|riviere du loup|matane|mont joli|amqui|trois pistoles|kamouraska|rimousk', 'Le vent du fleuve pousse Rimouski ! Rimouski en tête !', "BUUUUUT ! Rimouski gagne l'étape !", 'Rimouski a le vent dans le dos !'),
  V('gas', 'Gaspésie', ['#e2432f', '#fff1dc'], '🦞', 'gaspesie|gaspe|perce|carleton|chandler|bonaventure|new richmond|iles de la madeleine|les iles|madelinot|ste anne des monts', 'La Gaspésie ! La Gaspésie passe en tête !', "BUUUUUT ! La Gaspésie gagne l'étape !", 'La Gaspésie sort les pinces !'),
  V('abi', 'Abitibi', ['#5a7a2b', '#ffd35c'], '🌲', 'abitibi|rouyn|noranda|val d or|amos|la sarre|temiscamingue|temiscaming|malartic', "L'Abitibi sort du bois ! L'Abitibi en tête !", "BUUUUUT ! L'Abitibi gagne l'étape !", "L'Abitibi court comme un orignal !"),
  V('bea', 'Beauce', ['#8c4a1f', '#ffd98f'], '🍁', 'beauce|st georges|ste marie|thetford|beauceville|beauceron', 'La Beauce passe devant, sucrée comme du sirop !', "BUUUUUT ! La Beauce gagne l'étape !", 'La Beauce est en feu !'),
  V('cot', 'Côte-Nord', ['#23406e', '#a8e6ff'], '🐋', 'cote nord|sept iles|baie comeau|port cartier|havre st pierre|nord du quebec|chibougamau|nunavik|baie james', 'La Côte-Nord arrive de loin, et elle est en tête !', "BUUUUUT ! La Côte-Nord gagne l'étape !", 'La Côte-Nord surgit comme une baleine !'),
  V('stt', 'Saint-Tabarnouche', ['#f2a413', '#7a1420'], '🎩', 'saint tabarnouche|st tabarnouche|st t|saint t|tabarnouche', 'Saint-Tabarnouche en tête ! Le maire pleure de joie !', "BUUUUUT ! Saint-Tabarnouche gagne l'étape !", 'Saint-Tabarnouche, tabarnouche, quelle vitesse !'),
  V('vis', 'La visite', ['#444a5c', '#ffffff'], '🧳', 'visite|france|paris|belgique|suisse|maroc|algerie|tunisie|haiti|senegal|cameroun|cote d ivoire|congo|gabon|mali|canada|ontario|toronto|nouveau brunswick|moncton|usa|floride|ailleurs|europe|afrique|lyon|marseille', "Ben voyons ! C'est la visite qui passe en tête !", "BUUUUUT ! C'est la visite qui gagne l'étape !", 'La visite arrive sans cogner !')
];
const P = (id, nom, drapeau, mots, tete, gagne) => ({ id, nom, drapeau, c: drapeau.c, mots, dit: { tete, gagne: 'BUUUUUT ! ' + gagne } });
const v = (...c) => ({ t: 'v', c }), h = (...c) => ({ t: 'h', c });
export const PAYS = [
  P('p-qc', 'Québec', { t: 'qc', c: ['#1f4fa3', '#ffffff'] }, 'quebec|qc|montreal|laval|gatineau|saguenay|sherbrooke', 'Le Québec passe en tête !', "Le Québec gagne l'étape !"),
  P('p-ca', 'Canada', { t: 'ca', c: ['#d8262f', '#ffffff'] }, 'canada|ontario|toronto|ottawa|nouveau brunswick|moncton', 'Le Canada prend la première place !', "Le Canada gagne l'étape !"),
  P('p-fr', 'France', v('#1f3f9c', '#ffffff', '#e0312f'), 'france|paris|lyon|marseille|francais|lille|bordeaux|toulouse', 'Allez, la France passe en tête !', "La France gagne l'étape !"),
  P('p-be', 'Belgique', v('#1c1c1c', '#ffd83a', '#e0312f'), 'belgique|bruxelles|liege|belge', 'La Belgique est devant tout le monde !', "La Belgique gagne l'étape !"),
  P('p-ch', 'Suisse', { t: 'ch', c: ['#dc2a2a', '#ffffff'] }, 'suisse|geneve|lausanne', "La Suisse en tête, réglée comme une horloge !", "La Suisse gagne l'étape !"),
  P('p-ht', 'Haïti', { t: 'ht', c: ['#1c3fae', '#d8262f'] }, 'haiti|ayiti|haitien|port au prince', 'Haïti ! Haïti prend la tête !', "Haïti gagne l'étape !"),
  P('p-dz', 'Algérie', { t: 'dz', c: ['#0c7a43', '#ffffff'] }, 'algerie|alger|dz|algerien|oran', "L'Algérie passe en première position !", "L'Algérie gagne l'étape !"),
  P('p-ma', 'Maroc', { t: 'ma', c: ['#c2272d', '#0f7a45'] }, 'maroc|marocain|casablanca|rabat|marco', "Le Maroc accélère, le Maroc en tête !", "Le Maroc gagne l'étape !"),
  P('p-tn', 'Tunisie', { t: 'tn', c: ['#e0242b', '#ffffff'] }, 'tunisie|tunis|tunisien', 'La Tunisie déborde tout le monde !', "La Tunisie gagne l'étape !"),
  P('p-sn', 'Sénégal', { ...v('#12894a', '#ffdf3a', '#e0312f'), e: '#12894a' }, 'senegal|dakar|senegalais', 'Le Sénégal est devant ! Quelle course !', "Le Sénégal gagne l'étape !"),
  P('p-ci', "Côte d'Ivoire", v('#f58220', '#ffffff', '#12964f'), 'cote d ivoire|cote divoire|abidjan|civ|ivoirien', "La Côte d'Ivoire prend les commandes !", "La Côte d'Ivoire gagne l'étape !"),
  P('p-cm', 'Cameroun', { ...v('#0c7a4f', '#d6242c', '#ffd83a'), e: '#ffd83a' }, 'cameroun|douala|yaounde|camerounais|237', 'Le Cameroun rugit en première place !', "Le Cameroun gagne l'étape !"),
  P('p-ml', 'Mali', v('#17a34f', '#ffdf3a', '#d6242c'), 'mali|bamako|malien', 'Le Mali passe devant !', "Le Mali gagne l'étape !"),
  P('p-gn', 'Guinée', v('#d6242c', '#ffdf3a', '#12894a'), 'guinee|conakry|guineen|224', 'La Guinée est en tête !', "La Guinée gagne l'étape !"),
  P('p-cd', 'Congo', { t: 'cd', c: ['#1f8fe0', '#e0312f'] }, 'congo|rdc|kinshasa|rd congo|congolais|243', 'Le Congo prend la tête, quelle accélération !', "Le Congo gagne l'étape !"),
  P('p-ga', 'Gabon', h('#12964f', '#ffd83a', '#2f6fd0'), 'gabon|libreville|gabonais|241', 'Le Gabon ! Le Gabon est premier !', "Le Gabon gagne l'étape !"),
  P('p-bj', 'Bénin', { t: 'bj', c: ['#0c8a4f', '#ffd83a', '#e0312f'] }, 'benin|cotonou|beninois', 'Le Bénin surprend tout le monde, le Bénin en tête !', "Le Bénin gagne l'étape !"),
  P('p-pt', 'Portugal', { t: 'pt', c: ['#0f7a3f', '#dc2a2a'] }, 'portugal|lisbonne|porto|portugais', 'Le Portugal passe en première position !', "Le Portugal gagne l'étape !"),
  P('p-es', 'Espagne', { t: 'es', c: ['#c8202b', '#ffcb2e'] }, 'espagne|madrid|barcelone|spain|espagnol', "L'Espagne ! L'Espagne est en tête !", "L'Espagne gagne l'étape !"),
  P('p-it', 'Italie', v('#12894a', '#ffffff', '#d6242c'), 'italie|rome|milan|italia|italien', "Mamma mia, l'Italie passe devant !", "L'Italie gagne l'étape !"),
  P('p-gp', 'Guadeloupe', { t: 'gp', c: ['#12894a', '#ffd83a', '#d6242c'] }, 'guadeloupe|gwada|971|guadeloupeen|pointe a pitre|basse terre', 'La Guadeloupe passe en tête, quel soleil !', 'La Guadeloupe gagne l\'étape !'),
  P('p-mq', 'Martinique', { t: 'mq', c: ['#12894a', '#1c1c1c', '#d6242c'] }, 'martinique|madinina|972|martiniquais|fort de france', 'La Martinique prend la tête !', 'La Martinique gagne l\'étape !'),
  P('p-re', 'La Réunion', { t: 're', c: ['#1f4fc0', '#ffd83a', '#e0312f'] }, 'reunion|la reunion|974|reunionnais|st denis', 'La Réunion explose comme un volcan, en première place !', 'La Réunion gagne l\'étape !'),
  P('p-tg', 'Togo', { t: 'tg', c: ['#0c7a5a', '#ffd83a', '#d6242c'] }, 'togo|lome|togolais|228', 'Le Togo passe devant tout le monde !', 'Le Togo gagne l\'étape !'),
  P('p-bf', 'Burkina Faso', { t: 'bf', c: ['#dc2a2a', '#12894a'] }, 'burkina|burkina faso|ouagadougou|burkinabe|226', 'Le Burkina Faso est en tête !', 'Le Burkina Faso gagne l\'étape !'),
  P('p-ne', 'Niger', { t: 'ne', c: ['#f07a1c', '#ffffff', '#12894a'] }, 'niger|niamey|nigerien|227', 'Le Niger prend les commandes !', 'Le Niger gagne l\'étape !'),
  P('p-td', 'Tchad', v('#14307a', '#ffd83a', '#d6242c'), 'tchad|ndjamena|tchadien|235', 'Le Tchad surgit en première place !', 'Le Tchad gagne l\'étape !'),
  P('p-cg', 'Congo-Brazza', { t: 'cg', c: ['#12894a', '#ffd83a', '#dc2a2a'] }, 'brazzaville|congo brazzaville|congo brazza|brazza|242', 'Le Congo-Brazzaville passe devant !', 'Le Congo-Brazzaville gagne l\'étape !'),
  P('p-mg', 'Madagascar', { t: 'mg', c: ['#dc2a2a', '#12894a'] }, 'madagascar|malgache|antananarivo|tana|261', 'Madagascar bondit en tête !', 'Madagascar gagne l\'étape !'),
  P('p-eg', 'Égypte', { t: 'eg', c: ['#c8202b', '#1c1c1c'] }, 'egypte|le caire|egyptien|egypt', 'L\'Égypte est en première position !', 'L\'Égypte gagne l\'étape !'),
  P('p-lb', 'Liban', { t: 'lb', c: ['#dc2a2a', '#ffffff'] }, 'liban|beyrouth|libanais|lebanon', 'Le Liban passe en tête !', 'Le Liban gagne l\'étape !'),
  P('p-tr', 'Turquie', { t: 'tr', c: ['#dc2030', '#ffffff'] }, 'turquie|istanbul|turc|ankara|turkiye|turkey', 'La Turquie prend la première place !', 'La Turquie gagne l\'étape !'),
  P('p-br', 'Brésil', { t: 'br', c: ['#129a4a', '#ffd83a'] }, 'bresil|brasil|bresilien|brazil|rio', 'Le Brésil danse en tête de la course !', 'Le Brésil gagne l\'étape !'),
  P('p-mx', 'Mexique', { t: 'mx', c: ['#0c7a4f', '#ffffff', '#d6242c'] }, 'mexique|mexico|mexicain', 'Ay ay ay ! Le Mexique est en tête !', 'Le Mexique gagne l\'étape !'),
  P('p-us', 'États-Unis', { t: 'us', c: ['#c8202b', '#22408f'] }, 'etats unis|usa|floride|new york|americain|united states', 'Les États-Unis passent devant !', 'Les États-Unis gagnent l\'étape !'),
  P('p-gb', 'Royaume-Uni', { t: 'gb', c: ['#1f3f8f', '#d6242c'] }, 'royaume uni|angleterre|londres|uk|england|anglais', 'Le Royaume-Uni est premier !', 'Le Royaume-Uni gagne l\'étape !'),
  P('p-de', 'Allemagne', { ...h('#1c1c1c', '#d6242c', '#ffcb2e'), }, 'allemagne|berlin|allemand|germany|deutschland', 'L\'Allemagne met le turbo, l\'Allemagne en tête !', 'L\'Allemagne gagne l\'étape !'),
  P('p-lu', 'Luxembourg', h('#e0312f', '#ffffff', '#3fa0e0'), 'luxembourg|luxembourgeois', 'Le petit Luxembourg est en tête, incroyable !', 'Le Luxembourg gagne l\'étape !'),
  P('p-ua', 'Ukraine', h('#2f6fd0', '#ffd83a'), 'ukraine|kiev|kyiv|ukrainien', 'L\'Ukraine passe en première position !', 'L\'Ukraine gagne l\'étape !')
];
export const JEUX = { villes: { equipes: VILLES, mot: 'ta ville' }, pays: { equipes: PAYS, mot: 'ton pays' } };
export const plat = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' ').replace(/\bsaint\b/g, 'st').replace(/\bsainte\b/g, 'ste').replace(/ +/g, ' ').trim();
const listes = new Map(); const liste = eq => { if (!listes.has(eq)) listes.set(eq, eq.flatMap(e => [...e.mots.split('|'), e.nom].map(m => [plat(m), e.id])).sort((a, b) => b[0].length - a[0].length)); return listes.get(eq); };
const FLAGS = { QC: 'p-qc', CA: 'p-ca', FR: 'p-fr', BE: 'p-be', CH: 'p-ch', HT: 'p-ht', DZ: 'p-dz', MA: 'p-ma', TN: 'p-tn', SN: 'p-sn', CI: 'p-ci', CM: 'p-cm', ML: 'p-ml', GN: 'p-gn', CD: 'p-cd', CG: 'p-cg', GA: 'p-ga', BJ: 'p-bj', PT: 'p-pt', ES: 'p-es', IT: 'p-it', GP: 'p-gp', MQ: 'p-mq', RE: 'p-re', TG: 'p-tg', BF: 'p-bf', NE: 'p-ne', TD: 'p-td', MG: 'p-mg', EG: 'p-eg', LB: 'p-lb', TR: 'p-tr', BR: 'p-br', MX: 'p-mx', US: 'p-us', GB: 'p-gb', DE: 'p-de', LU: 'p-lu', UA: 'p-ua' };
// Trouve l'équipe dans une phrase du chat : le nom le plus long gagne (« val d'or » avant « or »). Les emojis de drapeau comptent en mode pays.
export function trouve(texte, equipes) {
  const p = ` ${plat(texte)} `; if (p.trim()) for (const [m, id] of liste(equipes)) if (p.includes(` ${m} `)) return id;
  const f = String(texte).match(/[\u{1F1E6}-\u{1F1FF}]{2}/u); if (f) { const id = FLAGS[[...f[0]].map(c => String.fromCharCode(c.codePointAt(0) - 0x1F1E6 + 65)).join('')]; if (id && equipes.some(e => e.id === id)) return id; if (id && equipes === VILLES) return 'vis'; }
  return null;
}
