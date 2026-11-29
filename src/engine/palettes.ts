import type { SpeciesId } from '../shared/types';

export type Rgba = readonly [number, number, number, number];

export type PotStyle = 'terracotta' | 'stoneMound' | 'slatePot' | 'ceramicTray' | 'sandMound';

export interface PotPalette {
  style: PotStyle;
  /** Four shading tones from shadow to sunlit highlight. */
  shades: readonly [Rgba, Rgba, Rgba, Rgba];
  rimHighlight: Rgba;
  soil: readonly [Rgba, Rgba, Rgba];
  seed: readonly [Rgba, Rgba];
  /** Optional accent shades for moss on stone mound or zen rock on bonsai tray. */
  detail?: readonly [Rgba, Rgba, Rgba];
}

export interface BirdPalette {
  body: Rgba;
  wing: Rgba;
  belly: Rgba;
  beak: Rgba;
  crest?: Rgba;
}

export interface SpeciesPalette {
  id: SpeciesId;
  outline: Rgba;
  /** Four bark tones: deep shadow, mid shadow, warm mid, sunlit highlight. */
  bark: readonly [Rgba, Rgba, Rgba, Rgba];
  /** Four foliage tones: cool shadow, base mid, sunlit mid, warm highlight. */
  foliage: readonly [Rgba, Rgba, Rgba, Rgba];
  /** Sprout tones: stem shadow, stem mid, bright cotyledon leaf highlight. */
  sprout: readonly [Rgba, Rgba, Rgba];
  /** Primary species accents (acorns, blossoms, snow caps, autumn crests). */
  accents: readonly Rgba[];
  /** Secondary accents (acorn caps, blossom centers, pinecones, stone flecks). */
  secondaryAccents: readonly Rgba[];
  pot: PotPalette;
  particles: {
    keystroke: readonly Rgba[];
    leaf: readonly Rgba[];
    shimmer: readonly Rgba[];
  };
  bird: BirdPalette;
  butterfly: readonly [Rgba, Rgba];
  hex: {
    outline: string;
    bark: readonly [string, string, string, string];
    foliage: readonly [string, string, string, string];
    accent: string;
    pot: string;
  };
}

function hexToRgba(hex: string, alpha = 255): Rgba {
  const clean = hex.startsWith('#') ? hex.slice(1) : hex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [r, g, b, alpha] as const;
}

const OUTLINE_HEX = '#17141d';
const OUTLINE_RGBA = hexToRgba(OUTLINE_HEX);

