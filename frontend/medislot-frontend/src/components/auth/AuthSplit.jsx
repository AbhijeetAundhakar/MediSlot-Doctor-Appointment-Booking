import { Container } from 'react-bootstrap';
import '../../styles/auth.css';
import SlotPortrait from './SlotPortrait';

export default function AuthSplit({ title, subtitle, children }) {
  return (
    <section className="auth-split">
      <Container className="auth-split-grid">
        <div className="auth-panel">
          <h1>{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
        </div>
        <SlotPortrait />
      </Container>
    </section>
  );
}
