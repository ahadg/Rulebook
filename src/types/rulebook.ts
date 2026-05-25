export type Verdict = 'yes' | 'no' | 'depends';

export type Confidence = 'High' | 'Medium';

export type Game = {
  id: string;
  name: string;
  hook: string;
  genre: string;
  complexity: 'Light' | 'Medium' | 'Heavy';
  playTime: string;
  playerCount: string;
  rulebookFocus: string;
  tags: string[];
  palette: {
    accent: string;
    accentSoft: string;
    ink: string;
  };
  quickPrompts?: string[];
  ruleSourceCount?: number;
  hasUploadedRules?: boolean;
  isCustom?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type Citation = {
  title: string;
  section: string;
  excerpt: string;
};

export type RuleAnswer = {
  id: string;
  gameId: string;
  question: string;
  verdict: Verdict;
  shortAnswer: string;
  explanation: string;
  confidence: Confidence;
  citation: Citation;
  relatedQuestions: string[];
  createdAt: string;
};

export type AskRuleInput = {
  gameId?: string;
  question: string;
};

export type CreateGameInput = {
  name: string;
  hook?: string;
  genre?: string;
  complexity?: Game['complexity'];
  playTime?: string;
  playerCount?: string;
  rulebookFocus?: string;
  tags?: string[];
};
