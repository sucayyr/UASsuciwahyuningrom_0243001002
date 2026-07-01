const TMDB_IMG = 'https://image.tmdb.org/t/p';

/** Poster/profile image URL, or a local placeholder when path is missing. */
export const posterUrl = (path, size = 'w500') =>
  path ? `${TMDB_IMG}/${size}${path}` : '/no-poster.svg';

/** Backdrop image URL, or empty string when path is missing. */
export const backdropUrl = (path, size = 'w1280') =>
  path ? `${TMDB_IMG}/${size}${path}` : '';
