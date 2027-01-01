import { useState } from 'react';
import { Button, Form } from 'react-bootstrap';

export default function SearchForm({ label, placeholder, onSearch }) {
  const [text, setText] = useState('');

  const onSubmit = (e) => {
    e.preventDefault();
    onSearch(text.trim());
  };

  return (
    <Form className="search-form" role="search" onSubmit={onSubmit}>
      <Form.Control
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
      />
      <Button type="submit" variant="ink">Search</Button>
    </Form>
  );
}
