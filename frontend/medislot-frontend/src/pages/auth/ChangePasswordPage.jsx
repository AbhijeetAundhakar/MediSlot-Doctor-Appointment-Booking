import { Container } from 'react-bootstrap';
import { KeyRound } from 'lucide-react';
import PagePlaceholder from '../../components/common/PagePlaceholder';

export default function ChangePasswordPage() {
  return (
    <Container className="py-5">
      <PagePlaceholder title="Change password" icon={KeyRound} message="You will be able to change your password here." />
    </Container>
  );
}
