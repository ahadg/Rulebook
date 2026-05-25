import cors from 'cors';
import express from 'express';
import multer from 'multer';

import { answerFromRuleSources } from './rules.js';
import {
  addHistory,
  createGame,
  ensureStore,
  getGame,
  getGameRecord,
  listGames,
  listHistory,
  loadRuleSourcesForGame,
  saveRuleSource,
  saveUploadedBinary,
} from './storage.js';
import { parseUploadedBuffer } from './uploads.js';

const app = express();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 20 * 1024 * 1024,
  },
});

const port = Number(process.env.PORT || 4000);

app.use(cors());
app.use(express.json({ limit: '8mb' }));

app.get('/health', async (_request, response) => {
  await ensureStore();
  response.json({
    status: 'ok',
    service: 'rulebook-backend',
    now: new Date().toISOString(),
  });
});

app.get('/games', async (_request, response) => {
  response.json({
    items: await listGames(),
  });
});

app.get('/games/:gameId', async (request, response) => {
  const game = await getGame(request.params.gameId);

  if (!game) {
    response.status(404).json({ error: 'Game not found' });
    return;
  }

  response.json(game);
});

app.post('/games', async (request, response) => {
  const { name, hook, genre, complexity, playTime, playerCount, rulebookFocus, tags } =
    request.body ?? {};

  if (!name || !String(name).trim()) {
    response.status(400).json({ error: 'name is required' });
    return;
  }

  const game = await createGame({
    name: String(name),
    hook,
    genre,
    complexity,
    playTime,
    playerCount,
    rulebookFocus,
    tags,
  });

  response.status(201).json(game);
});

app.post('/games/:gameId/rules/text', async (request, response) => {
  const game = await getGameRecord(request.params.gameId);

  if (!game) {
    response.status(404).json({ error: 'Game not found' });
    return;
  }

  const { title, text } = request.body ?? {};

  if (!text || !String(text).trim()) {
    response.status(400).json({ error: 'text is required' });
    return;
  }

  const saved = await saveRuleSource(game.id, {
    title: String(title || `${game.name} pasted rules`),
    originalName: `${game.id}-pasted-rules.txt`,
    mimeType: 'text/plain',
    text: String(text).replace(/\u0000/g, '').replace(/\r\n/g, '\n').trim(),
  });

  response.status(201).json(saved);
});

app.post('/games/:gameId/rules/upload', upload.single('rulebook'), async (request, response) => {
  const game = await getGameRecord(request.params.gameId);

  if (!game) {
    response.status(404).json({ error: 'Game not found' });
    return;
  }

  if (!request.file) {
    response.status(400).json({ error: 'rulebook file is required' });
    return;
  }

  await saveUploadedBinary(request.file);
  const text = await parseUploadedBuffer(
    request.file.originalname,
    request.file.mimetype,
    request.file.buffer
  );

  if (!text) {
    response.status(400).json({
      error: 'No readable rule text was extracted from that file',
    });
    return;
  }

  const title = request.body?.title?.trim() || request.file.originalname || `${game.name} rules`;
  const saved = await saveRuleSource(game.id, {
    title,
    originalName: request.file.originalname,
    mimeType: request.file.mimetype,
    text,
  });

  response.status(201).json(saved);
});

app.get('/history', async (request, response) => {
  const gameId =
    typeof request.query.gameId === 'string' && request.query.gameId.trim()
      ? request.query.gameId
      : undefined;

  response.json({
    items: await listHistory(gameId),
  });
});

app.post('/ask', async (request, response) => {
  const { gameId, question } = request.body ?? {};

  if (!gameId || !String(gameId).trim()) {
    response.status(400).json({ error: 'gameId is required' });
    return;
  }

  if (!question || !String(question).trim()) {
    response.status(400).json({ error: 'question is required' });
    return;
  }

  const game = await getGameRecord(String(gameId));

  if (!game) {
    response.status(404).json({ error: 'Game not found' });
    return;
  }

  const sources = await loadRuleSourcesForGame(game.id);
  const answer = answerFromRuleSources(game, sources, String(question).trim());
  await addHistory(answer);

  response.json(answer);
});

app.use(async (error, _request, response, _next) => {
  if (error instanceof SyntaxError) {
    response.status(400).json({ error: 'Invalid JSON body' });
    return;
  }

  const statusCode = error.statusCode || 500;
  response.status(statusCode).json({
    error: error.message || 'Internal server error',
  });
});

await ensureStore();

app.listen(port, () => {
  console.log(`Rulebook backend listening on http://localhost:${port}`);
});
