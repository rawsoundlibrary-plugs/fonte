/* Fonte — contenu : exercices, séances, règles d'adaptation */
var F = window.F || {};
window.F = F;

F.ZONES = {
  haut: 'Haut du corps', bas: 'Bas du corps', abdos: 'Ceinture abdo',
  full: 'Full body', cardio: 'Cardio', mobilite: 'Mobilité'
};

/* load : heavy = poids le plus lourd, mid = intermédiaire, light = le plus léger */
F.EX = {
  swing: {
    name: 'Swing à une main', zone: 'bas', move: 'swing', side: true, load: 'heavy',
    prim: ['Fessiers', 'Ischios'], sec: ['Lombaires', 'Abdos', 'Grip'],
    steps: ['Pieds largeur d’épaules, la cloche 30 cm devant toi.', 'Hanches en arrière, dos plat : lance la cloche entre tes jambes.', 'Claque les hanches, fessiers et abdos serrés : la cloche flotte à hauteur de poitrine.', 'Laisse-la retomber et replie les hanches au dernier moment.'],
    errors: ['Squatter au lieu de plier les hanches', 'Lever la cloche avec les bras', 'Se pencher en arrière en haut'],
    cue: 'Hanches qui claquent, expire à chaque rep.'
  },
  swing2: {
    name: 'Swing à deux mains', zone: 'bas', move: 'swing2', side: false, load: 'heavy',
    prim: ['Fessiers', 'Ischios'], sec: ['Lombaires', 'Abdos', 'Grip'],
    steps: ['Pieds largeur d’épaules, la cloche 30 cm devant toi.', 'Hanches en arrière, dos plat : lance la cloche entre tes jambes.', 'Claque les hanches : la cloche flotte à hauteur de poitrine, bras relâchés.', 'Laisse-la retomber et replie les hanches au dernier moment.'],
    errors: ['Squatter au lieu de plier les hanches', 'Tirer la cloche avec les bras', 'Dos qui s’arrondit en bas'],
    cue: 'Les bras sont des cordes, les hanches font le travail.'
  },
  goblet: {
    name: 'Goblet squat', zone: 'bas', move: 'goblet', side: false, load: 'heavy',
    prim: ['Quadriceps', 'Fessiers'], sec: ['Adducteurs', 'Gainage', 'Haut du dos'],
    steps: ['Cloche tenue par les cornes, contre la poitrine.', 'Pieds un peu plus larges que les hanches.', 'Descends entre les talons, coudes à l’intérieur des genoux.', 'Pousse le sol, fessiers serrés en haut.'],
    errors: ['Talons qui décollent', 'Dos qui s’arrondit en bas', 'Genoux qui rentrent'],
    cue: 'Coudes dans les genoux, talons ancrés.'
  },
  deadlift: {
    name: 'Soulevé de terre', zone: 'bas', move: 'deadlift', side: false, load: 'heavy',
    prim: ['Fessiers', 'Ischios', 'Lombaires'], sec: ['Quadriceps', 'Grip', 'Trapèzes'],
    steps: ['Cloche entre les pieds, sous le milieu du pied.', 'Hanches en arrière, dos plat, attrape la poignée à deux mains.', 'Pousse le sol et viens te grandir, fessiers serrés.', 'Redescends en repliant les hanches, cloche près des jambes.'],
    errors: ['Dos rond', 'Genoux qui partent trop en avant', 'Tirer avec les bras'],
    cue: 'Pousse le sol, ne tire pas la cloche.'
  },
  clean: {
    name: 'Clean', zone: 'full', move: 'clean', side: true, load: 'mid',
    prim: ['Fessiers', 'Ischios'], sec: ['Trapèzes', 'Biceps', 'Grip', 'Abdos'],
    steps: ['Lance la cloche entre tes jambes comme un swing.', 'Claque les hanches, coude près du corps.', 'La cloche s’enroule autour de la main et se pose en rack sans choc.', 'Rack : poignet droit, coude contre les côtes.'],
    errors: ['La cloche qui tape l’avant-bras', 'Bras tendu qui fait une grande boucle', 'Poignet cassé en rack'],
    cue: 'Pose la cloche en douceur, sans choc.'
  },
  press: {
    name: 'Military press', zone: 'haut', move: 'press', side: true, load: 'light',
    prim: ['Épaules', 'Triceps'], sec: ['Trapèzes', 'Abdos', 'Fessiers'],
    steps: ['Pars du rack, poing serré.', 'Fessiers, abdos et cuisses contractés.', 'Pousse droit vers le ciel, la cloche passe près de la tête.', 'Verrouille le bras, puis redescends au rack en contrôle.'],
    errors: ['Se cambrer pour pousser', 'Coude qui part sur le côté au départ', 'Bras pas verrouillé en haut'],
    cue: 'Gainage total, pousse vers le ciel.'
  },
  frontsquat: {
    name: 'Front squat en rack', zone: 'bas', move: 'frontsquat', side: true, load: 'mid',
    prim: ['Quadriceps', 'Fessiers'], sec: ['Abdos', 'Lombaires', 'Épaules'],
    steps: ['Cloche en rack, l’autre bras pour l’équilibre.', 'Descends entre les talons, buste droit.', 'Résiste à l’inclinaison vers la cloche.', 'Pousse le sol pour remonter.'],
    errors: ['Buste qui plonge vers l’avant', 'Talons qui décollent', 'Se pencher du côté de la cloche'],
    cue: 'Buste droit, résiste à la cloche.'
  },
  snatch: {
    name: 'Snatch (arraché)', zone: 'cardio', move: 'snatch', side: true, load: 'mid',
    prim: ['Fessiers', 'Ischios'], sec: ['Épaules', 'Trapèzes', 'Lombaires', 'Grip'],
    steps: ['Démarre comme un swing.', 'Claque les hanches : la cloche monte près du corps.', 'La main passe sous la cloche en douceur, bras verrouillé au-dessus de la tête.', 'Retourne la main et laisse retomber la cloche en swing.'],
    errors: ['La cloche qui claque sur l’avant-bras', 'Tirer trop tôt avec le bras', 'Se cambrer en haut'],
    cue: 'Main relâchée en haut, respire.'
  },
  row: {
    name: 'Rowing un bras', zone: 'haut', move: 'row', side: true, load: 'mid',
    prim: ['Grands dorsaux', 'Haut du dos'], sec: ['Biceps', 'Lombaires', 'Arrière d’épaule'],
    steps: ['En charnière de hanche, main libre en appui sur le genou.', 'Dos plat, la cloche pend sous l’épaule.', 'Tire la cloche vers la hanche, omoplate serrée.', 'Redescends en contrôle.'],
    errors: ['Le buste qui tourne', 'Dos rond', 'Tirer avec le biceps'],
    cue: 'Le coude va vers la poche arrière.'
  },
  halo: {
    name: 'Halo', zone: 'mobilite', move: 'halo', side: false, load: 'light',
    prim: ['Épaules'], sec: ['Trapèzes', 'Triceps', 'Abdos'],
    steps: ['Cloche tenue à l’envers par les cornes, devant le visage.', 'Fais-la tourner autour de la tête, au plus près.', 'Abdos et fessiers serrés, le buste ne bouge pas.', 'Alterne les sens.'],
    errors: ['Cambrer le dos', 'Mouvement trop large', 'Hausser les épaules'],
    cue: 'Près de la tête, buste immobile.'
  },
  bridge: {
    name: 'Pont fessier', zone: 'mobilite', move: 'bridge', side: false, load: 'none',
    prim: ['Fessiers'], sec: ['Ischios', 'Lombaires'],
    steps: ['Allongé, pieds à plat près des fesses.', 'Pousse dans les talons et lève les hanches.', 'Serre les fessiers 2 secondes en haut.', 'Redescends lentement.'],
    errors: ['Cambrer les lombaires', 'Pousser sur la pointe des pieds'],
    cue: 'Pousse dans les talons, serre en haut.'
  },
  deadbug: {
    name: 'Dead bug', zone: 'abdos', move: 'deadbug', side: false, load: 'none',
    prim: ['Abdos'], sec: ['Fléchisseurs de hanche', 'Épaules'],
    steps: ['Dos plaqué au sol, bras tendus vers le plafond.', 'Hanches et genoux à 90°.', 'Étends le bras et la jambe opposés en expirant.', 'Reviens et change de côté, le bas du dos reste collé.'],
    errors: ['Les lombaires qui décollent', 'Aller trop vite'],
    cue: 'Le bas du dos reste collé au sol.'
  },
  floorpress: {
    name: 'Floor press', zone: 'haut', move: 'floorpress', side: true, load: 'mid',
    prim: ['Pectoraux', 'Triceps'], sec: ['Épaules'],
    steps: ['Allongé, genoux pliés, roule pour amener la cloche en position.', 'Coude au sol, avant-bras vertical.', 'Pousse la cloche vers le plafond et verrouille.', 'Redescends jusqu’à poser le coude, en contrôle.'],
    errors: ['Poignet cassé', 'Coude qui claque au sol'],
    cue: 'Poignet droit, pousse vers le plafond.'
  },
  carry: {
    name: 'Suitcase carry', zone: 'abdos', move: 'carry', side: true, load: 'heavy',
    prim: ['Obliques', 'Grip'], sec: ['Trapèzes', 'Fessiers', 'Lombaires'],
    steps: ['Cloche dans une main, le long du corps.', 'Reste grand, épaules à la même hauteur.', 'Marche lentement sans te pencher.'],
    errors: ['Se pencher du côté de la cloche', 'Hausser l’épaule'],
    cue: 'Marche lentement, reste grand.'
  },
  carryrack: {
    name: 'Rack carry', zone: 'abdos', move: 'carryrack', side: true, load: 'mid',
    prim: ['Abdos'], sec: ['Épaules', 'Lombaires', 'Fessiers'],
    steps: ['Cloche en rack, poignet droit.', 'Côtes basses, fessiers serrés.', 'Marche lentement, respire derrière les abdos.'],
    errors: ['Se cambrer', 'Laisser le coude partir'],
    cue: 'Côtes basses, marche lentement.'
  },
  carrybu: {
    name: 'Bottoms-up carry', zone: 'abdos', move: 'carrybu', side: true, load: 'light',
    prim: ['Grip', 'Épaules'], sec: ['Abdos', 'Triceps'],
    steps: ['Cloche tenue à l’envers, fond vers le haut, avant-bras vertical.', 'Serre fort la poignée.', 'Marche lentement en gardant la cloche droite.'],
    errors: ['Poignet qui plie', 'Marcher trop vite'],
    cue: 'Serre la poignée, avance doucement.'
  }
};

