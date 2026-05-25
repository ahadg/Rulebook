export const builtInGames = [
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
    quickPrompts: [
      'Can I use a once-between-turns power during the automa turn?',
      'If the birdfeeder is empty, can I reroll before taking food?',
      'Do cached food and tucked cards count as points at the end?',
    ],
    ruleSources: [
      {
        title: 'Wingspan Core Rules',
        originalName: 'wingspan-core-rules.md',
        mimeType: 'text/markdown',
        text: `# Wingspan Core Rules

## Gain Food
Before taking food, check the birdfeeder. If the feeder is empty, or every die shows the same face, the active player may reroll all dice in the birdfeeder before choosing food.

## Pink Powers
Pink powers trigger between turns only when their printed condition happens on another player's turn. These powers are optional and still follow the exact target or timing restriction printed on the bird card.

## Final Scoring
At end-game scoring, count eggs, cached food, tucked cards, and bonus cards exactly as described by the bird powers or bonus cards that reference them.`,
      },
    ],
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
    quickPrompts: [
      'Can I build a road through another player’s settlement?',
      'Can I trade and then buy a development card in the same turn?',
      'What exactly happens when a 7 is rolled?',
    ],
    ruleSources: [
      {
        title: 'Catan Base Game Rules',
        originalName: 'catan-base-rules.md',
        mimeType: 'text/markdown',
        text: `# Catan Base Game Rules

## Your Turn
After rolling and resolving production, you may trade and build in any sequence allowed by the rules before ending your turn.

## Building Roads
A road must connect to your own road, settlement, or city. Another player's settlement or city interrupts a road network, so you cannot extend your route through that building.

## Rolling a 7
When a 7 is rolled, players with more than seven resource cards discard half, rounded down. The active player then moves the robber and may steal one resource from an adjacent player.`,
      },
    ],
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
    quickPrompts: [
      'Does the Vagabond aid before or after evening actions?',
      'Can the Marquise recruit without a recruiter in the clearing?',
      'When exactly do defenders remove warriors during battle?',
    ],
    ruleSources: [
      {
        title: 'Law of Root',
        originalName: 'law-of-root.md',
        mimeType: 'text/markdown',
        text: `# Law of Root

## Battle
Resolve hits from both attacker and defender, remove pieces, and then apply faction-specific effects in the order stated by the Law of Root.

## Marquise Recruit
The Marquise recruits in clearings with recruiters, unless another faction ability creates a specific exception.

## Vagabond Aid
Aid is performed during daylight when the Vagabond spends matching cards to improve relations with another faction.`,
      },
    ],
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
    quickPrompts: [
      'What happens to extra tiles that do not fit my pattern line?',
      'Can I take the first-player marker and tiles from the center together?',
      'When does the wall score happen relative to floor penalties?',
    ],
    ruleSources: [
      {
        title: 'Azul Rulebook',
        originalName: 'azul-rulebook.md',
        mimeType: 'text/markdown',
        text: `# Azul Rulebook

## Taking Tiles
When you take tiles of one color, you must take all tiles of that color from the selected factory or from the center.

## Overflow
If every chosen tile does not fit into the selected pattern line, all extra tiles are placed in the floor line and score penalty points at the end of the round.

## Scoring
At the end of the round, move completed pattern lines to the wall, score placements, and then apply floor line penalties.`,
      },
    ],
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
    quickPrompts: [
      'Do fast powers happen before fear cards resolve?',
      'If invaders are destroyed, does their ravage still happen?',
      'Can I push explorers into a land already being gathered into?',
    ],
    ruleSources: [
      {
        title: 'Spirit Island Rulebook',
        originalName: 'spirit-island-rulebook.md',
        mimeType: 'text/markdown',
        text: `# Spirit Island Rulebook

## Fast Powers
Fast powers resolve in the fast power phase, before the invader phase and before fear cards are resolved during that later phase.

## Ravage
During ravage, only lands containing invaders deal damage. If invaders are removed before ravage resolves in a land, there is no ravage there.

## Slow Powers
Slow powers resolve after the invader phase unless another effect changes timing.`,
      },
    ],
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
    quickPrompts: [
      'How is monster focus chosen when there is a tie?',
      'Can I lose a card after drawing attack modifier damage?',
      'Does difficult terrain change line of sight?',
    ],
    ruleSources: [
      {
        title: 'Jaws of the Lion Learn to Play Guide',
        originalName: 'jotl-learn-to-play.md',
        mimeType: 'text/markdown',
        text: `# Jaws of the Lion Learn to Play Guide

## Monster Focus
Monsters choose focus by the shortest legal path to make an attack, then use proximity and remaining tie-breaks described in the focus rules.

## Damage and Loss
A character may lose a card from hand or discard to prevent damage, following the normal damage prevention rules.

## Line of Sight
Line of sight is determined by the scenario hex layout and obstacles. Difficult terrain affects movement cost, not line of sight by itself.`,
      },
    ],
  },
];

export const seededHistory = [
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
      excerpt: 'At end-game scoring, count eggs, cached food, tucked cards, and bonus cards exactly as described.',
    },
    relatedQuestions: [
      'If the birdfeeder is empty, can I reroll before taking food?',
      'Can I use a once-between-turns power during the automa turn?',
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
      excerpt: 'Another player’s settlement or city interrupts a road network.',
    },
    relatedQuestions: [
      'Can I trade and then buy a development card in the same turn?',
      'What exactly happens when a 7 is rolled?',
    ],
    createdAt: '2026-05-25T11:18:00.000Z',
  },
];

export const customPaletteOptions = [
  {
    accent: '#8f4e32',
    accentSoft: '#e9c5a0',
    ink: '#532d1d',
  },
  {
    accent: '#396b58',
    accentSoft: '#cee9dc',
    ink: '#1f3c31',
  },
  {
    accent: '#2a7992',
    accentSoft: '#c6e8ef',
    ink: '#194754',
  },
  {
    accent: '#7a4148',
    accentSoft: '#eccfd2',
    ink: '#472327',
  },
];
