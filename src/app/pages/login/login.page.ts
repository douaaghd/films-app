import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonInput, IonButton } from '@ionic/angular';
import { doc, getDoc } from 'firebase/firestore';
import { AuthService } from '../../services/auth';
import { db } from '../../firebase';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonInput, IonButton],
})
export class LoginPage {
  email = '';
  password = '';
  message = signal('');

  constructor(private authService: AuthService, private router: Router) {}

  async onLogin() {
    this.message.set('');
    try {
      const cred = await this.authService.login(this.email, this.password);
      const snap = await getDoc(doc(db, 'users', cred.user.uid));
      const profile = snap.data();
      if (profile && profile['active'] === false) {
        await this.authService.logout();
        this.message.set('Ce compte est désactivé.');
        return;
      }
      await this.router.navigateByUrl('/tabs/tab1');
    } catch (error: any) {
      this.message.set('Connexion impossible : ' + error.code);
    }
  }
}