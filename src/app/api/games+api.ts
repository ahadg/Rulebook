import { createGame, listGames } from '../../../backend/src/storage.js';
import type { Game } from '@/types/rulebook';

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get('q') ?? undefined;
  const allGames = await listGames();
  const games =
    query && query.trim()
      ? allGames.filter(
          (game: Game) =>
          `${game.name} ${game.genre} ${game.rulebookFocus} ${game.tags.join(' ')}`
            .toLowerCase()
            .includes(query.trim().toLowerCase())
        )
      : allGames;

  return Response.json({
    items: games,
    count: games.length,
  });
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    name?: string;
    hook?: string;
    genre?: string;
    complexity?: 'Light' | 'Medium' | 'Heavy';
    playTime?: string;
    playerCount?: string;
    rulebookFocus?: string;
    tags?: string[];
  };

  if (!body.name?.trim()) {
    return Response.json(
      {
        error: 'name is required',
      },
      { status: 400 }
    );
  }

  const game = await createGame({
    name: body.name,
    hook: body.hook,
    genre: body.genre,
    complexity: body.complexity,
    playTime: body.playTime,
    playerCount: body.playerCount,
    rulebookFocus: body.rulebookFocus,
    tags: body.tags,
  });

  return Response.json(game, { status: 201 });
}
