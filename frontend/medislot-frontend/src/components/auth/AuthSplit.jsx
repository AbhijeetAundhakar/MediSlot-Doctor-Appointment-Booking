import { useEffect } from 'react';
import { Container } from 'react-bootstrap';
import '../../styles/auth.css';
import SlotPortrait from './SlotPortrait';

// `wide` gives a longer form room for two fields side by side.
export default function AuthSplit({ title, subtitle, wide = false, children }) {
  // Coming from the end of a long form, the next page should open at its top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <section className="auth-split">
      <Container className={`auth-split-grid${wide ? ' is-wide' : ''}`}>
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
