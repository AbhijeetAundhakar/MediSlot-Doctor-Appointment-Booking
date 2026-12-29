import { Button, Spinner } from 'react-bootstrap';

export default function SubmitButton({ submitting, children, ...props }) {
  return (
    <Button type="submit" disabled={submitting} {...props}>
      {submitting && <Spinner size="sm" animation="border" className="me-2" aria-hidden="true" />}
      {children}
    </Button>
  );
}
