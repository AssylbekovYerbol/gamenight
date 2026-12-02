import { Link } from 'react-router-dom';
import ErrorState from '../components/ErrorState';
import GameCard from '../components/GameCard';
import Spinner from '../components/Spinner';
import { useFetch } from '../hooks/useFetch';
import { gamesService } from '../services/gamesService';

export default function Home() {
  const { data, loading, error, refetch } = useFetch(
    (signal) => gamesService.list({ sort: 'rating', order: 'desc', pageSize: 4 }, { signal }),
    [],
  );

  return (
    <>
      <section className="hero">
        <h1>Pick the games. Plan the night.</h1>
        <p>Browse 120 board games, build a lineup for your next game night, and let GameNight check whether it fits your group and your evening.</p>
        <div className="row">
          <Link to="/games" className="btn">Browse games</Link>
          <Link to="/signup" className="btn btn-ghost">Create an account</Link>
        </div>
      </section>

      <section>
        <h2>Top rated right now</h2>
        {loading && !data && <Spinner />}
        {error && <ErrorState error={error} onRetry={refetch} />}
        {data && <div className="grid">{data.data.map((g) => <GameCard key={g.id} game={g} />)}</div>}
      </section>

      <section>
        <h2>How it works</h2>
        <ol className="steps">
          <li><strong>Find games.</strong> Filter by players, play time, complexity and more.</li>
          <li><strong>Build a lineup.</strong> Add games to one of your game nights and put them in order.</li>
          <li><strong>Simulate the night.</strong> Get an agenda, an end time and warnings about games that do not fit.</li>
        </ol>
      </section>
    </>
  );
}
