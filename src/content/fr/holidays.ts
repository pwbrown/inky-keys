/**
 * French holiday words (core/seasons.ts): New Year, December and the first day of each
 * season. Thanksgiving isn't a French holiday, so it has no French words (REQUIREMENTS §13d). A test
 * checks each is in the bundled French pack, so the word filter allows it.
 */
import type { LookId } from '../../core/seasons';

export const HOLIDAY_WORDS: Readonly<Partial<Record<LookId, readonly string[]>>> = {
  // Le Nouvel An.
  newYear: [
    'nouvel', 'nouvelle', 'année', 'an', 'fête', 'chapeau', 'chapeaux', 'confettis', 'minuit', 'horloge',
    'dix', 'neuf', 'huit', 'sept', 'six', 'cinq', 'quatre', 'trois', 'deux', 'un',
    'janvier', 'calendrier', 'mois', 'début', 'souhait', 'souhaits', 'espoir', 'danse', 'musique',
    'ballon', 'ballons', 'paillettes', 'bonne', 'santé', 'amis', 'bise', 'bises', 'joie',
  ],
  christmas: [
    'neige', 'cadeau', 'cadeaux', 'traîneau', 'lutin', 'lutins', 'sapin', 'étoile', 'étoiles', 'guirlande',
    'bougie', 'bougies', 'biscuit', 'chocolat', 'moufle', 'moufles', 'écharpe', 'ruban', 'renne', 'rennes',
    'hiver', 'givre', 'glaçon', 'cheminée', 'chaussette', 'ange', 'anges', 'jouet', 'jouets', 'joie',
    'joyeux', 'fête', 'boule', 'boules', 'houx', 'flocon', 'flocons', 'bûche', 'crèche', 'noël',
    'cloche', 'clochette', 'réveillon', 'luge', 'bonnet', 'marrons', 'épices', 'chant', 'lumières', 'paquet',
  ],
  // Le premier jour de chaque saison.
  firstSpring: [
    'printemps', 'fleur', 'fleurs', 'bourgeon', 'pétale', 'pétales', 'tulipe', 'pluie', 'nid', 'oiseau',
    'abeille', 'jardin', 'graine', 'graines', 'vert', 'pousse', 'soleil', 'herbe',
  ],
  firstSummer: [
    'été', 'soleil', 'plage', 'sable', 'vague', 'vagues', 'coquillage', 'piscine', 'glace', 'vacances',
    'chapeau', 'ombre', 'brise', 'baignade',
  ],
  firstAutumn: [
    'automne', 'feuille', 'feuilles', 'gland', 'pomme', 'pommes', 'écharpe', 'pull', 'récolte', 'citrouille',
    'râteau', 'verger', 'écureuil', 'brise', 'champignon', 'châtaigne', 'pluie',
  ],
  firstWinter: [
    'hiver', 'neige', 'givre', 'froid', 'moufle', 'moufles', 'écharpe', 'luge', 'glaçon', 'chocolat',
    'flocon', 'flocons', 'bottes', 'cheminée', 'couverture', 'glace', 'bonnet',
  ],
};
