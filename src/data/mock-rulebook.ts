import type { Game, RuleAnswer, Verdict } from '@/types/rulebook';

type RuleSeed = {
  keywords: string[];
  verdict: Verdict;
  shortAnswer: string;
  explanation: string;
  citation: {
    title: string;
    section: string;
    excerpt: string;
  };
  relatedQuestions: string[];
};

export const mockGames: Game[] = [
  {
    id: 'wingspan',
    name: 'Wingspan',
    hook: 'Engine-building with food, eggs, and bird powers.',
    genre: 'Engine Builder',
    complexity: 'Medium',
    playTime: '40-70 min',
    playerCount: '1-5 players',
    rulebookFocus: 'Timing windows and once-between-turns powers',
    tags: ['Nature', 'Table Favorite', 'Family+'],
    palette: {
      accent: '#a85f3d',
      accentSoft: '#f2d4b7',
      ink: '#5b3526',
    },
  },
  {
    id: 'catan',
    name: 'Catan',
    hook: 'Trading, roads, settlements, and table politics.',
    genre: 'Trading',
    complexity: 'Light',
    playTime: '60-90 min',
    playerCount: '3-4 players',
    rulebookFocus: 'Trading limits, robber timing, and road placement',
    tags: ['Classic', 'Gateway', 'Negotiation'],
    palette: {
      accent: '#b36d25',
      accentSoft: '#f3ddb3',
      ink: '#5a3714',
    },
  },
  {
    id: 'root',
    name: 'Root',
    hook: 'Asymmetric woodland warfare with faction-specific rules.',
    genre: 'Strategy',
    complexity: 'Heavy',
    playTime: '60-120 min',
    playerCount: '2-4 players',
    rulebookFocus: 'Faction-specific exceptions and battle order',
    tags: ['Conflict', 'Asymmetric', 'Rules Dense'],
    palette: {
      accent: '#935040',
      accentSoft: '#f0d1c5',
      ink: '#512720',
    },
  },
  {
    id: 'azul',
    name: 'Azul',
    hook: 'Draft tiles and build a clean scoring pattern.',
    genre: 'Abstract',
    complexity: 'Light',
    playTime: '30-45 min',
    playerCount: '2-4 players',
    rulebookFocus: 'Overflow penalties and end-of-round scoring',
    tags: ['Calm', 'Pattern', 'Cafe Friendly'],
    palette: {
      accent: '#2a7992',
      accentSoft: '#c6e8ef',
      ink: '#194754',
    },
  },
  {
    id: 'spirit-island',
    name: 'Spirit Island',
    hook: 'Co-op defense with layered timing and power resolution.',
    genre: 'Co-op',
    complexity: 'Heavy',
    playTime: '90-150 min',
    playerCount: '1-4 players',
    rulebookFocus: 'Fast vs slow powers and adversary effects',
    tags: ['Co-op', 'Brainburner', 'Epic'],
    palette: {
      accent: '#4c7b54',
      accentSoft: '#d4ead0',
      ink: '#26422d',
    },
  },
  {
    id: 'gloomhaven-jotl',
    name: 'Jaws of the Lion',
    hook: 'Tactical combat with scenario and initiative edge cases.',
    genre: 'Campaign',
    complexity: 'Heavy',
    playTime: '90-120 min',
    playerCount: '1-4 players',
    rulebookFocus: 'Line of sight, initiative, and monster focus',
    tags: ['Campaign', 'Tactical', 'Campaign Night'],
    palette: {
      accent: '#7a4148',
      accentSoft: '#eccfd2',
      ink: '#472327',
    },
  },
];

export const quickPromptsByGame: Record<string, string[]> = {
  wingspan: [
    'Can I use a once-between-turns power during the automa turn?',
    'If the birdfeeder is empty, can I reroll before taking food?',
    'Do cached food and tucked cards count as points at the end?',
  ],
  catan: [
    'Can I build a road through another player’s settlement?',
    'Can I trade and then buy a development card in the same turn?',
    'What exactly happens when a 7 is rolled?',
  ],
  root: [
    'Does the Vagabond aid before or after evening actions?',
    'Can the Marquise recruit without a recruiter in the clearing?',
    'When exactly do defenders remove warriors during battle?',
  ],
  azul: [
    'What happens to extra tiles that do not fit my pattern line?',
    'Can I take the first-player marker and tiles from the center together?',
    'When does the wall score happen relative to floor penalties?',
  ],
  'spirit-island': [
    'Do fast powers happen before fear cards resolve?',
    'If invaders are destroyed, does their ravage still happen?',
    'Can I push explorers into a land already being gathered into?',
  ],
  'gloomhaven-jotl': [
    'How is monster focus chosen when there is a tie?',
    'Can I lose a card after drawing attack modifier damage?',
    'Does difficult terrain change line of sight?',
  ],
};

