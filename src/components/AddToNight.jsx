import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNights } from '../hooks/useNights';
import { isUpcoming } from '../services/nightPlanner';
import { nightsService } from '../services/nightsService';
import { formatDateTime } from '../utils/format';

/** Connects the primary entity (a game) with the secondary one (a game night). */
export default function AddToNight({ game }) {
  const { user } = useAuth();
  const location = useLocation();
  const toast = useToast();
  const { nights, loading, error } = useNights(user?.uid);
  const [nightId, setNightId] = useState('');
  const [busy, setBusy] = useState(false);

  if (!user) {
    return (
      <section className="panel">
        <h3>Add to a game night</h3>
        <p className="muted">Log in to build lineups for your own game nights.</p>
        <Link className="btn" to="/login" state={{ from: location }}>Log in</Link>
      </section>
    );
  }

  const upcoming = nights.filter(isUpcoming);
  const selected = upcoming.find((n) => n.id === nightId);
  const already = selected?.lineup.includes(game.id);

  async function add() {
    setBusy(true);
    try {
      await nightsService.addGame(user.uid, nightId, game.id);
      toast.success(`${game.title} added to “${selected.title}”.`);
    } catch {
      toast.error('Could not add the game. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel">
      <h3>Add to a game night</h3>
      {loading && <p className="muted">Loading your nights…</p>}
      {error && <p className="field-error">{error.message}</p>}
      {!loading && !error && upcoming.length === 0 && (
        <p className="muted">You have no upcoming nights. <Link to="/nights">Create one</Link> first.</p>
      )}
      {upcoming.length > 0 && (
        <div className="form">
          <label htmlFor="night-select" className="sr-only">Choose a game night</label>
          <select id="night-select" value={nightId} onChange={(e) => setNightId(e.target.value)}>
            <option value="">Choose a night…</option>
            {upcoming.map((n) => <option key={n.id} value={n.id}>{n.title} · {formatDateTime(n.date)}</option>)}
          </select>
          <button type="button" className="btn" disabled={!nightId || busy || already} onClick={add}>
            {already ? 'Already in lineup' : busy ? 'Adding…' : 'Add to lineup'}
          </button>
          {selected && <Link to={`/nights/${selected.id}`} className="muted">Open “{selected.title}”</Link>}
        </div>
      )}
    </section>
  );
}
