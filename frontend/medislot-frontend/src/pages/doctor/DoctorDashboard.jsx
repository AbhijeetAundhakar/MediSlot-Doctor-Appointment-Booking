import { Card, Col, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import EmptyState from '../../components/common/EmptyState';
import IconTile from '../../components/common/IconTile';
import SectionCard from '../../components/common/SectionCard';
import WelcomeBanner from '../../components/common/WelcomeBanner';
import { MENU } from '../../config/menuConfig';

const DESCRIPTIONS = {
  '/doctor/requests': 'Requests waiting for your decision',
  '/doctor/today': 'Patients you see today',
  '/doctor/upcoming': 'Confirmed future appointments',
};

const SHORTCUTS = MENU.DOCTOR.filter((item) => DESCRIPTIONS[item.path]);

export default function DoctorDashboard() {
  return (
    <>
      <WelcomeBanner text="Your requests and appointments are organised into three lists." />

      <Row className="g-3 mb-4">
        {SHORTCUTS.map((item) => (
          <Col key={item.path} md={4}>
            <Card as={Link} to={item.path} className="h-100 card-hover text-decoration-none">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <IconTile icon={item.icon} />
                  <ArrowRight size={18} className="text-accent" aria-hidden="true" />
                </div>
                <h2 className="h6 mb-1">{item.label}</h2>
                <p className="text-secondary mb-0">{DESCRIPTIONS[item.path]}</p>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <SectionCard title="Today">
        <EmptyState title="Not available yet" message="Your schedule for today will be shown here." />
      </SectionCard>
    </>
  );
}
