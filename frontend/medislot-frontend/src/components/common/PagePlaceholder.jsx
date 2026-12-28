import { Button, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import EmptyState from './EmptyState';
import PageHeader from './PageHeader';

export default function PagePlaceholder({ title, icon, message }) {
  return (
    <>
      <PageHeader title={title} />
      <Card>
        <EmptyState
          icon={icon}
          title="This page is not available yet"
          message={message}
          action={<Button as={Link} to="/dashboard" variant="outline-primary">Back to dashboard</Button>}
        />
      </Card>
    </>
  );
}