/* Grands types de mouvements (Dan John) : sert au graphique « Équilibre » */
F.PAT = { charniere: 'Charnière', squat: 'Squat', pousser: 'Pousser', tirer: 'Tirer', porter: 'Porter', gainage: 'Gainage' };
(function () {
  var m = { swing: 'charniere', swing2: 'charniere', snatch: 'charniere', deadlift: 'charniere', clean: 'charniere', goblet: 'squat', frontsquat: 'squat', press: 'pousser', floorpress: 'pousser', row: 'tirer', carry: 'porter', carryrack: 'porter', carrybu: 'porter', halo: 'gainage', bridge: 'gainage', deadbug: 'gainage' };
  for (var k in m) if (F.EX[k]) F.EX[k].pat = m[k];
})();

F.LEVELS = { L: 'Léger', M: 'Moyen', H: 'Lourd', T: 'Test' };

/*
 Types de blocs :
  every    : reps toutes les N secondes (sets), alternance des côtés
  interval : travail / repos (sets)
  emom     : chaque minute ; list = items par minute ; alt 'side' (même liste, côté alterné) ou 'cycle'
  timed    : durée par côté
  reps     : à la répétition (bouton « Fait »), rounds, rest entre tours
  ladder   : échelles (rungs), items à n reps par côté
  amrap    : série max (par côté si unilatéral), puis « backoff » séries de retour aux 2/3, repos « rest »
  rest     : repos chronométré
 wave   : réglages par niveau (L léger, M moyen, H lourd, T test), fusionnés dans le bloc
 comp   : bloc ajouté en complément du programme d'origine
 exFrom : exercice choisi par la progression (ex. goblet → front squat)
*/
var WU_PRESS = { t: 'reps', title: 'Échauffement', rounds: 2, rest: 0, items: [{ ex: 'halo', reps: 5, note: 'par sens' }, { ex: 'goblet', reps: 5 }] };
var BACKOFF = { L: { backoff: 3 }, M: { backoff: 4 }, H: { backoff: 5 }, T: { backoff: 0 } };
var ROW_FIN = { t: 'reps', title: 'Rowing', comp: true, rounds: 2, rest: 45, items: [{ ex: 'row', reps: 8, perSide: true }] };
var CARRY_FIN = { t: 'timed', title: 'Suitcase carry', comp: true, ex: 'carry', dur: 30, perSide: true, sets: 2, rest: 20 };
var ABC_WAVE = { L: { minutes: 10 }, M: { minutes: 15 }, H: { minutes: 20 } };

