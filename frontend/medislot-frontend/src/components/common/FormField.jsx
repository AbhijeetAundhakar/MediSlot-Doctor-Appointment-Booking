export default function FormField({ label, type = 'text', value, onChange, error, as, children, ...props }) {
  const invalid = error ? 'is-invalid' : '';
  return (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      {as === 'select' ? (
        <select className={`form-select ${invalid}`} value={value} onChange={onChange} {...props}>
          {children}
        </select>
      ) : as === 'textarea' ? (
        <textarea
          className={`form-control ${invalid}`}
          value={value}
          onChange={onChange}
          {...props}
        />
      ) : (
        <input
          className={`form-control ${invalid}`}
          type={type}
          value={value}
          onChange={onChange}
          {...props}
        />
      )}
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}
