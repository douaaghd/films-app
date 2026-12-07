
import { Injectable } from '@angular/core';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { Observable } from 'rxjs';
import { auth } from '../firebase';

@Injectable({ providedIn: 'root' })
export class AuthService {

  // Inscription
  register(email: string, password: string) {
    return createUserWithEmailAndPassword(auth, email, password);
  }

  // Connexion
  login(email: string, password: string) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  // Déconnexion
  logout() {
    return signOut(auth);
  }

  // Observer l'utilisateur connecté
  authState$ = new Observable<User | null>((subscriber) => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => subscriber.next(user),
      (error) => subscriber.error(error)
    );

    return unsubscribe;
  });
}
