const stopWords = new Set([
  'a',
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'by',
  'can',
  'do',
  'does',
  'for',
  'from',
  'how',
  'i',
  'if',
  'in',
  'is',
  'it',
  'may',
  'my',
  'of',
  'on',
  'or',
  'that',
  'the',
  'their',
  'there',
  'to',
  'we',
  'what',
  'when',
  'with',
  'you',
  'your',
]);

function normalize(input) {
  return input.toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
}

function tokenize(input) {
  return normalize(input)
    .split(/\s+/)
    .filter((token) => token && token.length > 1 && !stopWords.has(token));
}

function sentencePreview(text, count = 2) {
  const sentences = text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);

  return sentences.slice(0, count).join(' ').trim();
}

export function splitRuleText(text) {
  const lines = text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim());

  const sections = [];
  let heading = 'Rule source';
  let buffer = [];

  function flushBuffer() {
    if (buffer.length === 0) {
      return;
    }

    const combined = buffer.join(' ').replace(/\s+/g, ' ').trim();

    if (combined.length < 30) {
      buffer = [];
      return;
    }

    sections.push({
      heading,
      text: combined,
      tokens: tokenize(`${heading} ${combined}`),
    });
    buffer = [];
  }

  for (const line of lines) {
    if (!line) {
      flushBuffer();
      continue;
    }

    if (line.startsWith('#')) {
      flushBuffer();
      heading = line.replace(/^#+\s*/, '').trim() || 'Rule source';
      continue;
    }

    if (/^[A-Z][A-Z0-9\s:'()/-]{3,}$/.test(line) && line.length < 80) {
      flushBuffer();
      heading = line;
      continue;
    }

    buffer.push(line);
  }

  flushBuffer();

  if (sections.length === 0 && text.trim()) {
    return [
      {
        heading: 'Rule source',
        text: text.replace(/\s+/g, ' ').trim(),
        tokens: tokenize(text),
      },
    ];
  }

  return sections;
}

function inferVerdict(question, bestText) {
  const combined = `${question} ${bestText}`.toLowerCase();

  if (
    /cannot|can't|may not|must not|do not|does not|is blocked|interrupts|no\b|penalty/.test(combined)
  ) {
    return 'no';
  }

  if (/unless|except|depends|only if|if .* then|choose|optional|during another/.test(combined)) {
    return 'depends';
  }

  if (/\bmay\b|\bcan\b|\ballowed\b|\bbefore\b|\byes\b/.test(combined)) {
    return 'yes';
  }

  return 'depends';
}

export function buildFallbackAnswer(game, question) {
  return {
    id: `answer-${crypto.randomUUID()}`,
    gameId: game.id,
    question,
    verdict: 'depends',
    shortAnswer: 'I need a clearer rules passage for this one before making a firm table call.',
    explanation:
      'This game does not have a strong matching rule section yet. Upload a fuller rulebook, or add the relevant section as pasted text, and Rulebook will cite the closest passages directly.',
    confidence: 'Medium',
    citation: {
      title: game.name,
      section: 'No strong match found',
      excerpt: 'Upload or paste more rule text so the app can retrieve the exact section behind the answer.',
    },
    relatedQuestions: game.quickPrompts?.slice(0, 3) ?? [],
    createdAt: new Date().toISOString(),
  };
}

export function answerFromRuleSources(game, sources, question) {
  const questionTokens = tokenize(question);
  const scoredSections = [];

  for (const source of sources) {
    for (const section of source.sections ?? []) {
      let score = 0;

      for (const token of questionTokens) {
        if (section.tokens.includes(token)) {
          score += 3;
        }
        if (section.text.toLowerCase().includes(token)) {
          score += 1;
        }
      }

      if (question.length > 18 && section.text.toLowerCase().includes(question.toLowerCase())) {
        score += 8;
      }

      if (score > 0) {
        scoredSections.push({
          score,
          source,
          section,
        });
      }
    }
  }

  scoredSections.sort((left, right) => right.score - left.score);

  const best = scoredSections[0];

  if (!best) {
    return buildFallbackAnswer(game, question);
  }

  const verdict = inferVerdict(question, best.section.text);
  const explanation = sentencePreview(best.section.text, 3);
  const shortAnswer =
    verdict === 'no'
      ? `No. ${sentencePreview(best.section.text, 1)}`
      : verdict === 'yes'
        ? `Yes. ${sentencePreview(best.section.text, 1)}`
        : `It depends. ${sentencePreview(best.section.text, 1)}`;

  const relatedQuestions = (game.quickPrompts ?? []).filter(
    (prompt) => normalize(prompt) !== normalize(question)
  );

  return {
    id: `answer-${crypto.randomUUID()}`,
    gameId: game.id,
    question,
    verdict,
    shortAnswer,
    explanation,
    confidence: best.score >= 12 ? 'High' : 'Medium',
    citation: {
      title: best.source.title,
      section: best.section.heading,
      excerpt: sentencePreview(best.section.text, 2),
    },
    relatedQuestions: relatedQuestions.slice(0, 3),
    createdAt: new Date().toISOString(),
  };
}
