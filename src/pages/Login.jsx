import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import FormField from '../components/FormField';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { validateLogin } from '../utils/validators';

export default function Login() {
  const { user, login, error, clearError } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from ? `${location.state.from.pathname}${location.state.from.search || ''}` : '/dashboard';
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => { clearError(); }, [clearError]);
  useEffect(() => { if (user) navigate(from, { replace: true }); }, [user, from, navigate]);

  const bind = (key) => ({ value: values[key], error: errors[key], onChange: (e) => setValues((v) => ({ ...v, [key]: e.target.value })) });

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateLogin(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await login(values);
      toast.success('Welcome back!');
    } catch { /* message is shown from context */ } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <h1>Log in</h1>
      <form className="panel form" onSubmit={handleSubmit} noValidate>
        <FormField label="Email" type="email" autoComplete="email" {...bind('email')} />
        <FormField label="Password" type="password" autoComplete="current-password" {...bind('password')} />
        {error && <p className="field-error" role="alert">{error}</p>}
        <button type="submit" className="btn" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p className="muted">New here? <Link to="/signup">Create an account</Link></p>
    </div>
  );
}
