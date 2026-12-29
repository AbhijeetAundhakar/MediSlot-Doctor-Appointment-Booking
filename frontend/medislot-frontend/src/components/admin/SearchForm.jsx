import { useState } from 'react';
import { Button, Form, InputGroup } from 'react-bootstrap';
import { Search } from 'lucide-react';

export default function SearchForm({ label, placeholder, onSearch }) {
  const [text, setText] = useState('');

  const onSubmit = (e) => {
    e.preventDefault();
    onSearch(text.trim());
  };

  return (
    <Form className="col-md-6 col-xl-4" onSubmit={onSubmit}>
      <InputGroup>
        <InputGroup.Text><Search size={18} aria-hidden="true" /></InputGroup.Text>
        <Form.Control
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          aria-label={label}
        />
        <Button type="submit" variant="outline-primary">Search</Button>
      </InputGroup>
    </Form>
  );
}
