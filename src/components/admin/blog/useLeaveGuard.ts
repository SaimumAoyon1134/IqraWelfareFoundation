import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

/**
 * While there are unsaved changes, a click on any link of this site (the sidebar, for example) asks first.
 * Closing the tab is covered by the editor itself (beforeunload).
 */
export function useLeaveGuard(dirty: boolean) {
  const navigate = useNavigate();
  const [target, setTarget] = useState<string | null>(null);
  useEffect(() => {
    if (!dirty) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || link.target === "_blank" || link.origin !== window.location.origin || link.closest("[contenteditable]")) return;
      if (link.pathname === window.location.pathname) return;
      e.preventDefault();
      e.stopPropagation(); // before React Router sees the click
      setTarget(link.pathname + link.search);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [dirty]);
  return { asking: target !== null, stay: () => setTarget(null), leave: () => { if (target) navigate(target); } };
}
