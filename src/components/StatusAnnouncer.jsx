import { useEffect, useState } from "react";

// One polite live region for the whole app. Screen readers announce changes
// to its text without moving focus. Keep it in the DOM always (a live region
// that is added together with its text is often NOT announced).
export function StatusAnnouncer({ message }) {
  const [text, setText] = useState("");

  // Clear then set, so repeated identical messages are re-announced.
  useEffect(() => {
    setText("");
    const t = setTimeout(() => setText(message), 50);
    return () => clearTimeout(t);
  }, [message]);

  return (
    <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
      {text}
    </div>
  );
}
