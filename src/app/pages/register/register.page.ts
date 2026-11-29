import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonInput, IonButton } from '@ionic/angular';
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

  onRegister() {
    console.log('Inscription :', this.prenom, this.nom, this.age, this.email);
  }
}