import fs from 'node:fs/promises';
import path from 'node:path';

import { splitRuleText } from './rules.js';
import { builtInGames, customPaletteOptions, seededHistory } from './seed-data.js';

const currentWorkingDirectory = process.cwd();
const backendRoot =
  path.basename(currentWorkingDirectory) === 'backend'
    ? currentWorkingDirectory
    : path.join(currentWorkingDirectory, 'backend');
const dataDir = path.join(backendRoot, 'data');
const rulesDir = path.join(dataDir, 'rules');
const uploadsDir = path.join(dataDir, 'uploads');
const gamesFile = path.join(dataDir, 'games.json');
const historyFile = path.join(dataDir, 'history.json');

function nowIso() {
  return new Date().toISOString();
}

function buildSourceFilePath(sourceId) {
  return path.join(rulesDir, `${sourceId}.json`);
}

function getPaletteForName(name) {
  const index =
    name.split('').reduce((sum, character) => sum + character.charCodeAt(0), 0) %
    customPaletteOptions.length;

  return customPaletteOptions[index];
}

function buildGenericPrompts(game) {
  return [
    `Can I do this during another player's turn in ${game.name}?`,
    `When exactly does this step resolve in ${game.name}?`,
    `Is there an exception to this rule in ${game.name}?`,
  ];
}

async function readJson(filePath, fallback) {
  try {
    const contents = await fs.readFile(filePath, 'utf8');
    return JSON.parse(contents);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return fallback;
    }
    throw error;
  }
}

async function writeJson(filePath, value) {
  await fs.writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

function sanitizeGame(game) {
  return {
    ...game,
    quickPrompts: game.quickPrompts ?? buildGenericPrompts(game),
    ruleSourceCount: game.ruleSources.length,
    hasUploadedRules: game.ruleSources.length > 0,
  };
}

async function seedData() {
  const timestamp = nowIso();
  const seededGames = [];

  for (const game of builtInGames) {
    const sourceMetas = [];

    for (const source of game.ruleSources) {
      const sourceId = `source-${crypto.randomUUID()}`;
      const sections = splitRuleText(source.text);

      await writeJson(buildSourceFilePath(sourceId), {
        id: sourceId,
        gameId: game.id,
        title: source.title,
        originalName: source.originalName,
        mimeType: source.mimeType,
        text: source.text,
        sections,
        uploadedAt: timestamp,
      });

      sourceMetas.push({
        id: sourceId,
        title: source.title,
        originalName: source.originalName,
        mimeType: source.mimeType,
        uploadedAt: timestamp,
        sectionCount: sections.length,
      });
    }

    seededGames.push({
      id: game.id,
      name: game.name,
      hook: game.hook,
      genre: game.genre,
      complexity: game.complexity,
      playTime: game.playTime,
      playerCount: game.playerCount,
      rulebookFocus: game.rulebookFocus,
      tags: game.tags,
      palette: game.palette,
      quickPrompts: game.quickPrompts,
      ruleSources: sourceMetas,
      isCustom: false,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
  }

  await writeJson(gamesFile, seededGames);
  await writeJson(historyFile, seededHistory);
}

export async function ensureStore() {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.mkdir(rulesDir, { recursive: true });
  await fs.mkdir(uploadsDir, { recursive: true });

  const games = await readJson(gamesFile, null);

  if (!games) {
    await seedData();
  }
}

async function readGames() {
  await ensureStore();
  return readJson(gamesFile, []);
}

async function writeGames(games) {
  await writeJson(gamesFile, games);
}

export async function listGames() {
  const games = await readGames();

  return games
    .map(sanitizeGame)
    .sort((left, right) => {
      if (left.isCustom !== right.isCustom) {
        return left.isCustom ? -1 : 1;
      }
      return left.name.localeCompare(right.name);
    });
}

export async function getGame(gameId) {
  const games = await readGames();
  const game = games.find((entry) => entry.id === gameId);

  return game ? sanitizeGame(game) : null;
}

export async function getGameRecord(gameId) {
  const games = await readGames();
  return games.find((entry) => entry.id === gameId) ?? null;
}

export async function createGame(input) {
  const games = await readGames();
  const timestamp = nowIso();
  const game = {
    id: `game-${crypto.randomUUID()}`,
    name: input.name.trim(),
    hook: input.hook?.trim() || 'Custom table rules uploaded by your group.',
    genre: input.genre?.trim() || 'Custom',
    complexity: input.complexity || 'Medium',
    playTime: input.playTime?.trim() || 'Flexible',
    playerCount: input.playerCount?.trim() || 'Varies',
    rulebookFocus: input.rulebookFocus?.trim() || 'Uploaded rules and edge cases',
    tags: Array.isArray(input.tags)
      ? input.tags.filter(Boolean).map((tag) => String(tag).trim()).slice(0, 5)
      : [],
    palette: getPaletteForName(input.name),
    quickPrompts: buildGenericPrompts({ name: input.name }),
    ruleSources: [],
    isCustom: true,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  games.unshift(game);
  await writeGames(games);
  return sanitizeGame(game);
}

export async function saveRuleSource(gameId, sourceInput) {
  const games = await readGames();
  const gameIndex = games.findIndex((entry) => entry.id === gameId);

  if (gameIndex === -1) {
    return null;
  }

  const sourceId = `source-${crypto.randomUUID()}`;
  const uploadedAt = nowIso();
  const sections = splitRuleText(sourceInput.text);
  const filePayload = {
    id: sourceId,
    gameId,
    title: sourceInput.title,
    originalName: sourceInput.originalName,
    mimeType: sourceInput.mimeType,
    text: sourceInput.text,
    sections,
    uploadedAt,
  };

  await writeJson(buildSourceFilePath(sourceId), filePayload);

  const game = games[gameIndex];
  game.ruleSources.unshift({
    id: sourceId,
    title: sourceInput.title,
    originalName: sourceInput.originalName,
    mimeType: sourceInput.mimeType,
    uploadedAt,
    sectionCount: sections.length,
  });
  game.updatedAt = uploadedAt;
  await writeGames(games);

  return {
    meta: game.ruleSources[0],
    game: sanitizeGame(game),
  };
}

export async function saveUploadedBinary(file) {
  await ensureStore();
  const ext = path.extname(file.originalname || '').toLowerCase();
  const storedName = `${crypto.randomUUID()}${ext}`;
  const storedPath = path.join(uploadsDir, storedName);

  await fs.writeFile(storedPath, file.buffer);

  return {
    storedName,
    storedPath,
  };
}

export async function loadRuleSourcesForGame(gameId) {
  const game = await getGameRecord(gameId);

  if (!game) {
    return [];
  }

  return Promise.all(
    game.ruleSources.map(async (sourceMeta) => {
      const payload = await readJson(buildSourceFilePath(sourceMeta.id), null);

      return payload
        ? {
            ...payload,
            meta: sourceMeta,
          }
        : null;
    })
  ).then((items) => items.filter(Boolean));
}

export async function listHistory(gameId) {
  await ensureStore();
  const history = await readJson(historyFile, []);

  return gameId ? history.filter((entry) => entry.gameId === gameId) : history;
}

export async function addHistory(answer) {
  const history = await listHistory();
  history.unshift(answer);
  await writeJson(historyFile, history);
  return answer;
}
