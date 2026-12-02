import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { storage } from './storage';

const GUEST_KEY = 'gamenight:guest-favorites';
const col = (uid) => collection(db, 'users', uid, 'favorites');

export const favoritesService = {
  // Guests: temporary preferences kept on this device only.
  getGuest: () => storage.get(GUEST_KEY, []),
  setGuest: (ids) => storage.set(GUEST_KEY, ids),

  // Signed-in users: user-specific data in Firestore (users/{uid}/favorites).
  subscribe(uid, onData, onError) {
    return onSnapshot(col(uid), (snap) => onData(snap.docs.map((d) => d.data().gameId)), onError);
  },
  add: (uid, gameId) => setDoc(doc(col(uid), String(gameId)), { gameId, addedAt: serverTimestamp() }),
  remove: (uid, gameId) => deleteDoc(doc(col(uid), String(gameId))),

  /** On login, guest favorites are moved into the account so nothing is lost. */
  async mergeGuest(uid) {
    const guest = favoritesService.getGuest();
    if (!guest.length) return;
    await Promise.all(guest.map((id) => favoritesService.add(uid, id)));
    favoritesService.setGuest([]);
  },
};
