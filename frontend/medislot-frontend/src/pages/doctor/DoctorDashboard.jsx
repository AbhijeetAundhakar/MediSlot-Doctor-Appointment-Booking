import { Card, Col, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { doctorApi } from '../../api/doctor/doctorApi';
import ErrorAlert from '../../components/common/ErrorAlert';
import IconTile from '../../components/common/IconTile';
import SectionCard from '../../components/common/SectionCard';
import WelcomeBanner from '../../components/common/WelcomeBanner';
import TodaySchedule from '../../components/doctor/TodaySchedule';
import { MENU } from '../../config/menuConfig';
import { useFetch } from '../../hooks/useFetch';

const SUMMARIES = {
  '/doctor/requests': { countKey: 'pendingRequests', text: 'Requests waiting for your decision' },
  '/doctor/today': { countKey: 'todayAppointments', text: 'Patients you see today' },
  '/doctor/upcoming': { countKey: 'upcomingAppointments', text: 'Confirmed from tomorrow onwards' },
};

const CARDS = MENU.DOCTOR
  .filter((item) => SUMMARIES[item.path])
  .map((item) => ({ ...item, ...SUMMARIES[item.path] }));

export default function DoctorDashboard() {
  const dashboard = useFetch(doctorApi.getDashboard);
  const today = useFetch(doctorApi.listToday);

  return (
    <>
      <WelcomeBanner text="Your requests and appointments are organised into three lists." />

      {dashboard.error && <ErrorAlert message={dashboard.error} onRetry={dashboard.reload} />}
      <Row className="g-3 mb-4">
        {CARDS.map((card) => (
          <Col key={card.path} md={4}>
            <Card as={Link} to={card.path} className="h-100 card-hover text-decoration-none">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <IconTile icon={card.icon} />
                  <ArrowRight size={18} className="text-accent" aria-hidden="true" />
                </div>
                <div className="fs-2 fw-semibold lh-sm">{dashboard.data?.[card.countKey] ?? '–'}</div>
                <h2 className="h6 mb-1">{card.label}</h2>
                <p className="text-secondary mb-0">{card.text}</p>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <SectionCard title="Today" flush>
        <TodaySchedule request={today} />
      </SectionCard>
    </>
  );
}
