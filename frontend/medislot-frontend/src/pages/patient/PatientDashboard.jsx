import { useCallback } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Stethoscope } from 'lucide-react';
import { doctorDirectoryApi } from '../../api/common/doctorDirectoryApi';
import patientBanner from '../../assets/images/patient-banner.webp';
import AsyncContent from '../../components/common/AsyncContent';
import EmptyState from '../../components/common/EmptyState';
import IconTile from '../../components/common/IconTile';
import SectionCard from '../../components/common/SectionCard';
import WelcomeBanner from '../../components/common/WelcomeBanner';
import DoctorCard from '../../components/patient/DoctorCard';
import { STEPS } from '../../config/landingContent';
import { useFetch } from '../../hooks/useFetch';

const DOCTORS_SHOWN = 3;

export default function PatientDashboard() {
  const fetchDoctors = useCallback(() => doctorDirectoryApi.list({ size: DOCTORS_SHOWN }), []);
  const doctors = useFetch(fetchDoctors);
  const list = doctors.data?.content ?? [];

  return (
    <>
      <WelcomeBanner
        text="Find a doctor, pick a free slot and send your request online."
        image={patientBanner}
        action={<Button as={Link} to="/patient/doctors" variant="light">Book appointment</Button>}
      />

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h5 mb-0">Doctors</h2>
        <Link to="/patient/doctors" className="fw-medium text-decoration-none">View all</Link>
      </div>
      <AsyncContent
        request={doctors}
        isEmpty={list.length === 0}
        empty={<EmptyState icon={Stethoscope} message="No doctors are taking bookings right now." />}
      >
        <Row className="g-3">
          {list.map((doctor) => (
            <Col key={doctor.id} md={6} xl={4}><DoctorCard doctor={doctor} /></Col>
          ))}
        </Row>
      </AsyncContent>

      <Row className="g-3 mt-2">
        <Col lg={7}>
          <SectionCard title="Next appointments" className="h-100">
            <EmptyState title="Not available yet" message="Your upcoming appointments and their status will be shown here." />
          </SectionCard>
        </Col>
        <Col lg={5}>
          <SectionCard title="How booking works" className="h-100">
            {STEPS.map((step) => (
              <div key={step.title} className="d-flex gap-3 mb-3">
                <IconTile icon={step.icon} />
                <div>
                  <h3 className="h6 mb-1">{step.title}</h3>
                  <p className="small text-secondary mb-0">{step.text}</p>
                </div>
              </div>
            ))}
          </SectionCard>
        </Col>
      </Row>
    </>
  );
}
