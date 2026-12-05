export interface FavoriteMovie {
  id: number;
  title: string;
  year: number;
  genres: string[];
  actors: string[];
}

export interface UserWithFavorites {
  uid: string;
  prenom: string;
  nom: string;
  photo?: string | null;
  favorites: FavoriteMovie[];
}

export interface MatchResult {
  user: UserWithFavorites;
  score: number; // entre 0 et 100
}

function jaccard(a: Set<string>, b: Set<string>): number {
  let common = 0;
  a.forEach((x) => {
    if (b.has(x)) common++;
  });
  const union = a.size + b.size - common;
  return union === 0 ? 0 : common / union;
}

function counts(values: string[]): Map<string, number> {
  const map = new Map<string, number>();
  values.forEach((v) => map.set(v, (map.get(v) ?? 0) + 1));
  return map;
}

function cosine(a: Map<string, number>, b: Map<string, number>): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  a.forEach((v, k) => {
    dot += v * (b.get(k) ?? 0);
    normA += v * v;
  });
  b.forEach((v) => {
    normB += v * v;
  });
  return normA === 0 || normB === 0 ? 0 : dot / Math.sqrt(normA * normB);
}

export function computeScore(a: FavoriteMovie[], b: FavoriteMovie[]): number {
  const movies = jaccard(new Set(a.map((m) => String(m.id))), new Set(b.map((m) => String(m.id))));
  const actors = jaccard(new Set(a.flatMap((m) => m.actors)), new Set(b.flatMap((m) => m.actors)));
  const genres = cosine(counts(a.flatMap((m) => m.genres)), counts(b.flatMap((m) => m.genres)));
  const decades = cosine(
    counts(a.map((m) => String(Math.floor(m.year / 10) * 10))),
    counts(b.map((m) => String(Math.floor(m.year / 10) * 10)))
  );
  return Math.round((0.3 * movies + 0.25 * genres + 0.25 * actors + 0.2 * decades) * 100);
}

export function findMatches(me: UserWithFavorites, others: UserWithFavorites[], threshold = 75): MatchResult[] {
  return others
    .filter((o) => o.uid !== me.uid && o.favorites.length > 0)
    .map((o) => ({ user: o, score: computeScore(me.favorites, o.favorites) }))
    .filter((r) => r.score >= threshold)
    .sort((x, y) => y.score - x.score);
}