import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FormField from '../components/FormField';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { validateSignup } from '../utils/validators';

export default function Signup() {
  const { user, signup, error, clearError } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => { clearError(); }, [clearError]);
  useEffect(() => { if (user) navigate('/dashboard', { replace: true }); }, [user, navigate]);

  const bind = (key) => ({ value: values[key], error: errors[key], onChange: (e) => setValues((v) => ({ ...v, [key]: e.target.value })) });

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateSignup(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await signup(values);
      toast.success('Account created. Welcome to GameNight!');
    } catch { /* message is shown from context */ } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <h1>Create an account</h1>
      <form className="panel form" onSubmit={handleSubmit} noValidate>
        <FormField label="Name" autoComplete="name" {...bind('name')} />
        <FormField label="Email" type="email" autoComplete="email" {...bind('email')} />
        <FormField label="Password" type="password" autoComplete="new-password" hint="At least 8 characters, one number and one special character." {...bind('password')} />
        <FormField label="Confirm password" type="password" autoComplete="new-password" {...bind('confirm')} />
        {error && <p className="field-error" role="alert">{error}</p>}
        <button type="submit" className="btn" disabled={busy}>{busy ? 'Creating account…' : 'Sign up'}</button>
      </form>
      <p className="muted">Already have an account? <Link to="/login">Log in</Link></p>
    </div>
  );
}