F.SESSIONS = [
  {
    id: 'pressquat', name: 'Press & squat · série max', short: 'Press & squat', zone: 'haut', kind: 'composee', author: 'Série max et séries de retour · DeLorme',
    desc: 'Pour chaque mouvement : une série au maximum de reps propres, puis des séries de retour aux deux tiers de ce nombre. Léger : 3 séries de retour, moyen : 4, lourd : 5. Idéal avec une seule cloche.',
    goal: 'Règle de DeLorme, reprise par Dan John : moins de 6 reps à la série max, la cloche est lourde pour ce mouvement ; de 8 à 12, garde-la ; 15 et plus, passe au niveau suivant (front squat, puis cloche plus lourde).',
    levels: ['L', 'M', 'H', 'T'], defLevel: 'M',
    blocks: [
      { t: 'reps', title: 'Échauffement', rounds: 2, rest: 0, items: [{ ex: 'halo', reps: 5, note: 'par sens' }, { ex: 'goblet', reps: 5 }, { ex: 'swing2', reps: 10 }] },
      { t: 'amrap', title: 'Press', ex: 'press', key: 'press', backoff: 4, rest: 75, wave: BACKOFF },
      { t: 'rest', dur: 90 },
      { t: 'amrap', title: 'Squat', ex: 'goblet', alt: 'frontsquat', exFrom: 'squat', key: 'squat', backoff: 4, rest: 75, wave: BACKOFF },
      { t: 'rest', dur: 60, wave: { T: { skip: true } } },
      { t: 'reps', title: 'Rowing', comp: true, rounds: 2, rest: 45, items: [{ ex: 'row', reps: 8, perSide: true }], wave: { T: { skip: true } } }
    ]
  },
  {
    id: 'abc', name: 'Armor Building Complex', zone: 'full', kind: 'origine', author: 'Dan John',
    desc: 'Chaque minute : 2 cleans, 1 press, 3 front squats. C’est la base de l’Armor Building Formula de Dan John. Léger : 10 min, moyen : 15 min, lourd : 20 min. En complément : rowing et portés, pour tirer et porter autant que tu pousses.',
    needsPair: true, levels: ['L', 'M', 'H'], defLevel: 'H',
    singleNote: 'Prévu avec 2 kettlebells. Avec une seule, version « chain » à un bras : un tour à droite, un tour à gauche, une minute chacun.',
    blocks: [
      { t: 'reps', title: 'Échauffement', rounds: 2, rest: 0, items: [{ ex: 'halo', reps: 5, note: 'par sens' }, { ex: 'goblet', reps: 5 }, { ex: 'swing2', reps: 10 }] },
      { t: 'emom', title: 'Complexe', minutes: 20, alt: 'side', wave: ABC_WAVE, list: [[{ ex: 'clean', reps: 2 }, { ex: 'press', reps: 1 }, { ex: 'frontsquat', reps: 3 }]] },
      ROW_FIN, CARRY_FIN
    ],
    doubleBlocks: [
      { t: 'reps', title: 'Échauffement', rounds: 2, rest: 0, items: [{ ex: 'halo', reps: 5, note: 'par sens' }, { ex: 'goblet', reps: 5 }, { ex: 'swing2', reps: 10 }] },
      { t: 'emom', title: 'Complexe (2 cloches)', minutes: 20, alt: 'none', double: true, wave: ABC_WAVE, list: [[{ ex: 'clean', reps: 2 }, { ex: 'press', reps: 1 }, { ex: 'frontsquat', reps: 3 }]] },
      ROW_FIN, CARRY_FIN
    ]
  },
  {
    id: 'rop-light', name: 'Rite of Passage · jour léger', zone: 'haut', kind: 'origine', author: 'Pavel Tsatsouline · Enter the Kettlebell',
    desc: 'Échelles de clean & press. Les tractions sont remplacées par du rowing si tu n’as pas de barre.',
    goal: 'Objectif du jour lourd : 5 échelles de 5. Jour moyen : un barreau de moins, jour léger : deux de moins.',
    blocks: [
      WU_PRESS,
      { t: 'ladder', title: 'Échelles clean & press', rungs: [1], ladders: 3, rest: 60, items: [{ ex: 'clean', reps: 1 }, { ex: 'press', reps: 'n' }], pull: 'row' },
      { t: 'interval', title: 'Swings', ex: 'swing2', work: 30, rest: 30, sets: 5 }
    ]
  },
  {
    id: 'rop-medium', name: 'Rite of Passage · jour moyen', zone: 'haut', kind: 'origine', author: 'Pavel Tsatsouline · Enter the Kettlebell',
    desc: 'Échelles de clean & press 1-2. Les tractions sont remplacées par du rowing si tu n’as pas de barre.',
    goal: 'Objectif du jour lourd : 5 échelles de 5. Jour moyen : un barreau de moins, jour léger : deux de moins.',
    blocks: [
      WU_PRESS,
      { t: 'ladder', title: 'Échelles clean & press', rungs: [1, 2], ladders: 3, rest: 60, items: [{ ex: 'clean', reps: 1 }, { ex: 'press', reps: 'n' }], pull: 'row' },
      { t: 'interval', title: 'Swings', ex: 'swing2', work: 30, rest: 30, sets: 6 }
    ]
  },
  {
    id: 'rop-heavy', name: 'Rite of Passage · jour lourd', zone: 'haut', kind: 'origine', author: 'Pavel Tsatsouline · Enter the Kettlebell',
    desc: 'Échelles de clean & press 1-2-3. Ajoute une échelle quand c’est solide, jusqu’à 5 échelles de 5.',
    goal: 'Objectif : 5 échelles de 1-2-3-4-5 au jour lourd, puis passer à la cloche suivante.',
    blocks: [
      WU_PRESS,
      { t: 'ladder', title: 'Échelles clean & press', rungs: [1, 2, 3], ladders: 3, rest: 90, items: [{ ex: 'clean', reps: 1 }, { ex: 'press', reps: 'n' }], pull: 'row' },
      { t: 'interval', title: 'Swings', ex: 'swing2', work: 30, rest: 30, sets: 6 }
    ]
  },
  {
    id: 'swing3030', name: 'Swings 30/30', zone: 'cardio', kind: 'composee', author: 'Format d’intervalles classique',
    desc: '30 s de swings, 30 s de repos. Léger : 10 min, moyen : 15 min, lourd : 20 min. Le plan fait monter la durée petit à petit.',
    levels: ['L', 'M', 'H'], defLevel: 'L',
    blocks: [
      { t: 'reps', title: 'Échauffement', rounds: 1, rest: 0, items: [{ ex: 'goblet', reps: 5 }, { ex: 'halo', reps: 5, note: 'par sens' }] },
      { t: 'interval', title: 'Swings', ex: 'swing2', work: 30, rest: 30, sets: 10, wave: { L: { sets: 10 }, M: { sets: 15 }, H: { sets: 20 } } }
    ]
  },
  {
    id: 'snatch1515', name: 'Snatch 15:15', zone: 'cardio', kind: 'origine', author: 'Falatic et al., J. Strength Cond. Res. 2015',
    desc: 'Snatchs : 15 s d’effort, 15 s de repos, en alternant les mains. Garde un rythme régulier. Le protocole d’origine dure 20 min (lourd) ; léger : 10 min, moyen : 15 min.',
    evidence: 'En 4 semaines (3 séances par semaine), ce protocole a augmenté la VO2max d’environ 6 % chez des joueuses de football universitaires.',
    levels: ['L', 'M', 'H'], defLevel: 'H',
    blocks: [
      { t: 'reps', title: 'Échauffement', rounds: 2, rest: 0, items: [{ ex: 'swing2', reps: 10 }, { ex: 'goblet', reps: 5 }] },
      { t: 'interval', title: 'Snatchs', ex: 'snatch', work: 15, rest: 15, sets: 40, wave: { L: { sets: 20 }, M: { sets: 30 }, H: { sets: 40 } } }
    ]
  },
  {
    id: 'pm-swing', name: 'Program Minimum · swings', zone: 'full', kind: 'origine', author: 'Pavel Tsatsouline · Enter the Kettlebell',
    desc: 'La partie swings du Program Minimum : 12 minutes d’intervalles. Arrête la série dès que la technique se dégrade, récupère en marchant.',
    evidence: 'Utilisé dans l’étude de Lake & Lauder (2012) : 6 semaines de swings ont amélioré la force maximale et explosive.',
    blocks: [
      { t: 'reps', title: 'Échauffement', rounds: 2, rest: 0, items: [{ ex: 'goblet', reps: 5 }, { ex: 'halo', reps: 5, note: 'par sens' }] },
      { t: 'interval', title: 'Swings', ex: 'swing2', work: 30, rest: 30, sets: 12, note: 'Repos actif : marche, secoue les bras' }
    ]
  },
  {
    id: 'gs-swing', name: 'Goblet squat & swings', zone: 'bas', kind: 'composee', author: 'Inspirée de Dan John',
    desc: 'EMOM alterné : une minute de goblet squats, une minute de swings. Léger : 10 min, moyen : 16 min, lourd : 20 min.',
    levels: ['L', 'M', 'H'], defLevel: 'M',
    blocks: [
      { t: 'reps', title: 'Échauffement', rounds: 2, rest: 0, items: [{ ex: 'halo', reps: 5, note: 'par sens' }, { ex: 'bridge', reps: 8 }] },
      { t: 'emom', title: 'EMOM', minutes: 16, alt: 'cycle', wave: { L: { minutes: 10 }, M: { minutes: 16 }, H: { minutes: 20 } }, list: [[{ ex: 'goblet', reps: 5 }], [{ ex: 'swing2', reps: 15 }]] }
    ]
  },
  {
    id: 'upper', name: 'Press, row & floor press', zone: 'haut', kind: 'composee', author: 'Exercices de base StrongFirst',
    desc: 'Circuit haut du corps : pousser au-dessus de la tête, tirer, pousser allongé. Léger : 2 tours, moyen : 3, lourd : 4.',
    levels: ['L', 'M', 'H'], defLevel: 'M',
    blocks: [
      { t: 'reps', title: 'Échauffement', rounds: 1, rest: 0, items: [{ ex: 'halo', reps: 5, note: 'par sens' }, { ex: 'swing2', reps: 10 }] },
      { t: 'reps', title: 'Circuit', rounds: 3, rest: 60, wave: { L: { rounds: 2 }, M: { rounds: 3 }, H: { rounds: 4 } }, items: [{ ex: 'press', reps: 5, perSide: true }, { ex: 'row', reps: 8, perSide: true }, { ex: 'floorpress', reps: 8, perSide: true }, { ex: 'halo', reps: 5, note: 'par sens' }] }
    ]
  },
  {
    id: 'lower', name: 'Deadlift, goblet & swings', zone: 'bas', kind: 'composee', author: 'Exercices de base StrongFirst',
    desc: 'Circuit bas du corps : charnière lente, squat, charnière explosive, pont fessier. Léger : 2 tours, moyen : 3, lourd : 4. Portés en complément.',
    levels: ['L', 'M', 'H'], defLevel: 'M',
    blocks: [
      { t: 'reps', title: 'Circuit', rounds: 3, rest: 60, wave: { L: { rounds: 2 }, M: { rounds: 3 }, H: { rounds: 4 } }, items: [{ ex: 'deadlift', reps: 10 }, { ex: 'goblet', reps: 8 }, { ex: 'swing2', reps: 15 }, { ex: 'bridge', reps: 12 }] },
      CARRY_FIN
    ]
  },
  {
    id: 'core', name: 'Gainage chargé', zone: 'abdos', kind: 'composee', author: 'Inspirée de McGill & Marshall, 2012',
    desc: 'Portés et gainage : le bottoms-up carry est celui qui a le plus activé les muscles dans l’étude de McGill & Marshall.',
    blocks: [
      { t: 'timed', title: 'Dead bug', ex: 'deadbug', dur: 40, perSide: false, sets: 2, rest: 20 },
      { t: 'timed', title: 'Suitcase carry', ex: 'carry', dur: 30, perSide: true, sets: 2, rest: 20 },
      { t: 'timed', title: 'Rack carry', ex: 'carryrack', dur: 30, perSide: true, sets: 2, rest: 20 },
      { t: 'timed', title: 'Bottoms-up carry', ex: 'carrybu', dur: 20, perSide: true, sets: 2, rest: 20 },
      { t: 'timed', title: 'Pont fessier', ex: 'bridge', dur: 40, perSide: false, sets: 1 }
    ]
  },
  {
    id: 'mobility', name: 'Mobilité & récupération', zone: 'mobilite', kind: 'composee', author: 'Séance douce',
    desc: 'Pour les jours faciles : hanches, épaules et gainage, sans forcer.',
    blocks: [
      { t: 'timed', title: 'Halo', ex: 'halo', dur: 45, perSide: false, sets: 2, rest: 15 },
      { t: 'timed', title: 'Goblet squat lent', ex: 'goblet', dur: 45, perSide: false, sets: 2, rest: 15 },
      { t: 'timed', title: 'Pont fessier', ex: 'bridge', dur: 45, perSide: false, sets: 2, rest: 15 },
      { t: 'timed', title: 'Dead bug', ex: 'deadbug', dur: 45, perSide: false, sets: 2, rest: 15 }
    ]
  }
];

