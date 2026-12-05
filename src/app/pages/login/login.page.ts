import { Component } from '@angular/core';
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
  message = '';

  constructor(private authService: AuthService, private router: Router) {}

  async onLogin() {
    this.message = '';
    try {
      const cred = await this.authService.login(this.email, this.password);
      const snap = await getDoc(doc(db, 'users', cred.user.uid));
      const profile = snap.data();
      if (profile && profile['active'] === false) {
        await this.authService.logout();
        this.message = 'Ce compte est désactivé.';
        return;
      }
            const destination = profile && profile['role'] === 'admin' ? '/admin' : '/tabs/tab1';
      await this.router.navigateByUrl(destination);
    } catch (error: any) {
      this.message = 'Connexion impossible : ' + error.code;
    }
  }
}