import type { DatasetRole, ParsedDataset, ParsedTrack, SavedAlbum } from './types';

export function groupSavedAlbums(tracks: readonly ParsedTrack[]): SavedAlbum[] {
  const albumMap = new Map<
    string,
    {
      albumName: string;
      releaseDateRaw: string;
      releaseYear: number | null;
      primaryArtist: string;
      trackUris: string[];
    }
  >();

  for (const track of tracks) {
    const key = `${track.albumName}::${track.releaseDateRaw}`;
    const existing = albumMap.get(key);
    if (existing) {
      existing.trackUris.push(track.trackUri);
      continue;
    }

    albumMap.set(key, {
      albumName: track.albumName,
      releaseDateRaw: track.releaseDateRaw,
      releaseYear: track.releaseYear,
      primaryArtist: track.primaryArtist,
      trackUris: [track.trackUri],
    });
  }

  return Array.from(albumMap.entries()).map(([key, album]) => ({
    key,
    albumName: album.albumName,
    releaseDateRaw: album.releaseDateRaw,
    releaseYear: album.releaseYear,
    primaryArtist: album.primaryArtist,
    trackUris: album.trackUris,
    trackCount: album.trackUris.length,
  }));
}

export function reassignDatasetRole(dataset: ParsedDataset, nextRole: DatasetRole): ParsedDataset {
  if (dataset.role === nextRole) {
    return dataset;
  }

  const savedAlbums = nextRole === 'saved_albums' ? groupSavedAlbums(dataset.tracks) : [];

  return {
    ...dataset,
    role: nextRole,
    savedAlbums,
    coverage: {
      ...dataset.coverage,
      savedAlbumsCount: savedAlbums.length,
    },
  };
}
