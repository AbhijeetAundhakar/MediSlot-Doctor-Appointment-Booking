export default function FormField({ label, type = 'text', value, onChange, error, ...props }) {
  return (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <input
        className={`form-control ${error ? 'is-invalid' : ''}`}
        type={type}
        value={value}
        onChange={onChange}
        {...props}
      />
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}
