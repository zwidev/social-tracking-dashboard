# Social Media Tracking 3D Dashboard

Password-protected 3D Social Media Tracking Dashboard for Vercel.

## Deploy

1. Import this repository into Vercel from GitHub (`zwidev/social-tracking-dashboard`).
2. In Vercel Project Settings → Environment Variables, set `DASHBOARD_PASSWORD` for Production, Preview, and Development.
3. Deploy.

## Access

Any username works at the browser Basic Auth prompt. Enter `DASHBOARD_PASSWORD` as the password.

If `DASHBOARD_PASSWORD` is unset, all routes fail closed with HTTP 503.
