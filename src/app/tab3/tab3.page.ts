import { Component,inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
  IonLabel, IonAvatar, IonBadge, IonButtons, IonButton,
} from '@ionic/angular';
import { onAuthStateChanged, signOut } from 'firebase/auth';import { collection, getDocs } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { findMatches, computeScore, MatchResult, UserWithFavorites } from '../services/matching';
@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonAvatar, IonBadge , 
IonButtons, IonButton
  ],
})
export class Tab3Page {
  private router = inject(Router);
  matches = signal<MatchResult[]>([]);
  status = signal('Chargement...');
async logout() {
    await signOut(auth);
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }
  constructor() {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        this.loadMatches(user.uid);
      } else {
        this.status.set('Connecte-toi pour voir tes correspondances.');
      }
    });
  }

  async loadMatches(uid: string) {
    const snap = await getDocs(collection(db, 'users'));
    const all = snap.docs
      .map((d) => ({ uid: d.id, ...d.data() }) as any)
      .filter((u) => u.active !== false)
      .map(
        (u) =>
          ({
            uid: u.uid,
            prenom: u.prenom ?? '',
            nom: u.nom ?? '',
            photo: u.photo ?? null,
            favorites: u.favorites ?? [],
          }) as UserWithFavorites
      );

    const me = all.find((u) => u.uid === uid);
    if (!me || me.favorites.length === 0) {
      this.status.set('Ajoute des films à ta playlist pour voir tes correspondances.');
      return;
    }
    console.log('Utilisateurs chargés :', all.length);
    all
      .filter((u) => u.uid !== me.uid)
      .forEach((u) =>
        console.log(u.prenom, '→', u.favorites.length, 'favoris, score :', computeScore(me.favorites, u.favorites))
      );
    
    console.log('Utilisateurs chargés :', all.length);
console.log('Mes favoris :', me.favorites.length);
all.forEach((u) => console.log(u.uid, '→', u.favorites.length, 'favoris'));
    const result = findMatches(me, all);
    this.matches.set(result);
    this.status.set(result.length ? '' : 'Aucune correspondance au-dessus de 75 % pour le moment.');
  }
}