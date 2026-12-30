"use client";

import { useLayoutEffect } from "react";

// The other half of the .js flag in app/layout.tsx. React has started, so the
// flag is true: set it again (a failed file may have taken it away) and end the
// watch. A layout effect, so it runs before any section measures itself in its
// own effect.
export default function ScriptsOn() {
  useLayoutEffect(() => {
    const d = document.documentElement;
    d.classList.add("js");
    d.setAttribute("data-on", "");
  }, []);
  return null;
}
