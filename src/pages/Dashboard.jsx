import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BarList from '../components/BarList';
import ErrorState from '../components/ErrorState';
import Spinner from '../components/Spinner';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { useFetch } from '../hooks/useFetch';
import { useNights } from '../hooks/useNights';
import { gamesService } from '../services/gamesService';
import { isUpcoming } from '../services/nightPlanner';
import { countBy, formatDateTime } from '../utils/format';

const RANGES = [['all', 'All nights'], ['upcoming', 'Upcoming'], ['past', 'Past']];

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { nights, loading, error } = useNights(user.uid);
  const { ids: favoriteIds } = useFavorites();
  const [range, setRange] = useState('all'); // interactive filter: recalculates everything below

  const filtered = useMemo(
    () => nights.filter((n) => range === 'all' || (range === 'upcoming') === isUpcoming(n)),
    [nights, range],
  );
  const lineupIds = useMemo(() => [...new Set(filtered.flatMap((n) => n.lineup))], [filtered]);
  const allIds = useMemo(() => [...new Set([...favoriteIds, ...lineupIds])].sort((a, b) => a - b), [favoriteIds, lineupIds]);

  const games = useFetch((signal) => gamesService.getByIds(allIds, { signal }), [allIds.join(',')]);
  const catalog = useFetch((signal) => gamesService.stats({ signal }), []);

  const byId = useMemo(() => new Map((games.data || []).map((g) => [g.id, g])), [games.data]);

  const stats = useMemo(() => {
    const simulated = filtered.filter((n) => n.result);
    const minutes = filtered.reduce((sum, n) => sum + n.lineup.reduce((m, id) => m + (byId.get(id)?.playTime || 0), 0), 0);
    return {
      nights: filtered.length,
      upcoming: filtered.filter(isUpcoming).length,
      games: lineupIds.length,
      hours: (minutes / 60).toFixed(1),
      avgScore: simulated.length ? Math.round(simulated.reduce((s, n) => s + n.result.score, 0) / simulated.length) : '–',
      favorites: favoriteIds.length,
    };
  }, [filtered, lineupIds, byId, favoriteIds]);

  const favoritesByCategory = useMemo(() => countBy(favoriteIds.map((id) => byId.get(id)?.category).filter(Boolean)), [favoriteIds, byId]);
  const lineupByCategory = useMemo(() => countBy(filtered.flatMap((n) => n.lineup).map((id) => byId.get(id)?.category).filter(Boolean)), [filtered, byId]);
  const catalogByCategory = useMemo(() => (catalog.data?.byCategory || []).map((c) => ({ label: c.category, value: c.count })), [catalog.data]);

  const openCategory = (category) => navigate(`/games?category=${encodeURIComponent(category)}`);

  if (loading) return <Spinner label="Loading dashboard…" />;
  if (error) return <ErrorState error={error} />;

  return (
    <section>
      <div className="list-head">
        <h1>Dashboard</h1>
        <div className="tabs" role="group" aria-label="Show nights">
          {RANGES.map(([value, label]) => (
            <button key={value} type="button" aria-pressed={range === value} className={range === value ? 'is-active' : ''} onClick={() => setRange(value)}>{label}</button>
          ))}
        </div>
      </div>

      <div className="stats">
        <StatCard label="Game nights" value={stats.nights} hint={`${stats.upcoming} upcoming`} />
        <StatCard label="Games in lineups" value={stats.games} hint="distinct games" />
        <StatCard label="Planned play time" value={`${stats.hours} h`} hint="games only, without breaks" />
        <StatCard label="Average fit score" value={stats.avgScore} hint="of simulated nights" />
        <StatCard label="Favorites" value={stats.favorites} />
        <StatCard label="Catalog rating" value={catalog.data ? catalog.data.avgRating : '–'} hint={catalog.data ? `${catalog.data.total} games` : ''} />
      </div>

      {games.error && <ErrorState error={games.error} onRetry={games.refetch} />}

      <div className="breakdowns">
        <BarList title="Your favorites by category" items={favoritesByCategory} onSelect={openCategory} empty="Heart a few games to see this." />
        <BarList title="Games in your lineups by category" items={lineupByCategory} onSelect={openCategory} empty="Add games to a night to see this." />
        <BarList title="Whole catalog by category" items={catalogByCategory} onSelect={openCategory} />
      </div>

      <h2>Nights</h2>
      {filtered.length === 0 ? (
        <p className="muted">Nothing here. <Link to="/nights">Plan a game night</Link>.</p>
      ) : (
        <ul className="cards-list">
          {filtered.map((n) => (
            <li key={n.id} className="panel night">
              <div>
                <h3><Link to={`/nights/${n.id}`}>{n.title}</Link></h3>
                <p className="muted">{formatDateTime(n.date)} · {n.lineup.length} games{n.result ? ` · score ${n.result.score}` : ' · not simulated'}</p>
              </div>
              <Link className="btn btn-ghost" to={`/nights/${n.id}`}>Open</Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
