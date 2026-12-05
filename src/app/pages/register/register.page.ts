import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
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
  photo: string | undefined;

  constructor(private authService: AuthService) {}

  async takePhoto() {
    try {
      const image = await Camera.getPhoto({
        quality: 40,
        width: 300,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
      });
      this.photo = image.dataUrl;
    } catch (error) {
      console.error('Photo annulée ou erreur :', error);
    }
  }

  async onRegister() {
    try {
      const cred = await this.authService.register(this.email, this.password);
      await setDoc(doc(db, 'users', cred.user.uid), {
        nom: this.nom,
        prenom: this.prenom,
        photo: this.photo ?? null,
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