/*
 Plan de 12 semaines (Dan John : régularité, vagues de charge, variété ciblée ; Bromley : base puis pointe).
 Chaque semaine : press & squat, un jour facile, ABC, Rite of Passage, swings (base) ou snatchs (pointe).
 Le volume d'une séance ne monte jamais de plus de 50 % d'une semaine sur l'autre ; décharge en semaines 6 et 12.
*/
F.PHASES = { base: 'Base', deload: 'Décharge', peak: 'Pointe', test: 'Tests' };
F.PLAN = [
  { ph: 'base', a: 'L', b: 'L', c: 'rop-light', d: ['swing3030', 'L'] },
  { ph: 'base', a: 'M', b: 'L', c: 'rop-light', d: ['swing3030', 'M'] },
  { ph: 'base', a: 'M', b: 'M', c: 'rop-medium', d: ['swing3030', 'M'] },
  { ph: 'base', a: 'H', b: 'M', c: 'rop-medium', d: ['swing3030', 'H'] },
  { ph: 'base', a: 'M', b: 'H', c: 'rop-heavy', d: ['swing3030', 'H'] },
  { ph: 'deload', a: 'L', b: 'L', c: 'rop-light', d: ['swing3030', 'L'] },
  { ph: 'peak', a: 'M', b: 'M', c: 'rop-medium', d: ['snatch1515', 'L'] },
  { ph: 'peak', a: 'H', b: 'M', c: 'rop-heavy', d: ['snatch1515', 'M'] },
  { ph: 'peak', a: 'L', b: 'H', c: 'rop-medium', d: ['snatch1515', 'M'] },
  { ph: 'peak', a: 'H', b: 'L', c: 'rop-heavy', d: ['snatch1515', 'H'] },
  { ph: 'peak', a: 'M', b: 'H', c: 'rop-heavy', d: ['snatch1515', 'H'] },
  { ph: 'test', a: 'T', b: 'L', c: 'rop-light', d: ['swing3030', 'L'] }
];
F.planSlots = function (n) {
  var w = F.PLAN[Math.max(0, Math.min(F.PLAN.length - 1, n - 1))];
  return [
    { key: 'a', sid: 'pressquat', lv: w.a, day: 'lun' },
    { key: 'e', easy: true, day: 'mar' },
    { key: 'b', sid: 'abc', lv: w.b, day: 'mer' },
    { key: 'c', sid: w.c, lv: null, day: 'ven' },
    { key: 'd', sid: w.d[0], lv: w.d[1], day: 'sam' }
  ];
};

