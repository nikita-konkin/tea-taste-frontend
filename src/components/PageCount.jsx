/* Tells GoatCounter about every page change inside the app.

   count.js counts the page a visitor arrives on and nothing after it, because
   the app swaps pages without a reload. This reports each later address, and
   skips the first so it is not counted twice. A visitor whose blocker stops
   count.js browses exactly as before. */
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export default function PageCount() {
  const { pathname, search } = useLocation();
  const path = `${pathname}${search}`;
  const last = useRef(path);
  useEffect(() => {
    if (path === last.current) return;
    last.current = path;
    window.goatcounter?.count?.({ path });
  }, [path]);
  return null;
}
