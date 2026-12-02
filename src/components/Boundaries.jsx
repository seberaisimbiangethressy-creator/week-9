import { useState } from "react";
import { ErrorBoundary } from "react-error-boundary"; // npm i react-error-boundary

// A widget that can crash on purpose (to prove isolation).
function ReviewsList({ crash }) {
  if (crash) throw new Error("boom");
  return (
    <ul className="reviews">
      <li>★★★★★ "Great quality, arrived fast."</li>
      <li>★★★★☆ "Does the job."</li>
    </ul>
  );
}

function WidgetFallback({ error, resetErrorBoundary }) {
  return (
    <div className="state state-error small" role="alert">
      <p>
        Reviews couldn't be shown ({error.message}). The rest of the page is
        fine.
      </p>
      <button className="btn btn-ghost" onClick={resetErrorBoundary}>
        Reload reviews
      </button>
    </div>
  );
}

export function ReviewsWidget() {
  const [crash, setCrash] = useState(false);
  return (
    <section className="reviews-box">
      <h3>Reviews</h3>
      <label className="crash-toggle">
        <input
          type="checkbox"
          checked={crash}
          onChange={(e) => setCrash(e.target.checked)}
        />
        Crash this widget (demo)
      </label>
      <ErrorBoundary
        FallbackComponent={WidgetFallback}
        onReset={() => setCrash(false)}
        resetKeys={[crash && "crashed"]}
        onError={(error, info) =>
          console.error("Reviews crashed:", error, info.componentStack)
        }
      >
        <ReviewsList crash={crash} />
      </ErrorBoundary>
    </section>
  );
}

// Last line of defence: wraps the whole app.
export function AppFallback({ error }) {
  return (
    <div className="state state-error" role="alert">
      <h2>Something went wrong</h2>
      <p>The shop hit an unexpected problem. Reloading usually fixes it.</p>
      <pre className="err-detail">{error.message}</pre>
      <button className="btn" onClick={() => window.location.reload()}>
        Reload the page
      </button>
    </div>
  );
}

export function AppBoundary({ children }) {
  return (
    <ErrorBoundary FallbackComponent={AppFallback}>{children}</ErrorBoundary>
  );
}
