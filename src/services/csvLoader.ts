import { parseExportifyCsv, type DatasetRole, type ParseDatasetResult } from '../core/parser';

export interface DemoFileDescriptor {
  id: string;
  fileName: string;
  url: string;
  role: DatasetRole;
}

export const DEMO_DATASET_FILES: readonly DemoFileDescriptor[] = [
  {
    id: 'demo-top-tracks',
    fileName: 'demo-top-tracks.csv',
    url: '/demo/demo-top-tracks.csv',
    role: 'primary',
  },
  {
    id: 'demo-liked-songs',
    fileName: 'demo-liked-songs.csv',
    url: '/demo/demo-liked-songs.csv',
    role: 'liked_songs',
  },
  {
    id: 'demo-saved-albums',
    fileName: 'demo-saved-albums.csv',
    url: '/demo/demo-saved-albums.csv',
    role: 'saved_albums',
  },
];

export async function loadDemoDatasets(): Promise<ParseDatasetResult[]> {
  return Promise.all(
    DEMO_DATASET_FILES.map(async (descriptor) => {
      const response = await fetch(descriptor.url);
      if (!response.ok) {
        return {
          ok: false,
          error: {
            code: 'EMPTY_FILE',
            message: {
              es: `No se pudo descargar ${descriptor.fileName} (HTTP ${response.status}).`,
              en: `Could not fetch ${descriptor.fileName} (HTTP ${response.status}).`,
            },
          },
        } satisfies ParseDatasetResult;
      }
      const csvText = await response.text();
      return parseExportifyCsv({
        id: descriptor.id,
        csvText,
        name: descriptor.fileName,
        role: descriptor.role,
      });
    }),
  );
}

export async function loadLocalCsvFile(
  file: File,
  role: DatasetRole,
): Promise<ParseDatasetResult> {
  const csvText = await file.text();
  return parseExportifyCsv({
    id: `${role}-${file.name}`,
    csvText,
    name: file.name,
    role,
  });
}
