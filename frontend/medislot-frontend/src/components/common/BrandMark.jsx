// Four appointment slots. The gap between them forms the medical cross, and one slot is yours.
export default function BrandMark({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="brand-mark">
      <path className="brand-slot" d="M5 0h8v13H0V5a5 5 0 0 1 5-5Z" />
      <path className="brand-slot-yours" d="M19 0h8a5 5 0 0 1 5 5v8H19Z" />
      <path className="brand-slot" d="M0 19h13v13H5a5 5 0 0 1-5-5Z" />
      <path className="brand-slot" d="M19 19h13v8a5 5 0 0 1-5 5h-8Z" />
    </svg>
  );
}