export const PALETTES: Record<SpeciesId, SpeciesPalette> = {
  oak: {
    id: 'oak',
    outline: OUTLINE_RGBA,
    bark: [
      hexToRgba('#3b2318'),
      hexToRgba('#5c3824'),
      hexToRgba('#7d4e31'),
      hexToRgba('#a36c45'),
    ],
    foliage: [
      hexToRgba('#1b4332'),
      hexToRgba('#2d6a4f'),
      hexToRgba('#52b788'),
      hexToRgba('#95d57a'),
    ],
    sprout: [
      hexToRgba('#2d6a4f'),
      hexToRgba('#52b788'),
      hexToRgba('#a9e378'),
    ],
    accents: [
      hexToRgba('#d49b35'), // golden acorn body
      hexToRgba('#f6d56f'), // acorn glint
      hexToRgba('#b8df82'), // fresh sunlit leaf tip
    ],
    secondaryAccents: [
      hexToRgba('#7c4d25'), // acorn cap
      hexToRgba('#5e371a'), // acorn cap shadow
    ],
    pot: {
      style: 'terracotta',
      shades: [
        hexToRgba('#6e2e20'),
        hexToRgba('#9c452e'),
        hexToRgba('#c25e40'),
        hexToRgba('#de7d5b'),
      ],
      rimHighlight: hexToRgba('#efa182'),
      soil: [
        hexToRgba('#36231a'),
        hexToRgba('#4f3425'),
        hexToRgba('#6b4733'),
      ],
      seed: [
        hexToRgba('#8f5d32'),
        hexToRgba('#d9a45b'),
      ],
    },
    particles: {
      keystroke: [
        hexToRgba('#ffd166'),
        hexToRgba('#fff3b0'),
        hexToRgba('#7ae582'),
      ],
      leaf: [
        hexToRgba('#52b788'),
        hexToRgba('#95d57a'),
        hexToRgba('#2d6a4f'),
      ],
      shimmer: [
        hexToRgba('#ffe680'),
        hexToRgba('#ffffff'),
      ],
    },
    bird: {
      body: hexToRgba('#3a86ff'),
      wing: hexToRgba('#1d4ed8'),
      belly: hexToRgba('#f4a261'),
      beak: hexToRgba('#ffd166'),
    },
    butterfly: [hexToRgba('#ffd166'), hexToRgba('#f4a261')],
    hex: {
      outline: OUTLINE_HEX,
      bark: ['#3b2318', '#5c3824', '#7d4e31', '#a36c45'],
      foliage: ['#1b4332', '#2d6a4f', '#52b788', '#95d57a'],
      accent: '#f6d56f',
      pot: '#c25e40',
    },
  },

  sakura: {
    id: 'sakura',
    outline: OUTLINE_RGBA,
    bark: [
      hexToRgba('#2b1926'),
      hexToRgba('#462939'),
      hexToRgba('#633c4d'),
      hexToRgba('#855767'),
    ],
    foliage: [
      hexToRgba('#9e4770'),
      hexToRgba('#d96b98'),
      hexToRgba('#f497b6'),
      hexToRgba('#ffd6e7'),
    ],
    sprout: [
      hexToRgba('#3b7a57'),
      hexToRgba('#6ab07c'),
      hexToRgba('#b8e6a3'),
    ],
    accents: [
      hexToRgba('#fff5f8'), // cream blossom highlight
      hexToRgba('#ff85b3'), // vibrant petal
      hexToRgba('#ffe0ec'), // soft pastel petal
    ],
    secondaryAccents: [
      hexToRgba('#c9184a'), // blossom center
      hexToRgba('#ffccd5'), // bud blush
    ],
    pot: {
      style: 'terracotta',
      shades: [
        hexToRgba('#703329'),
        hexToRgba('#9e4c3b'),
        hexToRgba('#c46652'),
        hexToRgba('#e08772'),
      ],
      rimHighlight: hexToRgba('#f2ac9b'),
      soil: [
        hexToRgba('#362324'),
        hexToRgba('#4f3433'),
        hexToRgba('#6b4844'),
      ],
      seed: [
        hexToRgba('#7a444d'),
        hexToRgba('#e397ab'),
      ],
    },
    particles: {
      keystroke: [
        hexToRgba('#ffd6e7'),
        hexToRgba('#fff5f8'),
        hexToRgba('#ffd166'),
      ],
      leaf: [
        hexToRgba('#f497b6'),
        hexToRgba('#ffd6e7'),
        hexToRgba('#fff5f8'),
      ],
      shimmer: [
        hexToRgba('#fff5f8'),
        hexToRgba('#ffe680'),
      ],
    },
    bird: {
      body: hexToRgba('#c98a7c'),
      wing: hexToRgba('#8a544b'),
      belly: hexToRgba('#fce8ee'),
      beak: hexToRgba('#f4c95d'),
    },
    butterfly: [hexToRgba('#ff8fab'), hexToRgba('#fff0f5')],
    hex: {
      outline: OUTLINE_HEX,
      bark: ['#2b1926', '#462939', '#633c4d', '#855767'],
      foliage: ['#9e4770', '#d96b98', '#f497b6', '#ffd6e7'],
      accent: '#fff5f8',
      pot: '#c46652',
    },
  },

  pine: {
    id: 'pine',
    outline: OUTLINE_RGBA,
    bark: [
      hexToRgba('#381d18'),
      hexToRgba('#5b2e22'),
      hexToRgba('#7e422e'),
      hexToRgba('#a15a3f'),
    ],
    foliage: [
      hexToRgba('#113038'),
      hexToRgba('#1b4d4f'),
      hexToRgba('#2d736c'),
      hexToRgba('#4ea89b'),
    ],
    sprout: [
      hexToRgba('#1f5e53'),
      hexToRgba('#3e8e7e'),
      hexToRgba('#7cd4b8'),
    ],
    accents: [
      hexToRgba('#d2ecf7'), // crisp snow shadow
      hexToRgba('#eef8fc'), // snow mid
      hexToRgba('#ffffff'), // snow sparkle
    ],
    secondaryAccents: [
      hexToRgba('#6b3c22'), // pinecone shadow
      hexToRgba('#9c5b33'), // warm pinecone
    ],
    pot: {
      style: 'stoneMound',
      shades: [
        hexToRgba('#3e4852'),
        hexToRgba('#586573'),
        hexToRgba('#778594'),
        hexToRgba('#99a8b5'),
      ],
      rimHighlight: hexToRgba('#b8c7d4'),
      soil: [
        hexToRgba('#2c3329'),
        hexToRgba('#414a3b'),
        hexToRgba('#5a634f'),
      ],
      seed: [
        hexToRgba('#5c341f'),
        hexToRgba('#9c5b33'),
      ],
      detail: [
        hexToRgba('#315e3d'),
        hexToRgba('#4e8b52'),
        hexToRgba('#7bc46b'),
      ],
    },
    particles: {
      keystroke: [
        hexToRgba('#caf0f8'),
        hexToRgba('#ffd166'),
        hexToRgba('#ffffff'),
      ],
      leaf: [
        hexToRgba('#2d736c'),
        hexToRgba('#4ea89b'),
        hexToRgba('#eef8fc'),
      ],
      shimmer: [
        hexToRgba('#ffffff'),
        hexToRgba('#ffe680'),
      ],
    },
    bird: {
      body: hexToRgba('#d62828'),
      wing: hexToRgba('#9b1b1b'),
      belly: hexToRgba('#f25c54'),
      beak: hexToRgba('#f77f00'),
      crest: hexToRgba('#d62828'),
    },
    butterfly: [hexToRgba('#90e0ef'), hexToRgba('#caf0f8')],
    hex: {
      outline: OUTLINE_HEX,
      bark: ['#381d18', '#5b2e22', '#7e422e', '#a15a3f'],
      foliage: ['#113038', '#1b4d4f', '#2d736c', '#4ea89b'],
      accent: '#eef8fc',
      pot: '#586573',
    },
  },

  maple: {
    id: 'maple',
    outline: OUTLINE_RGBA,
    bark: [
      hexToRgba('#322c2b'),
      hexToRgba('#4d4340'),
      hexToRgba('#6b5d57'),
      hexToRgba('#8c7b72'),
    ],
    foliage: [
      hexToRgba('#9b2226'),
      hexToRgba('#d94826'),
      hexToRgba('#f48c06'),
      hexToRgba('#ffca3a'),
    ],
    sprout: [
      hexToRgba('#587039'),
      hexToRgba('#89a84f'),
      hexToRgba('#d4c86a'),
    ],
    accents: [
      hexToRgba('#ff4d2e'), // fiery scarlet leaf
      hexToRgba('#ffe066'), // sunlit gold tip
      hexToRgba('#ff9f1c'), // tangerine ember
    ],
    secondaryAccents: [
      hexToRgba('#7a161b'), // deep crimson vein
      hexToRgba('#ffb703'), // warm amber
    ],
    pot: {
      style: 'slatePot',
      shades: [
        hexToRgba('#2f3b47'),
        hexToRgba('#435363'),
        hexToRgba('#5b7085'),
        hexToRgba('#7c93ab'),
      ],
      rimHighlight: hexToRgba('#9fb6cf'),
      soil: [
        hexToRgba('#33251e'),
        hexToRgba('#4a372c'),
        hexToRgba('#664b3b'),
      ],
      seed: [
        hexToRgba('#8a4b29'),
        hexToRgba('#d9843b'),
      ],
    },
    particles: {
      keystroke: [
        hexToRgba('#ffca3a'),
        hexToRgba('#ff9f1c'),
        hexToRgba('#fff3b0'),
      ],
      leaf: [
        hexToRgba('#d94826'),
        hexToRgba('#f48c06'),
        hexToRgba('#ffca3a'),
      ],
      shimmer: [
        hexToRgba('#ffe680'),
        hexToRgba('#fff3b0'),
      ],
    },
    bird: {
      body: hexToRgba('#8c5a3c'),
      wing: hexToRgba('#5c3824'),
      belly: hexToRgba('#f2d5b8'),
      beak: hexToRgba('#e9c46a'),
    },
    butterfly: [hexToRgba('#ff9f1c'), hexToRgba('#ffe66d')],
    hex: {
      outline: OUTLINE_HEX,
      bark: ['#322c2b', '#4d4340', '#6b5d57', '#8c7b72'],
      foliage: ['#9b2226', '#d94826', '#f48c06', '#ffca3a'],
      accent: '#ffca3a',
      pot: '#5b7085',
    },
  },

  bonsai: {
    id: 'bonsai',
    outline: OUTLINE_RGBA,
    bark: [
      hexToRgba('#2b211b'),
      hexToRgba('#47362b'),
      hexToRgba('#69503f'),
      hexToRgba('#8f7058'),
    ],
    foliage: [
      hexToRgba('#15332b'),
      hexToRgba('#235243'),
      hexToRgba('#387d63'),
      hexToRgba('#64ab85'),
    ],
    sprout: [
      hexToRgba('#235243'),
      hexToRgba('#458f6d'),
      hexToRgba('#8cd4a5'),
    ],
    accents: [
      hexToRgba('#ffb3c6'), // tiny pink bonsai bloom
      hexToRgba('#fff0f5'), // crisp white bloom
      hexToRgba('#88d19e'), // jade leaf highlight
    ],
    secondaryAccents: [
      hexToRgba('#6c757d'), // zen stone mid
      hexToRgba('#adb5bd'), // zen stone highlight
    ],
    pot: {
      style: 'ceramicTray',
      shades: [
        hexToRgba('#183059'),
        hexToRgba('#224885'),
        hexToRgba('#3166b5'),
        hexToRgba('#5d94de'),
      ],
      rimHighlight: hexToRgba('#8dbbff'),
      soil: [
        hexToRgba('#2d241f'),
        hexToRgba('#45372e'),
        hexToRgba('#614e41'),
      ],
      seed: [
        hexToRgba('#543f2d'),
        hexToRgba('#967355'),
      ],
      detail: [
        hexToRgba('#4d555e'),
        hexToRgba('#78828c'),
        hexToRgba('#a9b3bd'),
      ],
    },
    particles: {
      keystroke: [
        hexToRgba('#ffe680'),
        hexToRgba('#ffb3c6'),
        hexToRgba('#88d19e'),
      ],
      leaf: [
        hexToRgba('#387d63'),
        hexToRgba('#64ab85'),
        hexToRgba('#ffb3c6'),
      ],
      shimmer: [
        hexToRgba('#fff5f8'),
        hexToRgba('#ffe680'),
      ],
    },
    bird: {
      body: hexToRgba('#6a994e'),
      wing: hexToRgba('#386641'),
      belly: hexToRgba('#f2e8cf'),
      beak: hexToRgba('#e9c46a'),
    },
    butterfly: [hexToRgba('#ffd6e0'), hexToRgba('#ffffff')],
    hex: {
      outline: OUTLINE_HEX,
      bark: ['#2b211b', '#47362b', '#69503f', '#8f7058'],
      foliage: ['#15332b', '#235243', '#387d63', '#64ab85'],
      accent: '#ffb3c6',
      pot: '#3166b5',
    },
  },

  willow: {
    id: 'willow',
    outline: OUTLINE_RGBA,
    bark: [
      hexToRgba('#2d2a28'),
      hexToRgba('#4b4642'),
      hexToRgba('#6c655d'),
      hexToRgba('#8e867c'),
    ],
    foliage: [
      hexToRgba('#1f4d3f'),
      hexToRgba('#387d63'),
      hexToRgba('#68b88a'),
      hexToRgba('#a9e5a8'),
    ],
    sprout: [
      hexToRgba('#2c6b54'),
      hexToRgba('#56a67d'),
      hexToRgba('#a9e5a8'),
    ],
    accents: [
      hexToRgba('#d8faf8'), // pale misty dewdrop
      hexToRgba('#9ce8e4'), // cool mist highlight
      hexToRgba('#ffffff'), // crisp dew glint
    ],
    secondaryAccents: [
      hexToRgba('#66bdb8'), // dewdrop shadow
      hexToRgba('#b8f2e6'), // soft mist rim
    ],
    pot: {
      style: 'stoneMound',
      shades: [
        hexToRgba('#3c474d'),
        hexToRgba('#54646c'),
        hexToRgba('#73858e'),
        hexToRgba('#97aab3'),
      ],
      rimHighlight: hexToRgba('#b7cad3'),
      soil: [
        hexToRgba('#29332c'),
        hexToRgba('#3c4a3f'),
        hexToRgba('#536656'),
      ],
      seed: [
        hexToRgba('#5a5043'),
        hexToRgba('#96876f'),
      ],
      detail: [
        hexToRgba('#285943'),
        hexToRgba('#428562'),
        hexToRgba('#74c28d'),
      ],
    },
    particles: {
      keystroke: [
        hexToRgba('#a9e5a8'),
        hexToRgba('#d8faf8'),
        hexToRgba('#ffd166'),
      ],
      leaf: [
        hexToRgba('#68b88a'),
        hexToRgba('#a9e5a8'),
        hexToRgba('#387d63'),
      ],
      shimmer: [
        hexToRgba('#d8faf8'),
        hexToRgba('#ffffff'),
      ],
    },
    bird: {
      body: hexToRgba('#00a896'),
      wing: hexToRgba('#026c7c'),
      belly: hexToRgba('#f4a261'),
      beak: hexToRgba('#f77f00'),
      crest: hexToRgba('#00b4d8'),
    },
    butterfly: [hexToRgba('#90e0ef'), hexToRgba('#e0fbfc')],
    hex: {
      outline: OUTLINE_HEX,
      bark: ['#2d2a28', '#4b4642', '#6c655d', '#8e867c'],
      foliage: ['#1f4d3f', '#387d63', '#68b88a', '#a9e5a8'],
      accent: '#d8faf8',
      pot: '#54646c',
    },
  },

  palm: {
    id: 'palm',
    outline: OUTLINE_RGBA,
    bark: [
      hexToRgba('#543722'),
      hexToRgba('#7c5434'),
      hexToRgba('#a67449'),
      hexToRgba('#cfa06e'),
    ],
    foliage: [
      hexToRgba('#1c4f2a'),
      hexToRgba('#2f7d3a'),
      hexToRgba('#5cb346'),
      hexToRgba('#a4d95c'),
    ],
    sprout: [
      hexToRgba('#2f7d3a'),
      hexToRgba('#5cb346'),
      hexToRgba('#b8eb6c'),
    ],
    accents: [
      hexToRgba('#6e3f22'), // rich coconut husk
      hexToRgba('#9c6036'), // warm coconut highlight
      hexToRgba('#c28355'), // sunlit coconut glint
    ],
    secondaryAccents: [
      hexToRgba('#4a2815'), // coconut deep shadow
      hexToRgba('#7d4929'), // coconut seam
    ],
    pot: {
      style: 'sandMound',
      shades: [
        hexToRgba('#9e733b'),
        hexToRgba('#c49652'),
        hexToRgba('#e3ba72'),
        hexToRgba('#f7d894'),
      ],
      rimHighlight: hexToRgba('#ffebb5'),
      soil: [
        hexToRgba('#8c6230'),
        hexToRgba('#b38344'),
        hexToRgba('#d4a65e'),
      ],
      seed: [
        hexToRgba('#5e351c'),
        hexToRgba('#9c6036'),
      ],
      detail: [
        hexToRgba('#f28482'), // coral speck
        hexToRgba('#fff1e6'), // seashell ivory
        hexToRgba('#f6bd60'), // golden pebble
      ],
    },
    particles: {
      keystroke: [
        hexToRgba('#f9c74f'),
        hexToRgba('#fff3b0'),
        hexToRgba('#a4d95c'),
      ],
      leaf: [
        hexToRgba('#5cb346'),
        hexToRgba('#a4d95c'),
        hexToRgba('#2f7d3a'),
      ],
      shimmer: [
        hexToRgba('#fff3b0'),
        hexToRgba('#f9c74f'),
      ],
    },
    bird: {
      body: hexToRgba('#e63946'),
      wing: hexToRgba('#2a9d8f'),
      belly: hexToRgba('#f9c74f'),
      beak: hexToRgba('#f4a261'),
      crest: hexToRgba('#ffd166'),
    },
    butterfly: [hexToRgba('#ff9f1c'), hexToRgba('#ffe66d')],
    hex: {
      outline: OUTLINE_HEX,
      bark: ['#543722', '#7c5434', '#a67449', '#cfa06e'],
      foliage: ['#1c4f2a', '#2f7d3a', '#5cb346', '#a4d95c'],
      accent: '#9c6036',
      pot: '#e3ba72',
    },
  },

  wisteria: {
    id: 'wisteria',
    outline: OUTLINE_RGBA,
    bark: [
      hexToRgba('#261c29'),
      hexToRgba('#3f2e45'),
      hexToRgba('#5d4563'),
      hexToRgba('#7d6282'),
    ],
    foliage: [
      hexToRgba('#4a236b'),
      hexToRgba('#7b3fa8'),
      hexToRgba('#b36ef0'),
      hexToRgba('#e5b8ff'),
    ],
    sprout: [
      hexToRgba('#3c6e55'),
      hexToRgba('#6aa87e'),
      hexToRgba('#b5e4a8'),
    ],
    accents: [
      hexToRgba('#f8ebff'), // luminous pale lavender
      hexToRgba('#e0b3ff'), // glowing lilac petal
      hexToRgba('#ffffff'), // crisp blossom highlight
    ],
    secondaryAccents: [
      hexToRgba('#9d4edd'), // rich violet bud
      hexToRgba('#c77dff'), // orchid petal
    ],
    pot: {
      style: 'ceramicTray',
      shades: [
        hexToRgba('#31355c'),
        hexToRgba('#52588c'),
        hexToRgba('#9fa3cc'),
        hexToRgba('#ece9f7'),
      ],
      rimHighlight: hexToRgba('#fffcff'),
      soil: [
        hexToRgba('#2b222e'),
        hexToRgba('#433547'),
        hexToRgba('#5e4b63'),
      ],
      seed: [
        hexToRgba('#543b5e'),
        hexToRgba('#9c73ad'),
      ],
      detail: [
        hexToRgba('#56536b'),
        hexToRgba('#8783a1'),
        hexToRgba('#bfb9d6'),
      ],
    },
    particles: {
      keystroke: [
        hexToRgba('#e5b8ff'),
        hexToRgba('#f8ebff'),
        hexToRgba('#ffd166'),
      ],
      leaf: [
        hexToRgba('#b36ef0'),
        hexToRgba('#e5b8ff'),
        hexToRgba('#f8ebff'),
      ],
      shimmer: [
        hexToRgba('#f8ebff'),
        hexToRgba('#e5b8ff'),
      ],
    },
    bird: {
      body: hexToRgba('#b36ef0'),
      wing: hexToRgba('#6d359c'),
      belly: hexToRgba('#f8ebff'),
      beak: hexToRgba('#f4c95d'),
    },
    butterfly: [hexToRgba('#d8a6ff'), hexToRgba('#f8ebff')],
    hex: {
      outline: OUTLINE_HEX,
      bark: ['#261c29', '#3f2e45', '#5d4563', '#7d6282'],
      foliage: ['#4a236b', '#7b3fa8', '#b36ef0', '#e5b8ff'],
      accent: '#f8ebff',
      pot: '#9fa3cc',
    },
  },

  ginkgo: {
    id: 'ginkgo',
    outline: OUTLINE_RGBA,
    bark: [
      hexToRgba('#3d3834'),
      hexToRgba('#5c554e'),
      hexToRgba('#7e766d'),
      hexToRgba('#a39b91'),
    ],
    foliage: [
      hexToRgba('#8a5a10'),
      hexToRgba('#c98916'),
      hexToRgba('#f4b928'),
      hexToRgba('#ffea6e'),
    ],
    sprout: [
      hexToRgba('#5a7836'),
      hexToRgba('#9ab846'),
      hexToRgba('#e6dc67'),
    ],
    accents: [
      hexToRgba('#fff7b8'), // sunlit pale-cream fan highlight
      hexToRgba('#ffea6e'), // buttercup yellow ridge
      hexToRgba('#ffffff'), // bright glint
    ],
    secondaryAccents: [
      hexToRgba('#c98916'), // golden amber vein
      hexToRgba('#f4b928'), // warm gold edge
    ],
    pot: {
      style: 'slatePot',
      shades: [
        hexToRgba('#1f242b'),
        hexToRgba('#313942'),
        hexToRgba('#485360'),
        hexToRgba('#677585'),
      ],
      rimHighlight: hexToRgba('#8c9cae'),
      soil: [
        hexToRgba('#2e261f'),
        hexToRgba('#45392e'),
        hexToRgba('#615041'),
      ],
      seed: [
        hexToRgba('#8c6b32'),
        hexToRgba('#d9b566'),
      ],
    },
    particles: {
      keystroke: [
        hexToRgba('#ffea6e'),
        hexToRgba('#fff7b8'),
        hexToRgba('#f4b928'),
      ],
      leaf: [
        hexToRgba('#f4b928'),
        hexToRgba('#ffea6e'),
        hexToRgba('#c98916'),
      ],
      shimmer: [
        hexToRgba('#fff7b8'),
        hexToRgba('#ffffff'),
      ],
    },
    bird: {
      body: hexToRgba('#ffd166'),
      wing: hexToRgba('#2b2d42'),
      belly: hexToRgba('#fff3b0'),
      beak: hexToRgba('#f4a261'),
      crest: hexToRgba('#2b2d42'),
    },
    butterfly: [hexToRgba('#f4b928'), hexToRgba('#fff3b0')],
    hex: {
      outline: OUTLINE_HEX,
      bark: ['#3d3834', '#5c554e', '#7e766d', '#a39b91'],
      foliage: ['#8a5a10', '#c98916', '#f4b928', '#ffea6e'],
      accent: '#fff7b8',
      pot: '#485360',
    },
  },

  baobab: {
    id: 'baobab',
    outline: OUTLINE_RGBA,
    bark: [
      hexToRgba('#5c3c31'),
      hexToRgba('#825747'),
      hexToRgba('#a6745d'),
      hexToRgba('#c7967a'),
    ],
    foliage: [
      hexToRgba('#2c4a26'),
      hexToRgba('#4b7336'),
      hexToRgba('#7ca34b'),
      hexToRgba('#b7cf69'),
    ],
    sprout: [
      hexToRgba('#3f632e'),
      hexToRgba('#6e9442'),
      hexToRgba('#b7cf69'),
    ],
    accents: [
      hexToRgba('#fff8e1'), // pale cream night-blooming flower
      hexToRgba('#f7e6b7'), // warm cream petal
      hexToRgba('#ffffff'), // crisp white center
    ],
    secondaryAccents: [
      hexToRgba('#d4a359'), // golden stamen
      hexToRgba('#9c6b3c'), // calyx shadow
    ],
    pot: {
      style: 'terracotta',
      shades: [
        hexToRgba('#70421f'),
        hexToRgba('#9c5e2c'),
        hexToRgba('#c7813e'),
        hexToRgba('#e3a55b'),
      ],
      rimHighlight: hexToRgba('#f5c784'),
      soil: [
        hexToRgba('#422a1b'),
        hexToRgba('#613e27'),
        hexToRgba('#805536'),
      ],
      seed: [
        hexToRgba('#6b442b'),
        hexToRgba('#b8865c'),
      ],
    },
    particles: {
      keystroke: [
        hexToRgba('#f7e6b7'),
        hexToRgba('#e3a55b'),
        hexToRgba('#b7cf69'),
      ],
      leaf: [
        hexToRgba('#7ca34b'),
        hexToRgba('#b7cf69'),
        hexToRgba('#4b7336'),
      ],
      shimmer: [
        hexToRgba('#fff8e1'),
        hexToRgba('#ffe680'),
      ],
    },
    bird: {
      body: hexToRgba('#00b4d8'),
      wing: hexToRgba('#1d4ed8'),
      belly: hexToRgba('#c77dff'),
      beak: hexToRgba('#3d352e'),
    },
    butterfly: [hexToRgba('#e09f3e'), hexToRgba('#fff3b0')],
    hex: {
      outline: OUTLINE_HEX,
      bark: ['#5c3c31', '#825747', '#a6745d', '#c7967a'],
      foliage: ['#2c4a26', '#4b7336', '#7ca34b', '#b7cf69'],
      accent: '#fff8e1',
      pot: '#c7813e',
    },
  },
};
