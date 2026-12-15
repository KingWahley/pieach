'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Returns the dynamic segment at `index` from the real browser URL.
 * On GoDaddy, every /section/<slug>/ URL is served by the shared "_" template
 * page via .htaccess, so the slug must be read from window.location, not from
 * build-time params.
 */
export function useUrlSegment(index) {
  const pathname = usePathname();
  const [segment, setSegment] = useState(null);

  useEffect(() => {
    const parts = window.location.pathname.split('/').filter(Boolean);
    const value = parts[index] ? decodeURIComponent(parts[index]) : null;
    setSegment(value && value !== '_' ? value : null);
  }, [pathname, index]);

  return segment;
}
