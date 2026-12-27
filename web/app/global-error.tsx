"use client";
import "./globals.css";
import "./rooms.css";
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
