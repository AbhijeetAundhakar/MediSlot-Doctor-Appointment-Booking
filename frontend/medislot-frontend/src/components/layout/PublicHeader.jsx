import { Button, Container } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';
import { SECTION_LINKS } from '../../config/landingContent';
import { useAuth } from '../../hooks/useAuth';
import Brand from '../common/Brand';

function AccountActions() {
  const { user, loading, logout } = useAuth();

  if (loading) return null;
  if (user) {
    return (
      <>
        <Button variant="quiet" onClick={logout}>Logout</Button>
        {!user.mustChangePassword && <Button as={Link} to="/dashboard" variant="ink">Dashboard</Button>}
      </>
    );
  }
  return (
    <>
      <Button as={Link} to="/login" variant="quiet">Login</Button>
      <Button as={Link} to="/register" variant="ink">Sign Up</Button>
    </>
  );
}

export default function PublicHeader() {
  const onLandingPage = useLocation().pathname === '/';

  return (
    <header className="public-header">
      <Container className="d-flex align-items-center gap-4">
        <Brand to="/" />
        {onLandingPage && (
          <nav className="d-none d-lg-flex gap-4 ms-4" aria-label="On this page">
            {SECTION_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="section-link">{link.label}</a>
            ))}
          </nav>
        )}
        <div className="d-flex gap-2 ms-auto">
          <AccountActions />
        </div>
      </Container>
    </header>
  );
}
