import { useCallback, useEffect, useMemo, useState } from 'react';
import { favoritesService } from '../services/favoritesService';

/**
 * Business logic for favorites.
 * - Guest  : ids live in local storage (via favoritesService).
 * - Signed in: ids are synced in realtime from Firestore (users/{uid}/favorites).
 */
export function useFavoritesStore(uid) {
  const [ids, setIds] = useState(() => favoritesService.getGuest());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!uid) {
      setIds(favoritesService.getGuest());
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    favoritesService.mergeGuest(uid).catch(() => {});
    return favoritesService.subscribe(
      uid,
      (list) => { setIds(list); setLoading(false); },
      () => setLoading(false),
    );
  }, [uid]);

  const toggle = useCallback(async (gameId) => {
    const has = ids.includes(gameId);
    if (!uid) {
      const next = has ? ids.filter((i) => i !== gameId) : [...ids, gameId];
      setIds(next);
      favoritesService.setGuest(next);
      return !has;
    }
    if (has) await favoritesService.remove(uid, gameId);
    else await favoritesService.add(uid, gameId);
    return !has;
  }, [ids, uid]);

  const isFavorite = useCallback((gameId) => ids.includes(gameId), [ids]);

  return useMemo(() => ({ ids, loading, toggle, isFavorite }), [ids, loading, toggle, isFavorite]);
}
