import { useState } from 'react';
import { Alert } from 'react-bootstrap';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail } from 'lucide-react';
import AuthSplit from '../../components/auth/AuthSplit';
import ErrorAlert from '../../components/common/ErrorAlert';
import FormField from '../../components/common/FormField';
import PasswordField from '../../components/common/PasswordField';
import SubmitButton from '../../components/common/SubmitButton';
import { HERO } from '../../config/landingContent';
import { HOME_BY_ROLE } from '../../constants/roles';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../utils/errorMessage';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ email: state?.email ?? '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onChange = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      setError('Enter your email and password');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const user = await login(form.email.trim(), form.password);
      navigate(HOME_BY_ROLE[user.role], { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplit title="Welcome back" subtitle="Log in to see your appointments and requests.">
      {params.get('expired') === '1' && (
        <Alert variant="info">Your session expired. Please log in again.</Alert>
      )}
      {error && <ErrorAlert message={error} />}
      <form onSubmit={onSubmit}>
        <FormField label="Email" type="email" icon={Mail} value={form.email} onChange={onChange('email')} autoComplete="username" />
        <PasswordField label="Password" value={form.password} onChange={onChange('password')} autoComplete="current-password" />
        <SubmitButton submitting={submitting} variant="ink" size="lg" className="w-100 mt-2">Login</SubmitButton>
      </form>
      <p className="auth-switch">
        New patient? <Link to="/register">Sign Up</Link>
      </p>
      <p className="auth-note">{HERO.note}</p>
    </AuthSplit>
  );
}
