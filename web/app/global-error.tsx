"use client";
// The same files in the same order as layout.tsx. A shorter list here changes the order in the built site.
import "./globals.css";
import "./ledge.css";
import "./story.css";
import "./motion.css";
import "./rooms.css";
import "./logo.css";
/** Shown when even the shelves can't load, for example while the database is away. */
export default function GlobalError() {
  return (
    <html lang="en">
      <body>
        <main className="stage status">
          <h1>The counter didn’t load.</h1>
          <button onClick={() => location.reload()}>Try again</button>
        </main>
      </body>
    </html>
  );
}
