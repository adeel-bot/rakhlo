# Putting Rakhlo online

The website and the Java order service run in **one Vercel project**. `vercel.json` describes both:

- `web`: the Next.js site. Every public address goes here.
- `orders`: the Java service, built from `order-service/Dockerfile`. It has no public address. Only the website can call it, and it still checks its token.

Vercel builds the Java part with its tests, so a failing test stops the deployment. Services and containers are in beta on Vercel, on every plan. If that ever breaks, the same Dockerfile runs on any other container host. In that case remove `bindings` and `orders` from `vercel.json` and set `ORDER_SERVICE_URL` to the new address.

## First time
1. **Open** https://vercel.com/new and sign in with the GitHub account that owns the repository. A free account only puts online the commits of its own owner.
2. **Import** the repository. Leave **Root Directory** at the top of the repository, not `web`.
3. **Add these settings** under Environment Variables, for Production only:

| Name | Value |
|---|---|
| `DATABASE_URL` | the same as on your computer |
| `GOOGLE_CLIENT_ID` | the same |
| `GOOGLE_CLIENT_SECRET` | the same |
| `BETTER_AUTH_SECRET` | a new one, made with `openssl rand -base64 32` |
| `ORDER_SERVICE_TOKEN` | a new one, made the same way |
| `BETTER_AUTH_URL` | the address of the site, such as `https://PROJECT.vercel.app`, with no slash at the end |

   Do **not** add `ORDER_SERVICE_URL`. Vercel fills it in.

4. **Deploy.** When it is done, look at the real address. If it is not what you typed in `BETTER_AUTH_URL`, correct it there.
5. **Region:** in Settings, Functions, choose the region closest to the Neon database. Neon shows its region on the project page. The wrong region makes every page slower.
6. **Google:** in the Google Cloud console open the OAuth client and add `https://PROJECT.vercel.app/api/auth/callback/google` to the authorised redirect addresses. Keep the localhost one.
7. **Who can sign in:** in the same console under Audience, press **Publish app**. While it says Testing, only the test users on the list can sign in.
8. **Redeploy** once, because settings only count from the next deployment.

## Check it
- The home page and the shelf open, with real stock.
- Sign in with Google works.
- An order gets a number. The first one after a quiet time takes a few seconds, because both the Java service and the database were asleep.
- `/orders` in a private window shows the sign-in page.

## Good to know
- The online site and your own computer share **one database**. A test order on one shows up on the other.
- After that, every push to `main` goes online by itself. Merge the pull requests of the group with "Create a merge commit", because the commit that goes online has to be yours.
- Never put a value from this list in a file, a chat or a commit.
