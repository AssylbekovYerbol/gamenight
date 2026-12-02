import { Link } from 'react-router-dom';
import { CATEGORY_ICONS } from '../config/constants';
import { dots, formatMinutes } from '../utils/format';
import FavoriteButton from './FavoriteButton';

// Looks like a game box: a coloured spine (hue derived from the id) + title block.
export default function GameCard({ game }) {
  return (
    <article className="game-card" style={{ '--hue': (game.id * 47) % 360 }}>
      <Link to={`/games/${game.id}`} className="game-card-link">
        <div className="game-box" aria-hidden="true">
          <span className="game-icon">{CATEGORY_ICONS[game.category]}</span>
          <span className="game-year">{game.year}</span>
        </div>
        <div className="game-body">
          <h3>{game.title}</h3>
          <p className="muted">{game.category} · {game.mechanic}</p>
          <ul className="meta">
            <li title="Players">👥 {game.minPlayers}–{game.maxPlayers}</li>
            <li title="Play time">⏱ {formatMinutes(game.playTime)}</li>
            <li title="Rating">★ {game.rating.toFixed(1)}</li>
          </ul>
          <p className="complexity" title={`Complexity ${game.complexity} of 5`}>{dots(game.complexity)}</p>
        </div>
      </Link>
      <FavoriteButton game={game} className="fav-float" />
    </article>
  );
}
