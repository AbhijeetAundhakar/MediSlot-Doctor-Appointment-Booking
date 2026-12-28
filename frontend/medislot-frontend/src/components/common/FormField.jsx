import { useId } from 'react';

export default function FormField({ label, optional, hint, error, icon: Icon, action, as: Control = 'input', type = 'text', ...props }) {
  const id = useId();
  const messageId = `${id}-message`;
  const baseClass = Control === 'select' ? 'form-select' : 'form-control';

  return (
    <div className="mb-3">
      <label className="form-label" htmlFor={id}>
        {label} {optional && <span className="text-secondary fw-normal small">(optional)</span>}
      </label>
      <div className="input-group has-validation">
        {Icon && <span className="input-group-text"><Icon size={18} aria-hidden="true" /></span>}
        <Control
          id={id}
          className={`${baseClass} ${error ? 'is-invalid' : ''}`}
          type={Control === 'input' ? type : undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? messageId : undefined}
          {...props}
        />
        {action}
        {error && <div id={messageId} className="invalid-feedback">{error}</div>}
      </div>
      {!error && hint && <div id={messageId} className="form-text">{hint}</div>}
    </div>
  );
}
