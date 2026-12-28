import { useState } from 'react';
import { Alert, Card, Col, Container, Row } from 'react-bootstrap';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail } from 'lucide-react';
import loginPhoto from '../../assets/images/login-consultation.webp';
import AppImage from '../../components/common/AppImage';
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
  const [params] = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '' });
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
    <Container className="py-4 py-lg-5">
      <Card className="overflow-hidden">
        <Row className="g-0">
          <Col lg={6} className="d-none d-lg-block position-relative">
            <AppImage src={loginPhoto} alt="Doctor talking with a patient" className="position-absolute" />
            <div className="photo-caption position-absolute bottom-0 start-0 end-0 text-white p-4 pt-5">
              <p className="h4 text-white mb-1">{HERO.title}</p>
              <p className="mb-0">See free slots and send your request online.</p>
            </div>
          </Col>
          <Col lg={6}>
            <Card.Body className="p-4 p-md-5">
              <h1 className="h3 mb-1">Welcome back</h1>
              <p className="text-secondary mb-4">Log in to your MediSlot account.</p>
              {params.get('expired') === '1' && (
                <Alert variant="info">Your session expired. Please log in again.</Alert>
              )}
              {error && <ErrorAlert message={error} />}
              <form onSubmit={onSubmit}>
                <FormField label="Email" type="email" icon={Mail} value={form.email} onChange={onChange('email')} autoComplete="username" />
                <PasswordField label="Password" value={form.password} onChange={onChange('password')} autoComplete="current-password" />
                <SubmitButton submitting={submitting} size="lg" className="w-100 mt-2">Login</SubmitButton>
              </form>
              <p className="text-center mt-4 mb-2">
                New patient? <Link to="/register">Sign Up</Link>
              </p>
              <p className="small text-secondary text-center mb-0">{HERO.note}</p>
            </Card.Body>
          </Col>
        </Row>
      </Card>
    </Container>
  );
}
