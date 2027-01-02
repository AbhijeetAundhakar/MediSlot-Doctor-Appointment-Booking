import { useState } from 'react';
import { Button } from 'react-bootstrap';
import { Eye, EyeOff, Lock } from 'lucide-react';
import FormField from './FormField';

export default function PasswordField(props) {
  const [visible, setVisible] = useState(false);
  const ToggleIcon = visible ? EyeOff : Eye;

  return (
    <FormField
      {...props}
      icon={Lock}
      type={visible ? 'text' : 'password'}
      action={(
        <Button
          variant="light"
          className="border"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          <ToggleIcon size={18} aria-hidden="true" />
        </Button>
      )}
    />
  );
}
