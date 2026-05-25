import {
  getGameRecord,
  saveRuleSource,
} from '../../../../../../backend/src/storage.js';
import { parseUploadedBuffer } from '../../../../../../backend/src/uploads.js';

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

  const formData = (await request.formData()) as any;
  const file = formData.get('rulebook');
  const title = formData.get('title');

  if (!(file instanceof File)) {
    return Response.json(
      {
        error: 'rulebook file is required',
      },
      { status: 400 }
    );
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  const text = await parseUploadedBuffer(file.name, file.type, buffer);

  if (!text) {
    return Response.json(
      {
        error: 'No readable rule text was extracted from that file',
      },
      { status: 400 }
    );
  }

  const saved = await saveRuleSource(gameId, {
    title: typeof title === 'string' && title.trim() ? title.trim() : file.name,
    originalName: file.name,
    mimeType: file.type,
    text,
  });

  return Response.json(saved, { status: 201 });
}
