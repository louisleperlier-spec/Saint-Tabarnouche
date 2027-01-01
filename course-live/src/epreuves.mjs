// Les mini-activités du live : une par étape, dans cet ordre. Les règles (mètres, cœurs, cadeaux) restent les mêmes partout.
export const EPREUVES = [
  { id: 'course', nom: 'Course à pied', court: 'Course', dessin: '🏃', sol: 'glace', depart: 'Partez !' },
  { id: 'skidoo', nom: 'Skidoo', court: 'Skidoo', dessin: '❄️', sol: 'neige', depart: 'Plein gaz !', saut: [0.75, 0.9] },
  { id: 'foot', nom: 'Soccer', court: 'Soccer', dessin: '⚽', sol: 'gazon', depart: 'Au ballon !' },
  { id: 'snow', nom: 'Snowboard', court: 'Snowboard', dessin: '🏂', sol: 'neige', depart: 'Ça glisse !', saut: [0.95, 1.25] },
  { id: 'surf', nom: 'Surf', court: 'Surf', dessin: '🏄', sol: 'eau', depart: "À l'eau !" },
  { id: 'ski', nom: 'Ski', court: 'Ski', dessin: '⛷️', sol: 'neige', depart: 'Tout schuss !', saut: [0.4, 0.45] },
  { id: 'tob', nom: 'Toboggan', court: 'Toboggan', dessin: '🛷', sol: 'neige', depart: 'Accrochez-vous !', saut: [0.5, 0.6] }
];
// La piste rouge du stade : la course des pays, toujours la même d'une étape à l'autre.
export const PISTE = { id: 'piste', nom: 'Course des pays', court: 'Course', dessin: '🏃', sol: 'glace', depart: 'Partez !' };
export const EPREUVE = Object.fromEntries([...EPREUVES, PISTE].map(e => [e.id, e]));
