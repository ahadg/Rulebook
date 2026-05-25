import { answerFromRuleSources } from '../../../backend/src/rules.js';
import {
  addHistory,
  getGameRecord,
  loadRuleSourcesForGame,
} from '../../../backend/src/storage.js';

export async function POST(request: Request) {
  const body = (await request.json()) as {
    gameId?: string;
    question?: string;
  };

  if (!body.gameId?.trim()) {
    return Response.json(
      {
        error: 'gameId is required',
      },
      { status: 400 }
    );
  }

  if (!body.question?.trim()) {
    return Response.json(
      {
        error: 'question is required',
      },
      { status: 400 }
    );
  }

  const game = await getGameRecord(body.gameId);

  if (!game) {
    return Response.json(
      {
        error: 'Game not found',
      },
      { status: 404 }
    );
  }

  const sources = await loadRuleSourcesForGame(game.id);
  const answer = answerFromRuleSources(game, sources, body.question);
  await addHistory(answer);

  return Response.json(answer);
}
