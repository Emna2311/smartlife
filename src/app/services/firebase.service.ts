import { Injectable, inject } from '@angular/core';

import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc,
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import { BehaviorSubject, Observable } from 'rxjs';
import { firebaseConfig } from '../../environments/firebase.config';

@Injectable({
  providedIn: 'root'
})
export class FirebaseService {
  private app = initializeApp(firebaseConfig);
  private auth = getAuth(this.app);
  private firestore = getFirestore(this.app);
  private googleProvider = new GoogleAuthProvider();

  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  private userDataSubject = new BehaviorSubject<any>(null);
  public userData$ = this.userDataSubject.asObservable();

  constructor() {
    this.initAuthListener();
  }

  private initAuthListener() {
    onAuthStateChanged(this.auth, (user) => {
      this.currentUserSubject.next(user);
      if (user) {
        this.getUserData(user.uid);
      } else {
        this.userDataSubject.next(null);
      }
    });
  }

  // === AUTHENTIFICATION ===
  async registerWithEmail(email: string, password: string, userData: any) {
    try {
      const userCredential = await createUserWithEmailAndPassword(this.auth, email, password);
      const uid = userCredential.user.uid;
      
      // Sauvegarder les données utilisateur dans Firestore
      await setDoc(doc(this.firestore, 'users', uid), {
        email: email,
        displayName: userData.displayName,
        createdAt: new Date(),
        habits: [],
        ...userData
      });
      
      return userCredential.user;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  async loginWithEmail(email: string, password: string) {
    try {
      const userCredential = await signInWithEmailAndPassword(this.auth, email, password);
      return userCredential.user;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  async loginWithGoogle() {
    try {
      const result = await signInWithPopup(this.auth, this.googleProvider);
      const uid = result.user.uid;

      // Vérifier si l'utilisateur existe déjà
      const userDoc = await getDoc(doc(this.firestore, 'users', uid));
      
      if (!userDoc.exists()) {
        // Créer un nouveau document utilisateur
        await setDoc(doc(this.firestore, 'users', uid), {
          email: result.user.email,
          displayName: result.user.displayName,
          photoURL: result.user.photoURL,
          createdAt: new Date(),
          habits: []
        });
      }

      return result.user;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  async logout() {
    try {
      await signOut(this.auth);
      this.currentUserSubject.next(null);
      this.userDataSubject.next(null);
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  getCurrentUser() {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null;
  }

  // === DONNÉES UTILISATEUR ===
  async getUserData(uid: string) {
    try {
      const userDoc = await getDoc(doc(this.firestore, 'users', uid));
      if (userDoc.exists()) {
        this.userDataSubject.next(userDoc.data());
        return userDoc.data();
      }
      return null;
    } catch (error: any) {
      console.error('Erreur lors de la récupération des données:', error);
      return null;
    }
  }

  async updateUserData(uid: string, data: any) {
    try {
      await updateDoc(doc(this.firestore, 'users', uid), data);
      this.getUserData(uid);
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  // === GESTION DES HABITUDES ===
  async addHabit(uid: string, habit: any) {
    try {
      const habitsRef = collection(this.firestore, 'users', uid, 'habits');
      const habitDoc = await getDoc(doc(habitsRef));
      
      const newHabit = {
        id: Date.now().toString(),
        name: habit.name,
        description: habit.description || '',
        category: habit.category || 'autre',
        createdAt: new Date(),
        completed: false,
        streak: 0
      };

      await setDoc(doc(habitsRef, newHabit.id), newHabit);
      return newHabit;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  async getHabits(uid: string): Promise<any[]> {
    try {
      const habitsRef = collection(this.firestore, 'users', uid, 'habits');
      const q = query(habitsRef);
      const querySnapshot = await getDocs(q);
      
      const habits: any[] = [];
      querySnapshot.forEach((doc) => {
        habits.push({ id: doc.id, ...doc.data() });
      });
      
      return habits;
    } catch (error: any) {
      console.error('Erreur lors de la récupération des habitudes:', error);
      return [];
    }
  }

  async updateHabit(uid: string, habitId: string, updates: any) {
    try {
      await updateDoc(doc(this.firestore, 'users', uid, 'habits', habitId), updates);
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  async deleteHabit(uid: string, habitId: string) {
    try {
      await deleteDoc(doc(this.firestore, 'users', uid, 'habits', habitId));
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  async completeHabitToday(uid: string, habitId: string) {
    try {
      const habitRef = doc(this.firestore, 'users', uid, 'habits', habitId);
      await updateDoc(habitRef, {
        completed: true,
        lastCompleted: new Date()
      });
    } catch (error: any) {
      throw new Error(error.message);
    }
  }
}
