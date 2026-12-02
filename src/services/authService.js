import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut,
  onAuthStateChanged, updateProfile,
} from 'firebase/auth';
import { auth } from '../config/firebase';

const MESSAGES = {
  'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/user-not-found': 'Wrong email or password.',
  'auth/wrong-password': 'Wrong email or password.',
  'auth/too-many-requests': 'Too many attempts. Try again in a few minutes.',
  'auth/network-request-failed': 'Network error. Check your connection.',
  'auth/weak-password': 'Password is too weak.',
};

const toError = (err) => new Error(MESSAGES[err.code] || 'Something went wrong. Please try again.');

const toPlain = (u) => u && ({
  uid: u.uid,
  email: u.email,
  displayName: u.displayName || '',
  createdAt: u.metadata?.creationTime || null,
});

export const authService = {
  subscribe(onUser, onError) {
    return onAuthStateChanged(auth, (u) => onUser(toPlain(u)), (err) => onError(toError(err)));
  },
  async signUp({ name, email, password }) {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: name.trim() });
      return toPlain(cred.user);
    } catch (err) { throw toError(err); }
  },
  async signIn({ email, password }) {
    try { await signInWithEmailAndPassword(auth, email.trim(), password); } catch (err) { throw toError(err); }
  },
  signOut: () => signOut(auth),
  async updateName(name) {
    try { await updateProfile(auth.currentUser, { displayName: name.trim() }); } catch (err) { throw toError(err); }
  },
};
