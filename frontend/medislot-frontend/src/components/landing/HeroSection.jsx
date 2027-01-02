import { Container } from 'react-bootstrap';
import heroDoctor from '../../assets/images/hero-doctor.webp';
import { HERO } from '../../config/landingContent';
import AppImage from '../common/AppImage';
import BookingActions from './BookingActions';
import DayRail from './DayRail';

export default function HeroSection() {
  return (
    <section className="hero">
      <div className="hero-stage">
        <div className="hero-portrait">
          <AppImage src={heroDoctor} alt="Doctor in a white coat with a stethoscope" />
        </div>
        <Container className="hero-copy">
          <h1>{HERO.title}</h1>
          <p>{HERO.subtitle}</p>
          <BookingActions />
        </Container>
      </div>
      <DayRail />
    </section>
  );
}
