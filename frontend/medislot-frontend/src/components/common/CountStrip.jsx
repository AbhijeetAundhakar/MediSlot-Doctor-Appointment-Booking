import { Link } from 'react-router-dom';

// Each item is { label, path, count, text, state }. `text` and the link `state` are optional.
export default function CountStrip({ label, items }) {
  return (
    <nav className={`panel count-strip count-strip-${items.length} page-section`} aria-label={label}>
      {items.map((item) => (
        <Link key={item.label} to={item.path} state={item.state} className={item.count ? '' : 'is-zero'}>
          <strong>{item.count ?? '–'}</strong>
          <span className="count-label">{item.label}</span>
          {item.text && <span>{item.text}</span>}
        </Link>
      ))}
    </nav>
  );
}
