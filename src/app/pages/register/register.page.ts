import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonInput, IonButton } from '@ionic/angular';
import { AuthService } from '../../services/auth';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';
@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  imports: [FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonInput, IonButton],
})
export class RegisterPage {
  email = '';
  password = '';
  nom = '';
  prenom = '';
  age: number | null = null;

    constructor(private authService: AuthService) {}

   async onRegister() {
    try {
      const cred = await this.authService.register(this.email, this.password);
      await setDoc(doc(db, 'users', cred.user.uid), {
        nom: this.nom,
        prenom: this.prenom,
        age: this.age,
        role: 'user',
        active: true,
      });
      console.log('Compte créé et profil enregistré :', cred.user.uid);
    } catch (error: any) {
      console.error('Erreur :', error.code);
    }
  }
}