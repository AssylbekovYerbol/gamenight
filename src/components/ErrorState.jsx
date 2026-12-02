import { Link } from 'react-router-dom';
import OfflineState from './OfflineState';

export default function ErrorState({ error, onRetry, backTo, backLabel = 'Go back' }) {
  if (error?.offline) return <OfflineState onRetry={onRetry} />;
  return (
    <div className="state state-error" role="alert">
      <h2>{error?.status === 404 ? 'Not found' : 'Something went wrong'}</h2>
      <p>{error?.message || 'Please try again.'}</p>
      <div className="row">
        {onRetry && error?.status !== 404 && <button type="button" className="btn" onClick={onRetry}>Try again</button>}
        {backTo && <Link className="btn btn-ghost" to={backTo}>{backLabel}</Link>}
      </div>
    </div>
  );
}
