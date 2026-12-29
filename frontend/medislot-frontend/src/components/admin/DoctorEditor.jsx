import { useState } from 'react';
import { Col, Row } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Mail, Phone, User } from 'lucide-react';
import { adminApi } from '../../api/admin/adminApi';
import ErrorAlert from '../common/ErrorAlert';
import FormField from '../common/FormField';
import PasswordField from '../common/PasswordField';
import SectionCard from '../common/SectionCard';
import SubmitButton from '../common/SubmitButton';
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

function toForm(doctor) {
  if (!doctor) return EMPTY;
  return {
    ...EMPTY,
    fullName: doctor.fullName,
    email: doctor.email,
    phone: doctor.phone ?? '',
    specializationId: String(doctor.specializationId),
    qualification: doctor.qualification ?? '',
    experienceYears: doctor.experienceYears ?? '',
  };
}

function validate(form, isNew) {
  const errors = {};
  if (!form.fullName.trim()) errors.fullName = 'Enter the full name';
  else if (form.fullName.trim().length > 100) errors.fullName = 'Full name must be at most 100 characters';
  if (!form.email.trim()) errors.email = 'Enter the email';
  else if (!isEmail(form.email.trim())) errors.email = 'Enter a valid email';
  if (form.phone.trim() && !isPhone(form.phone.trim())) errors.phone = 'Phone must be 10 to 15 digits';
  if (isNew && !form.tempPassword) errors.tempPassword = 'Enter a temporary password';
  else if (isNew && !isStrongPassword(form.tempPassword)) errors.tempPassword = PASSWORD_HINT;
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

function toDoctorDetails(form) {
  return {
    fullName: form.fullName.trim(),
    email: form.email.trim(),
    phone: form.phone.trim() || null,
    specializationId: Number(form.specializationId),
    qualification: form.qualification.trim() || null,
    experienceYears: form.experienceYears === '' ? null : Number(form.experienceYears),
  };
}

// Adds a doctor when `doctor` is missing, otherwise edits it. The password can only be set when adding.
export default function DoctorEditor({ doctor, specializations }) {
  const isNew = !doctor;
  const navigate = useNavigate();
  const [form, setForm] = useState(() => toForm(doctor));
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onChange = (field) => (e) => {
    setForm((current) => ({ ...current, [field]: e.target.value }));
    setFieldErrors((current) => ({ ...current, [field]: '' }));
  };

  const saveDoctor = () => {
    const details = toDoctorDetails(form);
    return isNew
      ? adminApi.createDoctor({ ...details, tempPassword: form.tempPassword })
      : adminApi.updateDoctor(doctor.id, details);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate(form, isNew);
    setFieldErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      await saveDoctor();
      toast.success(isNew ? 'Doctor created' : 'Doctor updated');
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

  return (
    <>
      {formError && <ErrorAlert message={formError} />}
      <form onSubmit={onSubmit}>
        <Row className="g-4">
          <Col lg={6}>
            <SectionCard title="Account" subtitle="Used by the doctor to log in" className="h-100">
              <FormField label="Full name" icon={User} value={form.fullName} onChange={onChange('fullName')} error={fieldErrors.fullName} />
              <FormField label="Email" type="email" icon={Mail} value={form.email} onChange={onChange('email')} error={fieldErrors.email} />
              {isNew && (
                <PasswordField
                  label="Temporary password"
                  hint={PASSWORD_HINT}
                  value={form.tempPassword}
                  onChange={onChange('tempPassword')}
                  error={fieldErrors.tempPassword}
                  autoComplete="new-password"
                />
              )}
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
          <SubmitButton submitting={submitting} size="lg">{isNew ? 'Create doctor' : 'Save changes'}</SubmitButton>
        </div>
      </form>
    </>
  );
}
