import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
}

export interface MovieDetails extends Movie {
  genres: { id: number; name: string }[];
  credits: { cast: { id: number; name: string }[] };
}

export interface MoviesPage {
  page: number;
  results: Movie[];
  total_pages: number;
}

@Injectable({ providedIn: 'root' })
export class MoviesService {
  private http = inject(HttpClient);
  private base = environment.tmdb.baseUrl;

  private params(extra: Record<string, string | number> = {}): HttpParams {
    let p = new HttpParams()
      .set('api_key', environment.tmdb.apiKey)
      .set('language', 'fr-FR');
    for (const [k, v] of Object.entries(extra)) p = p.set(k, String(v));
    return p;
  }

  getPopular(page = 1): Observable<MoviesPage> {
    return this.http.get<MoviesPage>(`${this.base}/movie/popular`, {
      params: this.params({ page }),
    });
  }

  search(query: string, page = 1): Observable<MoviesPage> {
    return this.http.get<MoviesPage>(`${this.base}/search/movie`, {
      params: this.params({ query, page }),
    });
  }

  // Détails + genres + acteurs en un seul appel (utile pour le matching)
  getDetails(id: number): Observable<MovieDetails> {
    return this.http.get<MovieDetails>(`${this.base}/movie/${id}`, {
      params: this.params({ append_to_response: 'credits' }),
    });
  }

  posterUrl(path: string | null): string {
    return path ? `${environment.tmdb.imageUrl}${path}` : 'assets/no-poster.png';
  }
}