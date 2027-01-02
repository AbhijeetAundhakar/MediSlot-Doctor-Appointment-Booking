import { Link } from 'react-router-dom';

export default function SectionHeading({ title, to }) {
  return (
    <div className="section-heading">
      <h2>{title}</h2>
      {to && <Link to={to} aria-label={`View all: ${title}`}>View all</Link>}
    </div>
  );
}
