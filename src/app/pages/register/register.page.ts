import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonInput, IonButton } from '@ionic/angular';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { doc, setDoc } from 'firebase/firestore';
import { AuthService } from '../../services/auth';
import { db } from '../../firebase';

defineCustomElements(window);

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
  photo = signal<string | undefined>(undefined);
  message = signal('');

  constructor(private authService: AuthService, private router: Router) {}

  async takePhoto() {
    try {
      const image = await Camera.getPhoto({
        quality: 40,
        width: 300,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
      });
      this.photo.set(image.dataUrl);
    } catch (error) {
      console.error('Photo annulée ou erreur :', error);
    }
  }

  async onRegister() {
    this.message.set('Inscription en cours...');
    try {
      const cred = await this.authService.register(this.email, this.password);
      await setDoc(doc(db, 'users', cred.user.uid), {
        nom: this.nom,
        prenom: this.prenom,
        age: this.age,
        photo: this.photo() ?? null,
        role: 'user',
        active: true,
      });
      this.message.set('Compte créé ! Redirection vers la connexion...');
      setTimeout(() => this.router.navigateByUrl('/login'), 1500);
    } catch (error: any) {
      this.message.set('Inscription impossible : ' + error.code);
    }
  }
}