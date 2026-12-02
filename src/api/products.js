// Product API with test hooks for the Error-states activity.
//
//   ?api=https://httpstat.us/500   -> server error (HTTP 500)
//   ?api=https://dummyjson.com/nope -> wrong URL (404)
//   ?latency=2500                  -> slow network (see skeletons / spinner)
//   ?latency=0                     -> instant (spinner must NOT flash)
//   DevTools > Network > Offline   -> network failure
//
// Error messages are mapped to {title, message, canRetry} so the UI never
// shows raw "Failed to fetch".

const params = new URLSearchParams(window.location.search);
const BASE = params.get("api") ?? "https://dummyjson.com";
const LATENCY = params.has("latency") ? Number(params.get("latency")) : 0;

export class ApiError extends Error {
  constructor(kind, status) {
    super(kind);
    this.name = "ApiError";
    this.kind = kind; // "offline" | "server" | "notfound" | "unknown"
    this.status = status;
  }
}

const sleep = (ms, signal) =>
  new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });

async function getJson(path, signal) {
  if (LATENCY) await sleep(LATENCY, signal);
  let res;
  try {
    res = await fetch(`${BASE}${path}`, { signal });
  } catch (e) {
    if (e.name === "AbortError") throw e;
    throw new ApiError("offline");
  }
  if (res.status === 404) throw new ApiError("notfound", 404);
  if (res.status >= 500) throw new ApiError("server", res.status);
  if (!res.ok) throw new ApiError("unknown", res.status);
  try {
    return await res.json();
  } catch {
    throw new ApiError("unknown", res.status);
  }
}

export async function fetchCategories(signal) {
  const list = await getJson("/products/category-list", signal);
  return ["all", ...list.slice(0, 5)];
}

export async function fetchProducts({ category, query }, signal) {
  const q = query?.trim();
  const path = q
    ? `/products/search?q=${encodeURIComponent(q)}&limit=8`
    : category && category !== "all"
      ? `/products/category/${encodeURIComponent(category)}?limit=8`
      : "/products?limit=8";
  const data = await getJson(path, signal);
  return data.products ?? [];
}

export function describeError(error) {
  switch (error?.kind) {
    case "offline":
      return {
        title: "You appear to be offline",
        message:
          "We couldn't reach the shop. Check your connection and try again — your cart is safe.",
        canRetry: true,
      };
    case "server":
      return {
        title: "Our servers are having a moment",
        message:
          "Something went wrong on our side, not yours. Try again in a few seconds.",
        canRetry: true,
      };
    case "notfound":
      return {
        title: "We couldn't find that",
        message:
          "The page or products you asked for don't exist. Go back to all products to keep browsing.",
        canRetry: false,
      };
    default:
      return {
        title: "Something unexpected happened",
        message: "We couldn't load this. Please try again.",
        canRetry: true,
      };
  }
}
