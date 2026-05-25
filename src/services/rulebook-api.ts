import Constants from 'expo-constants';
import type { DocumentPickerAsset } from 'expo-document-picker';
import { Platform } from 'react-native';

import type { AskRuleInput, Game, RuleAnswer } from '@/types/rulebook';

type CreateGameInput = {
  name: string;
  hook?: string;
  genre?: string;
  complexity?: Game['complexity'];
  playTime?: string;
  playerCount?: string;
  rulebookFocus?: string;
  tags?: string[];
};

type SaveRulesResult = {
  game: Game;
  meta: {
    id: string;
    title: string;
    originalName: string;
    mimeType: string;
    uploadedAt: string;
    sectionCount: number;
  };
};

function deriveBaseUrl() {
  if (process.env.EXPO_PUBLIC_RULEBOOK_API_BASE_URL) {
    return process.env.EXPO_PUBLIC_RULEBOOK_API_BASE_URL;
  }

  if (Platform.OS === 'web') {
    return '/api';
  }

  const hostUri = Constants.expoConfig?.hostUri;
  const host = hostUri?.split(':')[0];

  if (host) {
    return `http://${host}:4000`;
  }

  return 'http://localhost:4000';
}

export const rulebookApiBaseUrl = deriveBaseUrl();

async function apiFetch<T>(path: string, init?: RequestInit) {
  const response = await fetch(`${rulebookApiBaseUrl}${path}`, {
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(init?.headers ?? {}),
    },
  });

  const json = await response.json();

  if (!response.ok) {
    throw new Error(json.error || 'Request failed');
  }

  return json as T;
}

export async function fetchGames() {
  const data = await apiFetch<{ items: Game[] }>('/games');
  return data.items;
}

export async function fetchHistory(gameId?: string) {
  const query = gameId ? `?gameId=${encodeURIComponent(gameId)}` : '';
  const data = await apiFetch<{ items: RuleAnswer[] }>(`/history${query}`);
  return data.items;
}

export async function askRuleWithApi(input: AskRuleInput) {
  return apiFetch<RuleAnswer>('/ask', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function createGameWithApi(input: CreateGameInput) {
  return apiFetch<Game>('/games', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function uploadRuleTextWithApi(gameId: string, title: string, text: string) {
  return apiFetch<SaveRulesResult>(`/games/${gameId}/rules/text`, {
    method: 'POST',
    body: JSON.stringify({
      title,
      text,
    }),
  });
}

export async function uploadRulebookFileWithApi(
  gameId: string,
  asset: DocumentPickerAsset,
  title?: string
) {
  const formData = new FormData();

  if (title?.trim()) {
    formData.append('title', title.trim());
  }

  if (Platform.OS === 'web' && asset.file) {
    formData.append('rulebook', asset.file, asset.name);
  } else {
    formData.append('rulebook', {
      uri: asset.uri,
      name: asset.name,
      type: asset.mimeType ?? 'application/octet-stream',
    } as never);
  }

  return apiFetch<SaveRulesResult>(`/games/${gameId}/rules/upload`, {
    method: 'POST',
    body: formData,
  });
}