F.WEIGHTS = [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 32, 36, 40, 44, 48];

/* Niveau effectif d'une séance */
F.levelOf = function (s, lv) {
  if (!s || !s.levels) return null;
  return s.levels.indexOf(lv) >= 0 ? lv : (s.defLevel || s.levels[0]);
};
F.vars = F.vars || function () { return {}; };
/* Blocs résolus : version 1 ou 2 cloches, niveau, exercice choisi par la progression */
F.blocksFor = function (session, inv, opts) {
  opts = opts || {};
  var base = (session.needsPair && F.hasPair(inv) && session.doubleBlocks) ? session.doubleBlocks : session.blocks;
  var lv = F.levelOf(session, opts.level), vars = opts.vars || F.vars();
  return base.map(function (b) {
    var o = {}, k;
    for (k in b) o[k] = b[k];
    if (lv && b.wave && b.wave[lv]) for (k in b.wave[lv]) o[k] = b.wave[lv][k];
    if (b.exFrom && vars[b.exFrom]) o.ex = vars[b.exFrom];
    return o;
  }).filter(function (b) { return !b.skip; });
};

/* Compile une séance en étapes chronologiques */
F.compile = function (session, inv, opts) {
  var blocks = F.blocksFor(session, inv, opts);
  var steps = [];
  blocks.forEach(function (b, bi) {
    var title = b.title || (b.t === 'rest' ? 'Repos' : '');
    var push = function (s) { s.block = bi; s.blockTitle = title; s.warm = title === 'Échauffement'; steps.push(s); };
    var side = function (exId, i) { return F.EX[exId] && F.EX[exId].side ? (i % 2 === 0 ? 'R' : 'L') : null; };
    if (b.t === 'every') {
      for (var i = 0; i < b.sets; i++) push({ kind: 'work', timed: true, dur: b.every, items: [{ ex: b.ex, reps: b.reps }], side: side(b.ex, i), set: i + 1, sets: b.sets, hint: b.reps + ' reps, puis repos jusqu’au signal' });
    } else if (b.t === 'interval') {
      for (var j = 0; j < b.sets; j++) {
        push({ kind: 'work', timed: true, dur: b.work, items: [{ ex: b.ex, reps: null }], side: side(b.ex, j), set: j + 1, sets: b.sets, hint: b.note || 'Rythme régulier' });
        if (j < b.sets - 1) push({ kind: 'rest', timed: true, dur: b.rest, set: j + 1, sets: b.sets, next: b.ex });
      }
    } else if (b.t === 'emom') {
      for (var m = 0; m < b.minutes; m++) {
        var list = b.alt === 'cycle' ? b.list[m % b.list.length] : b.list[0];
        var sd = b.alt === 'side' ? (m % 2 === 0 ? 'R' : 'L') : null;
        push({ kind: 'work', timed: true, dur: 60, items: list, side: sd, set: m + 1, sets: b.minutes, double: !!b.double, hint: 'Repos jusqu’à la minute suivante' });
      }
    } else if (b.t === 'timed') {
      var sets = b.sets || 1;
      for (var k = 0; k < sets; k++) {
        var sides = b.perSide ? ['R', 'L'] : [null];
        sides.forEach(function (s, si) {
          push({ kind: 'work', timed: true, dur: b.dur, items: [{ ex: b.ex, reps: null }], side: s, set: k + 1, sets: sets, hint: b.note || '' });
          var last = (k === sets - 1) && (si === sides.length - 1);
          if (!last && b.rest) push({ kind: 'rest', timed: true, dur: b.rest, set: k + 1, sets: sets, next: b.ex });
        });
      }
    } else if (b.t === 'reps') {
      for (var r = 0; r < b.rounds; r++) {
        b.items.forEach(function (it) {
          var sides = it.perSide ? ['R', 'L'] : [null];
          sides.forEach(function (s) { push({ kind: 'work', timed: false, items: [{ ex: it.ex, reps: it.reps }], side: s, set: r + 1, sets: b.rounds, hint: it.note || '' }); });
        });
        if (r < b.rounds - 1 && b.rest) push({ kind: 'rest', timed: true, dur: b.rest, set: r + 1, sets: b.rounds, next: b.items[0].ex });
      }
    } else if (b.t === 'ladder') {
      var total = b.ladders;
      for (var l = 0; l < b.ladders; l++) {
        b.rungs.forEach(function (n) {
          ['R', 'L'].forEach(function (s) {
            push({ kind: 'work', timed: false, items: b.items.map(function (it) { return { ex: it.ex, reps: it.reps === 'n' ? n : it.reps }; }), side: s, set: l + 1, sets: total, rung: n, hint: 'Barreau ' + n + ' · échelle ' + (l + 1) + '/' + total });
          });
          if (b.pull) ['R', 'L'].forEach(function (s) { push({ kind: 'work', timed: false, items: [{ ex: b.pull, reps: n * 2 }], side: s, set: l + 1, sets: total, rung: n, hint: 'À la place des tractions' }); });
        });
        if (l < b.ladders - 1) push({ kind: 'rest', timed: true, dur: b.rest, set: l + 1, sets: total, next: b.items[0].ex });
      }
    } else if (b.t === 'amrap') {
      var sidesA = F.EX[b.ex] && F.EX[b.ex].side ? ['R', 'L'] : [null];
      var nb = b.backoff || 0, tot = nb + 1;
      sidesA.forEach(function (s) {
        push({ kind: 'work', timed: false, items: [{ ex: b.ex, reps: 'max' }], side: s, set: 1, sets: tot, amrap: b.key + (s ? '_' + s : ''), hint: 'Série max : autant de reps propres que possible. Arrête-toi dès que la technique se dégrade.' });
      });
      for (var q = 0; q < nb; q++) {
        push({ kind: 'rest', timed: true, dur: b.rest, set: q + 1, sets: tot, next: b.ex });
        sidesA.forEach(function (s) {
          push({ kind: 'work', timed: false, items: [{ ex: b.ex, reps: { ref: b.key + (s ? '_' + s : ''), f: 2 / 3 } }], side: s, set: q + 2, sets: tot, hint: 'Série de retour : deux tiers de ta série max' });
        });
      }
    } else if (b.t === 'rest') {
      push({ kind: 'rest', timed: true, dur: b.dur, set: 1, sets: 1 });
    }
  });
  return steps;
};

