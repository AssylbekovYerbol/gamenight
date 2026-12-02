import { Link, useParams } from 'react-router-dom';
import AddToNight from '../components/AddToNight';
import ErrorState from '../components/ErrorState';
import FavoriteButton from '../components/FavoriteButton';
import Spinner from '../components/Spinner';
import { CATEGORY_ICONS } from '../config/constants';
import { useFetch } from '../hooks/useFetch';
import { gamesService } from '../services/gamesService';
import { dots, formatMinutes } from '../utils/format';

export default function GameDetails() {
  const { id } = useParams();
  const { data: game, loading, error, refetch } = useFetch((signal) => gamesService.getById(id, { signal }), [id]);

  if (loading && !game) return <Spinner label="Loading game…" />;
  if (error) return <ErrorState error={error} onRetry={refetch} backTo="/games" backLabel="Back to games" />;

  const facts = [
    ['Designer', game.designer],
    ['Year', game.year],
    ['Players', `${game.minPlayers}–${game.maxPlayers}`],
    ['Play time', formatMinutes(game.playTime)],
    ['Complexity', `${dots(game.complexity)} (${game.complexity}/5)`],
    ['Category', game.category],
    ['Mechanic', game.mechanic],
    ['Rating', `★ ${game.rating.toFixed(1)} / 10`],
    ['Price', `$${game.price}`],
  ];

  return (
    <article className="details" style={{ '--hue': (game.id * 47) % 360 }}>
      <Link to="/games" className="muted">← All games</Link>
      <header className="details-head">
        <div className="game-box big" aria-hidden="true"><span className="game-icon">{CATEGORY_ICONS[game.category]}</span></div>
        <div>
          <h1>{game.title}</h1>
          <p className="muted">{game.category} · designed by {game.designer}</p>
          <FavoriteButton game={game} className="fav-inline" />
        </div>
      </header>
      <p className="lead">{game.description}</p>
      <dl className="facts">
        {facts.map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
      <AddToNight game={game} />
    </article>
  );
}
