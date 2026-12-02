import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useFetch } from '../hooks/useFetch';
import { useNight } from '../hooks/useNights';
import { gamesService } from '../services/gamesService';
import { simulateNight } from '../services/nightPlanner';
import { nightsService } from '../services/nightsService';
import { formatDateTime, formatMinutes, formatTime } from '../utils/format';

export default function NightDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const { night, loading, error } = useNight(user.uid, id);
  const [busy, setBusy] = useState(false);

  const lineupKey = night ? night.lineup.join(',') : '';
  const games = useFetch((signal) => gamesService.getByIds(night.lineup, { signal }), [lineupKey], { enabled: Boolean(night) });

  if (loading) return <Spinner label="Loading game night…" />;
  if (error) return <ErrorState error={error} backTo="/nights" backLabel="My nights" />;
  if (night === null) return <ErrorState error={{ status: 404, message: 'This game night does not exist or belongs to another account.' }} backTo="/nights" backLabel="My nights" />;
  if (!night) return null;

  const list = games.data || [];
  const ready = !games.loading && list.length === night.lineup.length;

  async function run(action, failMessage, successMessage) {
    setBusy(true);
    try {
      await action();
      if (successMessage) toast.success(successMessage);
    } catch {
      toast.error(failMessage);
    } finally {
      setBusy(false);
    }
  }

  const move = (index, dir) => {
    const next = [...night.lineup];
    [next[index], next[index + dir]] = [next[index + dir], next[index]];
    return run(() => nightsService.setLineup(user.uid, night.id, next), 'Could not reorder the lineup.');
  };
  const remove = (game) => run(() => nightsService.removeGame(user.uid, night.id, game.id), 'Could not remove the game.', `${game.title} removed.`);
  const simulate = () => run(
    () => nightsService.saveSimulation(user.uid, night.id, simulateNight(night, list)),
    'Could not save the simulation.',
    'Simulation finished.',
  );

  const result = night.result;

  return (
    <section>
      <Link to="/nights" className="muted">← My nights</Link>
      <h1>{night.title}</h1>
      <p className="muted">{formatDateTime(night.date)} · {night.location} · {night.players} players</p>
      {night.notes && <p>{night.notes}</p>}

      <div className="split split-even">
        <div>
          <h2>Lineup</h2>
          {night.lineup.length === 0 && (
            <EmptyState title="No games yet" action={<Link className="btn" to="/games">Find games</Link>}>
              Open a game in the catalog and use “Add to lineup”.
            </EmptyState>
          )}
          {games.loading && night.lineup.length > 0 && <Spinner label="Loading lineup…" />}
          {games.error && <ErrorState error={games.error} onRetry={games.refetch} />}
          <ol className="lineup">
            {list.map((g, i) => (
              <li key={g.id} className="panel">
                <div>
                  <Link to={`/games/${g.id}`}><strong>{g.title}</strong></Link>
                  <p className="muted">{g.minPlayers}–{g.maxPlayers} players · {formatMinutes(g.playTime)} · complexity {g.complexity}/5</p>
                </div>
                <div className="row">
                  <button type="button" className="btn btn-ghost" disabled={busy || i === 0} onClick={() => move(i, -1)} aria-label={`Move ${g.title} up`}>↑</button>
                  <button type="button" className="btn btn-ghost" disabled={busy || i === list.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${g.title} down`}>↓</button>
                  <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => remove(g)}>Remove</button>
                </div>
              </li>
            ))}
          </ol>
          <button type="button" className="btn" disabled={busy || !ready || night.lineup.length === 0} onClick={simulate}>
            {busy ? 'Working…' : result ? 'Simulate again' : 'Simulate night'}
          </button>
        </div>

        <div className="panel">
          <h2>Plan</h2>
          {!result && <p className="muted">Run the simulation to see the agenda, the end time and a fit score.</p>}
          {result && (
            <>
              <div className="score-row">
                <div className="score" style={{ '--score': result.score }} role="img" aria-label={`Score ${result.score} out of 100`}>
                  <span>{result.score}</span>
                </div>
                <div>
                  <h3>{result.verdict}</h3>
                  <p className="muted">{formatMinutes(result.totalMinutes)} in total · ends at {formatTime(result.endsAt)}</p>
                </div>
              </div>
              <ol className="agenda">
                {result.agenda.map((a) => (
                  <li key={a.gameId} className={a.fits ? '' : 'is-bad'}>
                    <time>{formatTime(a.start)}</time>
                    <span>{a.title} <small className="muted">({formatMinutes(a.minutes)}{a.fits ? '' : ', wrong player count'})</small></span>
                  </li>
                ))}
              </ol>
              {result.warnings.length > 0 ? (
                <ul className="warnings">{result.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
              ) : <p className="muted">No problems found. Enjoy the night!</p>}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
