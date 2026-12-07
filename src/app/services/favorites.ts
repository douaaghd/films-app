import { Injectable } from '@angular/core';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { FavoriteMovie } from './matching';
import { MovieDetails } from './movies';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private userRef() {
    const user = auth.currentUser;
    if (!user) throw new Error('Utilisateur non connecté');
    return doc(db, 'users', user.uid);
  }

  // Convertit un film TMDB au format attendu par le matching de Douaa
  static toFavorite(d: MovieDetails): FavoriteMovie {
    return {
      id: d.id,
      title: d.title,
      year: Number((d.release_date ?? '').slice(0, 4)) || 0,
      genres: (d.genres ?? []).map((g) => g.name),
      actors: (d.credits?.cast ?? []).slice(0, 5).map((a) => a.name),
    };
  }

  async getFavorites(): Promise<FavoriteMovie[]> {
    const snap = await getDoc(this.userRef());
    return (snap.data()?.['favorites'] ?? []) as FavoriteMovie[];
  }

  async add(details: MovieDetails): Promise<void> {
    const favs = await this.getFavorites();
    if (favs.some((f) => f.id === details.id)) return;
    await updateDoc(this.userRef(), {
      favorites: [...favs, FavoritesService.toFavorite(details)],
    });
  }

  async remove(movieId: number): Promise<void> {
    const favs = await this.getFavorites();
    await updateDoc(this.userRef(), {
      favorites: favs.filter((f) => f.id !== movieId),
    });
  }
}