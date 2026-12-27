import { notFound } from "next/navigation";
import { SignIn } from "../../../components/sign-in";
import { Shop } from "../../../components/shop";
import { canSignIn, getMe } from "../../../server/access";

export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ next?: string[] }> }) {
  const [next, more] = (await params).next ?? [];
  if (more || (next && next !== "checkout")) notFound();
  return (
    <Shop>
      <SignIn
        ready={canSignIn()}
        signedIn={!!(await getMe())}
        next={next ? "/checkout" : "/account"}
      />
    </Shop>
  );
}
