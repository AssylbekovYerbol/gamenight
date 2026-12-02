import { Suspense } from 'react';
import { Link, Outlet } from 'react-router-dom';
import ErrorBoundary from './ErrorBoundary';
import Navbar from './Navbar';
import Spinner from './Spinner';

export default function Layout() {
  return (
    <>
      <a href="#content" className="skip-link">Skip to content</a>
      <Navbar />
      <main id="content" className="container main">
        <ErrorBoundary>
          <Suspense fallback={<Spinner />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <footer className="footer">
        <div className="container">
          <span>GameNight · React end-term project</span>
          <Link to="/about">About</Link>
        </div>
      </footer>
    </>
  );
}
