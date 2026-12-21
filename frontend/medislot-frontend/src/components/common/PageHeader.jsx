export default function PageHeader({ title, actions }) {
  return (
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
      <h1 className="h4 mb-0">{title}</h1>
      <div className="d-flex gap-2">{actions}</div>
    </div>
  );
}
