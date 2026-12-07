import { Component, OnInit, signal } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonListHeader,
  IonItem, IonLabel, IonButton, IonAvatar, IonInput,
} from '@ionic/angular';
import { collection, doc, getDocs, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';

interface UserRow {
  id: string;
  nom: string;
  prenom: string;
  photo?: string | null;
  role: string;
  active: boolean;
}

@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonListHeader,
    IonItem, IonLabel, IonButton, IonAvatar, IonInput,
  ],
})
export class AdminPage implements OnInit {
  users = signal<UserRow[]>([]);

  // Formulaire d'ajout de film
  title = signal('');
  year = signal('');
  genres = signal('');
  actors = signal('');
  poster = signal('');
  movieStatus = signal('');
  saving = signal(false);

  async ngOnInit() {
    const snap = await getDocs(collection(db, 'users'));
    this.users.set(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UserRow, 'id'>) })));
  }

  async toggleActive(user: UserRow) {
    const newValue = !user.active;
    await updateDoc(doc(db, 'users', user.id), { active: newValue });
    this.users.update((list) => list.map((u) => (u.id === user.id ? { ...u, active: newValue } : u)));
  }

  // "Action, Drame" -> ["Action", "Drame"]
  private splitList(text: string): string[] {
    return text
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
  }

  async addMovie() {
    const title = this.title().trim();
    const year = Number(this.year());
    const currentYear = new Date().getFullYear();
    const genres = this.splitList(this.genres());
    const actors = this.splitList(this.actors());

    if (!title) {
      this.movieStatus.set('Le titre est obligatoire.');
      return;
    }
    if (!Number.isInteger(year) || year < 1888 || year > currentYear + 5) {
      this.movieStatus.set('Année invalide (ex. 2019).');
      return;
    }
    if (genres.length === 0) {
      this.movieStatus.set('Indique au moins un genre (séparés par des virgules).');
      return;
    }

    // id numérique unique, pour ne pas entrer en conflit avec les ids TMDB
    const id = Date.now();
    const poster = this.poster().trim() || null;

    this.saving.set(true);
    try {
      await setDoc(doc(db, 'movies', String(id)), { id, title, year, genres, actors, poster });
      this.movieStatus.set(`Film « ${title} » ajouté.`);
      this.title.set('');
      this.year.set('');
      this.genres.set('');
      this.actors.set('');
      this.poster.set('');
    } catch (e) {
      console.error(e);
      this.movieStatus.set("Erreur lors de l'ajout (vérifie les règles Firestore).");
    } finally {
      this.saving.set(false);
    }
  }
}