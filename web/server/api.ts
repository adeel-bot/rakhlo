export type ApiEnvelope<T> =
  | { error: false; message: string; data: T }
  | { error: true; message: string };

export function badQuery(message: string) {
  return Response.json({ error: true, message } satisfies ApiEnvelope<never>, { status: 400 });
}

export async function publicList<T>(message: string, load: () => Promise<T>) {
  try {
    const data = await load();
    return Response.json({ error: false, message, data } satisfies ApiEnvelope<T>);
  } catch {
    console.error("Could not read the public catalogue.");
    return Response.json({
      error: true, message: "The catalogue is unavailable. Please try again.",
    } satisfies ApiEnvelope<never>, { status: 500 });
  }
}
