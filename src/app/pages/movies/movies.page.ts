import { Component, OnInit, inject, signal } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonSearchbar,
  IonList, IonItem, IonThumbnail, IonLabel, IonButton,
} from '@ionic/angular';
import { onAuthStateChanged } from 'firebase/auth';
import { firstValueFrom } from 'rxjs';
import { auth } from '../../firebase';
import { FavoritesService } from '../../services/favorites';
import { Movie, MoviesService } from '../../services/movies';

@Component({
  selector: 'app-movies',
  templateUrl: './movies.page.html',
  styleUrls: ['./movies.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonSearchbar,
    IonList, IonItem, IonThumbnail, IonLabel, IonButton,
  ],
})
export class MoviesPage implements OnInit {
  private moviesService = inject(MoviesService);
  private favoritesService = inject(FavoritesService);

  movies = signal<Movie[]>([]);
  favoriteIds = signal<Set<number>>(new Set());
  status = signal('Chargement...');
  private timer: any;
  
  

  ngOnInit() {
    this.loadPopular();
    onAuthStateChanged(auth, (user) => {
      if (user) this.loadFavorites();
      else this.favoriteIds.set(new Set());
    });
  }

  loadPopular() {
    this.status.set('Chargement...');
    this.moviesService.getPopular().subscribe({
      next: (res) => {
        this.movies.set(res.results);
        this.status.set('');
      },
      error: () => this.status.set('Erreur de chargement des films (vérifie la clé TMDB).'),
    });
  }

  onSearch(event: any) {
    const query = (event.detail.value ?? '').trim();
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      if (!query) {
        this.loadPopular();
        return;
      }
      this.moviesService.search(query).subscribe({
        next: (res) => {
          this.movies.set(res.results);
          this.status.set(res.results.length ? '' : 'Aucun film trouvé.');
        },
        error: () => this.status.set('Erreur pendant la recherche.'),
      });
    }, 400);
  }

  async loadFavorites() {
    const favs = await this.favoritesService.getFavorites();
    this.favoriteIds.set(new Set(favs.map((f) => f.id)));
  }

  isFavorite(id: number): boolean {
    return this.favoriteIds().has(id);
  }

  async toggleFavorite(movie: Movie) {
    if (!auth.currentUser) {
      this.status.set('Connecte-toi pour ajouter des favoris.');
      return;
    }
    const ids = new Set(this.favoriteIds());
    if (ids.has(movie.id)) {
      await this.favoritesService.remove(movie.id);
      ids.delete(movie.id);
    } else {
      const details = await firstValueFrom(this.moviesService.getDetails(movie.id));
      await this.favoritesService.add(details);
      ids.add(movie.id);
    }
    this.favoriteIds.set(ids);
  }

  poster(path: string | null): string {
    return this.moviesService.posterUrl(path);
  }

  year(movie: Movie): string {
    return movie.release_date?.slice(0, 4) ?? '';
  }
}