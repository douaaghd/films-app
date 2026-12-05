import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

export const adminGuard: CanActivateFn = () => {
  const router = inject(Router);
  return new Promise<boolean>((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      unsubscribe();
      if (!user) {
        router.navigateByUrl('/login');
        resolve(false);
        return;
      }
      const snap = await getDoc(doc(db, 'users', user.uid));
      const isAdmin = snap.exists() && snap.data()['role'] === 'admin';
      if (!isAdmin) {
        router.navigateByUrl('/tabs/tab1');
      }
      resolve(isAdmin);
    });
  });
};