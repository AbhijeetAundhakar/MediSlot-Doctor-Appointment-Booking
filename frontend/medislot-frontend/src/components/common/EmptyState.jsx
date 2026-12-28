import { CalendarDays } from 'lucide-react';

export default function EmptyState({ icon: Icon = CalendarDays, title, message, action }) {
  return (
    <div className="text-center px-3 py-5">
      <span className="accent-chip rounded-circle d-inline-flex p-3 mb-3">
        <Icon size={28} aria-hidden="true" />
      </span>
      {title && <h2 className="h6 mb-1">{title}</h2>}
      <p className="text-secondary mb-0 mx-auto col-lg-8">{message}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
