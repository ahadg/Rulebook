import {
  createContext,
  PropsWithChildren,
  startTransition,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { DocumentPickerAsset } from 'expo-document-picker';

import { mockGames, seededHistory } from '@/data/mock-rulebook';
import {
  askRuleWithApi,
  createGameWithApi,
  fetchGames,
  fetchHistory,
  rulebookApiBaseUrl,
  uploadRulebookFileWithApi,
  uploadRuleTextWithApi,
} from '@/services/rulebook-api';
import { askRule as askRuleFallback, getQuickPrompts } from '@/services/rulebook-service';
import type { CreateGameInput, Game, RuleAnswer } from '@/types/rulebook';

type ConnectionMode = 'loading' | 'connected' | 'fallback';

type RulebookContextValue = {
  games: Game[];
  selectedGame: Game;
  history: RuleAnswer[];
  lastAnswer: RuleAnswer | null;
  quickPrompts: string[];
  isAnswering: boolean;
  isListening: boolean;
  connectionMode: ConnectionMode;
  apiBaseUrl: string;
  refreshLibrary: () => Promise<void>;
  selectGame: (gameId: string) => void;
  askRule: (question: string) => Promise<RuleAnswer>;
  createCustomGame: (input: CreateGameInput) => Promise<Game>;
  uploadRuleText: (gameId: string, title: string, text: string) => Promise<Game>;
  uploadRulebookFile: (
    gameId: string,
    asset: DocumentPickerAsset,
    title?: string
  ) => Promise<Game>;
  toggleListening: () => void;
};

const RulebookContext = createContext<RulebookContextValue | null>(null);

export function RulebookProvider({ children }: PropsWithChildren) {
  const [games, setGames] = useState<Game[]>(mockGames);
  const [selectedGameId, setSelectedGameId] = useState(mockGames[0].id);
  const [history, setHistory] = useState<RuleAnswer[]>(seededHistory);
  const [lastAnswer, setLastAnswer] = useState<RuleAnswer | null>(seededHistory[0] ?? null);
  const [isAnswering, setIsAnswering] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [connectionMode, setConnectionMode] = useState<ConnectionMode>('loading');

  useEffect(() => {
    if (!isListening) {
      return;
    }

    const timeout = setTimeout(() => {
      setIsListening(false);
    }, 2200);

    return () => clearTimeout(timeout);
  }, [isListening]);

  async function refreshLibrary() {
    try {
      const [remoteGames, remoteHistory] = await Promise.all([fetchGames(), fetchHistory()]);

      startTransition(() => {
        const nextSelectedId = remoteGames.some((game) => game.id === selectedGameId)
          ? selectedGameId
          : remoteGames[0]?.id ?? mockGames[0].id;

        setGames(remoteGames);
        setSelectedGameId(nextSelectedId);
        setHistory(remoteHistory);
        setLastAnswer(remoteHistory[0] ?? null);
      });

      setConnectionMode('connected');
    } catch {
      setConnectionMode('fallback');
    }
  }

  useEffect(() => {
    void refreshLibrary();
  }, []);

  const selectedGame = games.find((game) => game.id === selectedGameId) ?? games[0] ?? mockGames[0];
  const quickPrompts =
    selectedGame.quickPrompts && selectedGame.quickPrompts.length > 0
      ? selectedGame.quickPrompts
      : getQuickPrompts(selectedGame.id);

  const selectGame = (gameId: string) => {
    startTransition(() => {
      setSelectedGameId(gameId);
    });
  };

  const updateGameInState = (updatedGame: Game) => {
    startTransition(() => {
      setGames((current) => {
        const withoutUpdated = current.filter((game) => game.id !== updatedGame.id);
        return [updatedGame, ...withoutUpdated];
      });
      setSelectedGameId(updatedGame.id);
    });
  };

  const askRule = async (question: string) => {
    setIsAnswering(true);

    try {
      const answer =
        connectionMode === 'fallback'
          ? await askRuleFallback({ gameId: selectedGameId, question })
          : await askRuleWithApi({ gameId: selectedGameId, question });

      startTransition(() => {
        setLastAnswer(answer);
        setHistory((current) => [answer, ...current]);
      });

      if (connectionMode !== 'fallback') {
        setConnectionMode('connected');
      }

      return answer;
    } catch {
      const fallbackAnswer = await askRuleFallback({ gameId: selectedGameId, question });

      startTransition(() => {
        setLastAnswer(fallbackAnswer);
        setHistory((current) => [fallbackAnswer, ...current]);
      });
      setConnectionMode('fallback');
      return fallbackAnswer;
    } finally {
      setIsAnswering(false);
    }
  };

  const createCustomGame = async (input: CreateGameInput) => {
    const created = await createGameWithApi(input);
    updateGameInState(created);
    setConnectionMode('connected');
    return created;
  };

  const uploadRuleText = async (gameId: string, title: string, text: string) => {
    const result = await uploadRuleTextWithApi(gameId, title, text);
    updateGameInState(result.game);
    setConnectionMode('connected');
    return result.game;
  };

  const uploadRulebookFile = async (gameId: string, asset: DocumentPickerAsset, title?: string) => {
    const result = await uploadRulebookFileWithApi(gameId, asset, title);
    updateGameInState(result.game);
    setConnectionMode('connected');
    return result.game;
  };

  const toggleListening = () => {
    setIsListening((current) => !current);
  };

  return (
    <RulebookContext.Provider
      value={{
        games,
        selectedGame,
        history,
        lastAnswer,
        quickPrompts,
        isAnswering,
        isListening,
        connectionMode,
        apiBaseUrl: rulebookApiBaseUrl,
        refreshLibrary,
        selectGame,
        askRule,
        createCustomGame,
        uploadRuleText,
        uploadRulebookFile,
        toggleListening,
      }}>
      {children}
    </RulebookContext.Provider>
  );
}

export function useRulebook() {
  const context = useContext(RulebookContext);

  if (!context) {
    throw new Error('useRulebook must be used inside RulebookProvider');
  }

  return context;
}
