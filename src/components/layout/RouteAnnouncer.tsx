import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

/**
 * Single-page apps do not reload, so screen-reader users get no cue that the page changed.
 * After each navigation this announces the new page title and moves focus to <main>.
 */
export function RouteAnnouncer() {
  const { pathname } = useLocation();
  const [message, setMessage] = useState("");
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    // Wait for the page transition and the <title> update.
    const id = setTimeout(() => {
      setMessage(document.title);
      document.getElementById("main")?.focus({ preventScroll: true });
    }, 450);
    return () => clearTimeout(id);
  }, [pathname]);

  return <div role="status" aria-live="polite" className="sr-only">{message}</div>;
}
