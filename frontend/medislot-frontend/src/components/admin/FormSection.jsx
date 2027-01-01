// One part of a long form: what it is for on the left, its fields on the right.
export default function FormSection({ title, text, children }) {
  return (
    <section className="form-section">
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
      <div className="form-section-fields">{children}</div>
    </section>
  );
}