export const featuredCollections = [
  {
    id: 'argument-magnets',
    title: 'Argument Magnets',
    note: 'Games where timing windows cause the most mid-night pauses.',
  },
  {
    id: 'cafe-night',
    title: 'Cafe Night',
    note: 'Fast setup games that still trigger “wait, are we allowed to do that?”',
  },
  {
    id: 'rules-dense',
    title: 'Rules Dense',
    note: 'Campaign and heavy strategy games where citations really matter.',
  },
];

export const seededHistory: RuleAnswer[] = [
  {
    id: 'seed-1',
    gameId: 'wingspan',
    question: 'Do cached food and tucked cards count as points at the end?',
    verdict: 'yes',
    shortAnswer: 'Yes. Both are part of final scoring if the bird or bonus card says so.',
    explanation:
      'Cached food and tucked cards remain attached to the bird. At final scoring, you count those icons as points exactly as described by the bird powers or bonus cards that reference them.',
    confidence: 'High',
    citation: {
      title: 'Wingspan Core Rules',
      section: 'Final Scoring',
      excerpt: 'Count eggs, cached food, tucked cards, and bonus cards during end-game scoring.',
    },
    relatedQuestions: [
      'Do nectar tokens break ties in all expansions?',
      'Can I activate a bird with no legal target just to move to the next row?',
    ],
    createdAt: '2026-05-25T11:52:00.000Z',
  },
  {
    id: 'seed-2',
    gameId: 'catan',
    question: 'Can I build a road through another player’s settlement?',
    verdict: 'no',
    shortAnswer: 'No. Another player’s building breaks your road network.',
    explanation:
      'Roads must connect through your own uninterrupted network. An opponent’s settlement or city blocks continuation, so you cannot extend your road through it.',
    confidence: 'High',
    citation: {
      title: 'Catan Base Game Rules',
      section: 'Building Roads',
      excerpt: 'A road may only connect to your own road, settlement, or city and is blocked by opponents.',
    },
    relatedQuestions: [
      'Can I place a settlement between two roads I already own?',
      'Does the longest road recalculate immediately after blocking a chain?',
    ],
    createdAt: '2026-05-25T11:18:00.000Z',
  },
  {
    id: 'seed-3',
    gameId: 'spirit-island',
    question: 'If invaders are destroyed, does their ravage still happen?',
    verdict: 'no',
    shortAnswer: 'No. If there are no invaders left, that ravage does not occur.',
    explanation:
      'Ravage checks the current board state when the step resolves. If all invaders in the land have been removed before ravage, there is nothing left to deal damage.',
    confidence: 'High',
    citation: {
      title: 'Spirit Island Rulebook',
      section: 'Invader Phase',
      excerpt: 'Ravage only occurs in lands containing invaders when the ravage step resolves.',
    },
    relatedQuestions: [
      'Do defend effects remain if no ravage occurs?',
      'Can fear cards skip a ravage entirely?',
    ],
    createdAt: '2026-05-24T20:40:00.000Z',
  },
];

