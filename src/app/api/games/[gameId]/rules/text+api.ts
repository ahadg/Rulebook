import {
  getGameRecord,
  saveRuleSource,
} from '../../../../../../backend/src/storage.js';

export async function POST(
  request: Request,
  params: Record<string, string>
) {
  const gameId = params.gameId;
  const game = await getGameRecord(gameId);

  if (!game) {
    return Response.json(
      {
        error: 'Game not found',
      },
      { status: 404 }
    );
  }

  const body = (await request.json()) as {
    title?: string;
    text?: string;
  };

  if (!body.text?.trim()) {
    return Response.json(
      {
        error: 'text is required',
      },
      { status: 400 }
    );
  }

  const saved = await saveRuleSource(gameId, {
    title: body.title?.trim() || `${game.name} pasted rules`,
    originalName: `${gameId}-pasted-rules.txt`,
    mimeType: 'text/plain',
    text: body.text.replace(/\u0000/g, '').replace(/\r\n/g, '\n').trim(),
  });

  return Response.json(saved, { status: 201 });
}
