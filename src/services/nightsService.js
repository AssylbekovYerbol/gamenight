import {
  addDoc, arrayRemove, arrayUnion, collection, deleteDoc, doc, onSnapshot,
  orderBy, query, serverTimestamp, updateDoc,
} from 'firebase/firestore';
import { db } from '../config/firebase';

const col = (uid) => collection(db, 'users', uid, 'nights');
const ref = (uid, id) => doc(col(uid), id);
const fromDoc = (d) => {
  const { createdAt, updatedAt, ...data } = d.data(); // drop Timestamp objects, keep plain data
  return { lineup: [], result: null, ...data, id: d.id };
};
const fields = ({ title, date, location, players, notes }) => ({
  title: title.trim(), date, location: location.trim(), players: Number(players), notes: notes.trim(),
});

export const nightsService = {
  /** Realtime list (READ). */
  subscribeAll(uid, onData, onError) {
    return onSnapshot(query(col(uid), orderBy('date', 'asc')), (snap) => onData(snap.docs.map(fromDoc)), onError);
  },
  /** Realtime single document; calls onData(null) when the id does not exist. */
  subscribeOne(uid, id, onData, onError) {
    return onSnapshot(ref(uid, id), (snap) => onData(snap.exists() ? fromDoc(snap) : null), onError);
  },
  /** CREATE */
  create: (uid, values) => addDoc(col(uid), {
    ...fields(values), lineup: [], result: null, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }),
  /** UPDATE */
  update: (uid, id, values) => updateDoc(ref(uid, id), { ...fields(values), result: null, updatedAt: serverTimestamp() }),
  /** DELETE */
  remove: (uid, id) => deleteDoc(ref(uid, id)),

  // --- Lineup operations: connect a night (secondary entity) with games (primary entity) ---
  // Any lineup change invalidates the previous simulation (result -> null).
  addGame: (uid, id, gameId) => updateDoc(ref(uid, id), { lineup: arrayUnion(gameId), result: null, updatedAt: serverTimestamp() }),
  removeGame: (uid, id, gameId) => updateDoc(ref(uid, id), { lineup: arrayRemove(gameId), result: null, updatedAt: serverTimestamp() }),
  setLineup: (uid, id, lineup) => updateDoc(ref(uid, id), { lineup, result: null, updatedAt: serverTimestamp() }),
  saveSimulation: (uid, id, result) => updateDoc(ref(uid, id), { result, updatedAt: serverTimestamp() }),
};
