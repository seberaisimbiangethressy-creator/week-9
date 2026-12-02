import { describeError } from "../api/products";

// role="alert" makes screen readers announce the error immediately.
export function ErrorState({ error, onRetry, onSecondary, secondaryLabel }) {
  const { title, message, canRetry } = describeError(error);
  return (
    <div className="state state-error" role="alert">
      <div className="state-icon" aria-hidden="true">⚠️</div>
      <h2>{title}</h2>
      <p>{message}</p>
      <div className="state-actions">
        {canRetry && onRetry && (
          <button className="btn" onClick={onRetry}>
            Try again
          </button>
        )}
        {onSecondary && (
          <button className="btn btn-ghost" onClick={onSecondary}>
            {secondaryLabel}
          </button>
        )}
      </div>
    </div>
  );
}

// Partial failure: we still have (stale) data, so don't blow the page away.
export function StaleBanner({ onRetry }) {
  return (
    <div className="banner" role="alert">
      Couldn't refresh — showing the last products we loaded.
      <button className="link" onClick={onRetry}>
        Retry
      </button>
    </div>
  );
}

// Three kinds of empty: first-use, no-results, done. Each has a different
// message AND a different next action.
const EMPTY = {
  cart: {
    icon: "🛒",
    title: "Your cart is empty",
    message: "Add something you like and it will show up here.",
  },
  search: {
    icon: "🔍",
    title: "No results",
    message: "We couldn't find anything matching your search.",
  },
  done: {
    icon: "✅",
    title: "All orders delivered",
    message: "Nothing left to track. Nice work!",
  },
};

export function EmptyState({ kind, query, actionLabel, onAction }) {
  const c = EMPTY[kind];
  return (
    <div className="state state-empty">
      <div className="state-icon" aria-hidden="true">{c.icon}</div>
      <h2>{c.title}</h2>
      <p>
        {kind === "search" && query ? (
          <>
            Nothing matched <strong>“{query}”</strong>. Check the spelling or
            try a broader term.
          </>
        ) : (
          c.message
        )}
      </p>
      {onAction && (
        <button className="btn" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
