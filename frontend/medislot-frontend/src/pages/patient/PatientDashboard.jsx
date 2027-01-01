import { useCallback } from 'react';
import { Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Stethoscope } from 'lucide-react';
import { doctorDirectoryApi } from '../../api/common/doctorDirectoryApi';
import AsyncContent from '../../components/common/AsyncContent';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import DoctorCard from '../../components/patient/DoctorCard';
import NextAppointments from '../../components/patient/NextAppointments';
import SectionHeading from '../../components/patient/SectionHeading';
import { STEPS } from '../../config/landingContent';
import { useAuth } from '../../hooks/useAuth';
import { useFetch } from '../../hooks/useFetch';

const DOCTORS_SHOWN = 3;

export default function PatientDashboard() {
  const { user } = useAuth();
  const fetchDoctors = useCallback(() => doctorDirectoryApi.list({ size: DOCTORS_SHOWN }), []);
  const doctors = useFetch(fetchDoctors);
  const list = doctors.data?.content ?? [];

  return (
    <>
      <PageHeader
        title={`Welcome, ${user.fullName}`}
        subtitle="Find a doctor, pick a free slot and send your request online."
        actions={<Button as={Link} to="/patient/doctors" variant="ink" size="lg">Book appointment</Button>}
      />

      <NextAppointments />

      <section className="page-section">
        <SectionHeading title="Doctors" to="/patient/doctors" />
        <AsyncContent
          request={doctors}
          isEmpty={list.length === 0}
          empty={<div className="panel"><EmptyState icon={Stethoscope} message="No doctors are taking bookings right now." /></div>}
        >
          <div className="doctor-grid">
            {list.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} />)}
          </div>
        </AsyncContent>
      </section>

      <section className="page-section">
        <SectionHeading title="How booking works" />
        <ol className="help-steps">
          {STEPS.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
