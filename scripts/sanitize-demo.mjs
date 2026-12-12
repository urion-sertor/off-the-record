import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const INPUT_DIR = path.join(ROOT, 'csv-examples');
const DEMO_DIR = path.join(ROOT, 'public', 'demo');
const FIXTURES_DIR = path.join(ROOT, 'tests', 'fixtures');

const UTF8_BOM = '\uFEFF';
const FEATURE_COLS = [
  'Danceability',
  'Energy',
  'Key',
  'Loudness',
  'Mode',
  'Speechiness',
  'Acousticness',
  'Instrumentalness',
  'Liveness',
  'Valence',
  'Tempo',
  'Time Signature',
];

/**
 * RFC 4180 compliant CSV parser for local sanitization without external deps.
 */
function parseCsv(rawText) {
  const text = rawText.charCodeAt(0) === 0xfeff ? rawText.slice(1) : rawText;
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      // ignore CR
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const header = rows[0] ?? [];
  const data = rows.slice(1).filter((r) => r.length === header.length);
  return { header, data };
}

function escapeCsvCell(value) {
  const str = value ?? '';
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

function sanitizeRows(header, rows) {
  const addedByIdx = header.indexOf('Added By');
  return rows.map((row) => {
    const next = [...row];
    if (addedByIdx !== -1) {
      next[addedByIdx] = '';
    }
    return next;
  });
}

function writeCsv(filePath, header, rows, includeBom = true) {
  const sanitized = sanitizeRows(header, rows);
  const addedByIdx = header.indexOf('Added By');
  if (addedByIdx !== -1) {
    for (const row of sanitized) {
      if (row[addedByIdx] !== '') {
        throw new Error(`Sanitization check failed: non-empty Added By in ${filePath}`);
      }
    }
  }

  const lines = [header, ...sanitized].map((row) => row.map(escapeCsvCell).join(','));
  const content = (includeBom ? UTF8_BOM : '') + lines.join('\n') + '\n';
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
  return Buffer.byteLength(content, 'utf8');
}

function colIndexMap(header) {
  return Object.fromEntries(header.map((col, i) => [col, i]));
}

function hasMissingFeatures(row, idx) {
  return FEATURE_COLS.some((col) => (row[idx[col]] ?? '') === '');
}

function isCommaOnlyArtist(row, idx) {
  const artists = row[idx['Artist Name(s)']] ?? '';
  return artists.includes(',') && !artists.includes(';');
}

function isPartialReleaseDate(row, idx) {
  const rd = row[idx['Release Date']] ?? '';
  return /^\d{4}(-\d{2})?$/.test(rd);
}

function main() {
  if (!fs.existsSync(INPUT_DIR)) {
    throw new Error(`Missing source folder: ${INPUT_DIR}`);
  }

  const topRaw = parseCsv(
    fs.readFileSync(path.join(INPUT_DIR, 'Tus_canciones_más_escuchadas_en_2026.csv'), 'utf8'),
  );
  const likedRaw = parseCsv(fs.readFileSync(path.join(INPUT_DIR, 'Liked_Songs.csv'), 'utf8'));
  const albumsRaw = parseCsv(fs.readFileSync(path.join(INPUT_DIR, 'Saved_Albums.csv'), 'utf8'));

  const topIdx = colIndexMap(topRaw.header);
  const likedIdx = colIndexMap(likedRaw.header);
  const albumsIdx = colIndexMap(albumsRaw.header);

  const topUris = new Set(topRaw.data.map((r) => r[topIdx['Track URI']]));

  // 1. Demo Top Tracks: all 98 rows (~24 KB), Added By cleared
  const demoTopSize = writeCsv(
    path.join(DEMO_DIR, 'demo-top-tracks.csv'),
    topRaw.header,
    topRaw.data,
    true,
  );

  // 2. Demo Saved Albums: complete albums (~260 rows, ~75 KB)
  const albumGroups = new Map();
  for (const row of albumsRaw.data) {
    const key = `${row[albumsIdx['Album Name']]}||${row[albumsIdx['Release Date']]}`;
    if (!albumGroups.has(key)) albumGroups.set(key, []);
    albumGroups.get(key).push(row);
  }

  const selectedAlbumKeys = new Set();
  for (const [key, rows] of albumGroups) {
    const hasOverlap = rows.some((r) => topUris.has(r[albumsIdx['Track URI']]));
    const hasMissing = rows.some((r) => hasMissingFeatures(r, albumsIdx));
    const hasTempoZero = rows.some((r) => r[albumsIdx['Tempo']] === '0');
    const hasCommaArtist = rows.some((r) => isCommaOnlyArtist(r, albumsIdx));
    const uriSet = new Set(rows.map((r) => r[albumsIdx['Track URI']]));
    const hasInternalDup = uriSet.size < rows.length;
    if (hasOverlap || hasMissing || hasTempoZero || hasCommaArtist || hasInternalDup) {
      selectedAlbumKeys.add(key);
    }
  }

  let demoAlbumsRows = [];
  for (const key of selectedAlbumKeys) {
    demoAlbumsRows.push(...albumGroups.get(key));
  }
  for (const [key, rows] of albumGroups) {
    if (demoAlbumsRows.length >= 260) break;
    if (!selectedAlbumKeys.has(key)) {
      selectedAlbumKeys.add(key);
      demoAlbumsRows.push(...rows);
    }
  }

  const demoAlbumsSize = writeCsv(
    path.join(DEMO_DIR, 'demo-saved-albums.csv'),
    albumsRaw.header,
    demoAlbumsRows,
    true,
  );

  // 3. Demo Liked Songs: ~480 stratified rows (~135 KB) preserving overlaps & edge cases
  const selectedLikedIndices = new Set();
  const addLikedIndex = (i) => {
    if (i >= 0 && i < likedRaw.data.length) selectedLikedIndices.add(i);
  };

  likedRaw.data.forEach((row, i) => {
    if (topUris.has(row[likedIdx['Track URI']])) addLikedIndex(i);
    if (hasMissingFeatures(row, likedIdx)) addLikedIndex(i);
  });

  let partialAdded = 0;
  let commaAdded = 0;
  likedRaw.data.forEach((row, i) => {
    if (isPartialReleaseDate(row, likedIdx) && partialAdded < 12) {
      addLikedIndex(i);
      partialAdded++;
    }
    if (isCommaOnlyArtist(row, likedIdx) && commaAdded < 8) {
      addLikedIndex(i);
      commaAdded++;
    }
  });

  const targetLikedCount = 480;
  const step = Math.max(1, Math.floor(likedRaw.data.length / targetLikedCount));
  for (let i = 0; i < likedRaw.data.length && selectedLikedIndices.size < targetLikedCount; i += step) {
    addLikedIndex(i);
  }

  const demoLikedRows = [...selectedLikedIndices]
    .sort((a, b) => a - b)
    .map((i) => likedRaw.data[i]);

  const demoLikedSize = writeCsv(
    path.join(DEMO_DIR, 'demo-liked-songs.csv'),
    likedRaw.header,
    demoLikedRows,
    true,
  );

  // 4. Compact Vitest fixtures from real data
  const topFixtureRows = [
    ...topRaw.data.filter((r) => (r[topIdx['Genres']] ?? '') === '').slice(0, 6),
    ...topRaw.data.filter((r) => (r[topIdx['Genres']] ?? '') !== '').slice(0, 6),
    ...topRaw.data.filter((r) => (r[topIdx['Artist Name(s)']] ?? '').includes(';')).slice(0, 3),
  ];
  const uniqueTopFixtureRows = [...new Set(topFixtureRows)];

  const likedFixtureSet = new Set();
  const addLikedFixture = (pred, limit) => {
    let count = 0;
    for (const row of likedRaw.data) {
      if (count >= limit) break;
      if (pred(row) && !likedFixtureSet.has(row)) {
        likedFixtureSet.add(row);
        count++;
      }
    }
  };
  addLikedFixture((r) => hasMissingFeatures(r, likedIdx), 3);
  addLikedFixture((r) => isCommaOnlyArtist(r, likedIdx), 3);
  addLikedFixture((r) => isPartialReleaseDate(r, likedIdx), 4);
  addLikedFixture((r) => (r[likedIdx['Artist Name(s)']] ?? '').includes(';'), 4);
  addLikedFixture((r) => (r[likedIdx['Genres']] ?? '') === '', 4);
  addLikedFixture((r) => (r[likedIdx['Genres']] ?? '') !== '', 4);

  const albumFixtureRows = [];
  const addedAlbumKeys = new Set();
  const pushAlbum = (predicate) => {
    for (const [key, rows] of albumGroups) {
      if (!addedAlbumKeys.has(key) && predicate(key, rows)) {
        addedAlbumKeys.add(key);
        albumFixtureRows.push(...rows);
        return;
      }
    }
  };
  // Album with duplicate Track URIs
  pushAlbum((_k, rows) => new Set(rows.map((r) => r[albumsIdx['Track URI']])).size < rows.length);
  // Album with missing features row
  pushAlbum((_k, rows) => rows.some((r) => hasMissingFeatures(r, albumsIdx)));
  // Album with Tempo=0 & Time Signature=0
  pushAlbum((_k, rows) => rows.some((r) => r[albumsIdx['Tempo']] === '0'));
  // Album with multi-artist featurings across tracks
  pushAlbum(
    (_k, rows) =>
      rows.length >= 4 &&
      rows.some((r) => (r[albumsIdx['Artist Name(s)']] ?? '').includes(';')) &&
      !(rows[0][albumsIdx['Artist Name(s)']] ?? '').includes(';'),
  );

  const topFixSize = writeCsv(
    path.join(FIXTURES_DIR, 'exportify-top-sample.csv'),
    topRaw.header,
    uniqueTopFixtureRows,
    true,
  );
  const likedFixSize = writeCsv(
    path.join(FIXTURES_DIR, 'exportify-liked-edge-cases.csv'),
    likedRaw.header,
    [...likedFixtureSet],
    true,
  );
  const albumsFixSize = writeCsv(
    path.join(FIXTURES_DIR, 'exportify-saved-albums-sample.csv'),
    albumsRaw.header,
    albumFixtureRows,
    true,
  );

  const totalDemoKb = ((demoTopSize + demoAlbumsSize + demoLikedSize) / 1024).toFixed(1);
  console.log('Generated demo pack:', {
    'demo-top-tracks.csv': `${demoTopSize} B (${topRaw.data.length} rows)`,
    'demo-saved-albums.csv': `${demoAlbumsSize} B (${demoAlbumsRows.length} rows, ${selectedAlbumKeys.size} albums)`,
    'demo-liked-songs.csv': `${demoLikedSize} B (${demoLikedRows.length} rows)`,
    totalDemoKb: `${totalDemoKb} KB`,
  });
  console.log('Generated test fixtures:', {
    'exportify-top-sample.csv': `${topFixSize} B (${uniqueTopFixtureRows.length} rows)`,
    'exportify-liked-edge-cases.csv': `${likedFixSize} B (${likedFixtureSet.size} rows)`,
    'exportify-saved-albums-sample.csv': `${albumsFixSize} B (${albumFixtureRows.length} rows, ${addedAlbumKeys.size} albums)`,
  });
}

main();
