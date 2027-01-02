import { Container } from 'react-bootstrap';
import { BOOKING_RULES } from '../../config/landingContent';
import BookingActions from './BookingActions';

export default function BookingRules() {
  return (
    <section id="rules" className="landing-section">
      <Container className="rules-layout">
        <div className="rules-intro">
          <h2 className="landing-title">Good to know before you book.</h2>
          <BookingActions />
        </div>
        <dl className="rules-list">
          {BOOKING_RULES.map((rule) => (
            <div key={rule.term}>
              <dt>{rule.term}</dt>
              <dd>{rule.detail}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
