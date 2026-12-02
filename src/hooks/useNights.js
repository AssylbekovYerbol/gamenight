import { useEffect, useState } from 'react';
import { nightsService } from '../services/nightsService';

/** Realtime list of the signed-in user's game nights. */
export function useNights(uid) {
  const [state, setState] = useState({ nights: [], loading: true, error: null });

  useEffect(() => {
    if (!uid) return undefined;
    setState((s) => ({ ...s, loading: true }));
    return nightsService.subscribeAll(
      uid,
      (nights) => setState({ nights, loading: false, error: null }),
      () => setState({ nights: [], loading: false, error: new Error('Could not load your game nights.') }),
    );
  }, [uid]);

  return state;
}

/** Realtime single night. `night === null` and no error means: it does not exist. */
export function useNight(uid, id) {
  const [state, setState] = useState({ night: undefined, loading: true, error: null });

  useEffect(() => {
    if (!uid || !id) return undefined;
    setState({ night: undefined, loading: true, error: null });
    return nightsService.subscribeOne(
      uid,
      id,
      (night) => setState({ night, loading: false, error: null }),
      () => setState({ night: undefined, loading: false, error: new Error('Could not load this game night.') }),
    );
  }, [uid, id]);

  return state;
}
