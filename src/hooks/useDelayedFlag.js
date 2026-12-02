import { useEffect, useState } from "react";

/**
 * Returns true only after `active` has been true for `delay` ms,
 * and stays true for at least `minVisible` ms once shown.
 *
 *  - Fast responses (< delay): the loader never appears -> no flash.
 *  - Slow responses: loader appears, and never blinks off right after on.
 */
export function useDelayedFlag(active, delay = 300, minVisible = 400) {
  const [visible, setVisible] = useState(false);
  const [shownAt, setShownAt] = useState(0);

  useEffect(() => {
    let timer;
    if (active && !visible) {
      timer = setTimeout(() => {
        setVisible(true);
        setShownAt(Date.now());
      }, delay);
    } else if (!active && visible) {
      const remaining = Math.max(0, minVisible - (Date.now() - shownAt));
      timer = setTimeout(() => setVisible(false), remaining);
    }
    return () => clearTimeout(timer);
  }, [active, visible, delay, minVisible, shownAt]);

  return visible;
}
