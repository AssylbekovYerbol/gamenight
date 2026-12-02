import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import FormField from '../components/FormField';
import GameCard from '../components/GameCard';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { useToast } from '../context/ToastContext';
import { useFetch } from '../hooks/useFetch';
import { useNights } from '../hooks/useNights';
import { gamesService } from '../services/gamesService';
import { isUpcoming } from '../services/nightPlanner';
import { formatDateTime } from '../utils/format';

export default function Profile() {
  const { user, logout, updateName } = useAuth();
  const { ids } = useFavorites();
  const { nights } = useNights(user.uid);
  const toast = useToast();
  const navigate = useNavigate();
  const [name, setName] = useState(user.displayName);
  const [nameError, setNameError] = useState('');
  const [saving, setSaving] = useState(false);

  const favorites = useFetch((signal) => gamesService.getByIds(ids, { signal }), [ids.join(',')]);

  async function saveName(e) {
    e.preventDefault();
    if (name.trim().length < 2) { setNameError('Name must be at least 2 characters.'); return; }
    setNameError('');
    setSaving(true);
    try {
      await updateName(name);
      toast.success('Name updated.');
    } catch {
      toast.error('Could not update your name.');
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <section>
      <h1>Profile</h1>
      <div className="split split-even">
        <div className="panel">
          <h2>Account</h2>
          <dl className="facts facts-compact">
            <div><dt>Email</dt><dd>{user.email}</dd></div>
            <div><dt>Member since</dt><dd>{user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-GB') : '—'}</dd></div>
            <div><dt>Game nights</dt><dd>{nights.length} ({nights.filter(isUpcoming).length} upcoming)</dd></div>
            <div><dt>Favorites</dt><dd>{ids.length}</dd></div>
          </dl>
          <form className="form" onSubmit={saveName} noValidate>
            <FormField label="Display name" value={name} error={nameError} onChange={(e) => setName(e.target.value)} />
            <div className="row">
              <button type="submit" className="btn" disabled={saving}>{saving ? 'Saving…' : 'Save name'}</button>
              <button type="button" className="btn btn-ghost" onClick={handleLogout}>Log out</button>
            </div>
          </form>
        </div>
        <div className="panel">
          <h2>Recent activity</h2>
          {nights.length === 0 ? <p className="muted">No game nights yet. <Link to="/nights">Create one</Link>.</p> : (
            <ul className="plain">
              {[...nights].reverse().slice(0, 5).map((n) => (
                <li key={n.id}><Link to={`/nights/${n.id}`}>{n.title}</Link> <span className="muted">· {formatDateTime(n.date)}</span></li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <h2>Favorites</h2>
      {ids.length === 0 && <EmptyState title="No favorites yet" action={<Link className="btn" to="/games">Browse games</Link>}>Tap the heart on a game to keep it here.</EmptyState>}
      {favorites.loading && ids.length > 0 && !favorites.data && <Spinner label="Loading favorites…" />}
      {favorites.error && <ErrorState error={favorites.error} onRetry={favorites.refetch} />}
      {favorites.data && <div className="grid">{favorites.data.map((g) => <GameCard key={g.id} game={g} />)}</div>}
    </section>
  );
}
