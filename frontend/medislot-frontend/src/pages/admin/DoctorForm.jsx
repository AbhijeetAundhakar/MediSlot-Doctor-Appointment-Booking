import { useCallback, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ArrowLeft, Mail, Phone, User, UserPen } from 'lucide-react';
import { adminApi } from '../../api/admin/adminApi';
import { specializationApi } from '../../api/common/specializationApi';
import ErrorAlert from '../../components/common/ErrorAlert';
import FormField from '../../components/common/FormField';
import Loader from '../../components/common/Loader';
import PageHeader from '../../components/common/PageHeader';
import PagePlaceholder from '../../components/common/PagePlaceholder';
import PasswordField from '../../components/common/PasswordField';
import SectionCard from '../../components/common/SectionCard';
import SubmitButton from '../../components/common/SubmitButton';
import { useFetch } from '../../hooks/useFetch';
import { getErrorMessage, showServerErrors } from '../../utils/errorMessage';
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

function toCreateDoctorRequest(form) {
  return {
    fullName: form.fullName.trim(),
    email: form.email.trim(),
    phone: form.phone.trim() || null,
    tempPassword: form.tempPassword,
    specializationId: Number(form.specializationId),
    qualification: form.qualification.trim() || null,
    experienceYears: form.experienceYears === '' ? null : Number(form.experienceYears),
  };
}

export default function DoctorForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fetchSpecializations = useCallback(() => specializationApi.list(), []);
  const { data, loading, error, reload } = useFetch(fetchSpecializations);
  const [form, setForm] = useState(EMPTY);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (id) return <PagePlaceholder title="Edit doctor" icon={UserPen} message="You will be able to edit doctor details here." />;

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
      await adminApi.createDoctor(toCreateDoctorRequest(form));
      toast.success('Doctor created');
      navigate('/admin/doctors');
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

  if (loading) return <Loader />;
  if (error) return <ErrorAlert message={error} onRetry={reload} />;

  const specializations = data ?? [];

  return (
    <>
      <PageHeader
        title="Add doctor"
        subtitle="Creates the doctor's profile and their login."
        actions={(
          <Button as={Link} to="/admin/doctors" variant="outline-secondary">
            <ArrowLeft size={16} className="me-1" aria-hidden="true" /> Back to doctors
          </Button>
        )}
      />
      {formError && <ErrorAlert message={formError} />}
      <form onSubmit={onSubmit}>
        <Row className="g-4">
          <Col lg={6}>
            <SectionCard title="Account" subtitle="Used by the doctor to log in" className="h-100">
              <FormField label="Full name" icon={User} value={form.fullName} onChange={onChange('fullName')} error={fieldErrors.fullName} />
              <FormField label="Email" type="email" icon={Mail} value={form.email} onChange={onChange('email')} error={fieldErrors.email} />
              <PasswordField
                label="Temporary password"
                hint={PASSWORD_HINT}
                value={form.tempPassword}
                onChange={onChange('tempPassword')}
                error={fieldErrors.tempPassword}
                autoComplete="new-password"
              />
              <FormField label="Phone" optional icon={Phone} value={form.phone} onChange={onChange('phone')} error={fieldErrors.phone} />
            </SectionCard>
          </Col>
          <Col lg={6}>
            <SectionCard title="Professional details" subtitle="Shown to patients when they choose a doctor" className="h-100">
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
              <FormField label="Qualification" optional value={form.qualification} onChange={onChange('qualification')} error={fieldErrors.qualification} />
              <FormField
                label="Experience in years"
                optional
                type="number"
                min="0"
                max="70"
                value={form.experienceYears}
                onChange={onChange('experienceYears')}
                error={fieldErrors.experienceYears}
              />
            </SectionCard>
          </Col>
        </Row>
        <div className="d-flex justify-content-end mt-4">
          <SubmitButton submitting={submitting} size="lg">Create doctor</SubmitButton>
        </div>
      </form>
    </>
  );
}
