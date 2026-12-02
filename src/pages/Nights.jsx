import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import NightForm from '../components/NightForm';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNights } from '../hooks/useNights';
import { isUpcoming } from '../services/nightPlanner';
import { nightsService } from '../services/nightsService';
import { formatDateTime } from '../utils/format';

const FILTERS = ['all', 'upcoming', 'past'];

export default function Nights() {
  const { user } = useAuth();
  const toast = useToast();
  const { nights, loading, error } = useNights(user.uid);
  const [sp, setSp] = useSearchParams();
  const filter = FILTERS.includes(sp.get('filter')) ? sp.get('filter') : 'all';
  const [editing, setEditing] = useState(null); // null | 'new' | night
  const [confirmId, setConfirmId] = useState(null);

  const visible = nights.filter((n) => filter === 'all' || (filter === 'upcoming') === isUpcoming(n));

  async function save(values) {
    if (editing === 'new') {
      await nightsService.create(user.uid, values);
      toast.success('Game night created.');
    } else {
      await nightsService.update(user.uid, editing.id, values);
      toast.success('Game night updated. Run the simulation again to refresh the plan.');
    }
    setEditing(null);
  }

  async function remove(night) {
    try {
      await nightsService.remove(user.uid, night.id);
      toast.success(`“${night.title}” deleted.`);
    } catch {
      toast.error('Could not delete the game night.');
    }
    setConfirmId(null);
  }

  return (
    <section>
      <div className="list-head">
        <h1>My game nights</h1>
        {!editing && <button type="button" className="btn" onClick={() => setEditing('new')}>New game night</button>}
      </div>

      {editing && (
        <NightForm
          key={editing === 'new' ? 'new' : editing.id}
          initial={editing === 'new' ? undefined : editing}
          submitLabel={editing === 'new' ? 'Create night' : 'Save changes'}
          onSubmit={save}
          onCancel={() => setEditing(null)}
        />
      )}

      <div className="tabs" role="tablist" aria-label="Filter nights">
        {FILTERS.map((f) => (
          <button key={f} type="button" role="tab" aria-selected={filter === f} className={filter === f ? 'is-active' : ''} onClick={() => setSp(f === 'all' ? {} : { filter: f })}>
            {f[0].toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading && <Spinner label="Loading your nights…" />}
      {error && <ErrorState error={error} />}
      {!loading && !error && visible.length === 0 && (
        <EmptyState title={nights.length ? 'Nothing in this filter' : 'No game nights yet'}>
          {nights.length ? 'Switch the filter to see the others.' : 'Create your first night, then add games to it from the catalog.'}
        </EmptyState>
      )}
      <ul className="cards-list">
        {visible.map((n) => (
          <li key={n.id} className="panel night">
            <div>
              <h3><Link to={`/nights/${n.id}`}>{n.title}</Link></h3>
              <p className="muted">{formatDateTime(n.date)} · {n.location}</p>
              <p>{n.players} players · {n.lineup.length} {n.lineup.length === 1 ? 'game' : 'games'}{n.result ? ` · score ${n.result.score}` : ''}</p>
            </div>
            <div className="row">
              <Link className="btn" to={`/nights/${n.id}`}>Plan</Link>
              <button type="button" className="btn btn-ghost" onClick={() => setEditing(n)}>Edit</button>
              {confirmId === n.id ? (
                <>
                  <button type="button" className="btn btn-danger" onClick={() => remove(n)}>Confirm delete</button>
                  <button type="button" className="btn btn-ghost" onClick={() => setConfirmId(null)}>Keep</button>
                </>
              ) : (
                <button type="button" className="btn btn-ghost" onClick={() => setConfirmId(n.id)}>Delete</button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