F.estimate = function (session, inv, opts) {
  var steps = F.compile(session, inv, opts), s = 0;
  steps.forEach(function (st) {
    if (st.timed) s += st.dur;
    else s += st.items.reduce(function (a, it) { var r = typeof it.reps === 'number' ? it.reps : it.reps === 'max' ? 10 : it.reps ? 7 : 5; return a + 4 + r * 3; }, 0);
  });
  return Math.round(s / 60);
};

F.hasPair = function (inv) { return Object.keys(inv || {}).some(function (w) { return inv[w] > 1; }); };
F.owned = function (inv) { return Object.keys(inv || {}).map(Number).filter(function (w) { return inv[w] > 0; }).sort(function (a, b) { return a - b; }); };
F.pickWeight = function (exId, inv) {
  var ex = F.EX[exId], o = F.owned(inv);
  if (!ex || ex.load === 'none' || !o.length) return 0;
  if (o.length === 1) return o[0];
  if (ex.load === 'heavy') return o[o.length - 1];
  if (ex.load === 'light') return o[0];
  return o[Math.floor((o.length - 1) / 2)];
};
F.adaptation = function (session, inv) {
  if (session.needsPair && !F.hasPair(inv)) return session.singleNote || 'Version adaptée à une seule kettlebell.';
  if (session.needsPair && F.hasPair(inv)) return 'Tu as une paire : version originale à deux kettlebells.';
  return '';
};
