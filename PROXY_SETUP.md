Vercel same-origin API proxy (summary)

1) Environment variable

- Add `NEXT_PUBLIC_API_URL` in your Vercel project settings and set the value to:
  `https://buy-and-sell-backend-xs3k.onrender.com`

2) Rewrites (already configured)

- `next.config.ts` includes a rewrite that proxies `/api/:path*` to `${process.env.NEXT_PUBLIC_API_URL}/api/:path*`.
- `vercel.json` is included to ensure Vercel also rewrites `/api/*` to the backend origin.

3) Code changes (already applied)

- `lib/api.ts` falls back to relative URLs so client calls to `/api/...` use the frontend origin and are proxied server-side.

4) Backend checklist (required)

- Keep `res.cookie(...)` options: `httpOnly: true`, `secure: true` (production), `sameSite: 'none'`, `path: '/'`.
- Do NOT set a `domain` unless you intentionally need cross-subdomain cookies.
- The backend CORS settings are fine for direct API access, but when using the proxy the browser will talk to the frontend origin (no browser CORS required).

5) Verification and testing steps

- Deploy the frontend to Vercel.
- Clear cookies on test devices.
- Perform signup/verify or login on an affected device.
- In network capture/devtools, confirm the verification response includes `Set-Cookie` and subsequent `/api/users/me` requests include the `Cookie` header.

6) Notes

- If you prefer not to hardcode the backend URL in `vercel.json`, you can remove `vercel.json` and rely on `next.config.ts` alone, but `vercel.json` ensures Vercel-level routing compatibility.
- If issues persist on certain iPhones/Android, capture request/response headers and I can inspect further.
