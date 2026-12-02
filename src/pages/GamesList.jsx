import { useEffect } from 'react';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import FilterPanel from '../components/FilterPanel';
import GameCard from '../components/GameCard';
import Pagination from '../components/Pagination';
import Spinner from '../components/Spinner';
import { useFetch } from '../hooks/useFetch';
import { useGameFilters } from '../hooks/useGameFilters';
import { gamesService } from '../services/gamesService';

export default function GamesList() {
  const { params, queryKey, update, reset, searchInput, setSearchInput } = useGameFilters();
  // The URL query string is the only dependency -> unchanged values never trigger a new request,
  // and useFetch drops out-of-order responses.
  const { data, loading, error, refetch } = useFetch((signal) => gamesService.list(params, { signal }), [queryKey]);

  // If the URL asks for a page that does not exist, the API clamps it – reflect that in the URL.
  useEffect(() => {
    if (data && data.page !== params.page) update({ page: data.page }, { replace: true, keepPage: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  return (
    <div className="split">
      <aside>
        <FilterPanel params={params} searchInput={searchInput} onSearchChange={setSearchInput} onChange={update} onReset={reset} />
      </aside>
      <section aria-busy={loading}>
        <div className="list-head">
          <h1>Games</h1>
          {data && <p className="muted" aria-live="polite">{data.total} {data.total === 1 ? 'game' : 'games'} found</p>}
        </div>
        {loading && !data && <Spinner label="Loading games…" />}
        {error && <ErrorState error={error} onRetry={refetch} />}
        {data && data.data.length === 0 && (
          <EmptyState title="No games match" action={<button type="button" className="btn" onClick={reset}>Clear filters</button>}>
            Try fewer filters or a different search.
          </EmptyState>
        )}
        {data && data.data.length > 0 && (
          <>
            <div className={`grid ${loading ? 'is-dim' : ''}`}>{data.data.map((g) => <GameCard key={g.id} game={g} />)}</div>
            <Pagination page={data.page} totalPages={data.totalPages} onChange={(page) => update({ page }, { keepPage: true })} />
          </>
        )}
      </section>
    </div>
  );
}
