import { nomeTappa } from '../content/sentiero.ts';

// Ogni riga segue lo stesso ordine del disegno. La riga zero è il primo invito.
const capitoli = [
  [
    'La luna spezzata',
    'Accendi la strada verso la torre.',
    'Sette note',
    'Una costellazione!',
    'Di nuovo in asse!',
    'La porta è aperta',
    'La torre canta',
  ],
  [
    'Gli archi sospesi',
    'Costruisci la strada a testa in giù.',
    'Il primo arco',
    'Un ponte nel cielo',
    'Anche al contrario!',
    'L’ultimo arco',
    'La città si ribalta',
  ],
  [
    'Il dorso di Lo Shu',
    'Ricomponi il guscio della tartaruga.',
    'Una scaglia d’oro',
    'Un’altra coppia',
    'Una croce di luce',
    'Gli ultimi angoli',
    'Lo Shu si sveglia',
  ],
  [
    'La piazza del sole',
    'Porta l’ombra fino a mezzogiorno.',
    'Spunta il sole',
    'Si allunga l’ombra',
    'Si apre la piazza',
    'Quasi mezzogiorno',
    'Il sole è allo zenit',
  ],
  [
    'Il giardino a spirale',
    'Fai sbocciare il fiore della notte.',
    'Il primo germoglio',
    'Due foglioline',
    'Si apre il bocciolo',
    'Una spirale di semi',
    'È fiorito!',
  ],
  [
    'Il centro del tempo',
    'Rimetti in moto l’orologio senza lancette.',
    'Il primo anello',
    'Due giri nel vuoto',
    'Un nuovo quadrante',
    'Il tempo riparte',
    'L’ora dello zero',
  ],
  [
    'La grande leva',
    'Solleva il pianeta con una leva.',
    'Un peso sul piatto',
    'Ancora un po’',
    'Il pianeta si muove',
    'Si stacca da terra',
    'Il mondo si solleva',
  ],
  [
    'L’osservatorio',
    'Ritrova le sette luci della prima luna.',
    'La prima luce',
    'Un lampo fra le stelle',
    'La lente si accende',
    'Manca una luce',
    'Tutto il cielo suona',
  ],
] as const;
const inviti = [
  [
    'Accendi la strada verso la torre.',
    'Unisci le stelle per disegnare il cielo.',
    'Raddrizza la luna sulla bilancia.',
    'Colpisci la luna per aprire la porta.',
    'Raggiungi la torre e falla cantare.',
  ],
  [
    '',
    'Allunga il ponte.',
    'Costruisci l’arco rovesciato.',
    'Chiudi il ponte con un altro arco.',
    'Capovolgi la città.',
  ],
  ['', 'Accosta altre due scaglie.', 'Completa la croce.', 'Riempi i quattro angoli.', 'Sveglia la tartaruga.'],
  [
    '',
    'Muovi il sole lungo la piazza.',
    'Apri i raggi della meridiana.',
    'Porta il sole sopra la punta.',
    'Ferma l’ombra a mezzogiorno.',
  ],
  ['', 'Fai spuntare le foglie.', 'Apri il bocciolo.', 'Disegna la spirale di semi.', 'Fai sbocciare i petali.'],
  [
    '',
    'Aggiungi il secondo anello.',
    'Accendi le ore.',
    'Fai girare il quadrante.',
    'Scopri cosa c’è al centro.',
  ],
  ['', 'Aggiungi un contrappeso.', 'Metti in moto la leva.', 'Stacca il pianeta da terra.', 'Solleva il mondo.'],
  [
    '',
    'Cerca altre due luci.',
    'Accendi la lente.',
    'Ritrova la sesta luce.',
    'Suona l’ultima nota del viaggio.',
  ],
];
const bis = [
  'Disegna la prossima costellazione.',
  'Unisci la seconda stella.',
  'Continua a tracciare il cielo.',
  'Ancora due stelle.',
  'Chiudi la costellazione.',
  'Costellazione completa!',
];
export const titolo = (n: number) => capitoli[n - 1]?.[0] ?? nomeTappa(n);
export const invito = (n: number, k: number) =>
  inviti[n - 1]?.[k] || capitoli[n - 1]?.[k === 5 ? 6 : 1] || bis[k];
export const traguardo = (n: number, k: number) =>
  capitoli[n - 1]?.[k + 1] ?? (k === 5 ? nomeTappa(n) : 'Una stella in più');
