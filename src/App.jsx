import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import GamesList from './pages/GamesList';
import Home from './pages/Home';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Signup from './pages/Signup';

// Lazy-loaded pages (code splitting): rendered inside <Suspense> in <Layout>.
const About = lazy(() => import('./pages/About'));
const GameDetails = lazy(() => import('./pages/GameDetails'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Nights = lazy(() => import('./pages/Nights'));
const NightDetails = lazy(() => import('./pages/NightDetails'));
const Profile = lazy(() => import('./pages/Profile'));

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
        <Route path="games">
          <Route index element={<GamesList />} />
          <Route path=":id" element={<GameDetails />} />
        </Route>

        {/* Authenticated users only */}
        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="nights">
            <Route index element={<Nights />} />
            <Route path=":id" element={<NightDetails />} />
          </Route>
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
