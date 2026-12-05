import { Component, OnInit, signal } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonButton, IonAvatar } from '@ionic/angular';
import { collection, doc, getDocs, updateDoc } from 'firebase/firestore';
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
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonButton, IonAvatar],
})
export class AdminPage implements OnInit {
  users = signal<UserRow[]>([]);

  async ngOnInit() {
    const snap = await getDocs(collection(db, 'users'));
    this.users.set(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UserRow, 'id'>) })));
  }

  async toggleActive(user: UserRow) {
    const newValue = !user.active;
    await updateDoc(doc(db, 'users', user.id), { active: newValue });
    this.users.update((list) => list.map((u) => (u.id === user.id ? { ...u, active: newValue } : u)));
  }
}