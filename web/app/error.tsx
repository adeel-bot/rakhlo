"use client";
import { Status } from "../components/status";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <Status title="The counter didn’t load.">
      <button onClick={reset}>Try again</button>
    </Status>
  );
}
