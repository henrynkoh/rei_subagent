"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#0a0a0a", color: "#fafafa", fontFamily: "system-ui, sans-serif", padding: "2rem", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <h2 style={{ fontSize: "1.25rem", marginBottom: "0.5rem" }}>Something went wrong</h2>
        <p style={{ fontSize: "0.875rem", color: "#a1a1aa", marginBottom: "1rem", textAlign: "center" }}>{error.message}</p>
        <button
          onClick={reset}
          style={{ padding: "0.5rem 1rem", background: "#059669", color: "#fff", border: "none", borderRadius: "0.5rem", cursor: "pointer", fontSize: "0.875rem" }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
