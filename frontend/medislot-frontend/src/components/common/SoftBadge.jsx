export default function SoftBadge({ variant = 'primary', children }) {
  return (
    <span className={`badge rounded-pill fw-medium bg-${variant}-subtle text-${variant}-emphasis border border-${variant}-subtle`}>
      {children}
    </span>
  );
}
