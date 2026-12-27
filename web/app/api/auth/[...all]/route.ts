import { getAuth } from "../../../../server/auth";

async function handle(request: Request) {
  try {
    return await getAuth().handler(request);
  } catch (error) {
    console.error("Sign in failed:", error instanceof Error ? error.name : "unknown");
    return Response.json({ message: "Sign in is not available right now." }, { status: 503 });
  }
}
export { handle as GET, handle as POST };
