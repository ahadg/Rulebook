import { mockGames, quickPromptsByGame, ruleSeeds, seededHistory } from '@/data/mock-rulebook';
import type { AskRuleInput, Game, RuleAnswer } from '@/types/rulebook';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function normalize(input: string) {
  return input.toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
}

function buildId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function getFallbackAnswer(gameId: string, question: string): RuleAnswer {
  const game = getGameById(gameId) ?? mockGames[0];

  return {
    id: buildId('answer'),
    gameId: game.id,
    question,
    verdict: 'depends',
    shortAnswer: 'This one is close enough to need the exact rule text before making a table ruling.',
    explanation:
      'Rulebook can answer cleanly when the question maps to a known timing or exception pattern. For this one, the safest flow is to open the exact section, quote it, and only then turn it into a simple ruling.',
    confidence: 'Medium',
    citation: {
      title: `${game.name} Rulebook`,
      section: game.rulebookFocus,
      excerpt: 'Double-check the exact timing language and any faction or expansion exceptions before locking the ruling.',
    },
    relatedQuestions: quickPromptsByGame[game.id] ?? [],
    createdAt: new Date().toISOString(),
  };
}

export function getGameById(gameId?: string): Game | undefined {
  return mockGames.find((game) => game.id === gameId);
}

export async function listGames(query?: string) {
  await wait(120);

  if (!query?.trim()) {
    return mockGames;
  }

  const needle = normalize(query);
  return mockGames.filter((game) =>
    normalize(
      `${game.name} ${game.genre} ${game.rulebookFocus} ${game.tags.join(' ')} ${game.hook}`
    ).includes(needle)
  );
}

export async function listHistory(gameId?: string) {
  await wait(100);
  return gameId ? seededHistory.filter((item) => item.gameId === gameId) : seededHistory;
}

export function getQuickPrompts(gameId?: string) {
  return quickPromptsByGame[gameId ?? ''] ?? quickPromptsByGame[mockGames[0].id];
}

export async function askRule(input: AskRuleInput) {
  await wait(650);

  const game = getGameById(input.gameId) ?? mockGames[0];
  const normalizedQuestion = normalize(input.question);
  const matches = ruleSeeds[game.id] ?? [];

  const bestMatch = matches.find((rule) =>
    rule.keywords.every((keyword) => normalizedQuestion.includes(normalize(keyword)))
  );

  if (!bestMatch) {
    return getFallbackAnswer(game.id, input.question);
  }

  return {
    id: buildId('answer'),
    gameId: game.id,
    question: input.question,
    verdict: bestMatch.verdict,
    shortAnswer: bestMatch.shortAnswer,
    explanation: bestMatch.explanation,
    confidence: 'High',
    citation: bestMatch.citation,
    relatedQuestions: bestMatch.relatedQuestions,
    createdAt: new Date().toISOString(),
  } satisfies RuleAnswer;
}