export const ruleSeeds: Record<string, RuleSeed[]> = {
  wingspan: [
    {
      keywords: ['birdfeeder', 'reroll'],
      verdict: 'yes',
      shortAnswer: 'Yes, if all dice are identical or the feeder is empty, you may reroll first.',
      explanation:
        'The reroll check happens before taking food. If the feeder is empty or every die shows the same face, the active player can reroll the birdfeeder and then complete the action.',
      citation: {
        title: 'Wingspan Core Rules',
        section: 'Gain Food',
        excerpt: 'Before gaining food, reroll when the birdfeeder is empty or all dice show the same face.',
      },
      relatedQuestions: [
        'Can I choose not to reroll if all dice match?',
        'If I reroll and still dislike the result, can I reroll again?',
      ],
    },
    {
      keywords: ['once-between-turns', 'power'],
      verdict: 'depends',
      shortAnswer: 'Usually yes, but only if the exact trigger happened during another player’s turn.',
      explanation:
        'Once-between-turns powers are optional reactions. They can only fire when their printed trigger occurs on an opponent turn, and they still have to follow any target or timing restriction printed on the bird.',
      citation: {
        title: 'Wingspan Core Rules',
        section: 'Brown and Pink Powers',
        excerpt: 'Pink powers trigger between turns only when the printed condition is met.',
      },
      relatedQuestions: [
        'Can I trigger two pink powers from one event?',
        'Does automa count as another player for pink powers?',
      ],
    },
  ],
  catan: [
    {
      keywords: ['build', 'road', 'settlement'],
      verdict: 'no',
      shortAnswer: 'No. Another player’s settlement interrupts your route.',
      explanation:
        'Road networks cannot pass through an opponent structure. You may still build up to that point, but extension beyond the blocking settlement is not connected.',
      citation: {
        title: 'Catan Base Game Rules',
        section: 'Road Building Rules',
        excerpt: 'A road is interrupted by an opponent’s settlement or city.',
      },
      relatedQuestions: [
        'Does that also break longest road immediately?',
        'Can I continue from my own settlement on the other side later?',
      ],
    },
    {
      keywords: ['trade', 'development'],
      verdict: 'yes',
      shortAnswer: 'Yes. Trading and buying a development card can happen in the same turn.',
      explanation:
        'Your turn can include trade, build, and card purchases in any order allowed by the rules, as long as you can pay for each action after rolling and resolving required effects.',
      citation: {
        title: 'Catan Base Game Rules',
        section: 'Your Turn',
        excerpt: 'After rolling, you may trade and build in any sequence before ending your turn.',
      },
      relatedQuestions: [
        'Can I play a newly bought development card immediately?',
        'Can I trade after building if I still have resources left?',
      ],
    },
  ],
  root: [
    {
      keywords: ['battle', 'defender'],
      verdict: 'yes',
      shortAnswer: 'Yes. The attacker and defender remove warriors during battle resolution in faction order dictated by the rules.',
      explanation:
        'Battle resolves hits simultaneously, but faction abilities can modify the exact order or replacements. The safe ruling is to follow the battle steps in the Law of Root, checking faction exceptions right away.',
      citation: {
        title: 'Law of Root',
        section: '4.3 Battle',
        excerpt: 'Resolve hits, remove pieces, then apply faction-specific battle effects in order.',
      },
      relatedQuestions: [
        'Do defenseless bonuses apply before ambush?',
        'Can extra hits spill onto buildings before warriors are gone?',
      ],
    },
  ],
  azul: [
    {
      keywords: ['extra', 'fit', 'pattern'],
      verdict: 'no',
      shortAnswer: 'No. Extra tiles go to the floor line and cause penalty.',
      explanation:
        'You must place all tiles of the chosen color. Any tiles that do not fit in the selected pattern line overflow into the floor line and score negative points at round end.',
      citation: {
        title: 'Azul Rulebook',
        section: 'Factory Offer Phase',
        excerpt: 'All leftover tiles of the chosen color are placed in the floor line.',
      },
      relatedQuestions: [
        'Can I choose a partially filled line to avoid floor penalties?',
        'What happens if the floor line is already full?',
      ],
    },
  ],
  'spirit-island': [
    {
      keywords: ['fast', 'fear'],
      verdict: 'yes',
      shortAnswer: 'Yes. Fast powers happen before the invader phase and before fear cards resolve in that phase.',
      explanation:
        'Fast powers resolve in the fast power phase. Fear cards are resolved later during the invader phase after fear has been earned and revealed, so the fast effects happen first.',
      citation: {
        title: 'Spirit Island Rulebook',
        section: 'Power Card Timing',
        excerpt: 'Fast powers resolve before invader actions and before fear cards during that later phase.',
      },
      relatedQuestions: [
        'If I earn fear during a fast power, when is the card actually revealed?',
        'Can a fast power prevent a build that has not happened yet?',
      ],
    },
    {
      keywords: ['destroyed', 'ravage'],
      verdict: 'no',
      shortAnswer: 'No. No invaders means no ravage in that land.',
      explanation:
        'Ravage is checked when that land resolves. If the invaders are gone by then, the land simply no longer qualifies to ravage.',
      citation: {
        title: 'Spirit Island Rulebook',
        section: 'Invader Cards',
        excerpt: 'Only lands with invaders ravage when the ravage step resolves.',
      },
      relatedQuestions: [
        'Do Dahan still counterattack if ravage never happened?',
        'Can defend be saved for a later action in the same turn?',
      ],
    },
  ],
  'gloomhaven-jotl': [
    {
      keywords: ['monster', 'focus'],
      verdict: 'depends',
      shortAnswer: 'Monster focus follows a strict priority order, so ties are usually only apparent.',
      explanation:
        'Check shortest movement path, then effective attack, then proximity, then initiative order rules. If the table still sees a tie, walk the focus checklist in order instead of eyeballing it.',
      citation: {
        title: 'Jaws of the Lion Learn to Play Guide',
        section: 'Monster Focus',
        excerpt: 'Monsters choose focus by legal attack path, then proximity and tie-break criteria.',
      },
      relatedQuestions: [
        'Does disadvantage affect monster focus?',
        'Can a monster pick a target it cannot attack this turn?',
      ],
    },
  ],
};
