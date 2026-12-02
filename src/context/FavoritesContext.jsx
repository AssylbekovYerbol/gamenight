import { createContext, useContext } from 'react';
import { useAuth } from './AuthContext';
import { useFavoritesStore } from '../hooks/useFavoritesStore';

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const store = useFavoritesStore(user?.uid);
  return <FavoritesContext.Provider value={store}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used inside <FavoritesProvider>');
  return ctx;
}
