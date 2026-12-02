import { useState } from 'react';
import { useFavorites } from '../context/FavoritesContext';
import { useToast } from '../context/ToastContext';

export default function FavoriteButton({ game, className = '' }) {
  const { isFavorite, toggle } = useFavorites();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const active = isFavorite(game.id);

  async function onClick() {
    setBusy(true);
    try {
      const added = await toggle(game.id);
      toast.success(added ? `${game.title} added to favorites.` : `${game.title} removed from favorites.`);
    } catch {
      toast.error('Could not update favorites. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      className={`fav-btn ${active ? 'is-active' : ''} ${className}`}
      onClick={onClick}
      disabled={busy}
      aria-pressed={active}
      aria-label={active ? `Remove ${game.title} from favorites` : `Add ${game.title} to favorites`}
    >
      {active ? '♥' : '♡'}
    </button>
  );
}
