import { listHistory } from '../../../backend/src/storage.js';

export async function GET(request: Request) {
  const gameId = new URL(request.url).searchParams.get('gameId') ?? undefined;
  const items = await listHistory(gameId);

  return Response.json({
    items,
    count: items.length,
  });
}
