import { Container } from 'react-bootstrap';
import { useLocation } from 'react-router-dom';
import { HERO } from '../../config/landingContent';
import Brand from '../common/Brand';

export default function Footer() {
  const noteAlreadyOnPage = useLocation().pathname === '/login';

  return (
    <footer className="public-footer">
      <Container className="d-flex flex-column flex-md-row align-items-md-center gap-3">
        <Brand to="/" />
        <p className="mb-0 ms-md-auto">{!noteAlreadyOnPage && HERO.note}</p>
        <p className="mb-0 text-nowrap">© MediSlot</p>
      </Container>
    </footer>
  );
}
