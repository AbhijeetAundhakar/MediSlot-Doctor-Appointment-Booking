import { useState } from 'react';
import { Col, Row } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Mail, Phone, User } from 'lucide-react';
import { authApi } from '../../api/common/authApi';
import AuthCard from '../../components/common/AuthCard';
import ErrorAlert from '../../components/common/ErrorAlert';
import FormField from '../../components/common/FormField';
import PasswordField from '../../components/common/PasswordField';
import SubmitButton from '../../components/common/SubmitButton';
import { todayIso } from '../../utils/dateRules';
import { getErrorMessage, showServerErrors } from '../../utils/errorMessage';
import { isEmail, isPhone, isStrongPassword, PASSWORD_HINT } from '../../utils/validators';

const EMPTY = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
  phone: '',
  dateOfBirth: '',
  gender: '',
};

function validate(form) {
  const errors = {};
  if (!form.fullName.trim()) errors.fullName = 'Enter your full name';
  else if (form.fullName.trim().length > 100) errors.fullName = 'Full name must be at most 100 characters';
  if (!form.email.trim()) errors.email = 'Enter your email';
  else if (!isEmail(form.email.trim())) errors.email = 'Enter a valid email';
  if (!form.password) errors.password = 'Enter a password';
  else if (!isStrongPassword(form.password)) errors.password = PASSWORD_HINT;
  if (!form.confirmPassword) errors.confirmPassword = 'Enter the password again';
  else if (form.confirmPassword !== form.password) errors.confirmPassword = 'Passwords do not match';
  if (form.phone.trim() && !isPhone(form.phone.trim())) errors.phone = 'Phone must be 10 to 15 digits';
  if (form.dateOfBirth && form.dateOfBirth >= todayIso()) errors.dateOfBirth = 'Date of birth must be in the past';
  return errors;
}

function toRegisterRequest(form) {
  return {
    fullName: form.fullName.trim(),
    email: form.email.trim(),
    password: form.password,
    phone: form.phone.trim() || null,
    dateOfBirth: form.dateOfBirth || null,
    gender: form.gender || null,
  };
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onChange = (field) => (e) => {
    setForm((current) => ({ ...current, [field]: e.target.value }));
    setFieldErrors((current) => ({ ...current, [field]: '' }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate(form);
    setFieldErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      const request = toRegisterRequest(form);
      await authApi.register(request);
      toast.success('Account created. Please log in.');
      navigate('/login', { state: { email: request.email } });
    } catch (err) {
      if (err.response?.status === 409) {
        setFieldErrors({ email: getErrorMessage(err) });
      } else {
        showServerErrors(err, { setFieldErrors, setFormError });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard title="Create your account" subtitle="Sign up as a patient to book appointments.">
      {formError && <ErrorAlert message={formError} />}
      <form onSubmit={onSubmit} noValidate>
        <FormField label="Full name" icon={User} value={form.fullName} onChange={onChange('fullName')} error={fieldErrors.fullName} autoComplete="name" />
        <FormField label="Email" type="email" icon={Mail} value={form.email} onChange={onChange('email')} error={fieldErrors.email} autoComplete="username" />
        <PasswordField
          label="Password"
          hint={PASSWORD_HINT}
          value={form.password}
          onChange={onChange('password')}
          error={fieldErrors.password}
          autoComplete="new-password"
        />
        <PasswordField
          label="Confirm password"
          value={form.confirmPassword}
          onChange={onChange('confirmPassword')}
          error={fieldErrors.confirmPassword}
          autoComplete="new-password"
        />
        <FormField label="Phone" optional type="tel" icon={Phone} value={form.phone} onChange={onChange('phone')} error={fieldErrors.phone} autoComplete="tel" />
        <Row>
          <Col sm={6}>
            <FormField
              label="Date of birth"
              optional
              type="date"
              max={todayIso()}
              value={form.dateOfBirth}
              onChange={onChange('dateOfBirth')}
              error={fieldErrors.dateOfBirth}
              autoComplete="bday"
            />
          </Col>
          <Col sm={6}>
            <FormField label="Gender" optional as="select" value={form.gender} onChange={onChange('gender')} error={fieldErrors.gender}>
              <option value="">Select gender</option>
              <option value="FEMALE">Female</option>
              <option value="MALE">Male</option>
              <option value="OTHER">Other</option>
            </FormField>
          </Col>
        </Row>
        <SubmitButton submitting={submitting} size="lg" className="w-100 mt-2">Sign Up</SubmitButton>
      </form>
      <p className="text-center mt-4 mb-0">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </AuthCard>
  );
}
