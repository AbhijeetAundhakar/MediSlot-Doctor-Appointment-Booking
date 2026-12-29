import { useState } from 'react';
import { Stethoscope } from 'lucide-react';

export default function AppImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className={`photo d-flex align-items-center justify-content-center accent-chip ${className}`}>
        <Stethoscope size={56} aria-hidden="true" />
      </div>
    );
  }
  return <img src={src} alt={alt} className={`photo ${className}`} onError={() => setFailed(true)} />;
}
