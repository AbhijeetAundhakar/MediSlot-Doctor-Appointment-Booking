export default function IconTile({ icon: Icon }) {
  return (
    <span className="icon-tile accent-chip d-inline-flex align-items-center justify-content-center">
      <Icon size={22} aria-hidden="true" />
    </span>
  );
}
