import { useCallback, useState } from 'react';
import { Alert, Button, Spinner } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { adminApi } from '../../api/admin/adminApi';
import { specializationApi } from '../../api/common/specializationApi';
import ErrorAlert from '../../components/common/ErrorAlert';
import FormField from '../../components/common/FormField';
import Loader from '../../components/common/Loader';
import PageHeader from '../../components/common/PageHeader';
import PagePlaceholder from '../../components/common/PagePlaceholder';
import { useFetch } from '../../hooks/useFetch';
import { getErrorMessage, getFieldErrors } from '../../utils/errorMessage';
import { isEmail, isPhone, isStrongPassword, PASSWORD_HINT } from '../../utils/validators';

const EMPTY = {
  fullName: '',
  email: '',
  phone: '',
  tempPassword: '',
  specializationId: '',
  qualification: '',
  experienceYears: '',
};

function validate(form) {
  const errors = {};
  if (!form.fullName.trim()) errors.fullName = 'Enter the full name';
  else if (form.fullName.trim().length > 100) errors.fullName = 'Full name must be at most 100 characters';
  if (!form.email.trim()) errors.email = 'Enter the email';
  else if (!isEmail(form.email.trim())) errors.email = 'Enter a valid email';
  if (form.phone.trim() && !isPhone(form.phone.trim())) errors.phone = 'Phone must be 10 to 15 digits';
  if (!form.tempPassword) errors.tempPassword = 'Enter a temporary password';
  else if (!isStrongPassword(form.tempPassword)) errors.tempPassword = PASSWORD_HINT;
  if (!form.specializationId) errors.specializationId = 'Select a specialization';
  if (form.qualification.trim().length > 150) errors.qualification = 'Qualification must be at most 150 characters';
  if (form.experienceYears !== '') {
    const years = Number(form.experienceYears);
    if (!Number.isInteger(years) || years < 0 || years > 70) {
      errors.experienceYears = 'Experience must be a whole number from 0 to 70';
    }
  }
  return errors;
}

export default function DoctorForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fetchSpecializations = useCallback(() => specializationApi.list(), []);
  const { data, loading, error, reload } = useFetch(fetchSpecializations);
  const [form, setForm] = useState(EMPTY);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (id) return <PagePlaceholder title="Doctor form" />;

  const onChange = (field) => (e) => setForm((current) => ({ ...current, [field]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate(form);
    setFieldErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      await adminApi.createDoctor({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        tempPassword: form.tempPassword,
        specializationId: Number(form.specializationId),
        qualification: form.qualification.trim() || null,
        experienceYears: form.experienceYears === '' ? null : Number(form.experienceYears),
      });
      toast.success('Doctor created');
      navigate('/admin/doctors');
    } catch (err) {
      const backendFields = getFieldErrors(err);
      if (err.response?.status === 409) {
        setFieldErrors({ email: getErrorMessage(err) });
      } else if (Object.keys(backendFields).length) {
        setFieldErrors(backendFields);
      } else {
        setFormError(getErrorMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader />;
  if (error) return <ErrorAlert message={error} onRetry={reload} />;

  const specializations = data ?? [];

  return (
    <>
      <PageHeader title="Add doctor" />
      {formError && <Alert variant="danger">{formError}</Alert>}
      <form onSubmit={onSubmit} style={{ maxWidth: 520 }}>
        <FormField label="Full name" value={form.fullName} onChange={onChange('fullName')} error={fieldErrors.fullName} />
        <FormField label="Email" type="email" value={form.email} onChange={onChange('email')} error={fieldErrors.email} />
        <FormField label="Phone" value={form.phone} onChange={onChange('phone')} error={fieldErrors.phone} />
        <FormField
          label="Temporary password"
          type={showPassword ? 'text' : 'password'}
          value={form.tempPassword}
          onChange={onChange('tempPassword')}
          error={fieldErrors.tempPassword}
        />
        <div className="form-check mb-3">
          <input
            id="show-temp-password"
            className="form-check-input"
            type="checkbox"
            checked={showPassword}
            onChange={(e) => setShowPassword(e.target.checked)}
          />
          <label className="form-check-label" htmlFor="show-temp-password">Show password</label>
        </div>
        <FormField
          label="Specialization"
          as="select"
          value={form.specializationId}
          onChange={onChange('specializationId')}
          error={fieldErrors.specializationId}
        >
          <option value="">Select specialization</option>
          {specializations.map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
        </FormField>
        <FormField label="Qualification" value={form.qualification} onChange={onChange('qualification')} error={fieldErrors.qualification} />
        <FormField
          label="Experience"
          type="number"
          min="0"
          max="70"
          value={form.experienceYears}
          onChange={onChange('experienceYears')}
          error={fieldErrors.experienceYears}
        />
        <Button type="submit" disabled={submitting}>
          {submitting ? <Spinner size="sm" animation="border" /> : 'Create doctor'}
        </Button>
      </form>
    </>
  );
}
