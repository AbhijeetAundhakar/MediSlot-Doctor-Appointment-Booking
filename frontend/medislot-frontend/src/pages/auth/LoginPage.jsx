import { useState } from 'react';
import { Alert, Button, Card, Container, Spinner } from 'react-bootstrap';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import FormField from '../../components/common/FormField';
import { HOME_BY_ROLE } from '../../constants/roles';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../utils/errorMessage';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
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
    <Container className="py-5" style={{ maxWidth: 420 }}>
      <Card>
        <Card.Body>
          <h1 className="h4 mb-3">Login</h1>
          {params.get('expired') === '1' && (
            <Alert variant="info">Your session expired. Please log in again.</Alert>
          )}
          {error && <Alert variant="danger">{error}</Alert>}
          <form onSubmit={onSubmit}>
            <FormField label="Email" type="email" value={form.email} onChange={onChange('email')} autoComplete="username" />
            <FormField
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={onChange('password')}
              autoComplete="current-password"
            />
            <div className="form-check mb-3">
              <input
                id="show-password"
                className="form-check-input"
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
              />
              <label className="form-check-label" htmlFor="show-password">Show password</label>
            </div>
            <Button type="submit" className="w-100" disabled={submitting}>
              {submitting ? <Spinner size="sm" animation="border" /> : 'Login'}
            </Button>
          </form>
          <p className="small mt-3 mb-0">
            New patient? <Link to="/register">Sign Up</Link>
          </p>
        </Card.Body>
      </Card>
    </Container>
  );
}
