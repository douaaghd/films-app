import { Component, signal } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonButton,
} from '@ionic/angular';
import { auth } from '../firebase';
import { FavoritesService } from '../services/favorites';
import { FavoriteMovie } from '../services/matching';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonButton],
})
export class Tab2Page {
  favorites = signal<FavoriteMovie[]>([]);
  status = signal('Chargement...');

  constructor(private favoritesService: FavoritesService) {}

  // Les onglets restent en mémoire : on recharge à chaque entrée dans l'onglet
  ionViewWillEnter() {
    this.load();
  }

  async load() {
    await auth.authStateReady();
    if (!auth.currentUser) {
      this.favorites.set([]);
      this.status.set('Connecte-toi pour voir ta playlist.');
      return;
    }
    try {
      const favs = await this.favoritesService.getFavorites();
      this.favorites.set(favs);
      this.status.set(favs.length ? '' : "Ta playlist est vide. Ajoute des films depuis l'onglet Films.");
    } catch (e) {
      console.error(e);
      this.status.set('Erreur de chargement de la playlist.');
    }
  }

  async remove(movie: FavoriteMovie) {
    await this.favoritesService.remove(movie.id);
    this.favorites.update((list) => list.filter((f) => f.id !== movie.id));
    if (this.favorites().length === 0) {
      this.status.set("Ta playlist est vide. Ajoute des films depuis l'onglet Films.");
    }
  }
}