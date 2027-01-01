import { useEffect, useState } from 'react';

const ONE_MINUTE = 60 * 1000;

// Re-renders every minute, so a page left open keeps showing the right "Now" and "Next".
export function useCurrentTime() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), ONE_MINUTE);
    return () => clearInterval(timer);
  }, []);

  return now;
}
