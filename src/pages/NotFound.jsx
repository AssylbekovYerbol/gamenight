import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="state">
      <h1>404</h1>
      <p>This page is not on the table. Check the address or head back to the games.</p>
      <div className="row">
        <Link className="btn" to="/">Home</Link>
        <Link className="btn btn-ghost" to="/games">Browse games</Link>
      </div>
    </div>
  );
}
